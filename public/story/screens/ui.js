/*
 * The building blocks every Director screen is made of. Each one draws a small piece of the panel the same way
 * everywhere: an on/off button, a row of choices, − and + for a number, a text field bound to the turn, a grid of
 * things on the stage or of pictures, a saved-things list, a yes/no card.
 *
 * makeUi(kit) gives them the screen's kit (the draft, the story code, the three verbs edit / typed / view).
 * A widget never changes anything by itself: what a press does is the function handed to it, already wrapped
 * in edit() (a change to the turn), view() (only what the panel shows) or whatever the screen needs.
 */
import { h, taps } from '../../core/dom.js';
import { assetUrl } from '../../core/catalog.js';
import { glyphNode } from '../../core/picture.js';

/** Class names from the parts that apply. */
export const cls = (...xs) => xs.filter(Boolean).join(' ');

/** Words for the eye: on a touch screen "click" reads "tap" (core/dom.js taps). */
const read = (text) => (typeof text === 'string' ? taps(text) : text);
/** A small dim label over a group of controls. */
export const label = (text, props = {}) => h('small', { ...props, class: cls('dim', props.class) }, read(text));
/** A line or two that explains what the controls above do. */
export const note = (text, props = {}) => h('p', { ...props, class: cls('dim small', props.class) }, read(text));

/** An on/off button whose words say how it stands now: { id, on, yes, no, title, grow, onclick }. */
export const toggle = ({ id, on, yes, no, title, grow, onclick }) =>
  h('button', { id, title, class: cls(grow && 'grow', on && 'on'), onclick }, on ? yes : no);

/** Buttons for one choice of a few, side by side: items are [value, label, props?]. */
export const segButtons = (items, now, pick, { attr, grow = true } = {}) =>
  items.map(([v, text, props = {}]) =>
    h(
      'button',
      { ...(attr ? { [attr]: v } : {}), ...props, class: cls(grow && 'grow', props.class, v === now && 'on'), onclick: () => pick(v) },
      text,
    ),
  );
/** The same in a row of its own, with a word in front if given: { attr, id, label, grow }. */
export const seg = (items, now, pick, o = {}) =>
  h('div', { class: 'row', id: o.id }, o.label && h('span', { class: 'dim small' }, o.label), segButtons(items, now, pick, o));

/** A wrapping row of chips: items are [value, label]; `now` is the value chosen, or (multi) the list of them. */
export const chipRow = (items, now, pick, { attr, id, extra, multi } = {}) =>
  h(
    'div',
    { class: cls('chips wrap', extra), id },
    items.map(([v, text]) =>
      h('button', { ...(attr ? { [attr]: v } : {}), class: (multi ? now.includes(v) : v === now) ? 'on' : '', onclick: () => pick(v) }, text),
    ),
  );

/** A number with − and + : { label (a node), value (shown between them, or none), dec, inc, props of the row… }. */
export const stepper = ({ label: what, value, dec, inc, decProps = {}, incProps = {}, extra, cls: rowCls = 'row attrrow', ...props }) =>
  h(
    'div',
    { ...props, class: rowCls },
    what,
    h('button', { ...decProps, onclick: dec }, '−'),
    value != null && h('span', { class: 'attrval' }, value),
    h('button', { ...incProps, onclick: inc }, '+'),
    extra,
  );

/** Kept things (rooms, campaigns): open one, or forget it. { open, forget, name, sub, on, openTitle, forgetTitle, empty } */
export const savedList = (items, o) =>
  items.length
    ? items.map((x) =>
        h(
          'div',
          { class: 'row myroom' },
          h(
            'button',
            { class: cls('grow', o.on && o.on(x) && 'on'), title: o.openTitle, onclick: () => o.open(x) },
            h('b', {}, o.name(x)),
            h('small', { class: 'dim' }, o.sub(x)),
          ),
          h('button', { title: o.forgetTitle, onclick: () => o.forget(x) }, '✕'),
        ),
      )
    : label(o.empty);

/** A question the Player's turn put to the Director, with a yes and a no: yes / no are { label, onclick, id }. */
export const askCard = (question, yes, no) =>
  h(
    'div',
    { class: 'card ask' },
    h('b', {}, question),
    h(
      'div',
      { class: 'row' },
      h('button', { class: 'primary grow', id: yes.id, onclick: yes.onclick }, yes.label),
      h('button', { class: 'grow', onclick: no.onclick }, no.label),
    ),
  );

/** The widgets that need the screen's kit: the draft, the story's pictures, the typed() verb. */
export function makeUi(kit) {
  const { c, d, S, code, typed } = kit;

  /** A text field bound to the turn: { value, set (each letter), area (a textarea), …any props of the field }. */
  const field = ({ value, set, area, ...props }) =>
    area
      ? h('textarea', { ...props, ...typed(set) }, value || '') // a textarea shows its text as content, not as a value attribute
      : h('input', { ...props, value: value ?? '', ...typed(set) });

  /** Things on the stage to pick from, as their pictures: { on(e) (shown pressed), pick(e), hero (mark the hero),
   * name(e) (said when pointed at), tag(e) (a number in a corner, to tell look-alikes apart) }. */
  const entityGrid = (list, { on, pick, hero, name, tag } = {}) =>
    h(
      'div',
      { class: 'grid' },
      list.map((e) =>
        h(
          'button',
          {
            class: on ? (on(e) ? 'on' : '') : hero && e.id === d.heroId ? 'heroopt' : null,
            title: name ? name(e) : null,
            'aria-label': name ? name(e) : null,
            onclick: () => pick(e),
          },
          glyphNode(code, e.asset),
          tag && tag(e) ? h('small', { class: 'gtag' }, tag(e)) : null,
        ),
      ),
    );

  /**
   * The story's own pictures to pick one from, then the box to make a new one: { id, now (asset or ''),
   * pick(asset or ''), none: { label, class } for a "no picture" choice first }.
   */
  const pictureGrid = ({ id, now, pick, none }) => [
    h(
      'div',
      { class: 'grid', id },
      none && h('button', { class: cls(none.class, 'gnone', !now && 'on'), onclick: () => pick('') }, none.label), // a word, not a picture
      S.assets
        .filter((a) => !a.part)
        .map((a) =>
          h(
            'button',
            { class: now === 'c:' + a.id ? 'on' : '', title: a.name, onclick: () => pick('c:' + a.id) },
            h('img', { src: assetUrl(code, 'c:' + a.id), alt: a.name, class: 'ownimg' }),
          ),
        ),
    ),
    c.maker('backdrop', (asset) => pick('c:' + asset)),
  ];

  /** How a picture is shown to the Player: on black or over the stage, and the narration typed out under it. */
  const pictureShow = ({ ids, over, setOver, narr }) => [
    seg(
      [
        ['black', 'On black', { id: ids[0] }],
        ['stage', 'Over the stage', { id: ids[1] }],
      ],
      over === 'stage' ? 'stage' : 'black',
      setOver,
    ),
    field({ area: true, maxlength: 400, ...narr }),
  ];

  return { label, note, toggle, segButtons, seg, chipRow, stepper, savedList, askCard, field, entityGrid, pictureGrid, pictureShow };
}
