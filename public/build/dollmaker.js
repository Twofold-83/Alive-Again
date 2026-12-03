/* The character maker: put a person together from a head, a torso, arms and legs, try a pose, keep them.
 * It is a tool of its own (a full-screen overlay) that anyone may open: the Director to cast a scene,
 * the Player to decide how their own hero looks.
 *
 *   openDollMaker({ asset, pose, title, actions: [{ label, primary, run(asset, pose) }], onClose() })
 *
 * "My cast" is kept in this browser, so favourite characters are there in every story. */
import { h, fill, toast } from '../core/dom.js';
import { kept } from '../core/kept.js';
import { History } from '../core/history.js';
import { topModal } from '../core/overlay.js';
import { ask } from '../core/ask.js';
import { ENVIRONMENTS } from '../shared/environments.js';
import {
  DOLLS,
  dollNode,
  dollParts,
  dollAsset,
  randomDoll,
  poseEditor,
  REST,
  MAX_EXTRA,
  DOLL_W,
  fitDoll,
  dollDataUrl,
  dollPartUrl,
} from '../core/dolls.js';
import { openSpriteEditor, spriteEditorOpen } from './spriteed.js';
import { overlay, actBtn, dragOn } from './overlay.js';
import { audio } from '../core/audio.js';

const TABS = [
  ['h', 'Head', 'heads'],
  ['t', 'Body', 'torsos'],
  ['a', 'Arms', 'arms'],
  ['l', 'Legs', 'legs'],
];
// theme: only the parts made for one setting; hist: the figure as it was, for Undo; kept: the figure just kept;
// start: the figure the maker opened on
const M = { o: null, parts: null, pose: REST, tab: 'h', q: '', theme: '', hist: new History(60), kept: null, start: '' };
const ov = overlay('#dollmaker', draw),
  root = () => ov.el,
  close = () => {
    ov.close();
    document.removeEventListener('keydown', keys, true);
    if (M.o && M.o.onClose) M.o.onClose(); // (the shelf under the stage shows the cast as it is now)
  };
/** The figure as it stands: its parts (mutations too) and its pose. */
const figure = (asset, pose) => `${asset}|${JSON.stringify(pose || REST)}`;
/** Would closing lose the figure? Not when it is the one the maker opened on, nor when My cast has it, pose and all. */
function unkept() {
  const now = figure(dollAsset(M.parts), M.pose);
  return now !== M.start && !kept.cast.all().some((c) => figure(c.asset, c.pose) === now);
}
/** Close, or Escape: a figure changed and not kept is asked about first, as the sprite editor asks about a drawing. */
async function leave() {
  if (
    unkept() &&
    !(await ask('Leave the character maker? This character is not kept yet.', { yes: 'Leave without it', no: 'Go on making it', danger: true }))
  )
    return;
  close();
}
/** Escape closes the character maker, like Close (in a field it only leaves the field); Ctrl+Z (⌘Z) takes back the
 * last change. Nothing behind it hears these keys; the sprite editor or a question open over it hears them first. */
function keys(ev) {
  if (root().hidden || topModal() || spriteEditorOpen() || ev.defaultPrevented) return;
  const a = document.activeElement,
    typing = a && root().contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName);
  if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && ev.key.toLowerCase() === 'z' && !typing) {
    ev.preventDefault();
    ev.stopImmediatePropagation();
    return undo();
  }
  if (ev.key !== 'Escape') return;
  ev.preventDefault();
  ev.stopImmediatePropagation();
  if (typing) return void a.blur();
  leave();
}

/* ---------- undo: every change to the figure (a part, a pose, a drag, a mutation, Surprise me) can be taken back ---------- */
const look = () => ({ parts: M.parts, pose: M.pose });
/** Remember the figure as it is now, if it changed: after every redraw, every press and every drag in the maker. */
function note() {
  if (!M.o || !M.hist.note(look())) return;
  const b = root().querySelector('#dollUndo');
  if (b) b.disabled = !M.hist.canUndo;
}
function undo() {
  const was = M.hist.undo();
  if (!was) return;
  M.parts = was.parts;
  M.pose = was.pose;
  audio.sfx('pop');
  draw();
}

export function openDollMaker(o) {
  M.o = o;
  M.parts = dollParts(o.asset || randomDoll());
  M.pose = Array.isArray(o.pose) && o.pose.length === 5 ? [...o.pose] : [...REST];
  M.tab = 'h';
  M.q = '';
  M.kept = null;
  M.start = figure(dollAsset(M.parts), M.pose);
  M.hist.reset(look());
  const el = root();
  if (!el.noting) {
    el.noting = true; // a pose chip, a dragged limb or mutation: the change is noted once the press is over
    el.addEventListener('click', note);
    el.addEventListener('pointerup', note);
  }
  ov.open();
  document.removeEventListener('keydown', keys, true);
  document.addEventListener('keydown', keys, true);
}

/* ---------- mutations: more heads, arms and legs, put anywhere on the figure ---------- */
function mutations() {
  const xs = M.parts.x || (M.parts.x = []);
  const addX = (kind, x, y, r) => {
    if (xs.length >= MAX_EXTRA) return toast(`${MAX_EXTRA} mutations is the most one body can take`);
    xs.push({ id: M.parts[kind], x: x + xs.length * 2, y, r, f: xs.length % 2 === 1 });
    audio.sfx('pop');
    draw();
  };
  const btn = (label, title, fn) => actBtn(label, fn, { title }, draw);
  return h(
    'div',
    { class: 'card mutcard', id: 'mutations' },
    h('h3', {}, 'Mutations'),
    h(
      'small',
      { class: 'dim' },
      'Grow more heads, arms and legs (each like the head, arm or leg chosen in the parts). Drag one on the figure to move it.',
    ),
    h(
      'div',
      { class: 'row' },
      h('button', { id: 'mutHead', class: 'grow', onclick: () => addX('h', 8, -6, 14) }, '+ Head'),
      h('button', { id: 'mutArm', class: 'grow', onclick: () => addX('a', 12, 15, -50) }, '+ Arm'),
      h('button', { id: 'mutLeg', class: 'grow', onclick: () => addX('l', 10, 21, -30) }, '+ Leg'),
    ),
    xs.map((e, i) =>
      h(
        'div',
        { class: 'row mutrow' },
        h('img', { src: dollPartUrl(e.id), alt: '' }),
        h('span', { class: 'grow dim small' }, { h: 'Head', a: 'Arm', l: 'Leg' }[e.id[0]]),
        btn('⟲', 'Turn left', () => (e.r = ((e.r - 30 + 540) % 360) - 180)),
        btn('⟳', 'Turn right', () => (e.r = ((e.r + 30 + 540) % 360) - 180)),
        btn('↔', 'Mirror', () => (e.f = !e.f)),
        btn('✕', 'Remove', () => xs.splice(i, 1)),
      ),
    ),
  );
}
/** Dragging a mutation on the big figure moves it. */
function dragMutations() {
  const fig = root().querySelector('.poserstage .doll');
  if (!fig) return;
  dragOn(fig, {
    down(ev) {
      const part = ev.target.closest('.dpart.x');
      if (!part) return null;
      const e = M.parts.x[+part.dataset.x];
      return { e, part, dp: fig.getBoundingClientRect().width / DOLL_W, sx: ev.clientX, sy: ev.clientY, x: e.x, y: e.y };
    },
    move(ev, cur) {
      cur.e.x = Math.max(-20, Math.min(30, Math.round(cur.x + (ev.clientX - cur.sx) / cur.dp)));
      cur.e.y = Math.max(-20, Math.min(40, Math.round(cur.y + (ev.clientY - cur.sy) / cur.dp)));
      cur.part.style.left = `calc(var(--dp) * ${cur.e.x})`;
      cur.part.style.top = `calc(var(--dp) * ${cur.e.y})`;
    },
    up: fitFigure,
  });
}
/** The big figure stays inside its box, however far its mutations reach (core/dolls.js fitDoll). */
function fitFigure() {
  const fig = root().querySelector('.poserstage .doll');
  if (fig) fitDoll(fig, M.parts);
}

const inThemeOf = (theme) => (p) => !theme || (theme === 'classic' ? !p.theme : p.theme === theme);
/** Undress the figure: bare chest, bare arms, bare legs in small white shorts — in the skin of the head it has. */
function bare() {
  const head = DOLLS.heads.find((p) => p.id === M.parts.h),
    skin = SKIN_WORDS.find((s) => head && new RegExp(`\\b${s}\\b`).test(head.name)) || 'pale';
  const find = (list, re) => (list.find((p) => re.test(p.name) && p.name.endsWith(skin)) || list.find((p) => re.test(p.name)) || {}).id;
  M.parts.t = find(DOLLS.torsos, /^bare skin chest/) || M.parts.t;
  M.parts.l = find(DOLLS.legs, /^bare skin legs white shorts/) || M.parts.l;
  M.parts.a = (DOLLS.arms.find((p) => p.name === `bare ${skin} hand`) || {}).id || M.parts.a;
  audio.sfx('pop');
  draw();
}
const SKIN_WORDS = ['pale', 'fair', 'tan', 'brown', 'ashen', 'rotten', 'drowned'];

/** The buttons of the grid: the parts of one kind, of the chosen setting, that match the search. */
function gridItems(listName) {
  const q = M.q.trim().toLowerCase(),
    list = DOLLS[listName].filter((p) => inThemeOf(M.theme)(p) && (!q || p.name.includes(q)));
  return [
    ...list.map((p) =>
      h(
        'button',
        {
          'data-part': p.id,
          class: M.parts[M.tab] === p.id ? 'on' : '',
          title: p.name,
          'aria-label': p.name,
          onclick: () => {
            M.parts[M.tab] = p.id;
            audio.sfx('pop');
            draw();
          },
        },
        h('img', { src: dollPartUrl(p.id), alt: '', loading: 'lazy' }),
      ),
    ),
    !list.length && h('p', { class: 'dim' }, DOLLS.heads.length ? 'Nothing by that name.' : 'The body parts are missing (run tools/make-dolls.js).'),
  ];
}

function draw() {
  const asset = dollAsset(M.parts),
    [, , listName] = TABS.find((t) => t[0] === M.tab);
  /* the settings that have parts of this kind, with how many */
  const counts = new Map();
  for (const p of DOLLS[listName]) counts.set(p.theme || 'classic', (counts.get(p.theme || 'classic') || 0) + 1);
  const themes = [['classic', 'Classic'], ['basic', 'Bare skin'], ...ENVIRONMENTS.map((e) => [e.id, e.name])].filter(([id]) => counts.has(id));
  const mine = kept.cast.all();
  const grid = h('div', { class: 'dollgrid k-' + M.tab }, gridItems(listName));
  const keepScroll = (root().querySelector('.dollgrid') || {}).scrollTop || 0;
  fill(
    root(),
    h(
      'header',
      {},
      h('b', {}, M.o.title || 'Character maker'),
      h('span', { class: 'dim small' }, 'Pick the parts, drag the limbs, keep who you like.'),
      h('span', { class: 'grow' }),
      h('button', { id: 'dollUndo', disabled: !M.hist.canUndo, title: 'Take back the last change (Ctrl+Z)', onclick: undo }, '↶ Undo'),
      h(
        'button',
        {
          id: 'dollRandom',
          title: M.theme ? 'Someone of the chosen setting' : 'Anyone at all',
          onclick: () => {
            M.parts = dollParts(randomDoll());
            /* with a setting chosen, the surprise is someone who belongs there */
            const one = (name) => {
              const l = DOLLS[name].filter(inThemeOf(M.theme));
              return l.length ? l[Math.floor(Math.random() * l.length)].id : null;
            };
            if (M.theme) for (const [k, , name] of TABS) M.parts[k] = one(name) || M.parts[k];
            else if (Math.random() < 0.25) M.parts.x = [{ id: M.parts.h, x: 8, y: -5, r: 16, f: true }];
            audio.sfx('dice');
            draw();
          },
        },
        'Surprise me',
      ),
      h('button', { id: 'dollBare', title: 'Undress: bare skin and small white shorts, in the skin of this head', onclick: bare }, 'Bare skin'),
      h('button', { id: 'dollClose', onclick: leave }, 'Close'),
    ),
    h(
      'div',
      { class: 'benchbody dollbody' },
      h(
        'div',
        { class: 'dollleft' },
        poseEditor(asset, M.pose, (pose) => {
          M.pose = pose;
        }),
        mutations(),
        h(
          'div',
          { class: 'dollacts' },
          (M.o.actions || []).map((a, i) =>
            h(
              'button',
              {
                id: 'dollAct' + i,
                class: a.primary ? 'primary' : '',
                onclick: () => {
                  a.run(dollAsset(M.parts), [...M.pose]);
                  close();
                },
              },
              a.label,
            ),
          ),
          h(
            'button',
            {
              id: 'dollEdit',
              title: 'Open this figure in the sprite editor: it becomes a fixed picture you can draw on',
              onclick: async () => {
                const src = await dollDataUrl(dollAsset(M.parts));
                openSpriteEditor({ from: { name: 'My character', urls: { '': src } } }); // the drawing lands under My objects
              },
            },
            'Draw on it',
          ),
          h(
            'button',
            {
              id: 'dollKeep',
              class: M.kept === asset ? 'done' : '',
              onclick: async () => {
                const now = dollAsset(M.parts), // (a mutation dragged since the last redraw is where it was dropped)
                  keeping = kept.cast.add({ asset: now, pose: [...M.pose] }, 'asset');
                draw(); // in the cast at once
                M.kept = (await keeping) ? now : null;
                draw(); // (a device that refused has said why, and the cast shows what it really keeps)
                setTimeout(() => {
                  if (M.kept !== now) return;
                  M.kept = null; // (no redraw: a search being typed keeps its place)
                  for (const el of root().querySelectorAll('#dollKeep.done, .castitem.new')) el.classList.remove('done', 'new');
                  const b = root().querySelector('#dollKeep');
                  if (b) b.textContent = 'Keep in my cast';
                }, 2400);
              },
            },
            M.kept === asset ? 'Kept in your cast' : 'Keep in my cast', // said here, not in a note over the buttons
          ),
        ),
      ),
      h(
        'aside',
        { class: 'benchtools dolltools' },
        h(
          'div',
          { class: 'tabs' },
          TABS.map(([id, label, name]) =>
            h(
              'button',
              {
                'data-dtab': id,
                class: M.tab === id ? 'on' : '',
                onclick: () => {
                  M.tab = id;
                  M.q = '';
                  draw();
                },
              },
              h('img', { src: dollPartUrl(M.parts[id]), alt: '' }),
              h('small', {}, `${label} (${DOLLS[name].length})`),
            ),
          ),
        ),
        h(
          'select',
          {
            id: 'dollTheme',
            title: 'Parts made for one setting',
            'aria-label': 'Setting',
            onchange: (ev) => {
              M.theme = ev.target.value;
              draw();
            },
          },
          h('option', { value: '' }, `All settings (${DOLLS[listName].length})`),
          themes.map(([id, name]) => h('option', { value: id, selected: M.theme === id ? '' : null }, `${name} (${counts.get(id)})`)),
        ),
        h('input', {
          type: 'search',
          id: 'dollSearch',
          placeholder: 'Search: skull, hood, striped, pale…',
          value: M.q,
          oninput: (ev) => {
            M.q = ev.target.value;
            fill(grid, gridItems(listName)); // only the grid changes: the search box stays as it is
          },
        }),
        grid,
        mine.length > 0 &&
          h(
            'div',
            { class: 'card' },
            h('h3', {}, `My cast (${mine.length})`),
            h(
              'div',
              { class: 'castrow' },
              mine.map((c) =>
                h(
                  'span',
                  { class: 'castitem' + (c.asset === M.kept ? ' new' : '') },
                  h(
                    'button',
                    {
                      title: 'Use this character',
                      onclick: () => {
                        M.parts = dollParts(c.asset);
                        M.pose = [...(c.pose || REST)];
                        draw();
                      },
                    },
                    fitDoll(dollNode(c.asset, 'fit', c.pose), dollParts(c.asset)),
                  ),
                  h(
                    'button',
                    {
                      class: 'castx',
                      title: 'Remove this character from my cast',
                      onclick: async () => {
                        if (!(await ask('Remove this character from your cast?', { yes: 'Remove', no: 'Keep it', danger: true }))) return;
                        kept.cast.remove(c.asset, 'asset');
                        if (!root().hidden) draw();
                      },
                    },
                    '✕ Remove',
                  ),
                ),
              ),
            ),
          ),
      ),
    ),
  );
  root().querySelector('.dollgrid').scrollTop = keepScroll;
  dragMutations();
  fitFigure();
  note();
}
