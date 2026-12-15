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
export const MAX_STATS = 8;
export const ASSET_MIME = /^image\/(png|jpeg|webp|svg\+xml)$/; // what a picture of a story's own may be
export const MAX_VARIANTS = 8; // saved versions of one scene of the map ("Hall — after the fire")
export const MAX_ENDINGS = 12; // a campaign's endings
export const MAX_VARS = 40; // a campaign's variables
export const MAX_CAST_SETS = 20; // a campaign's cast set-ups (each up to MAX_ENTITIES things)
