/* How the main stage is drawn for whoever is looking: what is selected, what the Director's open screen needs on
 * the stage (recording, drawing, bases), what the Player has aimed at. paint() draws it. */
import { renderStage } from '../stage/render.js';
import { quietStage } from '../stage/talk.js';
import { facing, livingFoes } from '../shared/battle.js';
import { guidedTool } from './guided.js';
import { app, stage, shown, directing, heroTurn, playerMode } from '../core/state.js';

/** The stage tool the Director's open screen needs ('rec', 'draw', 'base', 'paint', 'closeup' or ''). */
export function stageTool() {
  return directing() ? guidedTool() : '';
}
/** Director: dragging records a path. */
export const recording = () => stageTool() === 'rec';
/** Director: dragging draws. */
export const drawingOn = () => stageTool() === 'draw';

export function stageOpts() {
  const tool = stageTool(),
    d = app.draft,
    battle = app.S.scene.battle;
  return {
    code: app.code,
    names: app.S.names,
    selId: directing() ? app.selId : null,
    showBase: tool === 'base' ? app.selId : null,
    showBases: tool === 'base',
    pendingRoll: heroTurn() ? d.rollWant || (d.reply && d.reply.roll && !(d.ask && d.ask.rolled) ? d.ask.sides : 0) : 0,
    noAct: (heroTurn() && playerMode() === 'tell') || !!battle || app.S.settings.actLine === false, // the line of what the Player did can be switched off
    seeHidden: app.S.you === 'director', // invisible things: faint for the Director, not there for the Player
    showStart: directing(),
    facing: battle && app.S.whose === 'player' ? facing(app.S.scene) : null, // in a fight the two sides face each other
    hot: battle && app.ui.battleMenu === 'attack' ? new Set(livingFoes(app.S.scene).map((e) => e.id)) : null, // who can be attacked
    camFrame: directing(),
    pickId: heroTurn() && d.reply ? d.reply.id : null,
    pickPlace: heroTurn() && d.reply ? d.reply.index : null,
    dest: heroTurn() && d.walked && d.heroTrack ? { x: d.heroTrack[d.heroTrack.length - 2], y: d.heroTrack[d.heroTrack.length - 1] } : null,
  };
}
/** Draw the stage as it stands (not while a cut plays on it). No talk is left over from a turn that has played: only
 * what whoever's turn it is writes right now is on it (stage/talk.js). */
export function paint() {
  if (app.cut || !app.S) return;
  const writer = heroTurn() ? 'hero' : directing() ? 'director' : '',
    o = stageOpts();
  renderStage(stage, quietStage(shown(), writer), writer === 'hero' ? o : { ...o, noAct: true }); // what the Player did: told in the Director's panel
}
