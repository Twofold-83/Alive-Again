/* Stories ("rooms"): who is in them, what each side gets to see, keeping them on disk.
 * The server owns the committed scene, whose turn it is, the clock, the history and custom art;
 * browsers only edit a local draft and send it when the turn ends. */
import crypto from 'node:crypto';
import * as directorAI from './director-ai.js';
import fs from 'node:fs';
import path from 'node:path';
import { DATA_DIR, ROOM_TTL_MS, MAX_ROOMS } from './config.js';
import { fail, str } from './util.js';
import { botName } from './bots.js';
import { cleanRules } from '../public/shared/rules.js';
import { cleanSave, cleanSettings, cleanInfo, SETTINGS } from '../public/shared/save.js';
import { redactFor } from './redact.js';
import { normScene, newScene } from '../public/shared/scene-model.js';
import { migrateStart } from '../public/shared/scene-schema.js';
import { roomScene } from '../public/shared/rooms.js';
import { newCamp, cleanCamp, heroFrom, adoptWays } from '../public/shared/campaign.js';
import { modeOf } from './turns.js';
import { startFrom, openingScene } from './campaign.js';
import { measurePictures } from './picture-box.js';

export const rooms = new Map(); // code -> room
export const streams = new Map(); // code -> Set<{res, token}>
export const timers = new Map(); // code -> timeout handle
export const dirty = new Set();

function newCode() {
  const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ';
  for (;;) {
    let c = '';
    for (const b of crypto.randomBytes(5)) c += abc[b % abc.length];
    if (!rooms.has(c)) return c;
  }
}

/** A new story. body: { token, name, role, mode: pair | bot | hotseat | prep, type: free | adventure | rpg, campaign, restore }.
 * The kind of story is chosen once, here (a campaign of a known kind brings its own).
 * prep: one person prepares a campaign — the stage is theirs with no turns and no clock, and can be tried out as the Player.
 * campaign: the story begins from it (shared/campaign.js): its world, its hero, its first scene. restore: a saved game. */
export function createRoom(body) {
  if (rooms.size >= MAX_ROOMS) throw fail(503, 'Server is full, try again later');
  const role = body.role === 'player' && body.mode !== 'prep' ? 'player' : 'director';
  const prep = body.mode === 'prep' && body.type !== 'rpg';
  const mode = prep || body.mode === 'hotseat' ? 'hotseat' : body.mode === 'bot' || body.bot ? 'bot' : 'pair';
  const dungeon = body.type === 'rpg';
  const type = dungeon ? 'rpg' : body.type === 'adventure' || (body.type == null && mode === 'bot' && role === 'player') ? 'adventure' : 'free';
  const names = () => (dungeon ? { director: 'Overlord', player: 'Hero' } : { director: 'Director', player: 'Player' });
  const room = {
    code: newCode(),
    updatedAt: Date.now(),
    tokens: { director: null, player: null },
    names: names(),
    settings: cleanSettings({}, { ...SETTINGS, turnSeconds: dungeon || (mode === 'hotseat' && !prep) ? 0 : 60 }), // one person on both sides: no clock
    turn: 0,
    whose: 'director',
    deadline: null,
    remaining: null,
    ended: false,
    lastTimeout: false,
    scene: roomScene(newScene()), // a new story opens in a dim old room
    history: [],
    assets: [],
    closeups: [], // pictures to investigate (shared/closeups.js)
    rules: cleanRules({ type }),
    info: cleanInfo({}),
  };
  if (dungeon) room.rpg = { phase: 'build', mode: 'live', def: null, state: null, run: 0, winner: null };
  room.tokens[role] = body.token;
  room.names[role] = str(body.name, 20) || room.names[role];
  room.given = { [role]: !!str(body.name, 20) };
  if (!dungeon) room.camp = newCamp({ hero: heroFrom(room.scene) }); // every story has a campaign (shared/campaign.js)
  if (mode === 'hotseat') {
    // one person, one device, both sides
    room.hotseat = true;
    if (prep) room.prep = true; // its settings are the campaign's: what a story started from it will have (no clock while preparing or testing)
    room.tokens.director = room.tokens.player = body.token;
    room.names = names();
  } else if (mode === 'bot') {
    // solo play: the other side is played by the computer
    room.bot = role === 'director' ? 'player' : 'director';
    room.tokens[room.bot] = 'bot-' + crypto.randomBytes(16).toString('hex');
    room.names[room.bot] = botName();
  }
  if (body.campaign && !body.restore && !dungeon) startFrom(room, body.campaign, type);
  if (room.prep && !(room.scenes || []).length) openingScene(room); // the stage is the campaign's first scene, already on the map
  if (body.restore && !dungeon) restoreGame(room, body.restore);
  delete room.given;
  rooms.set(room.code, room);
  touch(room);
  return { room, role };
}
/** A new story takes up a saved game where it was left (see shared/save.js): it is the Director's turn. */
function restoreGame(room, g) {
  const save = cleanSave(g, { type: room.rules.type, prev: room.scene });
  if (!save) throw fail(400, 'That is not a saved game');
  const { assets, rules, closeups, scene, scenes, info, settings, turn, camp, later } = save;
  Object.assign(room, { assets, rules, closeups, scene, scenes, info, settings, turn, later, camp: { ...camp, lib: false }, whose: 'director' });
  adoptWays(room.scenes, room.scene); // a game saved before ways were kept whole: its stage's ways go on the map too
  /* the names the story had, unless whoever takes it up gave their own (one person playing both sides keeps the plain names) */
  if (!room.hotseat) for (const r of ['director', 'player']) if (!room.given[r]) room.names[r] = save.names[r] || room.names[r];
}

/** Take the free seat of a story (or come back to your own). Returns the role: director, player or spectator. */
export function joinRoom(room, body) {
  let role = roleOf(room, body.token);
  if (role === 'spectator') {
    if (!room.tokens.director) role = 'director';
    else if (!room.tokens.player) role = 'player';
    if (role !== 'spectator') room.tokens[role] = body.token;
  }
  if (role !== 'spectator') {
    const name = str(body.name, 20);
    if (name) room.names[role] = name;
    touch(room);
    broadcast(room);
  }
  return role;
}
export function roleOf(room, token) {
  if (room.hotseat && token && token === room.tokens.director) return room.whose; // one person plays both sides
  if (token && token === room.tokens.director) return 'director';
  if (token && token === room.tokens.player) return 'player';
  return 'spectator';
}
export function online(room, role) {
  if (room.bot === role) return true; // an AI partner never drops off
  const set = streams.get(room.code);
  if (!set) return false;
  for (const s of set) if (s.token === room.tokens[role]) return true;
  return false;
}

/** The live state of a story, as one side gets it (see redact.js for what each side may know). */
function view(room, role) {
  measurePictures(room); // how wide its own pictures are, and what is empty at their sides (each is measured once)
  const timed = room.deadline != null || room.remaining != null,
    r = redactFor(room, role);
  return {
    code: room.code,
    you: role,
    names: room.names,
    joined: { director: !!room.tokens.director, player: !!room.tokens.player },
    online: { director: online(room, 'director'), player: online(room, 'player') },
    settings: room.settings,
    turn: room.turn,
    whose: room.whose,
    ended: room.ended,
    ending: (room.ended && room.ending && ((room.camp && room.camp.endings) || []).find((e) => e.id === room.ending)) || null, // the ending the story ended on: everyone's, once it has
    remainingMs: room.deadline != null ? Math.max(0, room.deadline - Date.now()) : room.remaining,
    paused: timed && room.deadline == null,
    aside: !!room.aside, // the Director works on the campaign, aside from the turn: the clock holds (server/clock.js)
    scene: r.scene,
    assets: room.assets.map((a) => ({
      id: a.id,
      kind: a.kind,
      name: a.name,
      part: a.part || undefined,
      views: a.views,
      base: a.base,
      res: a.res,
      box: a.box || undefined, // [w, h, left, right]: its size, and what is empty at its sides (server/picture-box.js)
    })),
    before: r.before,
    fight: r.fight, // both sides play a battle's round as it happens
    rules: room.rules,
    info: room.info || { title: '', text: '' },
    hotseat: !!room.hotseat,
    prep: !!room.prep, // a campaign is being prepared here
    stageV: room.prep ? room.stageV || '' : undefined, // ...and which save of the stage it shows (autosave.js: another tab follows)
    testing: !!room.test, // ...and tried out right now: all of it is undone when the test ends
    mode: modeOf(room), // the Director's mode: prep (preparation), test (test campaign), direct (directing)
    camp: r.camp, // the campaign as a whole: the Director's (see shared/campaign.js)
    bench: r.bench, // the stage the Director prepares while the story is played: { sceneId, scene, at } (server/campaign.js)
    later: r.later, // copies of scenes changed on the workbench and kept for later: { [scene id]: { scene, at } }
    varsShown: r.varsShown, // the Player's: the variables shown to them [{ id, name, kind, value }]
    claude: directorAI.available(),
    scenes: r.scenes,
    closeups: r.closeups,
    dialogue: r.dialogue, // dialogue trees: all of them for the Director, those of the beings they can meet for the Player
    historyLen: room.history.length,
    bot: room.bot || null,
    rpg: r.rpg,
    lastTimeout: room.lastTimeout,
  };
}

/** Both sides (and anyone watching) are sent the story as each may know it — all but the window `except` (the one that
 * asked, when it has what it sent already). */
export function broadcast(room, except) {
  sendTo(
    room,
    (s) => `data: ${JSON.stringify(view(room, roleOf(room, s.token)))}\n\n`,
    (s) => !except || s.tab !== except,
  );
}
/** Server-sent text — or text(stream), made for each — to the open streams of a story that pick(stream) chooses. */
export function sendTo(room, text, pick = () => true) {
  for (const s of streams.get(room.code) || []) if (pick(s)) write(s, typeof text === 'function' ? text(s) : text);
}
/** Every open stream is pinged now and then: proxies keep idle streams open, and clients notice dead ones. */
export function heartbeat() {
  for (const set of streams.values()) for (const s of set) write(s, 'event: ping\ndata: 1\n\n');
}
function write(s, text) {
  try {
    s.res.write(text);
  } catch {
    /* closed */
  }
}

export function touch(room) {
  room.updatedAt = Date.now();
  dirty.add(room.code);
}

/* ---------- persistence ---------- */
const saving = new Set(); // codes of stories being written right now: one write at a time per story
export function saveDirty() {
  for (const code of dirty) {
    const room = rooms.get(code);
    if (!room) {
      dirty.delete(code);
      continue;
    }
    if (saving.has(code)) continue; // still dirty: written on a later round, after this write is done
    dirty.delete(code);
    saving.add(code);
    const file = path.join(DATA_DIR, code + '.json');
    /* a write that fails (a full disk; on Windows, a file held a moment by a virus scanner) is tried again next round */
    const again = () => {
      saving.delete(code);
      dirty.add(code);
    };
    fs.writeFile(file + '.tmp', JSON.stringify(room), (err) => {
      if (err) return void again();
      fs.rename(file + '.tmp', file, (err2) => (err2 ? again() : saving.delete(code)));
    });
  }
}
/** Writes down at once every story not yet written (the server is about to stop): each one whole or not at all, in a
 * file of its own that then takes the old one's place, so a stop in the middle leaves the story as it was before.
 * (Not the .tmp of saveDirty: a write of it may still be under way.) Windows may hold a file a moment (a virus
 * scanner): it is tried a few times. */
export function saveAllNow() {
  for (const code of new Set([...dirty, ...saving])) {
    const room = rooms.get(code);
    if (!room) continue;
    const file = path.join(DATA_DIR, code + '.json');
    for (let tries = 1; ; tries++) {
      try {
        fs.writeFileSync(file + '.last', JSON.stringify(room));
        fs.renameSync(file + '.last', file);
        dirty.delete(code);
        break;
      } catch (e) {
        if (tries >= 3) {
          console.error('Could not save', code, e.message);
          break;
        }
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100); // a tenth of a second, then again
      }
    }
  }
}
export function loadRooms() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  for (const f of fs.readdirSync(DATA_DIR)) {
    if (/^[A-Z]{5}\.json\.(tmp|last)$/.test(f)) fs.rm(path.join(DATA_DIR, f), { force: true }, () => {}); // a write cut short: the story itself is whole
    if (!/^[A-Z]{5}\.json$/.test(f)) continue;
    try {
      const file = path.join(DATA_DIR, f),
        room = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (room.deadline != null) {
        /* a running clock goes on with what was left when the story was last written down: the time the server was
         * stopped (the desktop app closed, the computer off) is nobody's turn */
        room.remaining = Math.max(0, room.deadline - Math.min(Date.now(), Math.floor(fs.statSync(file).mtimeMs)));
        room.deadline = null;
      }
      // stories saved by an older version lack newer fields; a scene of the map with a starting point gives it to its hero first
      for (const d of [...(room.scenes || []), ...((room.test && room.test.snap && room.test.snap.scenes) || [])]) migrateStart(d.scene, true);
      for (const sc of [room.scene, ...room.history.map((h) => h.scene), ...(room.scenes || []).map((d) => d.scene)]) normScene(sc);
      if (room.test)
        for (const sc of room.test.snap ? [room.test.snap.scene, ...(room.test.snap.scenes || []).map((d) => d.scene)] : [room.test.scene])
          normScene(sc);
      if (room.fight) {
        room.fightN = Math.max(room.fightN || 0, room.fight.n || 0);
        normScene(room.fight.before);
      }
      delete room.aiBusy; // older versions kept it on disk, and a restart left "Claude is still working" for good
      room.rules = cleanRules(room.rules);
      if (!room.rpg) campaignOfOld(room);
      rooms.set(room.code, room);
    } catch (e) {
      console.error('Could not load', f, e.message);
    }
  }
}
/**
 * A story kept by an older version gets a campaign (shared/campaign.js): its hero is the one on the stage, its name the
 * story's title. The ways between its scenes are paired, and a scene's starting point becomes the arrival point of its
 * ways in (the hero on the live stage stays where they stand).
 */
function campaignOfOld(room) {
  room.scenes ||= [];
  for (const d of room.scenes) {
    migrateStart(d.scene, true);
    d.variants ||= [];
  }
  migrateStart(room.scene, false);
  adoptWays(room.scenes, room.scene); // ways that were only on the stage go on the map too (and every way is paired)
  if (!room.camp && room.prep && room.settings.turnSeconds === 0) room.settings.turnSeconds = SETTINGS.turnSeconds; // it was never chosen: the campaign's clock is the usual one
  room.camp = room.camp
    ? cleanCamp(room.camp, newCamp())
    : newCamp({ hero: heroFrom(room.scene), name: str(room.info && room.info.title, 40) || `Campaign of ${room.code}`, lib: !!room.prep });
}
export function sweep() {
  const now = Date.now();
  for (const [code, room] of rooms) {
    if (now - room.updatedAt > ROOM_TTL_MS && !(streams.get(code) || { size: 0 }).size) {
      rooms.delete(code);
      clearTimeout(timers.get(code));
      timers.delete(code);
      fs.unlink(path.join(DATA_DIR, code + '.json'), () => {});
    }
  }
}
