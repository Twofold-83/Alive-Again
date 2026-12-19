/* The start screen: choose what to play, start or join a story, and come back here when leaving one. */
import { h, $, day, toast, download } from '../core/dom.js';
import { remember, known, app, resetSession } from '../core/state.js';
import { closeAll } from '../core/overlay.js';
import { ask } from '../core/ask.js';
import { connect, api } from '../core/net.js';
import { audio } from '../core/audio.js';
import { kept, initKept, savedGame, getPictures, syncWith, campaignEntry, backupAll, backupCount, restoreAll } from '../core/kept.js';
import { safeCode, safeStart, safeLink, safeStop, safeStatus, onSafeChange, safeEarlier, safeBack } from '../core/safe.js';
import { keepCampaignFile } from '../story/library.js';
import { cleanCampaign } from '../shared/campaign.js';
import { clearCuts } from '../story/cuts.js';
import { applyLook } from '../story/look.js';
import { flushDraft } from '../story/draft.js';
import { leaveAutosave, sameContent } from '../story/autosave.js';
import { closeStory } from '../story/viewer.js';
import { stopDungeon } from './modes.js';
import { closeSaveLoad } from '../build/saveload.js';
import { closeOverview } from '../build/overview.js';

const nameEl = $('#name'),
  codeEl = $('#joinCode'),
  errEl = $('#homeErr');
/** Something went wrong on the start screen: said in the list that is open (where the person is looking), or under
 * the menu, brought into view. */
function homeError(msg) {
  const box = [$('#prepChoose'), $('#savedGames')].find((b) => !b.hidden);
  if (box) return sayIn(box, msg);
  errEl.textContent = msg;
  if (msg) errEl.scrollIntoView({ block: 'nearest' });
}
function myName() {
  const n = nameEl.value.trim();
  localStorage.setItem('tf.name', n);
  return n;
}

/** Forget everything of the story this screen was showing: what plays, what is open, what was half-done. */
function endSession() {
  flushDraft(); // a draft not yet kept is kept, for when I come back
  closeSaveLoad(); // the story's own screens close with it (what is typed in them is kept first)
  closeOverview();
  leaveAutosave(); // preparing a campaign: the last changes go to the story now
  if (app.es) app.es.close();
  app.es = null;
  clearCuts();
  closeAll('leave');
  closeStory();
  resetSession();
}
function enter(c) {
  endSession();
  app.code = c;
  remember(c);
  if (location.hash.slice(1).toUpperCase() !== c) history.replaceState(null, '', '#' + c);
  $('#home').hidden = true;
  $('#game').hidden = false;
  connect();
}
export function leave(msg) {
  endSession();
  stopDungeon();
  audio.setMood(HOME_MOOD);
  $('#homeSound').textContent = audio.icon;
  history.replaceState(null, '', location.pathname);
  $('#game').hidden = true;
  applyLook(); // the look a Director gave their Player's screen stays with that story
  $('#home').hidden = false;
  $('#invite').hidden = true;
  $('#newBtns').hidden = $('#typePick').hidden = false;
  $('#prepChoose').hidden = true;
  codeEl.value = '';
  errEl.textContent = msg || '';
  campaignChoice(); // the library may have changed while the story was open
}
const HOME_MOOD = 'm:spooky';
let storyType = 'free'; // chosen once, when the story is created
const HOME_LABELS = {
  // the start buttons speak the language of the chosen kind of story
  rpg: {
    newDirector: ['Start as the Overlord', 'You build the castle and command its monsters'],
    newPlayer: ['Start as the Hero', 'Sword in hand — your partner is the Overlord'],
    soloPlayer: ['Solo Hero', 'AI is the Overlord'],
    soloDirector: ['Solo Overlord', 'AI is the hero'],
    hotseat: ['Play both sides', 'Keyboard for the hero, mouse for the Overlord'],
  },
};
/** Pick the kind of story: the start buttons change their words to match. A campaign picked under "Start with" is
 * played as the kind it was prepared as: another kind chosen by hand lets go of it. */
function pickType(b, homeDefault) {
  storyType = b.dataset.type;
  const c = kept.campaigns.get($('#startWith').value);
  if (c && c.type && c.type !== storyType) $('#startWith').value = '';
  for (const o of document.querySelectorAll('#typePick button')) o.classList.toggle('on', o === b);
  $('#prepCampaign').hidden = storyType === 'rpg'; // a castle is built in Dungeon mode itself
  if (storyType === 'rpg') $('#prepChoose').hidden = true;
  $('#startRow').hidden = storyType === 'rpg' || !kept.campaigns.all().length;
  for (const o of document.querySelectorAll('#newBtns button')) {
    const l = (HOME_LABELS[storyType] || {})[o.id];
    if (l) o.replaceChildren(l[0], h('small', {}, l[1]));
    else o.innerHTML = homeDefault[o.id];
  }
  startNote();
}
/** A new story. `from`: a campaign kept on this device it begins from (its pictures go along), or null. o.type: the kind
 * of story (the one picked on the start screen otherwise); o.test: a story preparing it, tested from the start. */
async function create(role, mode, from, o = {}) {
  errEl.textContent = '';
  try {
    await initKept(); // a story is never shown before the library on this device is read
    const lib = mode === 'prep' && from && kept.campaigns.get(from.id); // preparing a campaign of the library
    if (lib && (await backToPreparing(lib, o.test))) return;
    const campaign = from ? await campaignToSend(from) : undefined,
      { code } = await api('/api/rooms', { token: app.token, name: myName(), role, mode, type: o.type || storyType, campaign });
    if (lib) syncWith(code, { id: lib.id, ver: lib.ver, rev: lib.rev || 0 }); // the story begins as the library has it (story/autosave.js)
    if (o.test) await api(`/api/rooms/${code}/act`, { token: app.token, type: 'test', from: 'start' });
    enter(code);
  } catch (e) {
    homeError(e.message);
  }
}
/** Preparing a campaign that a story still open here prepares already: back into that story — it takes the library's
 * copy if that is newer (story/autosave.js) — instead of a second one, whose changes and the first's would cross in
 * the library. `test`: tested there from the start once it is up to date. True when it went there. */
async function backToPreparing(c, test) {
  const open = (await openStories()).find((x) => x.camp === c.id && (x.mode === 'prep' || x.mode === 'test'));
  if (!open) return false;
  if (open.code === app.code) return true; // (it is this story)
  enter(open.code);
  app.wish = test ? 'test' : '';
  toast(`“${c.name}” is being prepared in story ${open.code} already — you go on there`);
  return true;
}

/* ---- campaigns kept on this device: what the stories I direct start with, and preparing one ---- */
/** A kept campaign as it is sent to start a story: the whole campaign, with its pictures (a campaign read from a file
 * has them with it). */
async function campaignToSend(entry) {
  const c = { ...entry, twofoldCampaign: 2, assets: entry.assets || (await getPictures(entry.pics || [])) };
  delete c.pics;
  return c;
}
const TYPE_NAMES = { free: 'Free play', adventure: 'Adventure' };
/** A day or a turn in a row's details is never cut in two at the end of a line ("3 Dec", "turn 2"). */
const whole = (s) => s.replace(/ /g, '\u00a0');
/** "12 scenes · title screen · Adventure · 2 Dec" (when: with the day it was last saved; 'time': "2 Dec, 14:05";
 * 'secs': "2 Dec, 14:05:09") */
function aboutCampaign(c, when) {
  const n = (c.scenes || []).length,
    title = c.info && (c.info.title || c.info.text || c.info.image),
    d = c.at && new Date(c.at),
    clock = d && [d.getHours(), d.getMinutes(), ...(when === 'secs' ? [d.getSeconds()] : [])].map((v) => String(v).padStart(2, '0')).join(':'),
    at = d && whole(when === 'time' || when === 'secs' ? `${day(c.at)}, ${clock}` : day(c.at));
  return [`${n} scene${n === 1 ? '' : 's'}`, title && 'title screen', TYPE_NAMES[c.type], when && at].filter(Boolean).join(' · ');
}
/** The campaign chosen under "Start with" (null: an empty stage; a Dungeon builds its own castle). */
const chosen = () => (storyType === 'rpg' ? null : kept.campaigns.get($('#startWith').value));
/** Fill in "Start with": an empty stage, or one of the campaigns kept on this device. */
function campaignChoice() {
  const sel = $('#startWith'),
    was = sel.value,
    all = kept.campaigns.all();
  sel.replaceChildren(h('option', { value: '' }, 'An empty stage'), ...all.map((c) => h('option', { value: c.id }, c.name)));
  sel.value = all.some((c) => c.id === was) ? was : '';
  $('#startRow').hidden = storyType === 'rpg' || !all.length;
  startNote();
}
function startNote() {
  const c = chosen();
  $('#startNote').textContent = c
    ? `Starting as Director, Solo Director or both sides begins with “${c.name}”: ${aboutCampaign(c)}.`
    : 'Or pick a campaign you prepared: its scenes, hero and title screen come along.';
  /* the Player's starts never take a campaign (it is begun by its Director): with one picked, they say so */
  for (const id of ['newPlayer', 'soloPlayer']) {
    const small = document.querySelector(`#${id} small`);
    if (!small) continue;
    small.dataset.was ||= small.textContent;
    small.textContent = c ? `${small.dataset.was}, on an empty stage` : small.dataset.was;
    $('#' + id).title = c ? `“${c.name}” is begun as Director, Solo Director or both sides; this starts on an empty stage` : '';
  }
}
/** A campaign read from a file goes into the library before it is prepared. One the library has already (its id, or a
 * campaign of its name) is asked about: replaced by the file's, or both kept. The library's entry, or null. */
async function campaignFromFile(c) {
  const same = kept.campaigns.get(c.id) || kept.campaigns.all().find((x) => x.name === c.name);
  if (same && sameContent(same, campaignEntry(c, c.assets || []))) return same; // the file is what the library has
  const over =
    same &&
    (await ask(`“${same.name}” is in your library already. Replace it with the one in this file, or keep both?`, {
      yes: 'Replace',
      no: 'Keep both',
      danger: true,
    }));
  const entry = await keepCampaignFile(c, over ? same : null);
  if (!entry) throw new Error('this device could not keep it');
  return entry;
}
/* ---- the lists that open under a start button (Prepare a campaign, Continue) ---- */
/** A list opened under its button comes into view. */
function showBox(box) {
  box.hidden = false;
  box.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
/** Rows of a list: in a box of their own that scrolls when they are many, under a filter by name. */
function homeList(rows, what) {
  const list = h('div', { class: 'homelist' }, ...rows);
  if (rows.length <= 8) return [list];
  const filter = h('input', {
    type: 'search',
    class: 'homefilter',
    placeholder: `Find ${what} by name`,
    'aria-label': `Find ${what} by name`,
    oninput: () => {
      const words = filter.value.toLowerCase().split(/\s+/).filter(Boolean);
      for (const r of rows) {
        /* by its name (and a story by its code) — not by what is said under it: "copy 1" is not every "1 scene" */
        const b = r.querySelector('b[title]'),
          said = `${b ? b.title : r.textContent} ${r.dataset.code || ''}`.toLowerCase();
        r.hidden = !words.every((w) => said.includes(w));
      }
    },
  });
  return [filter, list];
}
/** What a file of this game's is, in a few words (null: none of its files). */
function fileKind(j) {
  if (!j || typeof j !== 'object') return null;
  if (j.twofoldBackup) return 'a backup of everything';
  if (j.twofoldSave) return 'a saved game';
  if (j.twofoldCampaign || j.twofoldScenes || (Array.isArray(j.scenes) && !j.twofoldPlace)) return 'a campaign';
  if (j.twofoldRoom) return 'a room';
  if (j.twofoldCast) return 'a cast set-up';
  if (j.twofoldPlace) return 'a place';
  return null;
}
/** A file chosen in a list could not be used: said in the list itself, in plain words. */
function fileTrouble(box, kind, want) {
  const where = {
    'a backup of everything': 'open it under Back up / restore',
    'a saved game': 'open it under Continue, “Load a save file…”',
    'a campaign': 'open it under Prepare a campaign, “Open a file…”',
  };
  sayIn(
    box,
    !kind
      ? 'That file was not saved by Teller & Told — choose a file this game saved (it ends in .json)'
      : kind === want
        ? `That file is ${kind}, but it could not be read — it may be damaged`
        : `That file is ${kind}, not ${want}` + (where[kind] ? ` — ${where[kind]}` : ' — add it in Save / Load, Files, inside a story'),
  );
}
/** A word in an opened list, where the person is looking (not at the foot of the page). */
function sayIn(box, msg) {
  let el = box.querySelector(':scope > .err');
  if (!el) box.append((el = h('p', { class: 'err', role: 'alert' })));
  el.textContent = msg;
  el.scrollIntoView({ block: 'nearest' });
}
/** Read a chosen file as JSON (null when it is not). */
async function readJson(input) {
  try {
    return JSON.parse(await input.files[0].text());
  } catch {
    return null;
  }
}

/** Prepare a campaign: a new one, or one kept on this device (or in a file) to go on with. */
async function prepChooser() {
  await initKept();
  const box = $('#prepChoose'),
    all = kept.campaigns.all();
  const file = h('input', {
    type: 'file',
    accept: '.json,application/json',
    hidden: true,
    onchange: async () => {
      const j = await readJson(file),
        kind = fileKind(j);
      file.value = '';
      /* a campaign file (or a map file of the first version): it is checked on the way in, and kept in the library */
      const c = kind === 'a campaign' && cleanCampaign(j.twofoldScenes ? { twofoldCampaign: 2, name: 'From a file', scenes: j.scenes } : j);
      if (!c) return fileTrouble(box, kind, 'a campaign');
      try {
        const entry = await campaignFromFile(c);
        if (entry) create('director', 'prep', entry);
      } catch (e) {
        sayIn(box, `That campaign could not be kept on this device: ${e.message}`);
      }
    },
  });
  /* two campaigns of one name that read the same (kept the same day) are told apart by the time they were kept (to the
   * second when it was the same minute) */
  const twin = (c, when) => all.some((o) => o !== c && o.name === c.name && aboutCampaign(o, when) === aboutCampaign(c, when)),
    about = (c) => aboutCampaign(c, !twin(c, true) ? true : twin(c, 'time') ? 'secs' : 'time');
  const rows = all.map((c) =>
    h(
      'div',
      { class: 'row myroom' },
      h('b', { title: c.name }, c.name, h('small', { class: 'dim' }, about(c))),
      h(
        'button',
        { title: `Prepare “${c.name}”: its scenes, hero and title screen, as you left them`, onclick: () => create('director', 'prep', c) },
        'Prepare',
      ),
    ),
  );
  box.replaceChildren(
    h(
      'button',
      { id: 'prepNew', class: 'primary', title: 'Start from an empty stage', onclick: () => create('director', 'prep') },
      '＋ New campaign',
    ),
    h('h4', {}, all.length ? 'Go on preparing' : 'No campaigns on this device yet'),
    ...homeList(rows, 'a campaign'),
    h('button', { title: 'Prepare a campaign saved as a file', onclick: () => file.click() }, 'Open a file…'),
    file,
  );
  showBox(box);
}
/** A story code out of what was typed or pasted: spaces gone, an invite link ("…/#FRVYU") reduced to its code. */
function codeOf(text) {
  const t = String(text || ''),
    link = t.match(/#([a-z]{5})(?![a-z])/i);
  return (link ? link[1] : t).replace(/\s+/g, '').toUpperCase();
}
async function join(c, quiet) {
  c = codeOf(c);
  if (!/^[A-Z]{5}$/.test(c)) {
    homeError('Enter the 5-letter story code');
    return;
  }
  errEl.textContent = '';
  try {
    await initKept();
    const { role } = await api(`/api/rooms/${c}/join`, { token: app.token, name: myName() });
    /* both seats are taken: told before going in, unless the invite has said so already (nothing is kept of a watcher
     * who goes back) */
    if (
      role === 'spectator' &&
      !quiet &&
      watchTold !== c &&
      !(await ask('Both seats of this story are taken. Watch it instead?', { yes: 'Watch', no: 'Back' }))
    )
      return;
    enter(c);
  } catch (e) {
    const msg = e.status === 404 ? 'No story with that code' : e.message;
    if (quiet) leave(msg);
    else homeError(msg);
  }
}

/**
 * A new story from a campaign kept on this device (Save / Load, in a story): 'prep' (prepare it), 'test' (prepare it,
 * tested from the start), 'pair' / 'hotseat' / 'bot' (play it: with a Player, both sides here, the computer as the hero).
 * `type`: the kind of story when the campaign does not say.
 */
export function startCampaign(entry, how, type) {
  const prep = how === 'prep' || how === 'test';
  return create('director', prep ? 'prep' : how, entry, { type: entry.type || type, test: how === 'test' });
}
/** A saved game goes on in a new story (Save / Load, in a story). */
export const continueSave = (save, mode) => resume(save, mode);

/* ---- a saved game: a new story takes it up where it was left (see server/rooms.js snapshot) ---- */
async function resume(game, mode) {
  errEl.textContent = '';
  try {
    await initKept();
    const save = typeof game === 'function' ? await game() : game; // a game kept on this device gets its pictures back first
    const type = (save.rules && save.rules.type) || 'free';
    enter((await api('/api/rooms', { token: app.token, name: myName(), role: 'director', mode, type, restore: save })).code);
  } catch (e) {
    homeError(e.message);
  }
}
const MODE_NAMES = { prep: 'preparing a campaign', test: 'a campaign being tested', direct: 'a story', rpg: 'Dungeon' };
/** The stories of this browser still open on the server (the ones it is in), newest first. Gone ones are forgotten. */
async function openStories() {
  const got = await Promise.all(
    known().map((c) =>
      fetch(`/api/rooms/${c}/summary?token=${encodeURIComponent(app.token)}`)
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ),
  );
  return got.filter((x) => x && x.you !== 'spectator').sort((a, b) => b.updatedAt - a.updatedAt);
}
const KIND_NAMES = { free: 'Free play', adventure: 'Adventure', rpg: 'Dungeon' },
  AUTO_NAME = /^New campaign, \d{1,2} [A-Z][a-z]{2}$/; // the name a campaign gets until it is given one (shared/campaign.js campName)
/** How a story still open is called in the list: a preparation by its campaign; a story by its title screen, else the
 * campaign it was started from, else what kind of story it is and who plays it. */
function storyName(x) {
  if (x.mode === 'prep' || x.mode === 'test') return `“${x.name || x.title}”`;
  if (x.story || x.name === undefined) return x.story || x.title || 'A story without a title';
  if (x.name && !AUTO_NAME.test(x.name)) return x.name;
  const who =
    x.how === 'both'
      ? ' — both sides'
      : x.how === 'solo'
        ? ' — on your own'
        : x.other
          ? ` with ${x.other}`
          : ` — no ${x.you === 'player' ? 'Director' : 'Player'} yet`;
  return (KIND_NAMES[x.kind] || 'A story') + who;
}
/** Continue: the stories still open, the games saved on this device, a save file. */
async function savedGames() {
  await initKept();
  const box = $('#savedGames'),
    all = kept.games.all(),
    games = all.filter((g) => !g.auto),
    auto = all.filter((g) => g.auto), // games being played, kept by themselves after every turn
    open = await openStories();
  const row = (name, at, save, forget) =>
    h(
      'div',
      { class: 'row' },
      h('b', { title: name }, name, h('small', { class: 'dim' }, at ? '  ' + whole(day(at)) : '')),
      h(
        'span',
        { class: 'rowbtns' }, // (together: beside the name, or under it on a narrow screen)
        h('button', { title: 'Your Player joins with the link', onclick: () => resume(save, 'pair') }, 'As Director'),
        h('button', { title: 'You take every turn yourself', onclick: () => resume(save, 'hotseat') }, 'Both sides'),
        forget &&
          h(
            'button',
            {
              class: 'danger',
              title: 'Forget this saved game',
              onclick: async () => {
                if (!(await ask(`Forget “${name}”? It is deleted from this device.`, { yes: 'Forget it', danger: true }))) return;
                await forget();
                savedGames();
              },
            },
            '✕',
          ),
      ),
    );
  const file = h('input', {
    type: 'file',
    accept: '.json,application/json',
    hidden: true,
    onchange: async () => {
      const save = await readJson(file),
        kind = fileKind(save);
      file.value = '';
      if (!save || save.twofoldSave !== 1) return fileTrouble(box, kind, 'a saved game');
      box.replaceChildren(row(save.name || 'Saved game', save.at, save), h('small', { class: 'dim' }, 'How do you want to go on?'));
    },
  });
  const story = (x) =>
    h(
      'div',
      { class: 'row', 'data-code': x.code },
      h(
        'b',
        { title: storyName(x) },
        storyName(x),
        h(
          'small',
          { class: 'dim' },
          '  ' +
            [x.code, MODE_NAMES[x.mode], x.ended ? 'the end' : x.mode === 'direct' && x.turn ? whole(`turn ${x.turn}`) : '', whole(day(x.updatedAt))]
              .filter(Boolean)
              .join(' · '),
        ),
      ),
      h('button', { class: 'primary', title: 'Back into this story', onclick: () => join(x.code) }, 'Continue'),
    );
  const forgetIt = (g) => () => kept.games.remove(g.id);
  box.replaceChildren(
    ...(open.length ? [h('h4', {}, 'Stories still open'), ...homeList(open.map(story), 'a story')] : []),
    ...(auto.length
      ? [
          h('h4', {}, 'Kept by themselves'),
          ...homeList(
            auto.map((g) => row(`${g.name} — turn ${g.turn || 0}`, g.at, () => savedGame(g), forgetIt(g))),
            'a game',
          ),
        ]
      : []),
    ...(open.length || auto.length ? [h('h4', {}, 'Saved games')] : []),
    ...(games.length
      ? homeList(
          games.map((g) => row(g.name, g.at, () => savedGame(g), forgetIt(g))),
          'a saved game',
        )
      : [h('small', { class: 'dim' }, 'No saved games on this device.')]),
    h('button', { onclick: () => file.click() }, 'Load a save file…'),
    file,
  );
  showBox(box);
}

/** Back up / restore: everything this device keeps in one file, and that file brought back. */
const LAST_BACKUP = 'tf.lastBackup';
const things = (n) => `${n} ${n === 1 ? 'thing' : 'things'}`;
async function backupBox() {
  await initKept();
  const box = $('#backupBox'),
    last = Number(localStorage.getItem(LAST_BACKUP)) || 0,
    count = Object.values(kept).reduce((n, l) => n + l.all().length, 0);
  const file = h('input', {
    type: 'file',
    id: 'restoreFile',
    accept: '.json,application/json',
    hidden: true,
    onchange: async () => {
      const b = await readJson(file),
        n = backupCount(b);
      file.value = '';
      if (n == null) return fileTrouble(box, fileKind(b), 'a backup of everything');
      if (
        !(await ask(
          `Bring back this backup of ${whole(day(b.at))} (${things(n)})? Nothing on this device is deleted or replaced: only what is missing is added.`,
          { yes: 'Bring it back' },
        ))
      )
        return;
      const got = await restoreAll(b, { settings: true });
      if (got.failed) return sayIn(box, 'This device could not keep all of it — it may be full. What could be kept is kept.');
      toast(
        got.added
          ? `${things(got.added)} brought back${got.had ? ` (${got.had} were here already)` : ''}`
          : 'Everything in that backup is on this device already',
      );
      if (got.settings) return void setTimeout(() => location.reload(), 1200); // back into the stories still open: the page starts again
      campaignChoice();
      backupBox();
    },
  });
  box.replaceChildren(
    h(
      'small',
      { class: 'dim' },
      'Your campaigns, rooms, cast, places, saved games, characters and drawings live in this browser. Clearing its “cookies and site data” deletes them. A backup file — or a copy on the server, below — brings them all back. Keep the file somewhere safe, and do not share it: it also holds your seat in the stories still open.',
    ),
    h('p', { id: 'backupLast', class: 'small' }, `${things(count)} on this device · ${last ? 'last backup ' + whole(day(last)) : 'never backed up'}`),
    h(
      'button',
      {
        id: 'backupSave',
        class: 'primary',
        onclick: async () => {
          const b = await backupAll(),
            d = new Date(b.at),
            stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
          download(`Teller and Told backup ${stamp}.twofold-backup.json`, b);
          localStorage.setItem(LAST_BACKUP, String(b.at));
          toast(`Backup saved: ${things(backupCount(b))}`);
          backupBox();
        },
      },
      'Back up everything to a file',
    ),
    h('button', { id: 'backupLoad', onclick: () => file.click() }, 'Restore from a backup file…'),
    file,
    h('h4', {}, 'A copy on the server'),
    ...(await safeRows(box)).filter(Boolean),
  );
  showBox(box);
}
/** The copy on the server (core/safe.js): asked for, or brought back with its code; once kept, how it stands. */
async function safeRows(box) {
  const code = safeCode(),
    st = safeStatus(),
    back = (got) => {
      if (got.failed) return sayIn(box, 'This device could not keep all of it — it may be full. What could be kept is kept.');
      toast(got.added ? `${things(got.added)} brought back` : 'Everything in that copy is on this device already');
      if (got.settings) return void setTimeout(() => location.reload(), 1200);
      campaignChoice();
      backupBox();
    };
  if (!code) {
    const input = h('input', {
      id: 'safeCodeIn',
      placeholder: 'Recovery code',
      autocomplete: 'off',
      autocapitalize: 'characters',
      spellcheck: 'false',
      'aria-label': 'Recovery code',
      maxlength: 24,
    });
    const link = async () => {
      if (input.value.replace(/[^A-Za-z0-9]/g, '').length !== 16) return sayIn(box, 'A recovery code is 16 letters and digits: XXXX-XXXX-XXXX-XXXX');
      try {
        back(await safeLink(input.value));
      } catch (e) {
        sayIn(
          box,
          e.status === 404 ? 'The server keeps no copy under that code — check it letter by letter' : 'The server could not be reached: ' + e.message,
        );
      }
    };
    input.addEventListener('keydown', (e) => e.key === 'Enter' && link());
    return [
      h(
        'small',
        { class: 'dim' },
        'Safer still: the game’s server keeps a copy of everything, and every change is copied by itself. You get a recovery code; with it any browser brings your library back, even after this one was cleared.',
      ),
      h(
        'button',
        {
          id: 'safeStart',
          class: 'primary',
          onclick: async () => {
            try {
              await safeStart();
              backupBox();
            } catch (e) {
              sayIn(box, 'The server could not keep a copy: ' + e.message);
            }
          },
        },
        'Keep a copy on the server',
      ),
      h('div', { class: 'row' }, input, h('button', { id: 'safeLink', onclick: link }, 'Bring back with a code')),
    ];
  }
  const earlier = await safeEarlier().catch(() => []),
    pick = h('select', { id: 'safeEarlier', 'aria-label': 'An earlier copy' }, ...earlier.map((t) => h('option', { value: t }, whole(day(t)))));
  const line = {
    saving: 'Copying to the server…',
    saved: 'Everything is copied to the server',
    failed: `The server could not be reached (${st.why}) — it is tried again at the next change`,
    ahead: 'The server holds your things and this browser holds none',
    off: 'Waiting to copy',
  }[st.state];
  return [
    h('p', { id: 'safeState', class: 'small' }, line),
    st.state === 'ahead' &&
      h(
        'button',
        { id: 'safeFetch', class: 'primary', onclick: async () => back(await safeLink(code).catch(() => ({ failed: true }))) },
        'Bring them back',
      ),
    h(
      'p',
      { class: 'small' },
      'Your recovery code: ',
      h('b', { id: 'safeCode', class: 'safecode' }, code),
      ' ',
      h(
        'button',
        {
          id: 'safeCopy',
          onclick: () =>
            navigator.clipboard
              .writeText(code)
              .then(() => toast('The code is copied'))
              .catch(() => toast('Could not copy — write it down')),
        },
        'Copy',
      ),
    ),
    h(
      'small',
      { class: 'dim' },
      'Write it down, or keep it somewhere outside this browser. Whoever has it can read your library and take your seat in your stories: do not share it.',
    ),
    earlier.length > 0 &&
      h(
        'div',
        { class: 'row' },
        h('span', { class: 'dim small' }, 'An earlier copy'),
        pick,
        h(
          'button',
          {
            id: 'safeBack',
            title: 'What that copy holds and this device lacks is added; nothing is replaced',
            onclick: async () => back(await safeBack(Number(pick.value)).catch(() => ({ failed: true }))),
          },
          'Bring back',
        ),
      ),
    h(
      'button',
      {
        id: 'safeStop',
        class: 'danger',
        onclick: async () => {
          if (
            !(await ask('Stop keeping a copy on the server? The copy there is deleted; what is on this device stays.', {
              yes: 'Stop and delete',
              danger: true,
            }))
          )
            return;
          await safeStop(true);
          backupBox();
        },
      },
      'Stop keeping a copy',
    ),
  ];
}
/* the box shows how the copy stands while it is open */
onSafeChange(() => !$('#backupBox').hidden && $('#safeState') && backupBox());

export function boot() {
  const c = location.hash.slice(1).toUpperCase();
  if (!/^[A-Z]{5}$/.test(c)) return;
  if (c === app.code) return;
  if (known().includes(c)) return void join(c, true); // returning to my own story: straight back in
  codeEl.value = c;
  $('#newBtns').hidden = $('#typePick').hidden = true; // (the story has its kind already)
  const inv = $('#invite');
  inv.hidden = false;
  inv.textContent = `You've been invited to story ${c}. Enter your name and tap Join.`;
  $('#joinBtn').classList.add('primary');
  watchOnlyNote(c);
}
/** The code of the story whose invite has said that whoever joins it watches (Join then asks nothing more). */
let watchTold = '';
/** The invite says so when the story has no side left to take: whoever joins it watches. */
async function watchOnlyNote(c) {
  const s = await fetch(`/api/rooms/${c}/summary?token=${encodeURIComponent(app.token)}`)
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
  if (!s || s.open || s.you !== 'spectator' || codeEl.value !== c || $('#invite').hidden) return;
  const what =
    s.mode === 'prep' || s.mode === 'test'
      ? 'is a campaign being prepared — you can watch it being made'
      : s.how === 'both'
        ? 'is played by one person on both sides — you can watch it'
        : s.how === 'solo'
          ? 'is played against the computer — you can watch it'
          : 'has its Director and its Player — you can watch it';
  $('#invite').textContent = `Story ${c} ${what}. Tap Join to watch.`;
  watchTold = c;
}

/** The start screen comes alive: its buttons, the name kept from last time, spooky music. */
export function initHome() {
  nameEl.value = localStorage.getItem('tf.name') || '';
  const homeDefault = Object.fromEntries([...document.querySelectorAll('#newBtns button')].map((b) => [b.id, b.innerHTML]));
  for (const b of document.querySelectorAll('#typePick button')) b.onclick = () => pickType(b, homeDefault);
  /* the stories I direct may start from a campaign (chosen under "Start with"); the Player's starts never do */
  $('#newDirector').onclick = () => create('director', 'pair', chosen());
  $('#newPlayer').onclick = () => create('player', 'pair');
  $('#soloPlayer').onclick = () => create('player', 'bot');
  $('#soloDirector').onclick = () => create('director', 'bot', chosen());
  $('#hotseat').onclick = () => create('director', 'hotseat', chosen());
  $('#prepCampaign').onclick = () => ($('#prepChoose').hidden ? prepChooser() : ($('#prepChoose').hidden = true));
  $('#startWith').onchange = () => {
    const c = chosen(),
      b = c && document.querySelector(`#typePick button[data-type="${c.type}"]`);
    if (b && !b.classList.contains('on')) b.click(); // a campaign is played as the kind of story it was prepared as
    startNote();
  };
  initKept().then(campaignChoice);
  $('#continueGame').onclick = () => ($('#savedGames').hidden ? savedGames() : ($('#savedGames').hidden = true));
  $('#backupBtn').onclick = () => ($('#backupBox').hidden ? backupBox() : ($('#backupBox').hidden = true));
  $('#joinBtn').onclick = () => join(codeEl.value);
  /* a code pasted with a space, or a whole invite link, becomes the code (as long as a code, as typing allows) */
  codeEl.addEventListener('input', () => {
    const c = codeOf(codeEl.value).slice(0, 5);
    if (c !== codeEl.value.toUpperCase()) codeEl.value = c;
  });
  codeEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') join(codeEl.value);
  });
  window.addEventListener('hashchange', boot);
  /* the start screen: spooky music, a pixel scene, the odd clap of thunder */
  audio.setMood(HOME_MOOD);
  $('#homeSound').textContent = audio.icon;
  $('#homeSound').onclick = (e) => {
    e.currentTarget.textContent = audio.cycle();
  };
}
