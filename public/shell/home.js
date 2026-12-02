/* The start screen: choose what to play, start or join a story, and come back here when leaving one. */
import { h, $, day, toast } from '../core/dom.js';
import { remember, known, app, resetSession } from '../core/state.js';
import { closeAll } from '../core/overlay.js';
import { connect, api } from '../core/net.js';
import { audio } from '../core/audio.js';
import { kept, initKept, savedGame, getPictures, syncWith, campaignEntry } from '../core/kept.js';
import { ask } from '../core/ask.js';
import { keepCampaignFile } from '../story/library.js';
import { cleanCampaign } from '../shared/campaign.js';
import { clearCuts } from '../story/cuts.js';
import { flushDraft } from '../story/draft.js';
import { leaveAutosave, sameContent } from '../story/autosave.js';
import { closeStory } from '../story/viewer.js';
import { stopDungeon } from './modes.js';
import { closeSaveLoad } from '../build/saveload.js';
import { closeOverview } from '../build/overview.js';

const nameEl = $('#name'),
  codeEl = $('#joinCode'),
  errEl = $('#homeErr');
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
  $('#home').hidden = false;
  $('#invite').hidden = true;
  $('#newBtns').hidden = false;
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
/** Pick the kind of story: the start buttons change their words to match. */
function pickType(b, homeDefault) {
  storyType = b.dataset.type;
  for (const o of document.querySelectorAll('#typePick button')) o.classList.toggle('on', o === b);
  $('#prepCampaign').hidden = storyType === 'rpg'; // a castle is built in Dungeon mode itself
  if (storyType === 'rpg') $('#prepChoose').hidden = true;
  $('#startRow').hidden = storyType === 'rpg' || !kept.campaigns.all().length;
  for (const o of document.querySelectorAll('#newBtns button')) {
    const l = (HOME_LABELS[storyType] || {})[o.id];
    if (l) o.replaceChildren(l[0], h('small', {}, l[1]));
    else o.innerHTML = homeDefault[o.id];
  }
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
    errEl.textContent = e.message;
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
/** "12 scenes · title screen · Adventure · 2 Dec" (when: with the day it was last saved) */
function aboutCampaign(c, when) {
  const n = (c.scenes || []).length,
    title = c.info && (c.info.title || c.info.text || c.info.image);
  return [`${n} scene${n === 1 ? '' : 's'}`, title && 'title screen', TYPE_NAMES[c.type], when && c.at && day(c.at)].filter(Boolean).join(' · ');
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
      try {
        const j = JSON.parse(await file.files[0].text());
        /* a campaign file (or a map file of the first version): it is checked on the way in, and kept in the library */
        const c = cleanCampaign(j && j.twofoldScenes ? { twofoldCampaign: 2, name: file.files[0].name.replace(/\..*$/, ''), scenes: j.scenes } : j);
        if (!c) throw new Error('That is not a campaign');
        const entry = await campaignFromFile(c);
        if (entry) create('director', 'prep', entry);
      } catch (e) {
        errEl.textContent = 'Could not read that file: ' + e.message;
      }
      file.value = '';
    },
  });
  box.replaceChildren(
    h(
      'button',
      { id: 'prepNew', class: 'primary', title: 'Start from an empty stage', onclick: () => create('director', 'prep') },
      '＋ New campaign',
    ),
    h('h4', {}, all.length ? 'Go on preparing' : 'No campaigns on this device yet'),
    ...all.map((c) =>
      h(
        'div',
        { class: 'row myroom' },
        h('b', { title: c.name }, c.name, h('small', { class: 'dim' }, aboutCampaign(c, true))),
        h(
          'button',
          { title: `Prepare “${c.name}”: its scenes, hero and title screen, as you left them`, onclick: () => create('director', 'prep', c) },
          'Prepare',
        ),
      ),
    ),
    h('button', { title: 'Prepare a campaign saved as a file', onclick: () => file.click() }, 'Open a file…'),
    file,
  );
  box.hidden = false;
}
async function join(c, quiet) {
  c = (c || '').trim().toUpperCase();
  if (!/^[A-Z]{5}$/.test(c)) {
    errEl.textContent = 'Enter the 5-letter story code';
    return;
  }
  errEl.textContent = '';
  try {
    await initKept();
    await api(`/api/rooms/${c}/join`, { token: app.token, name: myName() });
    enter(c);
  } catch (e) {
    errEl.textContent = e.status === 404 ? 'No story with that code' : e.message;
    if (quiet) leave(errEl.textContent);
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
    errEl.textContent = e.message;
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
      h('b', { title: name }, name, h('small', { class: 'dim' }, at ? '  ' + new Date(at).toLocaleDateString() : '')),
      h('button', { title: 'Your Player joins with the link', onclick: () => resume(save, 'pair') }, 'As Director'),
      h('button', { title: 'You take every turn yourself', onclick: () => resume(save, 'hotseat') }, 'Both sides'),
      forget &&
        h(
          'button',
          {
            title: 'Forget this saved game',
            onclick: () => {
              if (!confirm(`Forget “${name}”?`)) return;
              forget();
              savedGames();
            },
          },
          '✕',
        ),
    );
  const file = h('input', {
    type: 'file',
    accept: '.json,application/json',
    hidden: true,
    onchange: async () => {
      try {
        const save = JSON.parse(await file.files[0].text());
        if (!save || save.twofoldSave !== 1) throw new Error('That is not a saved game');
        box.replaceChildren(row(save.name || 'Saved game', save.at, save), h('small', { class: 'dim' }, 'How do you want to go on?'));
      } catch (e) {
        errEl.textContent = 'Could not read that file: ' + e.message;
      }
    },
  });
  const story = (x) =>
    h(
      'div',
      { class: 'row', 'data-code': x.code },
      h(
        'b',
        { title: x.title || x.code },
        x.title || 'A story without a title',
        h(
          'small',
          { class: 'dim' },
          '  ' +
            [x.code, MODE_NAMES[x.mode], x.ended ? 'the end' : x.mode === 'direct' && x.turn ? `turn ${x.turn}` : '', day(x.updatedAt)]
              .filter(Boolean)
              .join(' · '),
        ),
      ),
      h('button', { class: 'primary', title: 'Back into this story', onclick: () => join(x.code) }, 'Continue'),
    );
  const forgetIt = (g) => () => kept.games.remove(g.id);
  box.replaceChildren(
    ...(open.length ? [h('h4', {}, 'Stories still open'), ...open.map(story)] : []),
    ...(auto.length
      ? [h('h4', {}, 'Kept by themselves'), ...auto.map((g) => row(`${g.name} — turn ${g.turn || 0}`, g.at, () => savedGame(g), forgetIt(g)))]
      : []),
    ...(open.length || auto.length ? [h('h4', {}, 'Saved games')] : []),
    ...(games.length
      ? games.map((g) =>
          row(
            g.name,
            g.at,
            () => savedGame(g),
            () => kept.games.remove(g.id),
          ),
        )
      : [h('small', { class: 'dim' }, 'No saved games on this device.')]),
    h('button', { onclick: () => file.click() }, 'Load a save file…'),
    file,
  );
  box.hidden = false;
}

export function boot() {
  const c = location.hash.slice(1).toUpperCase();
  if (!/^[A-Z]{5}$/.test(c)) return;
  if (c === app.code) return;
  if (known().includes(c)) return void join(c, true); // returning to my own story: straight back in
  codeEl.value = c;
  $('#newBtns').hidden = true;
  const inv = $('#invite');
  inv.hidden = false;
  inv.textContent = `You've been invited to story ${c}. Enter your name and tap Join.`;
  $('#joinBtn').classList.add('primary');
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
  $('#joinBtn').onclick = () => join(codeEl.value);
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
