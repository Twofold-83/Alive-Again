/* What the Director's menu can do to the turn: the bridge between the question tree (guided.js, screens/)
 * and the draft. Also going to scenes from the map, opening Build scene, and making custom art. */
import { isDoll } from '../core/dolls.js';
import { openDollMaker } from '../build/dollmaker.js';
import { loadImage } from '../build/overlay.js';
import { normScene, newEntity, freeSpot, endStep, withNewIds, HERO_ASSET, MAX_ENTITIES } from '../shared/scene-model.js';
import { assetName } from '../core/catalog.js';
import { rid, toast, $, clone, clamp, h, download } from '../core/dom.js';
import { dropTrack, trackEnd, autoTrack } from './tracks.js';
import { audio } from '../core/audio.js';
import { pen, mods, hero, directing, app, isPrep } from '../core/state.js';
import { act, send } from '../core/net.js';
import { kept, workingOn, workOn, getPictures } from '../core/kept.js';
import { campaignOf, heroFrom } from '../shared/campaign.js';
import { uid } from '../shared/clean.js';
import { keepCampaign, keepGame } from './library.js';
import { saveCloseups } from './closeup-ui.js';
import { canUndo, undo, changed, changedQuiet, rebuild, saveDraft, restartDraft } from './draft.js';
import { stepEmpty, nextStep, resetStep, clearSteps, gotoStep, finalScene } from './steps.js';
import { previewCut, testPlay } from './turn.js';
import { shareLink } from '../shell/invite.js';
import { setRules, typeCard } from './rules-ui.js';
import { redraw, invalidate } from './redraw.js';
import { openStory } from './viewer.js';
import { leave } from '../shell/home.js';

import { openMap } from '../build/map.js';
import { resetGuided, guidedStart, guidedPick } from './guided.js';

const IDEAS = [
  'A stranger arrives who knows the hero’s name.',
  'Something on stage is not what it seems.',
  'The lights go out. When they return, one thing is missing.',
  'A character reveals they have been lying.',
  'A letter arrives. It is addressed to the hero.',
  'The weather turns, and with it the mood.',
  'An old friend appears — changed.',
  'A door that was locked is now open.',
  'Someone offers a deal that is too good.',
  'The ground shakes. Time is running out.',
  'A small animal leads the way somewhere unexpected.',
  'The hero finds an object from their own past.',
  'Two characters want opposite things from the hero.',
  'It was all a stage set. What is behind it?',
  'A countdown begins. Nobody says what happens at zero.',
];
/** Something goes into the Player's inventory: { asset, name, weapon }. Returns the new item; nothing (and a word why) when there is no room. */
function giveItem(x) {
  if (app.draft.sheet.inv.length >= 24) return void toast('The inventory is full');
  const it = { id: rid(), asset: x.asset, name: x.name || assetName(x.asset), weapon: x.weapon || null, eq: '' };
  app.draft.sheet.inv.push(it);
  return it;
}
/** A thing on the stage goes into the Player's inventory, and off the stage. */
function giveToPlayer(e) {
  if (!giveItem(e)) return false;
  removeEntity(e);
  return true;
}
/* The title screen is sent a moment after the typing stops; until the server has it, this is what it says. */
let infoWait = 0,
  infoNow = null;
function setInfo(info, later) {
  infoNow = info;
  app.S.info = info;
  clearTimeout(infoWait);
  const go = () =>
    send('settings', { info }).finally(() => {
      if (infoNow === info) infoNow = null;
    });
  if (later) infoWait = setTimeout(go, 500);
  else go();
}
export function removeEntity(e) {
  app.draft.entities = app.draft.entities.filter((x) => x !== e);
  dropTrack(e.id);
  if (app.draft.heroId === e.id) app.draft.heroId = null;
  if (app.draft.target === e.id) app.draft.target = null;
  if (app.selId === e.id) app.selId = null;
}
export const guidedCtx = {
  get draft() {
    return app.draft;
  },
  get S() {
    return app.S;
  },
  get code() {
    return app.code;
  },
  pen,
  map: () => showMap(),
  closeups: () => (app.S.closeups ||= []),
  saveCloseups: () => saveCloseups(),
  label: (asset) => assetName(asset),
  saveGame,
  get campaign() {
    return campaign; // preparing a campaign: save, save as, load
  },
  testPlay,
  useScene,
  travelTo: (id) => travelTo(id),
  rid,
  select(id) {
    app.selId = id || null;
  },
  nextStep,
  resetStep,
  clearSteps,
  gotoStep,
  stepEmpty,
  canUndo,
  undo,
  cutting: () => !!app.cut,
  preview: () => previewCut(),
  mods: () => mods(),
  trackEnd: (id) => trackEnd(id),
  dropTrack: (id) => dropTrack(id),
  toast,
  act,
  /** an action whose refusal the toast tells */
  send,
  audio,
  rebuild: () => rebuild(),
  /** Only the panel is drawn again: what it shows changed, not the turn. */
  redraw: () => redraw('panel'),
  changed: () => changed(),
  changedQuiet: () => changedQuiet(),
  addEntity: (a) => addEntity(a),
  removeEntity: (e) => removeEntity(e),
  giveItem: (x) => giveItem(x),
  giveToPlayer: (e) => giveToPlayer(e),
  autoTrack: (e, st) => autoTrack(e, st),
  maker: (k, f) => maker(k, f),
  randomScene: () => randomScene(),
  typeCard: () => typeCard(),
  setRules: (r) => setRules(r),
  /** The title screen: sent now, or (later) when the typing has stopped for a moment. */
  setInfo: (info, later) => setInfo(info, later),
  /** The title screen as it stands, with what was typed and not yet sent. */
  info: () => infoNow || app.S.info,
  shareLink: () => shareLink(),
  openStory: () => openStory(),
  leave: () => leave(),
  idea: () => toast('' + IDEAS[Math.floor(Math.random() * IDEAS.length)]),
  dollMaker: (e) => showDollMaker(e),
};
/* ---------- the map: scenes kept for this story ---------- */
function blankHero() {
  return newEntity((hero(app.S.scene) || { asset: HERO_ASSET }).asset, { id: 'hero', y: 0.8 });
}
/** Bring a scene from the map on the stage, as part of the current step. The hero stays who they are, with what they hold. */
function useScene(doc) {
  keepPlace(doc.id);
  const src = doc.scene,
    me = hero(app.draft),
    at = src.entities.find((e) => e.id === src.heroId),
    carried = me ? app.draft.entities.filter((e) => e.tie && e.tie.to === me.id) : [],
    cameFrom = app.draft.sceneId;
  Object.assign(app.draft, {
    backdrop: src.backdrop,
    mood: src.mood,
    weather: src.weather,
    dark: src.dark || 0,
    level: clone(src.level),
    drawing: clone(src.drawing || []),
    exits: clone(src.exits || []),
    sceneId: doc.id,
    tracks: [],
    cam: null,
  });
  const ids = new Map(src.entities.map((e) => [e.id, e.id === src.heroId && me ? me.id : rid()])); // ties keep pointing at the right thing
  app.draft.entities = withNewIds(
    clone(src.entities.filter((e) => e.id !== src.heroId && !(me && e.tie && e.tie.to === src.heroId))), // what the hero holds comes from the hero on stage
    ids,
  );
  for (const e of app.draft.entities) e.say = '';
  if (me) {
    const door = cameFrom && app.draft.exits.find((x) => x.to === cameFrom); // arrive at the way back to where they came from
    if (src.start) {
      me.x = src.start.x; // the scene's own starting point comes first
      me.y = src.start.y;
    } else if (door) {
      me.x = clamp(door.x + (door.x < 0.5 ? 0.08 : -0.08), 0.04, 0.96);
      me.y = clamp(door.y + (door.y < 0.3 ? 0.14 : 0.05), 0.1, 1);
    } else if (at) {
      me.x = at.x;
      me.y = at.y;
    }
    app.draft.entities.push(me, ...carried);
  }
  app.selId = null;
  rebuild();
}
/**
 * Saved stage-sets (Story settings): when the story leaves a scene of the map, the scene is kept as it stands —
 * an opened fridge is still open when the story comes back. The hero and what they hold go with the story.
 */
function keepPlace(nextId) {
  const id = app.draft.sceneId;
  if (!app.S.settings.keepSets || !id || id === nextId) return;
  const scenes = clone(app.S.scenes || []),
    doc = scenes.find((s) => s.id === id);
  if (!doc) return;
  const now = stageCopy(),
    me = hero(now);
  if (me && doc.scene) {
    const was = hero(normScene(clone(doc.scene)));
    if (was) Object.assign(me, { x: was.x, y: was.y }); // where the hero stood in the place, not where they left it
  }
  doc.scene = Object.assign(now, { sceneId: id, exits: now.exits, start: now.start });
  putScenes(scenes);
}
/** The Player goes through an exit: bring in the scene behind it with a "Traveling to" moment. */
function travelTo(sceneId) {
  const doc = (app.S.scenes || []).find((d) => d.id === sceneId);
  if (!doc) {
    toast('That exit does not lead to a prepared scene yet — connect it on the map');
    return null;
  }
  useScene(doc);
  app.draft.travel = doc.name;
  app.draft.exit = null;
  rebuild();
  return doc;
}
/** A copy of what is on stage, to keep on the map: the place and its things, without this turn's lines and moments. */
function stageCopy() {
  const scene = endStep(clone(app.draft), {
    did: true,
    roll: true,
    steps: true,
    narration: true,
    choices: true,
    ask: true,
    lines: 'all',
    once: true,
  });
  Object.assign(scene, { cam: null, battle: null });
  delete scene.said;
  delete scene.rollWant;
  return normScene(scene);
}
export function showMap() {
  const can = directing();
  $('#panel').replaceChildren();
  openMap({
    code: app.code,
    names: app.S.names,
    scenes: clone(app.S.scenes || []),
    blankHero,
    toast,
    stage: can ? stageCopy : null,
    sceneId: () => (can ? app.draft.sceneId : app.S.scene.sceneId),
    save: (scenes) => {
      app.S.scenes = clone(scenes);
      return send('saveScenes', { scenes });
    },
    use: can ? useScene : null,
    keepCampaign: keepMapCampaign,
    bringPictures,
    useInfo: can ? (info) => guidedCtx.setInfo({ ...info }) : null,
    hasStoryTitle: () => !!(app.S.info.title || app.S.info.text || app.S.info.image),
    here: can
      ? (id) => {
          app.draft.sceneId = id;
          saveDraft();
        }
      : null,
    closed: () => {
      resetGuided();
      if (directing()) guidedStart(app.draft);
      redraw('panel');
    },
  });
}

/* ---------- preparing a campaign: the map and the stage being worked on, kept on this device under a name ---------- */
/** The stage belongs on the map: its scene there is brought up to date, or it is added as a new one. */
function stageOnMap() {
  const scenes = clone(app.S.scenes || []),
    scene = stageCopy();
  let doc = scenes.find((s) => s.id === app.draft.sceneId);
  if (doc) doc.scene = scene;
  else scenes.push((doc = { id: rid(), name: `Scene ${scenes.length + 1}`, scene }));
  app.draft.sceneId = scene.sceneId = doc.id;
  return scenes;
}
function putScenes(scenes) {
  app.S.scenes = scenes;
  send('saveScenes', { scenes });
}
/** Pictures kept on this device come into this story under their own ids (only those it does not have yet), a few at a
 * time so that no request is large. */
async function bringPictures(ids) {
  const have = new Set((app.S.assets || []).map((a) => a.id)),
    recs = await getPictures(ids.filter((id) => !have.has(id)));
  let batch = [],
    size = 0;
  const go = async () => {
    if (batch.length) await act('assetsPut', { assets: batch }, 3);
    batch = [];
    size = 0;
  };
  for (const r of recs) {
    if (batch.length && size + r.data.length > 1.8e6) await go();
    batch.push(r);
    size += r.data.length + 400;
  }
  await go();
}
/**
 * A campaign kept on this device becomes this story's: its pictures come first, then everything of it — the map, the
 * title screen, rules and settings, close-ups, its hero with the starting sheet — and the stage opens at its start
 * scene. While preparing, this story then works on that campaign.
 */
export async function loadCampaign(entry) {
  try {
    await bringPictures(entry.pics || []);
    const c = { ...entry, twofoldCampaign: 2 };
    delete c.pics;
    const r = await act('campaignLoad', { campaign: c, how: 'replace' }, 3);
    Object.assign(app.S, { scenes: r.scenes, info: r.info, rules: r.rules, settings: r.settings, closeups: r.closeups, camp: r.camp }); // (the new state is on its way)
    app.selId = null;
    restartDraft(r.scene);
    if (isPrep()) workOn(app.code, entry.id);
    rebuild();
    toast(isPrep() ? `Working on “${entry.name}”` : `“${entry.name}” is loaded: the story goes on in its first scene`);
    return true;
  } catch (e) {
    toast(e.message);
    return false;
  }
}

/* A running game, saved to be gone on with another day: kept on this device, or as a file. */
async function saveGame(name, toFile) {
  const { save } = await act('saveGame', { name }, 2);
  if (toFile) {
    download(`${save.name.replace(/[^\w -]+/g, '') || 'twofold'}.twofold.json`, save);
    return toast('The save file is downloading — open it from the start screen, under “Continue a saved game”');
  }
  const ok = await keepGame(save);
  toast(
    ok
      ? `“${save.name}” is saved on this device — continue it from the start screen`
      : 'This device could not keep this game: save it as a file instead',
  );
  return ok;
}
/**
 * The campaign of this story as the library keeps it: everything of it (shared/campaign.js), under this id and name,
 * with these scenes. Its hero: while preparing, the hero on the stage (they are the campaign's); in a played story,
 * the hero the campaign starts with.
 */
function campaignNow(id, name, scenes) {
  const hero = isPrep() && app.draft ? heroFrom(app.draft) : app.S.camp && app.S.camp.hero;
  return campaignOf({ ...app.S, scenes, camp: { ...(app.S.camp || {}), id, name, at: Date.now(), ...(hero ? { hero } : {}) } });
}
/** Keep this story's map as a campaign on this device (the map's own "Save campaign"). */
function keepMapCampaign(name, scenes) {
  return keepCampaign(campaignNow(uid(), name, scenes), 'name');
}

const campaign = {
  current: () => workingOn(app.code),
  all: () => kept.campaigns.all(),
  /** Save over the campaign being worked on; with a name, save as a new one (and work on that from now on). Everything
   * of the campaign is kept — the map with the stage on it, the title screen, the hero, rules and settings, close-ups —
   * with every picture of the story's own that it uses. */
  async save(name) {
    const cur = workingOn(app.code);
    if (!name && !cur) return false;
    const scenes = stageOnMap(),
      c = campaignNow(name ? uid() : cur.id, name || cur.name, clone(scenes));
    putScenes(scenes);
    act('keepStage', { scene: finalScene() }, 3).catch(() => {}); // the story remembers the stage too
    saveDraft();
    const ok = await keepCampaign(c, name ? 'name' : 'id');
    if (ok) workOn(app.code, c.id);
    if (ok) toast(`Campaign “${c.name}” is saved: ${scenes.length} scene${scenes.length === 1 ? '' : 's'}`); // (a refusal says why)
    rebuild();
    return ok;
  },
  /** Work on a saved campaign: everything of it comes into this story, and the stage shows its start scene. */
  load: (c) => loadCampaign(c),
  /** Whether a kept campaign has a title screen of its own. */
  hasTitle: (c) => !!(c && c.info && (c.info.title || c.info.text || c.info.image)),
  forget(c) {
    kept.campaigns.remove(c.id);
    rebuild();
  },
};

/** The character maker, for a new person or (given a paper doll already on stage) to change how that one looks. */
function showDollMaker(edit) {
  const me = hero(app.draft);
  openDollMaker({
    asset: edit && isDoll(edit.asset) ? edit.asset : null,
    pose: edit && edit.pose,
    actions: edit
      ? [
          {
            label: 'Use this look',
            primary: true,
            run: (asset, pose) => {
              edit.asset = asset;
              edit.pose = pose;
              rebuild();
            },
          },
        ]
      : [
          {
            label: 'Put on the stage',
            primary: true,
            run: (asset, pose) => {
              const e = addEntity(asset);
              if (e) {
                e.pose = pose;
                guidedPick(e.id);
                rebuild();
              }
            },
          },
          me && {
            label: 'Make this the Player’s hero',
            run: (asset, pose) => {
              me.asset = asset;
              me.pose = pose;
              rebuild();
            },
          },
        ].filter(Boolean),
  });
}
function addEntity(asset) {
  if (app.draft.entities.length >= MAX_ENTITIES) return void toast('The stage is full');
  const e = newEntity(asset, { id: rid(), ...freeSpot(app.draft, 0.62) }); // on the ground of the backdrop
  app.draft.entities.push(e);
  app.selId = e.id;
  app.selInv = null;
  window.__lastAdded = e.id; // the tests find what was just put on the stage
  return e;
}
async function randomScene() {
  try {
    const { place } = await act('randomScene', {}, 2);
    const me = hero(app.draft);
    app.draft.entities = [...place.entities, ...(me ? [me] : [])];
    Object.assign(app.draft, {
      backdrop: place.backdrop,
      mood: place.mood,
      weather: place.weather,
      card: place.card,
      narration: place.narration,
      tracks: [],
      drawing: [],
    });
    if (me) {
      me.x = 0.3;
      me.y = 0.82;
    }
    app.selId = null;
    rebuild();
    return true;
  } catch (e) {
    toast(e.message);
    return false;
  }
}

/** Upload-or-generate box. Both paths end in a custom asset stored with the story. */
function maker(kind, onAsset) {
  const what = kind === 'backdrop' ? 'backdrop' : 'character or thing';
  const done = (r) => {
    invalidate('panel');
    onAsset(r.asset.id);
  };
  const file = h('input', {
    type: 'file',
    accept: 'image/*',
    hidden: true,
    onchange: async () => {
      if (!file.files[0]) return;
      try {
        const f = file.files[0];
        done(await act('addAsset', { kind, name: f.name.replace(/\.\w+$/, ''), dataUrl: await fileToDataUrl(f, kind) }));
      } catch (e) {
        toast(e.message);
      }
      file.value = '';
    },
  });
  const promptEl = h('input', { placeholder: `Describe a ${what}…`, maxlength: 200, enterkeyhint: 'go' });
  const go = h(
    'button',
    {
      onclick: async () => {
        if (!promptEl.value.trim()) return promptEl.focus();
        go.disabled = true;
        go.textContent = '…';
        try {
          done(await act('generate', { kind, prompt: promptEl.value }));
        } catch (e) {
          toast(e.message);
          go.disabled = false;
          go.textContent = 'Create';
        }
      },
    },
    'Create',
  );
  return h(
    'div',
    { class: 'maker' },
    h('div', { class: 'row' }, promptEl, go),
    h('div', { class: 'row' }, h('button', { class: 'grow', onclick: () => file.click() }, 'Use a photo or image'), file),
    h('p', { class: 'hint' }, 'Created assets stay with this story.'),
  );
}
async function fileToDataUrl(f, kind) {
  const url = URL.createObjectURL(f),
    img = await loadImage(url);
  URL.revokeObjectURL(url);
  if (!img) throw new Error('Could not read that image');
  const c = document.createElement('canvas');
  if (kind === 'backdrop') {
    c.width = 640;
    c.height = 480;
    const s = Math.max(640 / img.width, 480 / img.height);
    c.getContext('2d').drawImage(img, (640 - img.width * s) / 2, (480 - img.height * s) / 2, img.width * s, img.height * s);
    return c.toDataURL('image/jpeg', 0.8);
  }
  const s = Math.min(1, 200 / Math.max(img.width, img.height));
  c.width = Math.max(1, Math.round(img.width * s));
  c.height = Math.max(1, Math.round(img.height * s));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/png');
}
