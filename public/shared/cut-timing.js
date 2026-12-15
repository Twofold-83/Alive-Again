/*
 * How long the parts of a finished turn take to watch, in milliseconds. The browser plays a turn by these numbers
 * (stage/playback.js); the server allows for them on the clock of whoever watches (server/scene.js cutEstimate), so
 * watching the other side's turn is not charged to them.
 */
export const LEAD_MS = 2200; // a Director's turn opens on the scene as it was, for a moment: then it is clear what changes
export const CARD_MS = 1900; // a title card is shown...
export const CARD_GAP_MS = 200; // ...and a short pause after it
export const LETTER_IN_MS = 500; // a letter comes up...
export const LETTER_CHAR_MS = 36; // ...is written out letter by letter...
export const letterMs = (len) => LETTER_IN_MS + LETTER_CHAR_MS * len + 1500 + 20 * len; // ...and stays to be read
export const TRAVEL_MS = 2600; // "Travelling to ..." between two places
export const LEVELUP_MS = 2600; // a stat goes up: a fanfare and a banner
export const LEVELUP_LINE_MS = 650; // every further stat in the same banner comes in a moment later
/** How long the level ups of a step take: one banner for all of them. */
export const levelupMs = (ups) => LEVELUP_MS + Math.max(0, ((ups && ups.length) || 0) - 1) * LEVELUP_LINE_MS;
export const AWARD_MS = 1600; // points awarded
export const DICE_MS = 1700; // a die rolls and settles

/* The server's rough allowance for the rest of a step (the browser types lines out letter by letter). */
export const STEP_MS = 1500; // every step, however little happens in it
export const TRACK_TAIL_MS = 900; // after the last recorded movement
export const sayMs = (len) => 900 + 45 * len; // a line in a speech bubble
export const narrationMs = (len) => Math.min(4500, 900 + 40 * len);
export const toldMs = (len) => 1300 + 46 * len; // what the Player did, typed out for the Director
export const TOLD_THING = 24; // what an aimed action or a used item adds to that, in letters
export const MAX_CUT_MS = 240000;
