/*
 * Where things go on the stage, worked out in one place. A scene keeps positions as fractions of the stage
 * (x of its width, y of its height, measured at a thing's feet); everything here turns those into what is drawn.
 *
 * The stage is 4:3 and is measured in units of --u, an eighth of its width (set by render.js); a thing of scale 1
 * is drawn at a font size of SPRITE units, and its picture is sized in em of that font: one sprite pixel (one doll
 * pixel) is DOLL_PX_EM of it.
 */
import { clamp } from './dom.js';
import { pixelInfo } from './catalog.js';
import { LEVEL_W, LEVEL_H } from '../shared/scene-model.js';

/** The stage is this many units of --u wide, and this many tall. */
export const UNITS = 8,
  ASPECT = 4 / 3,
  UNITS_TALL = UNITS / ASPECT; // 6
/** How big a thing of scale 1 is drawn, in units of --u: a person is a tile and a half tall. */
export const SPRITE = 0.74;
/** One sprite pixel, in em of the figure's own font size (see .doll and img.glyph.sized in stage.css). */
export const DOLL_PX_EM = 0.0422;
/** A close-up is this many sprite pixels wide at scale 1 (--cpx is one of them): things are seen from near by. */
export const CLOSEUP_PX = 160;
/** The font size of a paper doll in a close-up, in --cpx at scale 1: one doll pixel is one close-up pixel (1 / DOLL_PX_EM, as it always was rounded). */
export const CLOSEUP_DOLL_EM = 23.7;

/* How far above its feet a few things sit, in stage heights (times the thing's scale where it says so) */
/** a light shines from a little above the feet (x scale) */
export const LIGHT_LIFT = 0.07;
/** a blow lands about the middle of the body (x scale) */
export const IMPACT_LIFT = 0.09;
/** the camera leans in on a speaker a little above the feet (x scale) */
export const SPEAKER_LIFT = 0.1;
/** a thing held in a hand hangs a little below it (x the held thing's scale) */
export const HELD_DROP = 0.02;
/** something thrown leaves from about the thrower's chest and lands on the target's (not scaled) */
export const THROW_FROM = 0.12,
  THROW_TO = 0.1;
/** a speech bubble keeps this gap above the head, in units of --u */
export const BUBBLE_GAP = 0.12;

/** Where the hands of a figure that is not a paper doll are, in its own picture: a third of its width out from the
 * middle, and 40% of its height above its feet (a standing figure's hands hang by its hips). Fractions of its picture. */
export const HAND_BOX = { x: 0.34, y: 0.6 };
/** That hand on the stage: { x, y } (hand 'l' is on the left of the picture, 'r' on the right, unless it is mirrored). */
export function plainHand(par, hand, mirrored) {
  const w = pixelInfo(par.asset).w,
    wide = ((w ? w * DOLL_PX_EM : 1) * SPRITE * (par.scale || 1)) / UNITS,
    side = (hand === 'l' ? -1 : 1) * (mirrored ? -1 : 1);
  return { x: par.x + side * HAND_BOX.x * wide, y: par.y - ((1 - HAND_BOX.y) * tallU(par)) / UNITS_TALL };
}
/** How tall a thing stands, in em of its own font size. */
export function tallEm(asset) {
  if (typeof asset === 'string' && asset.startsWith('d:')) return 1.5; // a paper doll (core/dolls.js)
  const h = pixelInfo(asset).h;
  return h ? h * DOLL_PX_EM + 0.12 : 1.22;
}
/** How tall a thing is drawn, in units of --u. */
export const tallU = (e) => e.scale * SPRITE * tallEm(e.asset);
/** The top of a thing's head, as a fraction of the stage height (at = where it stands, if not where e says). */
export const headY = (e, at = e) => at.y - (tallEm(e.asset) * e.scale * SPRITE) / UNITS_TALL;
/** A point `lift` stage heights above a thing's feet, times its scale. */
export const aboveFeet = (y, scale, lift) => y - lift * scale;

/** One sprite pixel of a thing of this scale, as a fraction of the stage width. */
export const spritePx = (scale) => (DOLL_PX_EM * SPRITE * scale) / UNITS;
/** A length across the stage (a fraction of its width) as a fraction of its height. */
export const widthToHeight = (w) => (w * 4) / 3;

/** A fraction of the stage as a CSS percentage. */
export const pct = (v) => v * 100 + '%';
/** left/top of a point on the stage, as inline CSS. */
export const posStyle = (x, y) => `left:${x * 100}%;top:${y * 100}%`;
/** left/top/width/height of a box on the stage, as inline CSS. */
export const boxStyle = (x, y, w, hh) => `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${hh * 100}%`;
/** The font size a thing of this scale is drawn at. */
export const spriteFont = (scale) => `calc(var(--u) * ${scale * SPRITE})`;

/** Where a thing stands on a level's tile (cx, cy): in the middle of it, just above its bottom edge. */
export const tileSpot = (cx, cy) => ({ x: (cx + 0.5) / LEVEL_W, y: (cy + 0.92) / LEVEL_H });

/**
 * The camera: zoomed in onto cam { x, y, z } (z > 1), or not at all. Returns the zoom, where the world's corner
 * goes (pan, in % of the stage) and the CSS transform of the world layer.
 */
export function camTransform(cam) {
  if (!cam || !(cam.z > 1)) return { zoom: 1, panX: 0, panY: 0, transform: '' };
  const c = (v) => clamp(50 - v * cam.z * 100, (1 - cam.z) * 100, 0);
  const panX = c(cam.x),
    panY = c(cam.y);
  return { zoom: cam.z, panX, panY, transform: `translate(${panX}%, ${panY}%) scale(${cam.z})` };
}
/** Where a point of the world is seen on the screen, in % of the stage (speech bubbles live on the screen). */
export const worldToScreen = (view, x, y) => ({ x: x * 100 * view.zoom + view.panX, y: y * 100 * view.zoom + view.panY });
/** The frame that shows the Director what the camera will see, as inline CSS. */
export function camFrame(cam) {
  if (!cam || !(cam.z > 1)) return 'display:none';
  const z = cam.z;
  return `display:block;width:${100 / z}%;height:${100 / z}%;left:${clamp(cam.x - 0.5 / z, 0, 1 - 1 / z) * 100}%;top:${clamp(cam.y - 0.5 / z, 0, 1 - 1 / z) * 100}%`;
}

/** Which way a walking being turns as it moves on by (dx, dy), in stage fractions: 'back' going up the stage (north,
 * away from us), 'front' coming down towards us, '' going sideways; `was` while the step is too small to tell. */
export function walkTurn(dx, dy, was = '') {
  const ax = Math.abs(dx),
    ay = Math.abs(dy);
  if (ay > 0.0008 && ay > ax * 1.2) return dy < 0 ? 'back' : 'front';
  if (ax > 0.0008 && ax > ay * 1.2) return '';
  return was;
}
