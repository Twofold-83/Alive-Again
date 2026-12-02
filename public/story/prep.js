/* The Director's shelf: a strip under the stage, seen only by the Director. It holds the cast (characters kept in
 * the character maker) and whatever the Director has put aside for later — one press puts a thing on the stage.
 * Both are kept on this device (see core/kept.js). */
import { h, toast, clone } from '../core/dom.js';
import { kept, keptVersion } from '../core/kept.js';
import { app } from '../core/state.js';
import { glyphNode } from '../core/picture.js';
import { isDoll, dollNode } from '../core/dolls.js';
import { guidedCtx } from './director.js';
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
    prep = kept.shelf.all();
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
    ...(cast.length ? [h('small', { class: 'dim' }, 'Cast')] : []),
    ...cast.map((c) => tile(c, false)),
    ...(prep.length ? [h('small', { class: 'dim' }, 'Prepared')] : []),
    ...prep.map((x) => tile(x, true)),
    ...(!cast.length && !prep.length
      ? [h('small', { class: 'dim hint' }, 'Characters you keep in the character maker and things you keep for later wait here — only you see this.')]
      : []),
  );
}
