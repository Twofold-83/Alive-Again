/* The Director's close-ups: pictures to investigate. Make one, put things and hot spots on it, show it to the
 * Player — and change it as they act in it (take the ketchup out: it is gone from the fridge for good).
 * Close-ups are kept with the story, not with the turn: a change is saved at once (c.saveCloseups). */
import { h, add } from '../../core/dom.js';
import { ask } from '../../core/ask.js';
import { assetUrl } from '../../core/catalog.js';
import { CLOSEUP_VERBS } from '../../shared/closeups.js';
import { pointText } from '../../shared/scene-model.js';
import { sizeStep, sizeText } from '../../shared/limits.js';
import { G } from '../guided.js';

export function screenCloseup(kit) {
  const list = kit.c.closeups(),
    cu = list.find((x) => x.id === G.cu);
  if (cu) oneCloseup(kit, list, cu);
  else allCloseups(kit, list);
}

/** A change to a close-up: kept, and the panel drawn again. */
const saved =
  (c, fn) =>
  (...a) => {
    fn(...a);
    c.saveCloseups();
    c.rebuild();
  };

/** A new close-up, empty, with the usual verbs (in `list`, which it joins). */
export function newCloseup(list, rid) {
  const x = { id: rid(), name: `Close-up ${list.length + 1}`, image: '', verbs: [...CLOSEUP_VERBS], things: [], spots: [] };
  list.push(x);
  return x;
}
function allCloseups(kit, list) {
  const { p, c, d, code, head, note } = kit;
  const open = (id) => {
    G.cu = id;
    G.cuSel = '';
  };
  head('Close-ups', 'Pictures the Player can investigate: a picture, things on it, hot spots to click. Every change stays.');
  add(
    p,
    h('button', { id: 'cuNew', class: 'primary', onclick: saved(c, () => open(newCloseup(list, c.rid).id)) }, '+ New close-up'),
    list.length
      ? h(
          'div',
          { class: 'col', id: 'cuList' },
          list.map((x) =>
            h(
              'button',
              { class: 'mapdoc' + (d.inspect && d.inspect.id === x.id ? ' on' : ''), onclick: kit.view(() => open(x.id)) },
              h('i', { style: x.image ? `background:url("${assetUrl(code, x.image)}") center/cover` : 'background:#000' }),
              h('span', {}, h('b', {}, x.name), h('small', {}, `${x.spots.length} hot spots · ${x.things.length} things`)),
            ),
          ),
        )
      : note(
          'None yet. A close-up is, for example, what is inside the fridge: a picture with the ketchup and the mustard on it, each something to look at or to take.',
        ),
  );
}

function oneCloseup(kit, list, cu) {
  const { p, c, d, S, head, searchGrid, view, note, toggle, chipRow, pictureGrid } = kit;
  const save = (fn) => saved(c, fn);
  const sel = cu.spots.find((x) => x.id === G.cuSel) || cu.things.find((x) => x.id === G.cuSel) || null,
    isSpot = sel && cu.spots.includes(sel),
    pt = d.point && d.point.cu === cu.id ? d.point : null;
  head(cu.name, 'Drag things and hot spots on the picture; drag the corner of a hot spot to size it.');
  add(
    p,
    pt &&
      h(
        'div',
        { class: 'card told' },
        h('b', {}, `${S.names.player}: ${pointText(d)}`),
        note(
          'Answer it here: change the picture, give them what they took, or say what happens. Then end your turn — they stay in the picture until they press Exit.',
        ),
      ),
    h('input', {
      id: 'cuName',
      maxlength: 40,
      value: cu.name,
      oninput: (ev) => {
        cu.name = ev.target.value;
        c.saveCloseups();
      },
    }),
    S.mode === 'direct' &&
      h(
        'button',
        {
          id: 'cuToCampaign',
          title: 'This close-up, as it is now, into the campaign in your library (this game keeps every change anyway)',
          onclick: () => c.closeupToCampaign(cu),
        },
        'Save to campaign',
      ),
    h('b', { class: 'actlab' }, 'Picture'),
    pictureGrid({ id: 'cuPics', now: cu.image, pick: save((img) => (cu.image = img)), none: { label: 'Black', class: 'cublack' } }),
    h(
      'div',
      { class: 'row' },
      h(
        'button',
        {
          id: 'cuAddSpot',
          class: 'grow',
          onclick: save(() => {
            const s = { id: c.rid(), x: 0.38, y: 0.38, w: 0.22, h: 0.22, name: '' };
            cu.spots.push(s);
            G.cuSel = s.id;
          }),
        },
        '+ Hot spot',
      ),
      toggle({
        id: 'cuAddThing',
        grow: true,
        on: G.step.cuAdding,
        yes: '+ Thing on the picture',
        no: '+ Thing on the picture',
        onclick: view(() => (G.step.cuAdding = !G.step.cuAdding)),
      }),
    ),
    G.step.cuAdding &&
      searchGrid(
        save((i) => {
          const t = { id: c.rid(), asset: i.asset, x: 0.5, y: 0.7, scale: 2, name: '', hidden: false };
          cu.things.push(t);
          G.cuSel = t.id;
          G.step.cuAdding = false;
        }),
        'Search: ketchup, bottle, jar, key…',
      ),
    sel && picked(kit, cu, sel, isSpot, save),
    /* what the Player may do in it */
    h('b', { class: 'actlab' }, `What ${S.names.player} may do in it`),
    chipRow(
      CLOSEUP_VERBS.map((v) => [v, v]),
      cu.verbs,
      save((v) => (cu.verbs = cu.verbs.includes(v) ? cu.verbs.filter((x) => x !== v) : CLOSEUP_VERBS.filter((x) => x === v || cu.verbs.includes(x)))),
      { attr: 'data-verb', id: 'cuVerbs', multi: true },
    ),
    showCard(kit, cu),
    h(
      'div',
      { class: 'row' },
      h(
        'button',
        {
          class: 'grow',
          onclick: view(() => {
            G.cu = '';
            G.cuSel = '';
          }),
        },
        'All close-ups',
      ),
      h(
        'button',
        {
          class: 'danger',
          onclick: async () => {
            if (!(await ask(`Delete the close-up “${cu.name}”?`, { yes: 'Delete', danger: true }))) return;
            save(() => {
              list.splice(list.indexOf(cu), 1);
              if (d.inspect && d.inspect.id === cu.id) d.inspect = null;
              G.cu = '';
            })();
          },
        },
        'Delete',
      ),
    ),
  );
}

/** The hot spot or thing picked on the picture: its name, size, whether the Player sees it; give it, remove it. */
function picked(kit, cu, sel, isSpot, save) {
  const { c, S, setup, toggle, stepper } = kit;
  const size = (dir) => save(() => (sel.scale = sizeStep(sel.scale, dir))); // one size up or down (shared/limits.js SIZES)
  return h(
    'div',
    { class: 'card', id: 'cuSel' },
    h('h3', {}, isSpot ? 'Hot spot' : 'Thing on the picture'),
    h('input', {
      id: 'cuSelName',
      maxlength: 40,
      placeholder: isSpot ? 'What it is, e.g. “Ketchup”' : 'Its name (unnamed, it cannot be clicked)',
      value: sel.name,
      oninput: (ev) => {
        sel.name = ev.target.value;
        c.saveCloseups();
      },
    }),
    !isSpot &&
      stepper({
        cls: 'row',
        label: h('span', { class: 'dim small grow' }, 'Size'),
        value: sizeText(sel.scale),
        dec: size(-1),
        inc: size(1),
        decProps: { id: 'cuSmaller' },
        incProps: { id: 'cuBigger' },
        extra: toggle({
          id: 'cuVisible',
          on: sel.hidden,
          yes: 'Invisible to the Player',
          no: 'Visible',
          onclick: save(() => (sel.hidden = !sel.hidden)),
        }),
      }),
    h(
      'div',
      { class: 'row' },
      !isSpot &&
        h(
          'button',
          {
            id: 'cuGive',
            class: 'grow primary',
            title: `It goes into ${S.names.player}’s inventory, and it is gone from the picture`,
            onclick: () => {
              const item = c.giveItem({ asset: sel.asset, name: sel.name });
              if (!item) return;
              save(() => {
                cu.things = cu.things.filter((x) => x !== sel);
                G.cuSel = '';
                G.gifts.push({ turn: S.turn, cu: cu.id, thing: sel, item: item.id }); // Undo puts it back on the picture
                if (!setup) G.log.push(`${S.names.player} takes ${sel.name || c.label(sel.asset)}`);
              })();
            },
          },
          `Give to ${S.names.player}`,
        ),
      h(
        'button',
        {
          class: 'danger',
          onclick: save(() => {
            if (isSpot) cu.spots = cu.spots.filter((x) => x !== sel);
            else cu.things = cu.things.filter((x) => x !== sel);
            G.cuSel = '';
          }),
        },
        'Remove',
      ),
    ),
  );
}

/** Show it to the Player, on black or over the stage, with narration; or close it for them. */
function showCard(kit, cu) {
  const { d, S, done, edit, note, pictureShow } = kit;
  const showing = d.inspect && d.inspect.id === cu.id,
    /* how it will be shown, until it is: kept for this close-up only */
    pend = G.step.show.cu === cu.id ? G.step.show : { cu: cu.id, over: '', narr: '' },
    keep = () => (G.step.show = pend);
  return h(
    'div',
    { class: 'card', id: 'cuShow' },
    h('h3', {}, showing ? `${S.names.player} is looking at it` : `Show it to ${S.names.player}`),
    pictureShow({
      ids: ['cuBlack', 'cuOver'],
      over: showing ? d.inspect.over : pend.over,
      setOver: edit((v) => {
        if (showing) d.inspect.over = v;
        else keep().over = v;
      }),
      narr: {
        id: 'cuNarr',
        rows: 2,
        placeholder: 'Narration when it opens (optional)',
        value: showing ? d.inspect.narr : pend.narr,
        set: (v) => {
          if (showing) d.inspect.narr = v;
          else keep().narr = v;
        },
      },
    }),
    showing
      ? h('button', { id: 'cuStop', onclick: edit(() => (d.inspect = null)) }, 'Close it for the Player')
      : h(
          'button',
          {
            id: 'cuShowBtn',
            class: 'primary',
            onclick: () => {
              d.inspect = { id: cu.id, over: pend.over || 'black', narr: pend.narr };
              done(`${S.names.player} looks at ${cu.name}`);
            },
          },
          `Show it to ${S.names.player}`,
        ),
    note(
      `${S.names.player} clicks hot spots and named things; each action comes to you, the picture stays open until they press Exit. A clickable thing can also open it by itself (its actions).`,
    ),
  );
}
