/* The Director's shelf: a strip under the stage, seen only by the Director. It holds the cast (characters kept in
 * the character maker), whatever the Director has put aside for later — one press puts a thing on the stage — and
 * cut scenes: the steps of a turn (a chain of events, a series of letters being written) kept to be played in any
 * turn of any story. All are kept on this device (see core/kept.js). */
import { h, toast, clone } from '../core/dom.js';
import { kept, keptVersion } from '../core/kept.js';
import { app, directing } from '../core/state.js';
import { glyphNode } from '../core/picture.js';
import { isDoll, dollNode } from '../core/dolls.js';
import { guidedCtx, bringPictures } from './director.js';
import { turnFrames, playCut } from './steps.js';
import { keepCut } from './library.js';
import { askText } from '../core/ask.js';
import { rebuild } from './draft.js';
import { spriteTitle, OWN } from '../core/catalog.js';
import { inStory } from '../build/spriteed.js';

/** What the shelf remembers of a thing, so that it comes back the way it was prepared. */
const PREPARED = ['name', 'pose', 'feel', 'scale', 'flip', 'solid', 'active', 'near', 'view', 'used', 'glow', 'shine', 'base', 'hp', 'maxHp'];

/** A character or a thing kept on this device comes on the stage, as it was prepared. */
export async function putKept(item) {
  let asset;
  try {
    asset = await inStory(item.asset);
  } catch (e) {
    return toast(e.message);
  }
  if (!asset) return toast('That drawing is no longer on this device');
  const e = guidedCtx.addEntity(asset);
  if (!e) return;
  for (const k of PREPARED) if (item[k] != null) e[k] = clone(item[k]);
  if (item.name && item.active === undefined) e.active = { verbs: ['Look at', 'Use', 'Pick up'], re: {} }; // kept by an older version: a named thing was a clickable one
  rebuild();
}
/** Put what is selected on the stage onto the shelf. */
async function prepare() {
  const e = app.draft && app.draft.entities.find((x) => x.id === app.selId);
  if (!e) return toast('Press something on the stage first, then “Keep for later”');
  let asset = e.asset;
  if (asset.startsWith('c:')) {
    const o = [...OWN.values()].find((x) => x.in && x.in[app.code] === asset.slice(2));
    if (!o) return toast('Only library things, characters and your own drawings can be kept for later');
    asset = 'own:' + o.id;
  }
  const keeping = kept.shelf.add({ asset, ...Object.fromEntries(PREPARED.map((k) => [k, clone(e[k] ?? null)])) }, 'asset');
  renderPrep(true); // on the shelf at once
  if (await keeping) toast('Kept on your shelf');
  renderPrep(true); // (a device that refused has said why, and the shelf shows what it really keeps)
}
/** Keep the steps of this turn as a cut scene. */
async function prepareCut() {
  if (!directing() || !app.draft) return toast('On your turn: make the steps of the cut scene, then keep them');
  const frames = turnFrames();
  if (!frames.length) return toast('Nothing has happened in this turn yet — make the steps of the cut scene first, then keep them');
  const n = kept.shelf.all().filter((x) => x.cut).length + 1,
    name = await askText(`Keep the ${frames.length === 1 ? 'step' : frames.length + ' steps'} of this turn as a cut scene. Its name:`, {
      value: 'Cut scene ' + n,
      maxlength: 30,
      yes: 'Keep it',
    });
  if (!name) return;
  const ok = await keepCut(name, frames);
  renderPrep(true, true);
  if (ok) toast(`“${name}” is on your shelf — it stays in this turn too: “Clear steps” if it was only being prepared`);
}
/** A cut scene of the shelf plays in this turn: its pictures come into the story first. */
async function runCut(item, stay) {
  if (!directing() || !app.draft) return toast('You can play it on your turn');
  open = '';
  try {
    await bringPictures(item.pics || []);
  } catch (e) {
    return toast(e.message);
  }
  if (playCut(item.frames, stay))
    toast(`“${item.name}” plays in this turn${stay ? ', and the stage stays as it leaves it' : ', then the stage is as it was'}`);
  renderPrep(true, true);
}
let open = ''; // the cut scene whose two ways to play it are shown
let shownFor = ''; // what the shelf was last drawn for: the story and what is kept on this device
/** The shelf under the stage, for the Director (show). It is drawn again only when what is kept changed, or with `force`. */
export function renderPrep(show, force) {
  const el = document.querySelector('#prep');
  if (!el) return;
  el.hidden = !show;
  if (!show) return;
  const sig = `${app.code}|${keptVersion()}`;
  if (shownFor === sig && !force) return;
  shownFor = sig;
  const cast = kept.cast.all(),
    all = kept.shelf.all(),
    prep = all.filter((x) => !x.cut),
    cuts = all.filter((x) => x.cut);
  const cutTile = (item) => [
    h(
      'span',
      { class: 'preptile cut' + (open === item.asset ? ' open' : ''), 'data-cut': item.name },
      h(
        'button',
        {
          class: 'pick',
          title: `${item.name} — a cut scene of ${item.frames.length} ${item.frames.length === 1 ? 'step' : 'steps'}: play it in this turn`,
          onclick: () => {
            open = open === item.asset ? '' : item.asset;
            renderPrep(true, true);
          },
        },
        h('img', { src: 'px/film-reel.png', alt: '', draggable: 'false' }),
        h('small', {}, item.name),
      ),
      h(
        'button',
        {
          class: 'x',
          title: 'Take off the shelf',
          onclick: () => {
            kept.shelf.remove(item.asset, 'asset');
            renderPrep(true);
          },
        },
        '✕',
      ),
    ),
    open === item.asset &&
      h(
        'span',
        { class: 'cutplay' },
        h(
          'button',
          { id: 'cutBack', title: 'Its steps play, then the stage is as it was before them', onclick: () => runCut(item, false) },
          '▶ Play, then back here',
        ),
        h(
          'button',
          { id: 'cutStay', title: 'Its steps play, and the stage stays as its last step leaves it', onclick: () => runCut(item, true) },
          '▶ Play and stay there',
        ),
      ),
  ];
  const tile = (item, mine) =>
    h(
      'span',
      { class: 'preptile' },
      h(
        'button',
        {
          class: 'pick',
          title: (item.name || (isDoll(item.asset) ? 'A character of your cast' : spriteTitle(item.asset))) + ' — put on the stage',
          onclick: () => putKept(item),
        },
        isDoll(item.asset) ? dollNode(item.asset, '', item.pose) : glyphNode(app.code, item.asset),
      ),
      mine &&
        h(
          'button',
          {
            class: 'x',
            title: 'Take off the shelf',
            onclick: () => {
              kept.shelf.remove(item.asset, 'asset');
              renderPrep(true);
            },
          },
          '✕',
        ),
    );
  el.replaceChildren(
    h('b', {}, 'Shelf'),
    h('button', { id: 'prepAdd', title: 'Keep what is selected on the stage for later', onclick: prepare }, '+ Keep for later'),
    h(
      'button',
      { id: 'cutKeep', title: 'Keep the steps of this turn as a cut scene: play it later, in any turn of any story', onclick: prepareCut },
      '+ Cut scene',
    ),
    ...(cast.length ? [h('small', { class: 'dim' }, 'Cast')] : []),
    ...cast.map((c) => tile(c, false)),
    ...(prep.length ? [h('small', { class: 'dim' }, 'Prepared')] : []),
    ...prep.map((x) => tile(x, true)),
    ...(cuts.length ? [h('small', { class: 'dim' }, 'Cut scenes')] : []),
    ...cuts.flatMap(cutTile).filter(Boolean),
    ...(!cast.length && !all.length
      ? [
          h(
            'small',
            { class: 'dim hint' },
            'Characters you keep in the character maker, things you keep for later and cut scenes — the steps of a turn, kept to play again — wait here. Only you see this.',
          ),
        ]
      : []),
  );
}
