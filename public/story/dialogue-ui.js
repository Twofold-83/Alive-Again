/*
 * The dialogue box over the stage, in the classic adventure style: who speaks (their face, if a paper doll), the line
 * typed out, then the answers to choose from — and the line as a speech bubble over the speaker, gone with the box.
 *   The Player: a pre-set answer moves on at once (no turn change; what was said goes to the Director with the turn,
 *   like what clickable things answered); "Say something else…", where the Director allows it, sends their own words as
 *   their one action — the turn goes to the Director, who decides where they lead; "Leave" closes it at any time.
 *   The Director: a test-read of a tree from the editor (screens/dialogue.js), exactly as the Player will see it.
 * The trees and the steps of a conversation: shared/dialogue.js.
 */
import { h, toast, clamp, clone } from '../core/dom.js';
import { app, myTurn, directing, playerMode, markPending, settlePending, stage, isHotseat } from '../core/state.js';
import { openOverlay, closeOverlay, overlayOpen } from '../core/overlay.js';
import { send } from '../core/net.js';
import { audio } from '../core/audio.js';
import { glyphNode } from '../core/picture.js';
import { isDoll, dollNode } from '../core/dolls.js';
import { treeOf, nodeOf, stepTalk, speakerOf, freeWords, offered, changeOf, SAY_LEN } from '../shared/dialogue.js';
import { varValue, setVar } from '../shared/campaign.js';
import { isPhone } from '../shell/device.js';
import { changed } from './draft.js';
import { toLibrary } from './autosave.js';
import { submit } from './turn.js';
import { oneAction } from './walk.js';
import { G } from './guided.js';
import { redraw } from './redraw.js';

/** The dialogue trees as this side knows them: all of them for the Director, those of beings they can meet for the Player. */
export const trees = () => (app.S && app.S.dialogue) || [];

let saveT = 0,
  libT = 0;
/** The Director changed a tree: kept with the campaign (a moment later, so typing does not flood) — and, while a story is
 * played, in the campaign in the library too, like every change of the campaign itself (story/autosave.js toLibrary;
 * preparing, the library follows the story's campaign by itself; a test changes nothing there). */
export function saveTrees(now) {
  clearTimeout(saveT);
  clearTimeout(libT);
  libT = setTimeout(() => {
    const copy = clone(app.S.dialogue || []);
    toLibrary((e) => (e.dialogue = copy));
  }, 900);
  const list = (app.S.dialogue ||= []);
  markPending('dialogue', list); // kept over any state that arrives before the server has them
  const push = () =>
    send('dialogue', { list }).finally(() => {
      if (!saveT) settlePending('dialogue', list); // answered, and nothing newer on its way
    });
  if (now) {
    saveT = 0;
    return push();
  }
  saveT = setTimeout(() => {
    saveT = 0;
    push();
  }, 500);
}
/** A change of the trees still waiting for the typing to stop goes now (the turn is about to be handed over). */
export const flushTrees = () => (saveT ? saveTrees(true) : null);

/* ---------- the Player's side of a conversation: each step is in their draft at once, and sent with the turn ---------- */
const MAX_STEPS = 60; // the server takes this many steps of one turn
function take(step) {
  const d = app.draft,
    r = stepTalk(trees(), d, d.talk, step);
  if (!r) return null;
  if ((d.talkLog ||= []).length >= MAX_STEPS) return void toast('Enough said for one turn — end your turn to talk on');
  d.talkLog.push(step);
  d.talk = r.talk;
  return r;
}
/** The Player talks to a being whose reaction opens a tree: the conversation starts at once. */
export function openTalk(e, treeId) {
  if (!take({ t: treeId, open: e.id })) return false;
  e.say = ''; // what it said before is over: from now on the box speaks for it
  app.draft.talkHeard = '';
  app.ui.talkOwn = false;
  return true;
}

/* ---------- the Director's test-read ---------- */
/** Read a tree as the Player will, from its start or from one of its lines. */
export function tryTree(treeId, nodeId) {
  const tree = treeOf(trees(), treeId);
  if (!tree) return;
  G.step.dlgTry = { tree: tree.id, node: nodeId || tree.start, heard: '' };
}
export function stopTry() {
  G.step.dlgTry = null;
}

/* ---------- what the box shows ---------- */
/** { tree, node, talk, scene, mode: 'play' | 'wait' | 'try', heard } — or null when there is no box. */
function current() {
  const S = app.S;
  if (!S || S.ended || app.cut || app.fight || S.scene.battle) return null;
  if (S.you === 'director') {
    if (G.step.dlgTry && G.path[G.path.length - 1] !== 'dialogue') G.step.dlgTry = null; // the test-read belongs to the editor
    const t = directing() && G.step.dlgTry;
    if (!t) return null;
    const tree = treeOf(trees(), t.tree),
      node = nodeOf(tree, t.node);
    return (
      node && { tree, node, talk: { tree: tree.id, node: node.id, with: tree.speaker, said: '' }, scene: app.draft, mode: 'try', heard: t.heard }
    );
  }
  if (S.you !== 'player') return null;
  const mine = myTurn(),
    scene = mine ? app.draft : S.scene,
    talk = scene.talk,
    tree = talk && treeOf(trees(), talk.tree),
    node = nodeOf(tree, talk && talk.node);
  if (!node) return null;
  if (mine && !app.submitting) return { tree, node, talk, scene, mode: 'play', heard: scene.talkHeard || '' };
  const waiting = mine ? !!talk.said : !!freeWords(scene); // only while their own words are with the Director
  return waiting ? { tree, node, talk, scene, mode: 'wait', heard: talk.said } : null;
}

/* the line is typed out once per line shown; the answers come when it is done (a click finishes it) */
const ty = { key: '', text: '', n: 0, start: 0, timer: 0, done: false };
let heardAt = 0; // when the hero said the answer just chosen: the being answers a moment later
const HEARD_MS = (s) => Math.min(2200, 600 + 32 * s.length);
function stopTyping() {
  clearInterval(ty.timer);
  Object.assign(ty, { key: '', timer: 0, done: false });
}
function typeLine(key, text, delay) {
  if (ty.key === key) return;
  clearInterval(ty.timer);
  Object.assign(ty, { key, text, n: 0, start: performance.now() + delay, done: false });
  ty.timer = setInterval(tick, 30);
}
function tick() {
  const el = document.getElementById('talk');
  if (!el) return stopTyping();
  const now = performance.now(),
    n = now < ty.start ? 0 : Math.min(ty.text.length, Math.floor((now - ty.start) / 26) + 1);
  if (n !== ty.n) {
    if (Math.floor(n / 3) !== Math.floor(ty.n / 3)) audio.sfx('talk');
    ty.n = n;
  }
  shown(el);
  if (n >= ty.text.length) finish(el);
}
function finish(el) {
  clearInterval(ty.timer);
  Object.assign(ty, { timer: 0, n: ty.text.length, done: true });
  shown(el);
  if (!el.classList.contains('ready')) {
    el.classList.add('ready');
    const first = el.querySelector('.dlganswers button:not(:disabled)'),
      at = document.activeElement; // typing somewhere else goes on undisturbed
    if (first && !el.classList.contains('try') && (!at || at === document.body || el.contains(at))) first.focus({ preventScroll: true });
  }
}
/** The letters typed so far, in the box and in the bubble; the hero's own words until the being answers. */
function shown(el) {
  const line = el.querySelector('.dlgline'),
    them = el.querySelector('.dlgbubble.them'),
    me = el.querySelector('.dlgbubble.me'),
    text = ty.text.slice(0, ty.n),
    cut = cutAt(ty.text),
    said = ty.text.slice(0, Math.min(ty.n, cut)) + (ty.n > cut ? ' …' : ''), // a long line: its beginning in the bubble, all of it in the box
    waiting = ty.n === 0 && performance.now() < ty.start;
  if (line && line.firstChild.textContent !== text) {
    line.firstChild.textContent = text;
    line.lastChild.textContent = ty.text.slice(ty.n); // the rest keeps its place: the box does not grow as it types
  }
  if (them && them.textContent !== said) them.textContent = said;
  if (them) them.hidden = !text;
  if (me) me.hidden = !waiting;
  place(el);
}

/* a speech bubble keeps to a few lines: a long line shows its first sentences there (the box has all of it) */
const BUBBLE_MAX = 110;
function cutAt(line) {
  if (line.length <= BUBBLE_MAX) return line.length;
  const head = line.slice(0, BUBBLE_MAX),
    m = head.match(/^.*[.!?…](?=\s)/),
    sp = head.lastIndexOf(' ');
  return m && m[0].length >= 24 ? m[0].length : sp > 40 ? sp : BUBBLE_MAX;
}
const bubbleSize = (n) => (n > 100 ? ' xlong' : n > 45 ? ' long' : ''); // as the stage sizes its bubbles

/** Called on every render: puts the box over the stage, keeps it up to date, or takes it away. */
let cueT = 0;
export function renderDialogue() {
  const v = current(),
    cue = !!v && v.mode !== 'try' && !!stage.querySelector('.stinger'); // the "Your turn" cue is on the stage: the box comes after it
  clearTimeout(cueT);
  if (!v || cue) {
    if (overlayOpen('talk')) closeOverlay('talk', 'code');
    if (cue) cueT = setTimeout(renderDialogue, 250);
    return;
  }
  const el = openOverlay('talk', {
    parent: 'stage',
    modal: v.mode !== 'try',
    closeOn: ['turn'],
    class: 'talk ' + v.mode,
    onEscape: () => (v.mode === 'wait' ? null : app.ui.talkOwn ? own(false) : leave(v)),
    onClose: () => (stopTyping(), tilt(0)),
  });
  const sp = speakerOf(v.scene, v.tree, v.talk),
    key = JSON.stringify([
      v.mode,
      v.tree.id,
      v.node,
      v.heard,
      sp && [sp.id, sp.name, sp.asset, sp.feel],
      v.mode === 'play' && [!!app.ui.talkOwn, (app.draft.talkLog || []).length],
      app.S.names,
    ]);
  if (el._key !== key) {
    el._key = key;
    build(el, v, sp);
  }
  el.classList.toggle('ready', ty.done); // the answers come once the line has been said
  place(el);
}

/** Who speaks, as a face: the head of a paper doll, or the thing's picture. */
function face(sp) {
  if (!sp) return null;
  return isDoll(sp.asset) ? dollNode(sp.asset, 'dlgdoll', null, sp.feel) : glyphNode(app.code, sp.asset, '', sp.view, sp.used);
}
const nameOf = (sp, tree) => (sp && sp.name) || tree.name;

/** The bubbles and the box: made once while the box is open, then only their contents change (no flicker). */
function parts(el) {
  if (!el._parts) {
    el._parts = {
      them: h('div', { class: 'bubble dlgbubble them', hidden: true }),
      me: h('div', { class: 'bubble dlgbubble me', hidden: true }),
      box: h('div', { class: 'dlgbox' }),
    };
    el.replaceChildren(el._parts.them, el._parts.me, el._parts.box);
  }
  return el._parts;
}
function build(el, v, sp) {
  const { tree, node, mode } = v,
    S = app.S,
    who = nameOf(sp, tree),
    line = node.line || '…',
    asked = new Set((mode === 'play' ? app.draft.talkLog || [] : []).filter((s) => s.a).map((s) => s.a)),
    owning = mode === 'play' && app.ui.talkOwn,
    offer = node.answers.filter((a) => a.text && onOffer(a, v)), // an answer not written yet is not offered
    fresh = mode !== 'wait' && v.heard && performance.now() - heardAt < HEARD_MS(v.heard);
  el.classList.remove('ready');
  /* a press beside the box (not the click a phone sends after the tap that opened it: no press began here) */
  el.onpointerdown = (ev) => (el._down = ev.target === el);
  el.onclick = (ev) => {
    if (ev.target === el && el._down && mode === 'play') toast('You are talking — choose an answer, or Leave');
    el._down = false;
  };
  const { them, me, box } = parts(el);
  box.onclick = (ev) => ty.timer && !ev.target.closest('button,input') && finish(el); // a click: the whole line at once
  box.replaceChildren(
    h(
      'div',
      { class: 'dlghead' },
      h('span', { class: 'dlgface' }, face(sp)),
      h('b', { class: 'dlgname' }, who),
      mode === 'try' && h('small', { class: 'dlgtag' }, 'Test-read — only you see this'),
      mode !== 'wait' &&
        h(
          'button',
          { id: mode === 'try' ? 'talkTryEnd' : 'talkLeave', class: 'dlgleave', onclick: () => leave(v) },
          mode === 'try' ? 'Close' : 'Leave',
        ),
    ),
    v.heard && h('p', { class: 'dlgheard' }, h('span', {}, mode === 'try' ? 'The Player:' : 'You:'), ` “${v.heard}”`),
    h('p', { class: 'dlgline' }, h('span', {}), h('i', { class: 'dlgrest' }, line)),
    mode === 'wait'
      ? h('p', { class: 'dlgwait' }, `${S.names.director} is deciding how ${who} answers…`)
      : owning
        ? ownField(v)
        : h(
            'ol',
            { class: 'dlganswers' },
            offer.map((a, i) =>
              h(
                'li',
                {},
                h(
                  'button',
                  { 'data-answer': a.id, class: asked.has(a.id) ? 'asked' : '', onclick: () => choose(v, a) },
                  h('span', { class: 'dlgno' }, `${i + 1}.`),
                  h('span', {}, a.text || '…'),
                ),
              ),
            ),
            node.free &&
              h(
                'li',
                {},
                h(
                  'button',
                  { id: 'talkFree', class: 'dlgfree', disabled: mode === 'try', onclick: () => own(true) },
                  h('span', { class: 'dlgno' }, `${offer.length + 1}.`),
                  h('span', {}, mode === 'try' ? 'Say something else… (the Player types it, and you answer)' : 'Say something else…'),
                ),
              ),
          ),
  );
  const heroEnt = v.scene.heroId && v.scene.entities.find((e) => e.id === v.scene.heroId);
  them.className = 'bubble dlgbubble them' + bubbleSize(cutAt(line));
  me.className = 'bubble dlgbubble me' + bubbleSize(cutAt(v.heard));
  them.dataset.for = sp ? sp.id : '';
  me.dataset.for = heroEnt ? heroEnt.id : '';
  me.textContent = v.heard.slice(0, cutAt(v.heard)) + (cutAt(v.heard) < v.heard.length ? ' …' : '');
  if (mode === 'wait') {
    stopTyping();
    Object.assign(ty, { key: '', text: line, n: line.length, start: 0, done: true });
    el.classList.add('ready');
    shown(el);
    el.querySelector('.dlgbubble.them').hidden = true; // what they said last; the hero's own words are the bubble now
    el.querySelector('.dlgbubble.me').hidden = !heroEnt;
    return;
  }
  typeLine(`${tree.id}|${node.id}|${line}|${mode}`, line, fresh ? HEARD_MS(v.heard) - (performance.now() - heardAt) : 120);
  if (ty.n >= ty.text.length) finish(el);
  else shown(el);
  if (owning) requestAnimationFrame(() => el.querySelector('#talkSay') && el.querySelector('#talkSay').focus({ preventScroll: true }));
}

/** The Player is sent only the answers on offer; the Director's test-read asks the campaign's variables. */
function onOffer(a, v) {
  if (v.mode !== 'try') return true;
  const defs = (app.S.camp && app.S.camp.vars) || [];
  return offered(a, defs, (id) => varValue(v.scene, id, defs));
}
/** Their own words: a field, Say it, Back to the answers. */
function ownField(v) {
  const say = () => sendOwn(v);
  return h(
    'div',
    { class: 'dlgown' },
    h('input', {
      id: 'talkSay',
      maxlength: SAY_LEN,
      placeholder: 'What do you say?',
      enterkeyhint: 'send',
      value: app.ui.talkText || '',
      oninput: (ev) => (app.ui.talkText = ev.target.value),
      onkeydown: (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          say();
        }
      },
    }),
    h(
      'div',
      { class: 'row' },
      h('button', { id: 'talkSend', class: 'primary grow', onclick: say }, 'Say it ▶'),
      h('button', { onclick: () => own(false) }, 'Back'),
    ),
    h(
      'small',
      { class: 'dim' },
      isHotseat() // one person on both sides
        ? 'This is your action for the turn: you decide where it leads on your Director’s turn.'
        : `This is your action for the turn: ${app.S.names.director} decides where it leads.`,
    ),
  );
}
function own(on) {
  app.ui.talkOwn = on;
  renderDialogue();
}

/** A pre-set answer: said at once, and the being answers with the line it leads to (or the conversation ends). */
function choose(v, a) {
  if (v.mode === 'try') {
    const t = G.step.dlgTry;
    if (!t) return;
    if (nodeOf(v.tree, a.to)) Object.assign(t, { node: a.to, heard: a.text });
    else G.step.dlgTry = null; // it ends the conversation
    heardAt = performance.now();
    audio.sfx('pop');
    return redraw('panel'); // the editor shows where the reading is
  }
  if (v.mode !== 'play' || !take({ t: v.tree.id, n: v.node.id, a: a.id })) return;
  /* it changes a variable the Player is shown ("Gold 5"): shown at once (the server makes the same change with the turn) */
  const defs = app.S.varsShown || [],
    change = a.set && changeOf(a, defs, (id) => varValue(app.draft, id, defs));
  if (change) setVar(app.draft, change[0], change[1], defs);
  app.draft.talkHeard = a.text;
  heardAt = performance.now();
  audio.sfx('pop');
  changed();
}
/** Their own words: the turn's one action, sent at once. */
async function sendOwn(v) {
  const d = app.draft,
    words = (app.ui.talkText || '').trim();
  if (!words) return toast('Say something first');
  if (playerMode() === 'limited' && d.choices.length && !d.choices.includes(d.action))
    return toast(`First choose one of ${app.S.names.director}’s options`);
  const before = { talk: d.talk, talkLog: (d.talkLog || []).slice(), talkHeard: d.talkHeard };
  if (!take({ t: v.tree.id, n: v.node.id, say: words })) return;
  d.talkHeard = d.talk.said;
  oneAction('talk'); // in an adventure, their words are the one action of the turn
  app.ui.talkOwn = false;
  app.ui.talkText = '';
  const turn = app.S.turn;
  await submit();
  if (app.S && app.S.turn === turn && myTurn() && !app.submitting) {
    Object.assign(d, before); // not sent: the conversation is where it was
    changed();
  }
}
/** Leave: the box closes (the Director is told). */
function leave(v) {
  if (v.mode === 'try') {
    G.step.dlgTry = null;
    return redraw('panel');
  }
  if (v.mode !== 'play') return;
  if (!take({ t: v.tree.id, n: v.node.id, leave: true })) app.draft.talk = null;
  app.draft.talkHeard = '';
  app.ui.talkOwn = false;
  changed();
}

/* ---------- where it goes: over the stage, the bubbles over whoever speaks ---------- */
function place(el) {
  const wrap = el.parentElement;
  if (!wrap || !stage.isConnected) return;
  const st = stage.getBoundingClientRect(),
    wr = wrap.getBoundingClientRect();
  el.style.cssText = `left:${st.left - wr.left}px;top:${st.top - wr.top}px;width:${st.width}px;height:${st.height}px;--u:${stage.style.getPropertyValue('--u') || '45px'}`;
  const box = el._parts && el._parts.box,
    floor = Math.min(st.bottom, box ? box.getBoundingClientRect().top : st.bottom) - 4; // bubbles stay above the box
  if (box && !isPhone() && !el.classList.contains('try')) lift(el, st, floor);
  for (const b of el.querySelectorAll('.dlgbubble')) if (!b.hidden) over(b, st, floor);
}
/* On a computer the box lies over the lower part of the stage: the room tilts up (a little, smoothly) so that the two who
   talk stand above it, and tilts back when the box goes. */
const world = () => stage.querySelector('.world');
function tilt(px) {
  const w = world();
  if (!w) return;
  const from = getComputedStyle(w).translate,
    to = px ? `0px ${-px}px` : '';
  w.style.translate = to;
  if (from !== (to || 'none') && w.animate)
    w.animate([{ translate: from === 'none' ? '0px 0px' : from }, { translate: to || '0px 0px' }], { duration: 450, easing: 'ease' });
}
function lift(el, st, floor) {
  const w = world();
  if (!w) return;
  const now = -parseFloat(String(getComputedStyle(w).translate).split(' ')[1] || 0) || 0, // how far it is tilted at this moment
    feet = [...el.querySelectorAll('.dlgbubble')]
      .map((b) => b.dataset.for && stage.querySelector(`.ent[data-id="${CSS.escape(b.dataset.for)}"] > .fxw`))
      .filter(Boolean)
      .map((f) => f.getBoundingClientRect().bottom + now),
    want = feet.length ? Math.round(clamp(Math.max(...feet) - floor, 0, st.height * 0.35)) : 0;
  if (Math.abs(want - (el._tilt || 0)) < 2) return;
  el._tilt = want;
  tilt(want);
  const until = performance.now() + 520; // the bubbles go along while it tilts
  const follow = () => {
    if (!el.isConnected) return;
    for (const b of el.querySelectorAll('.dlgbubble')) if (!b.hidden) over(b, st, floor);
    if (performance.now() < until) requestAnimationFrame(follow);
  };
  requestAnimationFrame(follow);
}
/** A bubble over the head of the thing it belongs to — or, where the box hides it, over the box — kept on the stage.
 * A stage too low for it above the box (a phone's keyboard is up) shows none: the box has the line. */
function over(b, st, floor) {
  const ent = b.dataset.for && stage.querySelector(`.ent[data-id="${CSS.escape(b.dataset.for)}"] .fxw`);
  if (!ent) return void (b.hidden = true);
  const r = ent.getBoundingClientRect(),
    w = b.offsetWidth,
    tall = b.offsetHeight,
    cx = r.left + r.width / 2 - st.left,
    x = clamp(cx, w / 2 + 4, st.width - w / 2 - 4),
    low = Math.min(r.top, floor) - 10, // its lower edge: over the head, never over the box
    top = Math.max(st.top + 4, low - tall);
  b.style.left = x + 'px';
  b.style.top = top - st.top + 'px';
  b.classList.toggle('moved', Math.abs(x - cx) > w / 2 - 12 || top > low - tall + 1); // its pointer would point at the wrong place
  b.classList.toggle('noroom', top + tall > floor - 9); // it would lie over the box
}

/* number keys choose an answer, as in the old games */
document.addEventListener('keydown', (ev) => {
  const el = document.getElementById('talk');
  if (!el || !el.classList.contains('ready') || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement && document.activeElement.tagName) || '')) return;
  const n = Number(ev.key),
    b = n >= 1 && n <= 9 && el.querySelectorAll('.dlganswers button')[n - 1];
  if (b && !b.disabled) {
    ev.preventDefault();
    b.click();
  }
});
/* the stage changes size (the window, a phone's keyboard): the box and its bubbles follow */
const follow = () => {
  const el = document.getElementById('talk');
  if (el) place(el);
};
window.addEventListener('resize', follow);
if (typeof ResizeObserver === 'function' && stage) new ResizeObserver(follow).observe(stage);
