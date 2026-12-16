/* How the main stage is drawn for whoever is looking: what is selected, what the Director's open screen needs on
 * the stage (recording, drawing, bases), what the Player has aimed at. paint() draws it. */
import { renderStage } from '../stage/render.js';
import { quietStage } from '../stage/talk.js';
import { facing, livingFoes } from '../shared/battle.js';
import { guidedTool, G } from './guided.js';
import { app, stage, shown, directing, heroTurn, playerMode, isPrep, isTesting } from '../core/state.js';
import { showArrivals } from '../build/overview.js';
import { actionUi } from './actionbar.js';
import { verbName } from '../shared/actionui.js';

/** The stage tool the Director's open screen needs ('rec', 'draw', 'base', 'paint', 'closeup' or ''). */
export function stageTool() {
  return directing() ? guidedTool() : '';
}
/** Director: dragging records a path. */
export const recording = () => stageTool() === 'rec';
/** Director: dragging draws. */
export const drawingOn = () => stageTool() === 'draw';

/** Arrival points on the Director's stage: all of them while preparing — a campaign, or another stage on the workbench —
 * (or with "Show arrival points" on), else the one of the exit whose screen is open. */
function arrivalsShown() {
  if (!directing()) return null;
  if ((isPrep() && !isTesting()) || app.bench || showArrivals()) return true;
  return G.path[G.path.length - 1] === 'exit' ? G.step.exit || null : null;
}
/** The ways out of the stage nobody comes in by ("One way": their end in the other scene is hidden and locked) — they
 * have no arrival point to show. */
function oneWays(d) {
  const out = new Set();
  for (const x of d.exits || []) {
    const far = x.pair && (app.S.scenes || []).find((s) => s.id === x.to),
      y = far && (far.scene.exits || []).find((e) => e.id === x.pair);
    if (y && y.hidden && y.locked) out.add(x.id);
  }
  return out;
}
export function stageOpts() {
  const tool = stageTool(),
    d = app.draft,
    battle = app.S.scene.battle,
    showArrive = arrivalsShown();
  return {
    code: app.code,
    names: app.S.names,
    selId: directing() ? app.selId : null,
    showBase: tool === 'base' ? app.selId : null,
    showBases: tool === 'base',
    pendingRoll: heroTurn() ? d.rollWant || (d.reply && d.reply.roll && !(d.ask && d.ask.rolled) ? d.ask.sides : 0) : 0,
    noAct: (heroTurn() && playerMode() === 'tell') || !!battle || app.S.settings.actLine === false, // the line of what the Player did can be switched off
    say: app.S.you === 'player' ? (v) => verbName(actionUi(), v) : undefined, // the Player reads an action by the Director's name for it
    seeHidden: app.S.you === 'director', // invisible things: faint for the Director, not there for the Player
    bgOff: !directing(), // background things: the Director picks them to change them, nobody else can point at them
    showStart: directing(),
    showArrive,
    dragArrive: directing() && G.path[G.path.length - 1] === 'exit' ? G.step.exit || null : null, // its screen is open: its mark can be dragged
    sceneNames: showArrive ? Object.fromEntries((app.S.scenes || []).map((x) => [x.id, x.name])) : null,
    oneWay: showArrive ? oneWays(d) : null,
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
  /* the camera is the film's: once it has played, the stage is seen whole again (it eases back, css/stage.css) */
  renderStage(stage, quietStage(shown(), writer), writer === 'hero' ? { ...o, noCam: true } : { ...o, noAct: true, noCam: true }); // what the Player did: told in the Director's panel
}
