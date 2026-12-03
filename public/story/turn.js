/* A turn in a story: every state from the server arrives in onState(); submit() sends my turn.
 * The draft and undo live in draft.js, the Director's steps in steps.js, what plays on the stage in cuts.js. */
import { setCustomAssets } from '../core/catalog.js';
import { audio } from '../core/audio.js';
import { playTurn } from '../stage/playback.js';
import { playFight } from '../stage/fight.js';
import { normScene } from '../shared/scene-model.js';
import { toast } from '../core/dom.js';
import { act } from '../core/net.js';
import { closeAll } from '../core/overlay.js';
import { myTurn, directing, stage, hero, app, holdPending, resetTurnUi, isHotseat, turnLabel } from '../core/state.js';
import { syncBattle } from './battle-ui.js';
import { resetGuided, guidedStart } from './guided.js';
import { playCut, skipCut, clearCuts } from './cuts.js';
import { stageOpts } from './stage-opts.js';
import { initDraft, dropSavedDraft, saveDraft, flushDraft, settleWalk } from './draft.js';
import { finalScene } from './steps.js';
import { talkStart } from './screens/dialogue.js';
import { render, invalidate } from './redraw.js';
import { afterState, flush as flushSave, mirror, keepPlayed } from './autosave.js';
import { refreshOverview, turnWaits } from '../build/overview.js';
import { refreshSaveLoad } from '../build/saveload.js';
import { benchAtTurnEnd, benchGone, syncBench } from './bench.js';
import { showEnding, endingGone } from './ending.js';
import { flushTrees } from './dialogue-ui.js';
import { flushCloseups } from './closeup-ui.js';
import { flushInfo, storyCovered } from './director.js';

/** A state of the story from the server. (Dungeon mode has its own screen: shell/modes.js sends its states there.) */
export function onState(s) {
  const prev = app.S;
  holdPending(prev, s); // the Director's own changes not yet confirmed by the server win
  normScene(s.scene);
  normScene(s.before);
  app.S = s;
  setCustomAssets(s.assets);
  app.localDeadline = s.remainingMs != null ? performance.now() + s.remainingMs : 0;
  const newTurn = !prev || prev.turn !== s.turn || prev.you !== s.you || prev.ended !== s.ended;
  const fought = !!prev && !!s.fight && s.fight.n > ((prev.fight && prev.fight.n) || 0); // new events of a battle came with this state
  /* the Player ended their turn while the Director works on another stage: the copy stays on the stage until the
     Director has said what becomes of it (story/bench.js), and only then does the turn play */
  const benchWaits = newTurn && !!app.bench && !!prev && !s.ended && prev.whose === 'player' && s.whose === 'director';
  if (newTurn) {
    clearCuts(); // what was still playing (or waiting to) belongs to the turn that is over
    app.submitting = false;
    resetTurnUi();
    closeAll('turn'); // menus, notes and cards of the turn that is over
    document.querySelector('#toast').hidden = true; // and a note about it ("drag it into place…"): the moment has passed
    resetGuided();
    if (!benchWaits) {
      benchGone(); // (a story that ended put the workbench away: its copy is kept for later)
      initDraft();
    }
    if (directing()) {
      guidedStart(app.draft);
      talkStart(app.draft); // their own words in a conversation: the turn opens on where they lead
    }
    if (benchWaits) benchAtTurnEnd();
    if (prev && prev.whose === 'player' && s.whose === 'director' && s.you === 'director' && !isHotseat()) holdWhileCovered(s);
    if (prev && s.lastTimeout && prev.turn !== s.turn && prev.you === prev.whose && !isHotseat())
      toast('Time ran out — your turn was sent as it was');
    if (prev && !prev.ended && s.ended && !s.ending) audio.sfx('theend'); // (an ending has a tune of its own)
    /* the turn just played is shown to the other side; the Player has seen their own as they played it (one person
       playing both sides watches every turn, as the other side would). Asked of the turn that came, not of the one
       before: a phone that missed a state (its stream dropped while the clock ran out) still watches the Director's. */
    const ownTurn = s.you === 'player' && s.whose === 'director' && !isHotseat();
    if (prev && prev.turn !== s.turn && s.turn > 0 && (!s.ended || s.ending) && !fought && !ownTurn) playLastTurn(s); // a turn that ends the story on an ending is watched first
    if (s.ended && s.ending && !(prev && prev.ended))
      playCut('ending', (done) => (showEnding(s.ending, { endTest: s.testing ? () => testPlay(true) : null }), done(), { skip() {} })); // then the ending, on both sides
    if (!s.ended) endingGone();
  }
  /* a battle: a round was fought (or a line spoken in it) — both sides watch it, event by event */
  if (fought) {
    if (!newTurn && myTurn()) {
      dropSavedDraft(); // the command that was just carried out must not come back with the saved draft
      initDraft();
    }
    queueFight({ before: s.fight.before, events: s.fight.events, mine: prev.you === 'player' || !!prev.hotseat });
  }
  syncBench(s); // the workbench as the story has it (opened or put away elsewhere: a reload, another tab)
  if (newTurn) keepPlayed(prev, s); // a game being played is kept on this device after every turn
  afterState(prev, newTurn); // preparing a campaign: the library follows the story's campaign
  refreshOverview(); // the Campaign Overview, if it is open, shows what came
  refreshSaveLoad(); // and so does Save / Load
  render();
}

/** Present what just happened before handing over control. */
function playLastTurn(s) {
  const by = s.whose === 'director' ? 'player' : 'director';
  if (s.turn === 1 && s.info.title) {
    const first = s.scene.steps[0] || s.scene;
    if (!first.card) first.card = s.info.title;
  } // the story opens on its title
  const stinger = myTurn() ? (isHotseat() ? turnLabel() : 'Your turn') : '';
  playCut(
    'turn',
    (done) =>
      playTurn(
        stage,
        s.before,
        s.scene,
        { ...stageOpts(), selId: null, pendingRoll: 0, dest: null, camFrame: false, by, sfx: audio.sfx, who: s.names[by], stinger },
        done,
      ),
    () => {
      if (!myTurn()) return;
      audio.blip();
      if (navigator.vibrate) navigator.vibrate(120);
    },
  );
}

/** The Player ended their turn while a full-screen screen covers the story (the Campaign Overview, Save / Load, a maker):
 * the turn waits to be played until the Director is back on the stage — told so meanwhile (the Overview says it until
 * then). Their clock waits too (director.js syncAside). */
function holdWhileCovered(s) {
  playCut('held', (done) => {
    if (!storyCovered()) return void done();
    toast(`${s.names.player} has ended their turn — it plays when you are back on the stage`);
    turnWaits(true);
    const t = setInterval(() => storyCovered() || stop(), 200),
      stop = () => {
        clearInterval(t);
        turnWaits(false);
        done();
      };
    return { hold: true, skip: stop };
  });
}

/** A batch of battle events, played after whatever is on the stage now; the panels follow the stage (app.fight). */
function queueFight(f) {
  playCut(
    'fight',
    (done) => {
      app.fight = { frame: null, msg: '', mine: f.mine };
      invalidate('panel');
      return playFight(
        stage,
        normScene(f.before),
        f.events,
        {
          ...stageOpts(),
          sfx: audio.sfx,
          onChange(frame, msg) {
            Object.assign(app.fight, { frame, msg });
            syncBattle();
          },
        },
        done,
      );
    },
    (more) => {
      app.fight = null;
      app.battle.busy = false;
      invalidate('panel');
      if (!more && myTurn() && !app.S.scene.battle) audio.blip(); // the fight is over and the turn is mine
    },
  );
}

/** Changes of the campaign still waiting for the typing to stop (a dialogue tree, a close-up, the title screen) go
 * before the turn does: one person playing both sides hands the Director's seat over with it, and a test starts from them. */
const sendWaiting = () => Promise.all([flushTrees(), flushCloseups(), flushInfo()]);

export async function submit() {
  if (app.submitting || !myTurn() || app.bench) return; // (from the workbench, the way back to the live stage comes first)
  skipCut(true);
  settleWalk();
  saveDraft(); // the Player's order of doing things is brought up to date with the rest
  flushDraft();
  app.submitting = true;
  render();
  audio.sfx('send');
  const turn = app.S.turn;
  await sendWaiting();
  if (!app.submitting || !app.S || app.S.turn !== turn) return; // the clock handed the turn over meanwhile
  const d = app.draft,
    me = hero(d),
    roll = d.rollWant || 0;
  const body =
    app.S.you === 'director'
      ? { turn, scene: finalScene(), roll }
      : {
          answer: d.reply,
          exit: d.exit,
          turn,
          x: me && me.x,
          y: me && me.y,
          say: me ? me.say : '',
          emote: me ? me.emote : '',
          pose: me ? me.pose : null,
          feel: me ? me.feel || '' : '',
          reacted: d.reacted || [],
          talked: d.talkLog || [], // the conversation held this turn, step by step (shared/dialogue.js)
          tripped: d.tripped || '',
          action: d.action,
          target: d.target,
          point: d.point,
          order: d.order,
          use: d.use,
          equip: d.equip || null,
          openInspect: d.openInspect || '',
          leaveInspect: !!d.leftInspect,
          roll,
          track: d.heroTrack,
        };
  try {
    await act('submit', body, 6);
  } catch (e) {
    if (app.S && app.S.turn === turn) {
      app.submitting = false;
      toast(e.message);
      render();
    }
  }
}
/**
 * Preparing a campaign: test it as the Player — `from` 'here' (the stage, its prepared steps as the first turn) or
 * 'start' (the scene the campaign begins in, with the starting hero) — or end the test: then everything is as it was
 * before. The campaign is saved first (in the story and in the library): a test changes nothing of it.
 */
export async function testPlay(stop, from = 'here') {
  skipCut(true);
  if (!stop) {
    if (app.submitting || !directing()) return;
    app.submitting = true;
    render();
    await sendWaiting();
    const saved = await flushSave();
    if (saved) await mirror();
    if (!saved) {
      app.submitting = false;
      toast('The campaign could not be saved, so the test waits — try again in a moment');
      return render();
    }
  }
  try {
    await act('test', stop ? { stop: true } : { scene: finalScene(), from }, 3);
  } catch (e) {
    app.submitting = false;
    toast(e.message);
    render();
  }
}

/** Play the turn as the Player will see it: every step in order, starting from how the turn began. */
export function previewCut() {
  if (app.cut) return skipCut();
  audio.unlock();
  const before = app.S.scene,
    after = finalScene();
  playCut('preview', (done) =>
    playTurn(
      stage,
      before,
      after,
      { ...stageOpts(), selId: null, camFrame: false, by: 'director', sfx: audio.sfx, who: '▶ Preview', noLead: true },
      done,
    ),
  );
  render();
}
