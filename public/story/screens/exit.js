/* An exit: a way out of this scene to another one on the map — or to one of the campaign's endings (the story ends
 * there). On a scene of the map an exit is one end of a way between two scenes (shared/campaign.js): where it leads,
 * and whether there is a way back, are changes of the map — the end it comes in by is made, moved or removed with it;
 * its sign, lock and visibility belong to this stage. */
import { h, add } from '../../core/dom.js';
import { G } from '../guided.js';
import { connected, besideSign } from '../../shared/campaign.js';
import { showArrivals, toggleArrivals } from '../../build/overview.js';

/** The sign of a way out to an ending, until the Director names it: the ending's name is theirs alone. */
const WAY_OUT = 'Way out';

/** A new exit on the stage, and its screen. */
export function newExit(kit) {
  const x = { id: kit.c.rid(), to: '', label: 'Exit', ...signSpot(kit.d), locked: false };
  kit.d.exits.push(x);
  G.step.exit = x.id;
  kit.enter('exit');
}

/** Where a new sign goes: by a wall at the side of the stage (or at the back), on a spot no one stands on and no other
 * sign is at — the first such of a few, from the right-hand wall round. */
function signSpot(d) {
  const clear = (x, y) =>
    d.entities.every((e) => e.hidden || Math.abs(e.x - x) > 0.09 || Math.abs(e.y - 0.08 * (e.scale || 1) - y) > 0.16) &&
    (d.exits || []).every((o) => Math.abs(o.x - x) > 0.12 || Math.abs(o.y - y) > 0.1);
  for (const [x, y] of [
    [0.9, 0.6],
    [0.1, 0.6],
    [0.9, 0.78],
    [0.1, 0.78],
    [0.5, 0.42],
    [0.3, 0.42],
    [0.7, 0.42],
    [0.9, 0.45],
    [0.1, 0.45],
  ])
    if (clear(x, y)) return { x, y };
  return { x: 0.9, y: 0.6 };
}

export function screenExit(kit) {
  const { p, c, d, S, setup, home, done, head, doneBtn, edit, view, field, toggle, label, seg, note } = kit;
  const ex = d.exits.find((x) => x.id === G.step.exit);
  if (!ex) return kit.reroute();
  const scenes = S.scenes || [],
    mine = scenes.find((x) => x.id === d.sceneId) || null, // the scene of the map this stage is
    target = scenes.find((x) => x.id === ex.to) || null,
    far = mine && target && ex.pair ? (target.scene.exits || []).find((y) => y.id === ex.pair) : null,
    back = far && far.hidden && far.locked ? 'one' : 'both',
    preparing = (S.prep && !S.testing) || !!c.bench(), // a scene is opened to be prepared, not travelled to
    endings = (S.camp && S.camp.endings) || [],
    ending = ex.to && ex.to.startsWith('end:') ? endings.find((e) => 'end:' + e.id === ex.to) || null : null;
  /** Where it leads. On a scene of the map that is a change of the map: the end the way comes in by is made there (or
   * moved, or with "One way" hidden and locked). A stage that is no scene of the map yet only points its sign. */
  const leadTo = (to, how) => {
    const sc = scenes.find((x) => x.id === to),
      end = endings.find((e) => 'end:' + e.id === to),
      named =
        !ex.label || ex.label === 'Exit' || ex.label === WAY_OUT || (target && ex.label === target.name) || (ending && ex.label === ending.name);
    /* the sign is named after the scene it leads to — but not after an ending: the Player would learn it in advance */
    if (named && (sc || end)) ex.label = sc ? sc.name : WAY_OUT;
    if (mine)
      c.mapOp({ op: 'link', from: mine.id, exit: { ...ex }, to, back: how, far: c.rid() }, { step: true }); // (Undo takes it back, both ends)
    else ex.to = to;
  };
  head('Exit', 'Drag it on the stage to where the way out is.');
  add(
    p,
    field({ placeholder: 'Label, e.g. “To the forest”', maxlength: 40, value: ex.label, set: (v) => (ex.label = v || 'Exit') }),
    label('Leads to'),
    h(
      'select',
      { id: 'exitTo', onchange: edit((ev) => leadTo(ev.target.value, back)) },
      h('option', { value: '' }, '— choose a prepared scene —'),
      scenes.filter((x) => x.id !== d.sceneId).map((x) => h('option', { value: x.id, selected: ex.to === x.id }, x.name)),
      endings.length > 0 &&
        h(
          'optgroup',
          { label: 'Or the story ends' },
          endings.map((e) => h('option', { value: 'end:' + e.id, selected: ex.to === 'end:' + e.id }, `Ending: ${e.name}`)),
        ),
    ),
    ending && note(`Whoever goes through it ends the story: “${ending.title || ending.name}” fills the screen once the turn has played.`),
    /* nowhere to lead yet: say so, and where to make somewhere (the sign can stay, and be led later) */
    !ex.to &&
      !scenes.some((x) => x.id !== d.sceneId) &&
      !endings.length && [
        note('There is no other scene yet for it to lead to. Make one on the map — the room next door, a ready-made place — then choose it here.'),
        h('button', { id: 'exitMap', onclick: () => c.overview('map') }, 'Open the map'),
      ],
    mine &&
      target &&
      seg(
        [
          ['both', 'Both ways', { title: `A way back from “${target.name}” too` }],
          ['one', 'One way', { title: `No way back: the end in “${target.name}” is hidden and locked` }],
        ],
        back,
        edit((v) => leadTo(ex.to, v)),
        { id: 'exitBack', label: 'Way back' },
      ),
    /* where whoever comes in through this way stands: beside its sign, or where its mark is dragged on the stage — not
       for one way: nobody comes in by it */
    connected(ex) &&
      back === 'one' &&
      note(`One way: nobody comes into this scene from “${target ? target.name : 'there'}” by it, so it has no arrival point.`),
    connected(ex) &&
      back !== 'one' &&
      seg(
        [
          ['beside', 'Beside the sign', { title: 'Whoever comes in through this way stands just inside it' }],
          ['here', 'Here: drag the mark', { title: 'Drag the mark on the stage (“in from…”) to where they stand' }],
        ],
        ex.arrive ? 'here' : 'beside',
        edit((v) => (ex.arrive = v === 'here' ? ex.arrive || besideSign(ex) : null)),
        { id: 'exitArrive', label: 'Arrival point' },
      ),
    connected(ex) &&
      back !== 'one' &&
      note(
        target
          ? `Whoever comes into this scene from “${target.name}” arrives at the mark — only when the story travels.`
          : 'Whoever comes in through this way arrives at the mark — only when the story travels.',
      ),
    connected(ex) &&
      back !== 'one' &&
      !preparing &&
      toggle({
        id: 'showArrive',
        on: showArrivals(),
        yes: 'Arrival points of every way shown',
        no: 'Show the arrival points of every way',
        title: 'While directing, only this way’s arrival point is shown — unless this is on (it is remembered on this device)',
        onclick: view(toggleArrivals),
      }),
    h(
      'div',
      { class: 'row' },
      toggle({
        id: 'exitLock',
        grow: true,
        on: ex.locked,
        yes: 'Locked',
        no: 'Unlocked',
        title: ex.locked ? 'A locked way refuses the Player — press to unlock it' : 'Press to lock it: a locked way refuses the Player',
        onclick: edit(() => {
          ex.locked = !ex.locked;
          if (!setup) G.log.push(`“${ex.label}” is ${ex.locked ? 'locked' : 'unlocked'}`);
        }),
      }),
      toggle({
        id: 'exitVisible',
        grow: true,
        on: ex.hidden,
        yes: 'Invisible to the Player',
        no: 'Sign visible',
        title: 'An invisible way out: the Player does not see the sign and cannot use it',
        onclick: edit(() => (ex.hidden = !ex.hidden)),
      }),
    ),
    h(
      'div',
      { class: 'row' },
      ending
        ? h(
            'button',
            {
              class: 'grow',
              title: preparing ? 'The ending screen — only you see it' : 'The story ends on it, once this turn has played',
              onclick: () => {
                if (preparing) return c.previewEnding(ending);
                if (c.travelTo(ex.to, ex)) done(`The story ends: “${ending.name}”`);
              },
            },
            preparing ? 'Preview the ending' : 'End the story here',
          )
        : h(
            'button',
            {
              class: 'grow',
              disabled: !ex.to,
              title: preparing
                ? 'Open the scene behind it, as it was saved'
                : 'The story goes through it now: the hero arrives by the end it comes in by',
              onclick: () => {
                const doc = c.travelTo(ex.to, ex); // through this exit: the hero arrives by the end it comes in by
                if (doc) done(preparing ? `“${doc.name}” is on the stage` : `Travelling to “${doc.name}”`);
              },
            },
            preparing ? 'Open that scene' : 'Travel there now',
          ),
      h(
        'button',
        {
          class: 'danger',
          onclick: edit(() => {
            /* a way between two scenes goes as a whole (both its ends); a sign of this stage alone, from the stage */
            if (mine && connected(ex) && (mine.scene.exits || []).some((x) => x.id === ex.id))
              c.mapOp({ op: 'unlink', id: mine.id, exitId: ex.id }, { step: true });
            else d.exits = d.exits.filter((x) => x !== ex);
            home();
          }),
        },
        'Remove exit',
      ),
    ),
    doneBtn(''),
  );
}
