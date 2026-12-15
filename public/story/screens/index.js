/*
 * Every screen of the Director's question tree, by the name used in G.path — the one place to look them up.
 *
 *   story/      the step's menu (root) and the questions the Player's turn left, story settings (and the Player's
 *               controls in an adventure: actionui), Claude
 *   thing/      one character or thing: its tools (hub), moving and speaking (motion), fighting (fight),
 *               being clicked, tied, standing somewhere (behaviour)
 *   add.js      "Add something"            exit.js   a way out to another scene
 *   scene/      how the place feels (mood), the room itself (room), camera, narration and drawing (stage)
 *   player/     what to ask of the Player (ask), their sheet, points and gifts (sheet), a battle (battle)
 *   closeup.js  pictures to investigate        dialogue.js  dialogue trees: what beings say, the Player's answers
 *   ui.js       the widgets they are all built of
 */
import { screenRoot } from './story/root.js';
import { screenRules } from './story/settings.js';
import { screenActionUi } from './story/actionui.js';
import { screenClaude } from './story/claude.js';
import { screenThing } from './thing/hub.js';
import { screenFight } from './thing/fight.js';
import { screenPose, screenSwap, screenSpeak, screenMove, screenMoveDrag, screenMoveRec } from './thing/motion.js';
import { screenActive, screenTie, screenBase, pickTie, pickBase } from './thing/behaviour.js';
import { screenAdd, screenAddChar, screenAddEnv, screenAddSearch, screenAddOwn } from './add.js';
import { screenExit } from './exit.js';
import {
  screenScene,
  screenScenePrepared,
  screenSceneLight,
  screenSceneWeather,
  screenSceneMusic,
  screenSceneCard,
  screenSceneLetter,
  screenSceneEnding,
  screenMoment,
} from './scene/mood.js';
import { screenVars } from './story/vars.js';
import { screenRoom, screenPaint } from './scene/room.js';
import { screenCamera, screenNarrate, screenDraw } from './scene/stage.js';
import { screenAsk } from './player/ask.js';
import { screenSheet, screenAward, screenGive, pickGive } from './player/sheet.js';
import { screenBattle } from './player/battle.js';
import { screenCloseup } from './closeup.js';
import { screenDialogue } from './dialogue.js';

export const SCREENS = {
  root: screenRoot,
  /* the story */
  rules: screenRules,
  actionui: screenActionUi, // the Player's controls in an adventure
  claude: screenClaude,
  /* one thing */
  thing: screenThing,
  swap: screenSwap,
  pose: screenPose,
  speak: screenSpeak,
  move: screenMove,
  'move:drag': screenMoveDrag,
  'move:rec': screenMoveRec,
  fight: screenFight,
  active: screenActive,
  tie: screenTie,
  base: screenBase,
  /* adding things, exits */
  add: screenAdd,
  'add:char': screenAddChar, // the four branches of the library share one screen: G.path says which
  'add:thing': screenAddChar,
  'add:tile': screenAddChar,
  'add:fx': screenAddChar,
  'add:env': screenAddEnv,
  'add:search': screenAddSearch,
  'add:own': screenAddOwn,
  exit: screenExit,
  /* the place */
  scene: screenScene,
  'scene:prepared': screenScenePrepared,
  'scene:light': screenSceneLight,
  'scene:weather': screenSceneWeather,
  'scene:music': screenSceneMusic,
  'scene:card': screenSceneCard,
  'scene:letter': screenSceneLetter,
  'scene:ending': screenSceneEnding,
  vars: screenVars, // the campaign's variables, their values now
  moment: screenMoment,
  room: screenRoom,
  paint: screenPaint,
  camera: screenCamera,
  narrate: screenNarrate,
  draw: screenDraw,
  /* the Player */
  ask: screenAsk,
  sheet: screenSheet,
  award: screenAward,
  give: screenGive,
  battle: screenBattle,
  closeup: screenCloseup,
  dialogue: screenDialogue,
};

/** Screens that take a tap on the stage as their answer: (id of what was tapped, { c, d, sel, setup, done }). */
export const PICKS = { tie: pickTie, base: pickBase, give: pickGive };

/** The stage tool each screen needs (see guidedTool): dragging records a path, draws, sets a base line, paints. */
export const TOOLS = { 'move:rec': 'rec', draw: 'draw', base: 'base', paint: 'paint', closeup: 'closeup' };
