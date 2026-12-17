/*
 * The picture of a thing, whatever kind of asset it is (see catalog.js): as an element for any screen, or as the
 * url of its file. Everything that shows a thing goes through here, so an art pack (public/packs) reaches them all.
 *
 *   glyphNode(code, asset, cls, view, used, o)   the picture as an element; o.closeup = scale sizes it for a close-up;
 *                                                o.fine shows a thing drawn finer than the stage as it was drawn
 *   spriteUrl(code, asset)                       the file of a sprite's main picture
 *   tileUrl(asset)                               the file of a level tile (p:<slug>)
 */
import { h } from './dom.js';
import { isDoll, dollNode, turnDoll } from './dolls.js';
import { pictureOf, spriteView } from './catalog.js';
import { CLOSEUP_DOLL_EM } from './geom.js';

/**
 * The picture of a thing, as an element. On the stage (cls 'glyph') pixel art is drawn at its true size: one sprite
 * pixel is one doll pixel. With o.closeup (the thing's scale) it is sized for a close-up instead: one sprite pixel is
 * one --cpx.
 */
export function glyphNode(code, asset, cls = '', view = '', used = false, o = {}) {
  const near = o.closeup;
  if (isDoll(asset)) {
    const doll = dollNode(asset, cls);
    if (view === 'back') turnDoll(doll, true);
    if (near != null) doll.style.fontSize = `calc(var(--cpx) * ${near * CLOSEUP_DOLL_EM})`; // a doll is 16 doll pixels wide
    return doll;
  }
  const pic = pictureOf(code, asset, view, used, !!o.fine);
  if (!pic) return h('span', { class: cls }, spriteView(code, asset).glyph);
  const im = h('img', { class: cls + (pic.mirror ? ' mirrored' : '') + (pic.res >= 8 ? ' sharp' : ''), src: pic.url, alt: '', draggable: 'false' }); // mirrored: its back, where none is drawn
  if (near != null) {
    if (pic.w) im.style.width = `calc(var(--cpx) * ${pic.w * near})`;
    else if (pic.res) im.addEventListener('load', () => (im.style.width = `calc(var(--cpx) * ${(im.naturalWidth / pic.res) * near})`));
  } else if (cls === 'glyph') {
    const sized = (w) => {
      im.classList.add('sized');
      im.style.setProperty('--w', w);
    };
    if (pic.w) sized(pic.w);
    else if (asset.startsWith('c:'))
      im.addEventListener('load', () => {
        if (pic.res)
          sized(im.naturalWidth / pic.res); // drawn finer (the sprite editor on a fine thing, Tinker together)
        else if (im.naturalWidth <= 64 && im.naturalHeight <= 64) sized(im.naturalWidth); // a drawing of your own is pixel art too
      });
  }
  return im;
}

/** The file of a sprite's main picture (an art pack's, where one replaces it). */
export function spriteUrl(code, asset) {
  return spriteView(code, asset).img || `px/${String(asset).slice(2)}.png`;
}
/** The file of a level tile. */
export const tileUrl = (asset) => spriteUrl('', asset);
