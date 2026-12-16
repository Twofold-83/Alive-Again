/* How much a story may hold, for the browser and the server alike (the server's own limits are in server/config.js). */
export const MAX_ENTITIES = 80; // things on one stage
export const MAX_STEPS = 80; // earlier steps of one Director turn (the browser stops at 79, the step being worked on makes 80)
export const MAX_SCENES = 40; // prepared scenes on the map
export const MAX_EXITS = 12; // ways out of one scene
export const MAX_CLOSEUPS = 60;
export const MAX_ASSETS = 400; // a thing drawn in the sprite editor is up to four small pictures
export const MAX_ASSET_BYTES = 400 * 1024;
/** How finely a picture may be drawn: so many pixels of its file to one pixel of a figure (1, the plain way, is not
 * written down). 8 is the sharp pictures of tools/big/sharp. */
export const FINE = [2, 3, 4, 8];
export const MAX_INV = 24; // things the hero carries
/** How large a thing may be made — on the stage, in a hand, on a close-up — and the sizes − and + step through:
 * a twentieth apart near its own size, where a size is set finely, further apart towards a tenth and ten times. */
export const SIZE_MIN = 0.1;
export const SIZE_MAX = 10;
export const SIZES = [
  0.1, 0.12, 0.14, 0.16, 0.18, 0.2, 0.22, 0.25, 0.28, 0.3, 0.33, 0.36, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 1, 1.05, 1.1,
  1.15, 1.2, 1.3, 1.4, 1.5, 1.6, 1.75, 1.9, 2, 2.25, 2.5, 2.75, 3, 3.5, 4, 4.5, 5, 5.5, 6, 7, 8, 9, 10,
];
/** The next size up (dir 1) or down (dir -1) from `s`; a size between two steps goes to the next one that way. */
export const sizeStep = (s, dir) =>
  (dir > 0 ? SIZES.find((v) => v > s + 1e-6) : SIZES.findLast((v) => v < s - 1e-6)) ?? (dir > 0 ? SIZE_MAX : SIZE_MIN);
/** Which of the sizes is nearest to `s` (its place in SIZES). */
export const sizeAt = (s) => SIZES.reduce((best, v, i) => (Math.abs(v - s) < Math.abs(SIZES[best] - s) ? i : best), 0);
/** A size as a person reads it: 100%. */
export const sizeText = (s) => Math.round(s * 100) + '%';
export const MAX_STATS = 8;
export const ASSET_MIME = /^image\/(png|jpeg|webp|svg\+xml)$/; // what a picture of a story's own may be
export const MAX_VARIANTS = 8; // saved versions of one scene of the map ("Hall — after the fire")
export const MAX_ENDINGS = 12; // a campaign's endings
export const MAX_VARS = 40; // a campaign's variables
export const MAX_CAST_SETS = 20; // a campaign's cast set-ups (each up to MAX_ENTITIES things)
