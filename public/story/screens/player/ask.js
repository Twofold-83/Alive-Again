/* Ask the Player: exactly what they may do next turn — choices, a roll, a picture, a place, a target, an item. */
import { h, add } from '../../../core/dom.js';
import { ATTRS, mod, signed } from '../../../shared/stats.js';
import { G } from '../../guided.js';
import { walkable } from '../../../shared/scene-model.js';

/** What each kind of question asks, for the step's log. */
const ASKED = {
  choice: 'pick a choice',
  roll: 'roll a die',
  image: 'look at a picture',
  place: 'go to a place',
  target: 'pick a target',
  discard: 'give up an item',
};

export function screenAsk(kit) {
  const { p, c, d, S, head, opt, doneBtn, edit } = kit;
  const kind = d.ask ? d.ask.kind : d.choices.filter(Boolean).length ? 'choice' : '';
  const blank = (k) => ({
    kind: k,
    image: '',
    back: false,
    over: 'black',
    narr: '',
    text: d.ask ? d.ask.text : '',
    sides: 6,
    dc: 0,
    verb: k === 'target' ? 'Attack' : '',
    places: [],
    targets: [],
  });
  const set = edit((k) => {
    if (k === 'choice' || !k) {
      d.ask = null;
      if (!k) d.choices = [];
      else for (let n = 0; n < 3; n++) d.choices[n] ||= '';
    } else {
      d.ask = blank(k);
      d.choices = [];
    }
    G.step.askKind = k;
  });
  const cur = d.ask ? kind : G.step.askKind === 'choice' ? 'choice' : kind;
  head(
    `What may ${S.names.player} do next turn?`,
    S.rules.player === 'limited' ? 'Limited will: they must do this.' : 'Free will: this is offered, they may still do something else.',
  );
  add(
    p,
    h(
      'div',
      { class: 'gopts' },
      opt('button', 'Pick one of these', 'Up to three choices', () => set('choice'), cur === 'choice'),
      opt('dice', 'Roll a die', 'd6 or d20, with a number to reach', () => set('roll'), cur === 'roll'),
      opt('painting', 'Show a picture', 'A cut scene: they click it and go on', () => set('image'), cur === 'image'),
      opt('map-pin', 'Go to a place', 'Mark places on the stage', () => set('place'), cur === 'place'),
      opt('archery-target', 'Pick a target', 'Who to attack, talk to, save…', () => set('target'), cur === 'target'),
      c.mods().inventory && opt('cross-box', 'Give up an item', 'Discard one thing they carry', () => set('discard'), cur === 'discard'),
      opt('cross', 'Nothing special', 'Clear the request', () => set(''), !cur),
    ),
  );
  const a = d.ask;
  if (cur && cur !== 'choice')
    add(
      p,
      kit.field({
        id: 'askText',
        placeholder:
          cur === 'roll'
            ? 'What is the check for? — “Picking the lock”'
            : cur === 'image'
              ? 'A line under the picture (optional)'
              : 'Your question or instruction (optional)',
        maxlength: 120,
        value: a.text,
        set: (v) => (a.text = v),
      }),
    );
  const more = { choice: askChoices, image: askPicture, roll: askRoll, place: askPlaces, target: askTarget, discard: askDiscard }[cur];
  if (more) add(p, more(kit, a));
  add(
    p,
    doneBtn(() => (cur ? `${S.names.player} is asked: ${ASKED[cur]}` : '')),
  );
}

/** Up to three things they may choose from. */
function askChoices(kit) {
  const { d, field } = kit;
  return [0, 1, 2].map((i) =>
    field({
      placeholder: `Choice ${i + 1}`,
      maxlength: 40,
      value: d.choices[i] || '',
      set: (v) => {
        for (let k = 0; k < 3; k++) d.choices[k] ||= '';
        d.choices[i] = v;
      },
    }),
  );
}

/** A picture of your own (uploaded, generated or drawn), shown like a cut scene. (add() flattens one level only: spread the lists.) */
function askPicture(kit, a) {
  const { S, edit, label, seg, pictureGrid, pictureShow } = kit;
  return [
    label('Which picture?'),
    ...pictureGrid({ id: 'askPics', now: a.image, pick: edit((img) => (a.image = img)) }),
    S.rules.type === 'adventure' &&
      h(
        'button',
        {
          id: 'askInvestigate',
          title: 'Hot spots, things on the picture, actions — it stays until they press Exit',
          onclick: () => kit.enter('closeup'),
        },
        'Investigate mode → a close-up',
      ),
    label('Where it is shown'),
    ...pictureShow({
      ids: ['picBlack', 'picOver'],
      over: a.over,
      setOver: edit((v) => (a.over = v)),
      narr: {
        id: 'picNarr',
        rows: 3,
        placeholder: 'Narration under the picture (optional) — typed out as they look',
        value: a.narr,
        set: (v) => (a.narr = v),
      },
    }),
    label('After they click it'),
    seg(
      [
        [false, `${S.names.player} plays on`, { id: 'picPlay' }],
        [true, 'Straight back to me', { id: 'picBack' }],
      ],
      !!a.back,
      edit((v) => (a.back = v)),
    ),
  ];
}

/** A die to roll, the number to reach, and (in an adventure) a stat that adds to it. */
function askRoll(kit, a) {
  const { d, S, edit, label, seg, chipRow } = kit;
  return [
    seg(
      [
        [6, 'd6'],
        [20, 'd20'],
      ],
      a.sides,
      edit((n) => {
        a.sides = n;
        a.dc = Math.min(a.dc, n);
      }),
    ),
    label('They succeed on…'),
    chipRow(
      [0, ...(a.sides === 6 ? [2, 3, 4, 5, 6] : [5, 8, 10, 12, 15, 18])].map((n) => [n, n ? `${n} or more` : 'any roll']),
      a.dc,
      edit((n) => (a.dc = n)),
      { attr: 'data-dc' },
    ),
    S.rules.type === 'adventure' && label('A skill check? Add a stat to the roll'),
    S.rules.type === 'adventure' &&
      chipRow(
        [['', 'No stat'], ...ATTRS.map(([k, name]) => [k, `${name} ${signed(mod(d.sheet.attrs[k]))}`])],
        a.stat || '',
        edit((k) => (a.stat = k)),
        { attr: 'data-stat', id: 'rollStat' },
      ),
  ];
}

/** Where a new place goes: on walkable floor inside the stage, as far as can be from the people standing there and the
 * places already marked (so no marker hides someone, and none falls off the stage). */
function placeSpot(d, places) {
  const taken = [...d.entities.filter((e) => !e.hidden).map((e) => [e.x, e.y - 0.07 * (e.scale || 1)]), ...places.map((pl) => [pl.x, pl.y])]; // (a figure stands above its feet)
  let best = null;
  for (const y of [0.72, 0.86, 0.62])
    for (const x of [0.15, 0.3, 0.45, 0.6, 0.75, 0.88]) {
      const gap = Math.min(9, ...taken.map(([tx, ty]) => Math.hypot(tx - x, (ty - y) * 1.4))) + (walkable(d, x, y) ? 1 : 0);
      if (!best || gap > best.gap) best = { x, y, gap };
    }
  return { x: best.x, y: best.y };
}
/** Places marked on the stage, one of which they go to. */
function askPlaces(kit, a) {
  const { d, edit, field, note } = kit;
  return [
    ...a.places.map((pl, i) =>
      h(
        'div',
        { class: 'row' },
        field({ maxlength: 30, value: pl.label, set: (v) => (pl.label = v) }),
        h('button', { onclick: edit(() => a.places.splice(i, 1)) }, '✕'),
      ),
    ),
    h(
      'button',
      {
        id: 'addPlace',
        disabled: a.places.length >= 6,
        onclick: edit(() => a.places.push({ label: `Place ${a.places.length + 1}`, ...placeSpot(d, a.places) })),
      },
      '＋ Add a place',
    ),
    note('Drag the markers on the stage to where they belong.'),
  ];
}

/** Who or what they may pick, and what for. */
function askTarget(kit, a) {
  const { d, edit, field, label, entityGrid } = kit;
  return [
    field({ placeholder: 'What for? e.g. Attack, Talk to, Rescue', maxlength: 20, value: a.verb, set: (v) => (a.verb = v) }),
    label('Who or what can be picked?'),
    entityGrid(
      d.entities.filter((e) => e.id !== d.heroId),
      {
        on: (e) => a.targets.includes(e.id),
        pick: edit((e) => (a.targets = a.targets.includes(e.id) ? a.targets.filter((x) => x !== e.id) : [...a.targets, e.id])),
      },
    ),
  ];
}

function askDiscard(kit) {
  const { d, S, note } = kit;
  return note(`${S.names.player} will choose one of their ${d.sheet.inv.length} item(s) to give up.`);
}
