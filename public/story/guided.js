/*
 * The Director's panel. A turn is built step by step:
 *
 *   - The step bar on top shows the steps of this turn. Everything done within
 *     one step plays at the same time; "+ Next step" starts what comes after.
 *     There is no limit on steps. A step can be reset, earlier steps can be
 *     returned to, and "Clear steps" starts the turn over.
 *   - Below it, one question at a time: "What happens in this step?" -> a broad
 *     choice -> narrower choices. Nothing here is modal: Back only navigates,
 *     and the stage always shows the step as it currently stands.
 *
 * G.path is where the Director is in the question tree, G.sel the character or
 * thing the current question is about. Each screen of the tree is one function
 * in screens/ (screens/index.js lists them); buildGuided() draws the step bar,
 * makes the kit and hands it to the screen that is open.
 *
 * The kit: the draft (d), the story (S), what the screen is about (sel), the
 * navigation (enter, back, done, home, reroute), the widgets of screens/ui.js,
 * and three verbs for every change a screen makes:
 *   edit(fn)    a change to the turn, made with a press: one step for Undo
 *   typed(fn)   props for a text field bound to the turn: saved as it is typed,
 *               one step for Undo when the typing is over
 *   view(fn)    a change to what the panel shows only (a tab, a filter, a pen)
 * A screen only draws: it changes nothing while it is being drawn.
 */
import { allItems, assetLabel, plainName, pixelInfo } from '../core/catalog.js';
import { inStory } from '../build/spriteed.js';
import { h, clamp, add, taps } from '../core/dom.js';
import { glyphNode } from '../core/picture.js';
import { SCREENS, PICKS, TOOLS } from './screens/index.js';
import { makeUi } from './screens/ui.js';
import { guidedCtx } from './director.js';
import { app } from '../core/state.js';
import { ask } from '../core/ask.js';
import { isPhone } from '../shell/device.js';
import { SIZES, sizeStep, sizeAt, sizeText } from '../shared/limits.js';

/**
 * Where the Director is in the menu, and what the open screens remember.
 *   path, sel, log   the question tree: the screens open (G.path), what they are about, what this step did so far
 *   step             what belongs to the step being worked on: new for every step, after Undo and on a new turn
 *   keep             the Director's own choices, kept for the whole session (a brush, a room theme…)
 *   gifts            things given from a close-up this turn (see returnGifts)
 */
const stepState = () => ({
  busy: false, // Claude is setting the stage
  cat: '', // the open tab of an "Add something" list
  q: '', // what is typed in a search
  exit: null, // the exit being changed
  askKind: '', // Ask the Player: the kind picked before anything is filled in
  pickPen: false, // Draw: the next click on a line picks its colour
  foes: [], // Battle: the enemies picked so far
  invWeapon: '', // the Player's sheet: the item whose weapon stats are open
  cu: '', // the close-up being changed, and the spot or thing picked on it
  cuSel: '',
  cuAdding: false, // the close-up's "+ Thing on the picture" search is open
  show: { cu: '', over: '', narr: '' }, // how a close-up not yet shown will be shown
});
const keepState = () => ({
  env: '', // Add something > Environment: the setting
  envKind: '', // ...and, in a setting with kinds (Ordinary), which kind
  paint: null, // Paint walls and floor: { tool, size, cat, asset }
  room: { theme: '', shape: '', env: '', name: '' }, // Build this room / Save room
  level: 'medium', // Battle: how hard
  dramatic: false, // Battle: Dramatic Battle Effects for the next one
  lvlBy: 1, // the sheet: what a level up adds
  claude: '', // Tell Claude: what is typed
});
export const G = {
  path: [],
  sel: null,
  log: [],
  step: stepState(),
  keep: keepState(),
  gifts: [],
  /* read and written by the stage and the close-up view, so they stay names of their own */
  get pickPen() {
    return this.step.pickPen;
  },
  set pickPen(v) {
    this.step.pickPen = v;
  },
  get cu() {
    return this.step.cu;
  },
  set cu(v) {
    this.step.cu = v;
  },
  get cuSel() {
    return this.step.cuSel;
  },
  set cuSel(v) {
    this.step.cuSel = v;
  },
};
/** A new step (or Undo, or a new turn): the menu starts over; the Director's own choices stay. */
/** After Undo: can the open screen stay? Yes while the thing it is about (and the one picked on the stage) is still there. */
export function screenStays(d) {
  const there = (id) => !id || d.entities.some((e) => e.id === id);
  return there(G.sel) && there(app.selId);
}
export function resetGuided() {
  Object.assign(G, { path: [], sel: null, log: [], step: stepState() });
  returnGifts();
}
/**
 * A thing given to the Player from a close-up leaves the picture for good (close-ups are kept with the story, not
 * with the turn). When Undo, Reset step or going back a step takes the item out of the inventory again, it goes
 * back on its picture. Once the turn is sent, the gift stands.
 */
function returnGifts(c = guidedCtx) {
  const d = c.draft;
  if (!c.S) return;
  G.gifts = G.gifts.filter((g) => g.turn === c.S.turn);
  if (!d) return;
  const back = G.gifts.filter((g) => !d.sheet.inv.some((i) => i.id === g.item));
  if (!back.length) return;
  G.gifts = G.gifts.filter((g) => !back.includes(g));
  for (const g of back) {
    const cu = c.closeups().find((x) => x.id === g.cu);
    if (cu && !cu.things.some((t) => t.id === g.thing.id)) cu.things.push(g.thing);
  }
  c.saveCloseups();
}
export function guidedKey() {
  return [G.path.join('>'), G.sel, G.log.length, G.step.busy, G.step.cat, G.step.exit].join('~');
}
/** At the start of the Director's turn: in a battle, the battle tools are what they need. */
export function guidedStart(d) {
  /* the Player is investigating a close-up: the Director's turn opens on it, to answer what they did there */
  if (d && d.inspect) Object.assign(G, { path: ['closeup'], cu: d.inspect.id, cuSel: d.point && d.point.cu === d.inspect.id ? d.point.id : '' });
}

/** Which stage tool the open screen needs: dragging records a path, draws, sets a base line, paints, edits a close-up. */
export function guidedTool() {
  return TOOLS[G.path[G.path.length - 1]] || '';
}

const PICKERS = ['speak', 'move']; // questions that start with "which one?" (a tap on the stage answers it)
/**
 * A tap on something on the stage: answers an open "which one?", otherwise opens that thing's own tools.
 * Some screens take the tap as their answer at once (tie it to that, stand on that, give that): see PICKS.
 * The caller commits the change (rebuild()).
 */
export function guidedPick(id, c = guidedCtx) {
  const top = G.path[G.path.length - 1] || '';
  const answer = PICKS[top];
  if (answer) {
    const d = c.draft,
      setup = c.S.turn === 0;
    return void answer(id, {
      c,
      d,
      sel: d.entities.find((e) => e.id === G.sel),
      setup,
      done: (label) => {
        if (label && !setup) G.log.push(label);
        G.path = [];
        G.sel = null;
        c.select(null);
      },
    });
  }
  if (PICKERS.includes(top) && !G.sel) {
    G.sel = id;
    return;
  }
  if (!top || top === 'thing' || top === 'exit' || top.startsWith('add')) {
    G.path = ['thing'];
    G.sel = id;
  }
}
/** Does the open screen take a tap on the stage as its answer (tie it to that, stand on that, give that)? */
export function guidedAnswers() {
  return !!PICKS[G.path[G.path.length - 1] || ''];
}
/** Open one of the Director's screens from outside the menu (a button in the banner, say). */
export function guidedOpen(screen) {
  Object.assign(G, { path: [screen], sel: null });
}
/** A click on an exit marker opens that exit's tools. */
export function guidedMark(exitId) {
  const top = G.path[G.path.length - 1] || '';
  if (!top || top === 'thing' || top === 'exit' || top.startsWith('add')) {
    G.path = ['exit'];
    G.sel = null;
    G.step.exit = exitId;
  }
}
/** In a box for one line of words (said, narrated), Enter finishes it rather than starting a new line. */
export function endOnEnter(ev) {
  if (ev.key !== 'Enter') return;
  ev.preventDefault();
  ev.target.blur();
}
/** The first letter in capitals: a name at the start of a sentence. */
export const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
/** The library things a search finds: every word typed, in any order and with any spaces between (a plural finds the
 * thing too), the best first — all the words found before some of them, a word in what it is (its id) before one only
 * in its description, a word as a word begins ("chair": chairs) before one inside a word (armchair, wheelchair: found
 * too, after them). Between those as good, what its name says it is: such a thing ("Melted candle", "Sword in the
 * stone") before a name that starts with the word ("Key rack"), then the word anywhere in the name ("Pile of old
 * books"); things before walls and floors; one the library files under the word (key-skeleton) before one it files
 * under another (telegraph-key); then the library's order. At most 150. */
export function findItems(typed) {
  const words = (typed || '')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w)); // (chess, glass: no plural)
  if (!words.length) return [];
  const scored = [],
    begins = (list, w) => list.some((x) => x.startsWith(w)),
    inside = (list, w) => list.some((x) => x.includes(w)),
    is = (x, w) => x === w || x === w + 's' || x === w + 'es', // the word, or more of it
    /* what its name says it is: 3 such a thing, 2 a name that starts with the word, 1 the word in it, 0 not */
    calledSo = (name) => {
      const all = name.split(/[\s,]+/),
        what = name.split(/ (?:with|in|on|from) /)[0].split(' '); // a skull with a candle is a skull
      if (words.some((w) => is(what[what.length - 1], w))) return 3;
      if (words.some((w) => is(all[0], w))) return 2;
      return words.some((w) => all.some((x) => is(x, w))) ? 1 : 0;
    };
  for (const i of allItems()) {
    const desc = `${i.title || ''} ${i.name}`.toLowerCase().split(/[\s,]+/), // its title and the words it is found by
      id = i.asset.slice(2).split('-');
    let found = 0,
      start = 0,
      named = 0;
    for (const w of words)
      if (begins(desc, w)) {
        found++;
        start++;
        if (begins(id, w)) named++;
      } else if (inside(desc, w)) found++;
    if (!found) continue;
    scored.push([
      found * 10 + start * 3 + named * 15, // what it is counts most: "big door" finds doors first
      calledSo((plainName(i.asset) || i.name).toLowerCase()),
      i.group === 'tile' ? 0 : 1,
      words.some((w) => is(id[0], w)) ? 1 : 0,
      i,
    ]);
  }
  return scored
    .sort((a, b) => b[0] - a[0] || b[1] - a[1] || b[2] - a[2] || b[3] - a[3])
    .slice(0, 150)
    .map((x) => x[4]);
}
export function short(s, n = 28) {
  return s.length > n ? s.slice(0, n) + '…' : s;
}

/** The steps of this turn, the one being worked on, and what can be done with them: next, preview, undo, reset, clear. */
function stepBar(c, d, stepNo) {
  const steps = h(
    'div',
    { class: 'steps' },
    h('span', { class: 'dim small' }, 'Steps'),
    d.steps.map((_, i) =>
      h(
        'button',
        {
          class: 'stepchip',
          title: 'Go back to this step (later steps are removed)',
          onclick: async () => {
            if (await ask(`Go back to step ${i + 1}? The steps after it are removed.`, { yes: 'Go back' })) c.gotoStep(i);
          },
        },
        String(i + 1),
      ),
    ),
    h('button', { class: 'stepchip on', title: 'The step you are working on' }, String(stepNo)),
    h(
      'button',
      { class: 'stepadd', id: 'nextStep', title: 'Finish this step and start what happens after it', onclick: () => c.nextStep() },
      '＋',
      h('span', { class: 'stepword' }, ' Next step'), // (a narrow phone: the sign alone, css/phone.css)
    ),
  );
  requestAnimationFrame(() => (steps.scrollLeft = steps.scrollWidth)); // a row too long for a phone shows its end: the step being made
  return h(
    'div',
    { class: 'stepbar' },
    steps,
    h(
      'div',
      { class: 'row' },
      /* (on a phone the tools are their signs alone, the words in their titles: the whole row fits) */
      h(
        'button',
        { class: 'grow', id: 'previewBtn', title: c.cutting() ? 'Stop the preview' : 'Play the turn as it stands', onclick: c.preview },
        c.cutting()
          ? ['■', h('span', { class: 'wide' }, ' Stop')]
          : ['▶', h('span', { class: 'wide' }, ' Preview'), h('span', { class: 'long' }, ' turn')],
      ),
      h(
        'button',
        { class: 'grow', id: 'undoBtn', title: 'Undo the last change (Ctrl+Z)', disabled: !c.canUndo(), onclick: () => c.undo() },
        '↶',
        h('span', { class: 'wide' }, ' Undo'),
      ),
      h(
        'button',
        { class: 'grow', id: 'resetStep', title: 'Undo everything in this step', onclick: () => c.resetStep() },
        '⟲',
        h('span', { class: 'wide' }, ' Reset'),
        h('span', { class: 'long' }, ' step'),
      ),
      h(
        'button',
        {
          class: 'grow',
          id: 'clearSteps',
          title: 'Start the whole turn over',
          onclick: async () => {
            if (d.steps.length === 0 || (await ask('Remove every step of this turn and start over?', { yes: 'Start over', danger: true })))
              c.clearSteps();
          },
        },
        '✕',
        h('span', { class: 'wide' }, ' Clear'),
        h('span', { class: 'long' }, ' steps'),
      ),
    ),
  );
}

/** Setting a stage (before the story begins, preparing a campaign, on the workbench): nothing is played, so no steps —
 * but Undo, on every screen. */
function setupBar(c, S) {
  const what =
    S.prep && !S.testing ? 'Preparing — saved as you go' : c.bench && c.bench() ? 'Another stage — unseen until saved' : 'Setting the stage';
  return h(
    'div',
    { class: 'setupbar' },
    h('small', { class: 'dim' }, what),
    h(
      'button',
      { id: 'undoBtn', title: 'Undo the last change (Ctrl+Z)', disabled: !c.canUndo(), onclick: () => c.undo() },
      '↶',
      h('span', { class: 'wide' }, ' Undo'),
    ),
  );
}

export function buildGuided(p, c) {
  const d = c.draft,
    S = c.S,
    code = c.code,
    top = G.path[G.path.length - 1] || '';
  const sel = d.entities.find((e) => e.id === G.sel);
  const me = d.entities.find((e) => e.id === d.heroId);
  /* what a thing is called: its name once it has one — in a sentence "the hospital cot", at its start "The hospital
     cot", as a heading "Hospital cot" */
  const lab = (e) => e.name || assetLabel(e.asset),
    Lab = (e) => cap(lab(e)),
    title = (e) => e.name || plainName(e.asset) || cap(assetLabel(e.asset));
  const setup = S.turn === 0 || !!(c.bench && c.bench()), // before the story begins (and on the workbench) the Director only sets a stage: nothing is logged or played
    stepNo = d.steps.length + 1;
  if (p._gpath !== G.path.join('>') + G.sel) {
    p._gpath = G.path.join('>') + G.sel;
    p.scrollTop = 0;
  }

  /* ---------- navigation ---------- */
  const home = () => {
    G.path = [];
    G.sel = null;
    c.select(null);
  };
  const enter = (step) => {
    G.path.push(step);
    c.select(G.sel);
    c.rebuild();
  };
  const back = () => {
    if (PICKERS.includes(top) && G.sel && G.path.length === 1) G.sel = null;
    else G.path.pop();
    if (!G.path.length) G.sel = null;
    c.select(G.sel);
    c.rebuild();
  };
  /** Finish: what was done goes into the step's log; then the menu (or, with `back`, the screen before). */
  const done = (label, toBack) => {
    if (label && !setup) G.log.push(label);
    if (toBack) return back();
    home();
    c.rebuild();
  };
  /** Go somewhere else while this screen is being drawn (what it was about is gone): the panel starts over, once. */
  const reroute = (path = [], to = null) => {
    G.path = path;
    G.sel = to;
    c.select(to);
    p.replaceChildren();
    queueMicrotask(() => c.redraw());
  };

  /* ---------- the three ways a screen changes things ---------- */
  /** A change to the turn made with one press: remembered for Undo, and the panel is drawn again. */
  const edit =
    (fn) =>
    (...a) => {
      fn(...a);
      c.rebuild();
    };
  /** Props for a text field bound to the turn: every letter is saved and shown while the panel stays as it is (the
   *  user is typing in it); when the typing is over (the field loses focus) it all becomes one change for Undo. */
  const typed = (fn) => ({
    oninput: (ev) => {
      fn(ev.target.value, ev);
      c.changedQuiet();
    },
    onchange: () => c.changed(),
  });
  /** A change to what the panel shows, not to the turn (a tab, a filter): only the panel is drawn again. */
  const view =
    (fn) =>
    (...a) => {
      fn(...a);
      c.redraw();
    };

  add(p, setup ? setupBar(c, S) : stepBar(c, d, stepNo));

  /* ---------- building blocks ---------- */
  const head = (title, sub) =>
    add(
      p,
      h(
        'div',
        { class: 'ghead' },
        h('button', { class: 'gback', onclick: back, 'aria-label': 'Back' }, '◀ Back'),
        h('div', {}, h('b', {}, title), sub && h('small', {}, typeof sub === 'string' ? taps(sub) : sub)),
      ),
    );
  const opt = (icon, label, hint, fn, on) =>
    h(
      'button',
      { class: 'gopt' + (on ? ' on' : ''), onclick: fn },
      h('span', { class: 'gi' }, glyphNode(code, 'p:' + icon)),
      h('span', { class: 'gl' }, h('b', {}, label), hint && h('small', {}, hint)),
    );
  /** The button that finishes a screen: `label` (or a function giving it) is logged; { back } returns to the screen before. */
  const doneBtn = (label, { text = '✓ Done', back: toBack } = {}) =>
    h('button', { class: 'primary gdone', onclick: () => done(typeof label === 'function' ? label() : label, toBack) }, text);
  const picker = (title, onPick) => {
    head(title, 'Pick one here, or click it on the stage.');
    add(
      p,
      d.entities.length
        ? h(
            'div',
            { class: 'grid' },
            d.entities.map((e) =>
              h(
                'button',
                {
                  class: e.id === d.heroId ? 'heroopt' : '',
                  onclick: onPick
                    ? () => onPick(e)
                    : () => {
                        G.sel = e.id;
                        c.select(e.id);
                        c.rebuild();
                      },
                },
                glyphNode(code, e.asset),
              ),
            ),
          )
        : h('p', { class: 'dim' }, 'The stage is empty. Go back and add something first.'),
    );
  };
  const chips = (list, key, onPick) =>
    h(
      'div',
      { class: 'chips wrap' },
      list.map(([v, label]) =>
        h(
          'button',
          {
            'data-mark': `${key}=${v}`,
            class: String(d[key] ?? '') === String(v) ? 'on' : '',
            onclick: () => {
              d[key] = v;
              if (onPick) onPick(v);
              c.changed();
            },
          },
          label,
        ),
      ),
    );
  /** Size, turn and flip of what the screen is about. The size runs along SIZES (shared/limits.js), from a tenth to
   *  ten times as big, in fine steps near the normal size: − and + go one step, the slider runs through all of them
   *  (the stage follows while it moves; letting go makes it one step for Undo). */
  const lookRow = () => {
    const b = (label, title, fn) =>
      h(
        'button',
        {
          class: 'grow',
          title,
          'aria-label': title,
          onclick: () => {
            fn();
            c.changed();
          },
        },
        label,
      );
    const shown = h('span', { id: 'sizeVal', class: 'sizeval', title: 'Its size: 100% is as drawn' }, sizeText(sel.scale));
    const slide = h('input', {
      type: 'range',
      id: 'sizeSlide',
      class: 'grow',
      min: 0,
      max: SIZES.length - 1,
      step: 1,
      value: sizeAt(sel.scale),
      title: 'Size',
      'aria-label': 'Size',
      oninput: () => {
        sel.scale = SIZES[+slide.value];
        shown.textContent = sizeText(sel.scale);
        c.changedQuiet();
      },
      onchange: () => c.changed(),
    });
    const resize = (dir) => () => {
      sel.scale = sizeStep(sel.scale, dir);
      slide.value = sizeAt(sel.scale);
      shown.textContent = sizeText(sel.scale);
    };
    return [
      h('div', { class: 'row sizerow', id: 'sizeRow' }, b('-', 'Smaller', resize(-1)), slide, b('+', 'Bigger', resize(1)), shown),
      h(
        'div',
        { class: 'row' },
        b('↺', 'Rotate left', () => {
          sel.rot = (sel.rot - 15) % 360;
        }),
        b('↻', 'Rotate right', () => {
          sel.rot = (sel.rot + 15) % 360;
        }),
        b('↔', 'Flip', () => {
          sel.flip = !sel.flip;
        }),
      ),
    ];
  };
  /** A line someone says: two lines high, so all of it can be read back while typing (Enter finishes it). */
  const sayInput = (ph) =>
    h(
      'textarea',
      { class: 'line', rows: 2, placeholder: ph, maxlength: 160, enterkeyhint: 'done', onkeydown: endOnEnter, ...typed((v) => (sel.say = v)) },
      sel.say || '',
    );
  const pickSel = (list, key, title) =>
    h(
      'select',
      {
        title,
        'aria-label': title,
        onchange: (ev) => {
          sel[key] = ev.target.value;
          c.changed();
        },
      },
      list.map(([v, l]) => h('option', { value: v, selected: sel[key] === v }, l)),
    );
  const walk = (label, x, y) => {
    // an automatic move, timed by distance
    const ms = clamp(Math.hypot(x - sel.x, y - sel.y) * 3200, 500, 3000);
    if (c.autoTrack(sel, [[ms, x, y]])) done(`${Lab(sel)} ${label}`);
  };
  /** Enter: start outside the screen and walk to where the thing stands now. */
  const comeIn = (fromX) => {
    const ms = clamp(Math.abs(sel.x - fromX) * 3200, 500, 3000);
    c.dropTrack(sel.id);
    d.tracks.push({ id: sel.id, pts: [0, fromX, sel.y, Math.round(ms), sel.x, sel.y] });
    return true;
  };
  const place = (asset, o = {}) => {
    if (asset.startsWith('own:'))
      /* one of my own objects: it is sent into this story first (once), so the other player sees it too */
      return void inStory(asset)
        .then((a) => a && place(a))
        .catch((e) => c.toast(e.message));
    const e = c.addEntity(asset);
    if (e) {
      if (o.fine && pixelInfo(asset).hq > 1) e.fine = true; // shown as it was drawn, finer than the stage
      /* stay in the list: put out as many things as you like, drag them into place; pressing one on the stage opens its settings */
      if (!setup) G.log.push(`${Lab(e)} appears`);
      c.select(e.id);
      c.toast(`${title(e)} is on the stage — drag it into place, or press it for its tools`);
      c.rebuild();
    }
  };
  const itemButtons = (items, onPick) =>
    items.map((i) => h('button', { title: i.title || i.name, 'aria-label': i.title || i.name, onclick: () => onPick(i) }, glyphNode(code, i.asset)));
  const itemGrid = (items, onPick) => h('div', { class: 'grid' }, itemButtons(items, onPick));
  const searchGrid = (onPick, ph) => {
    const grid = h('div', { class: 'grid' });
    /* after a pick the box keeps the typing (on a computer: a phone would bring its keyboard back over the stage) */
    const pick = (i) => {
      onPick(i);
      if (!isPhone()) setTimeout(() => (p.querySelector('input[type=search]') || { focus() {} }).focus());
    };
    const fill = () => {
      const items = findItems(G.step.q);
      grid.replaceChildren(...itemButtons(items, pick));
      const q = G.step.q.trim();
      if (q && !items.length) grid.append(h('p', { class: 'dim', style: 'grid-column:1/-1;margin:4px' }, 'Nothing found.'));
    };
    fill();
    return [
      h('input', {
        type: 'search',
        placeholder: ph,
        value: G.step.q,
        enterkeyhint: 'search',
        oninput: (ev) => {
          G.step.q = ev.target.value;
          fill();
        },
      }),
      grid,
    ];
  };

  const kit = {
    p,
    c,
    d,
    S,
    code,
    top,
    sel,
    me,
    lab,
    Lab,
    title,
    setup,
    stepNo,
    home,
    enter,
    back,
    done,
    reroute,
    edit,
    typed,
    view,
    head,
    opt,
    doneBtn,
    picker,
    chips,
    lookRow,
    sayInput,
    pickSel,
    walk,
    comeIn,
    place,
    itemGrid,
    searchGrid,
  };
  Object.assign(kit, makeUi(kit));
  const screen = SCREENS[top || 'root'];
  if (screen) screen(kit);
  else reroute();
}
