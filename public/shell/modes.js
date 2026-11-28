/* Which screen a story is played on. Most stories use the story screen (story/turn.js and around it); Dungeon mode
 * has its own screen and its own engine (dungeon/screen.js). The rest of the code asks here, not there. */
import { rpgInit, rpgState, rpgEvent, rpgStop } from '../dungeon/screen.js';
import { $ } from '../core/dom.js';
import { app } from '../core/state.js';
import { onState } from '../story/turn.js';
import { renderChrome } from './chrome.js';

/** A state from the server: shown on the screen its story uses. */
export function showState(s) {
  $('#main').hidden = !!s.rpg;
  $('#rpg').hidden = !s.rpg;
  $('#clock').hidden = !!s.rpg;
  if (!s.rpg) return onState(s);
  app.S = s;
  renderChrome();
  rpgState(s);
}
/** A live event of a Dungeon game. */
export const dungeonEvent = (e) => rpgEvent(e);
/** Leaving: a Dungeon game stops running on this screen. */
export const stopDungeon = () => rpgStop();
export const initDungeon = () => rpgInit();
