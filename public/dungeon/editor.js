/* Dungeon mode: the Overlord builds the castle. The palette, painting rules (in the rules file), undo, saving the
 * castle to the server as it is built, and opening the gates. */
import { h, add } from '../core/dom.js';
import { act, send } from '../core/net.js';
import * as R from '../shared/dungeon-rules.js';
import { D, hot, isLord, redraw, icon, refuse } from './state.js';
import { board } from './board.js';
import { SHAPES } from '../shared/shapes.js';

const PALETTE = [
  [
    'Build',
    [
      ['.', 'Floor', 'tile-dungeon-floor'],
      ['#', 'Wall', 'dungeon-wall'],
      ['T', 'Torch', 'dungeon-wall-torch'],
      ['%', 'Cracked wall — a bomb opens it', 'dungeon-wall-cracked'],
      ['~', 'Water', 'water'],
      ['o', 'Pit', 'pit'],
      ['b', 'Barrel', 'barrel'],
      ['r', 'Rubble', 'rubble'],
    ],
  ],
  [
    'Doors — paint on a doorway',
    [
      ['D', 'Open door', 'dungeon-doorway'],
      ['L', 'Locked door — needs a key', 'dungeon-door-locked'],
      ['G', 'Gate — opens when the room is cleared', 'dungeon-door-iron'],
    ],
  ],
  [
    'Traps & triggers',
    [
      ['^', 'Spikes', 'dungeon-spikes-up'],
      ['_', 'Pressure plate', 'dungeon-plate'],
      ['>', 'Arrow trap →', 'arrow-right'],
      ['<', 'Arrow trap ←', 'arrow-left'],
      ['A', 'Arrow trap ↑', 'arrow-up'],
      ['V', 'Arrow trap ↓', 'arrow-down'],
    ],
  ],
  ['Treasure', [['c', 'Chest', 'chest'], ...Object.entries(R.LOOT).map(([ch, l]) => [ch, l.name, l.sprite])]],
  ['Monsters', Object.values(R.MOBS).map((m) => [m.ch, `${m.name} — ${m.hp} health`, m.sprite])],
  [
    'Start & goal',
    [
      ['S', 'The hero starts here', 'knight'],
      ['X', 'The crown — the hero wins by taking it', 'crown'],
    ],
  ],
];

/** The room to open the editor on: the one the hero starts in. */
export function startRoom(def) {
  return Object.keys(def.rooms).find((k) => def.rooms[k].t.includes('S')) || Object.keys(def.rooms)[0] || null;
}
/** A finished change to the castle: remembered for undo, saved to the server soon. */
export function commit() {
  D.history.note(D.def);
  saveSoon();
}
export function undoEdit() {
  const earlier = D.history.undo();
  if (!earlier) return;
  D.def = earlier;
  if (!D.def.rooms[D.editKey]) D.editKey = Object.keys(D.def.rooms)[0] || null;
  saveSoon();
  redraw();
}
export function saveSoon() {
  clearTimeout(D.saveTimer);
  D.saveTimer = setTimeout(() => {
    if (D.S && D.S.rpg.phase === 'build' && isLord() && D.def) act('rpgDef', { def: D.def, mode: D.mode }).catch(() => {});
  }, 900);
}
function setDef(d) {
  D.def = d;
  D.editKey = startRoom(d);
  commit();
  redraw();
}
/** Open the gates: the game begins with this castle. */
export function start() {
  const why = R.checkDef(D.def);
  if (why) return refuse(why);
  clearTimeout(D.saveTimer);
  send('rpgStart', { def: D.def, mode: D.mode }, 1);
}
/** Live or turn-based. */
export function modePick() {
  const pick = (m) => () => {
    D.mode = m;
    saveSoon();
    redraw();
  };
  return h(
    'div',
    { class: 'seg' },
    h('button', { id: 'rpgLive', class: D.mode === 'live' ? 'on' : '', onclick: pick('live') }, 'Live', h('small', {}, 'Everything moves at once')),
    h(
      'button',
      { id: 'rpgTurn', class: D.mode === 'turn' ? 'on' : '', onclick: pick('turn') },
      'Turn-based',
      h('small', {}, `Hero: ${R.AP} moves, then the Overlord`),
    ),
  );
}
/** The name of what is being painted, for the hint under the palette. */
function toolName() {
  return (PALETTE.flatMap((x) => x[1]).find((x) => x[0] === D.tool) || [])[1] || '';
}

/** The side panel while the Overlord builds. */
export function editorPanel(p) {
  const { def } = D,
    room = def.rooms[D.editKey];
  add(
    p,
    h(
      'div',
      { class: 'rhead' },
      h('h3', {}, 'Build your castle'),
      h('button', { id: 'rpgUndo', title: 'Undo (Ctrl+Z)', onclick: undoEdit }, '↶ Undo'),
    ),
    h('input', {
      id: 'rpgName',
      placeholder: 'Name of the castle',
      maxlength: 40,
      value: def.name || '',
      oninput: (e) => {
        def.name = e.target.value;
        commit();
      },
    }),
    h('small', { class: 'dim' }, 'Rooms — click one to edit it, + to add one'),
    board((k) => {
      if (def.rooms[k]) D.editKey = k;
      else if (R.addRoom(def, k)) {
        D.editKey = k;
        commit();
      }
      redraw();
    }),
    room &&
      h(
        'div',
        { class: 'row' },
        h(
          'button',
          {
            class: 'grow',
            onclick: () => {
              const k = D.editKey;
              def.rooms[k] = { ...R.emptyRoom(), fx: room.fx, msg: room.msg };
              for (const s of Object.keys(R.DOORS))
                if (def.rooms[R.neighbor(k, s)])
                  def.rooms[k].t = R.setCh(def.rooms[k].t, ...R.DOORS[s], room.t[R.DOORS[s][1] * R.RW + R.DOORS[s][0]]);
              R.syncDoors(def);
              commit();
              redraw();
            },
          },
          'Empty this room',
        ),
        h(
          'button',
          {
            class: 'grow danger',
            onclick: () => {
              R.removeRoom(def, D.editKey);
              D.editKey = Object.keys(def.rooms)[0] || null;
              commit();
              redraw();
            },
          },
          'Remove room',
        ),
      ),
    ...PALETTE.flatMap(([name, list]) => [
      h('small', { class: 'dim grp' }, name),
      h(
        'div',
        { class: 'rpal' },
        list.map(([ch, label, s]) =>
          h(
            'button',
            {
              'data-tool': ch,
              class: D.tool === ch ? 'on' : '',
              title: label,
              onclick: () => {
                D.tool = ch;
                redraw();
              },
            },
            icon(s),
          ),
        ),
      ),
    ]),
    /* how it is painted: a brush along the drag, a fill, or a shape dragged from one corner to the other */
    h(
      'div',
      { class: 'chips wrap', id: 'rpgShapes' },
      [['brush', 'Brush'], ['fill', 'Fill'], ...SHAPES].map(([k, label]) =>
        h(
          'button',
          {
            'data-shape': k,
            class: D.shape === k ? 'on' : '',
            onclick: () => {
              D.shape = k;
              redraw();
            },
          },
          label,
        ),
      ),
      h(
        'button',
        {
          id: 'rpgFilled',
          class: D.filled ? 'on' : '',
          title: 'A rectangle, a square, a circle or an oval filled in, or only its edge',
          onclick: () => {
            D.filled = !D.filled;
            redraw();
          },
        },
        D.filled ? 'Filled ✓' : 'Filled',
      ),
    ),
    h(
      'small',
      { class: 'dim' },
      !D.tool
        ? 'Pick something above, then paint on the room.'
        : D.shape === 'fill'
          ? `Filling with: ${toolName()}. Click a spot of the room: it runs over all that is joined to it and the same.`
          : D.shape !== 'brush'
            ? `Painting: ${toolName()}. Drag the shape on the room from one corner to the other; with the right button it is floor.`
            : `Painting: ${toolName()}. Drag on the room; right-click erases.`,
    ),
    room &&
      h(
        'label',
        { class: 'rfield' },
        h('small', { class: 'dim' }, 'Pressure plates in this room…'),
        h(
          'select',
          {
            id: 'rpgFx',
            onchange: (e) => {
              room.fx = e.target.value;
              commit();
            },
          },
          R.PLATE_FX.map(([v, l]) => h('option', { value: v, selected: room.fx === v ? '' : null }, l)),
        ),
      ),
    room &&
      h(
        'label',
        { class: 'rfield' },
        h('small', { class: 'dim' }, 'When the hero walks in, you whisper…'),
        h('input', {
          id: 'rpgRoomMsg',
          maxlength: 90,
          placeholder: 'e.g. Turn back while you can.',
          value: room.msg || '',
          oninput: (e) => {
            room.msg = e.target.value;
            commit();
          },
        }),
      ),
    h('small', { class: 'dim grp' }, 'How it plays'),
    modePick(),
    h(
      'div',
      { class: 'row' },
      h('button', { id: 'rpgRandom', class: 'grow', onclick: () => setDef(R.randomDef()) }, 'Random castle'),
      h(
        'button',
        {
          class: 'grow',
          onclick: () => {
            const d = { name: '', rooms: {} };
            R.addRoom(d, '2,1');
            R.paintTile(d, '2,1', ...R.CENTER, 'S');
            setDef(d);
          },
        },
        'Start from nothing',
      ),
    ),
    h('button', { id: 'rpgStart', class: 'go primary', onclick: start }, 'Open the gates'),
  );
  if (!D.S.joined.player && !hot())
    p.prepend(h('p', { class: 'rnote' }, 'A castle is ready below — change anything you like while you wait for your hero.'));
}
