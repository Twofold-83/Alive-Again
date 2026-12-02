/*
 * Everything a client may ask for, by name, and what each one needs. act() settles the same things for all of them:
 *   who      who may ask: 'director' (the one directing right now — in a story one person plays alone, only on the
 *            Director's turn), 'directorSeat' (the Director's seat at any time: a hand on a running battle, and a change
 *            of the campaign typed a moment before the turn passed — one person playing both sides hands the seat over
 *            with the turn, and what they wrote must not be refused), or anyone
 *   stale    when the moment for it has passed, it changes nothing (see turns.js stale): 'turn' | 'player' | 'battle'
 *   effect   what happens after: 'touch' (the story is kept), 'broadcast' (kept, and both sides are told), or nothing
 * A handler takes (room, body, who) with who = { role, token } and returns the answer; it may still refuse (fail).
 */
import { fail } from './util.js';
import { actDialogue } from './dialogue.js';
import { roleOf, touch, broadcast } from './rooms.js';
import { isDirector } from './redact.js';
import { useAct } from './bot-runner.js';
import { stale, actSubmit, actSettings, actEnd, actRoll, actSaveGame, actTest } from './turns.js';
import { actBattle, actBattlePause, actBattleDirect } from './battle-server.js';
import { actAside } from './clock.js';
import { actClaude, actCloseups, actSaveScenes, actRandomScene, actAddAsset, actGenerate } from './director.js';
import { actRpgDef, actRpgStart, actRpgAgain, actRpgCmd, actRpgSnap } from './dungeon.js';
import {
  actCampaignLoad,
  actAssetsPut,
  actMapOp,
  actPrepSave,
  actCampaignMeta,
  actBenchOpen,
  actBenchSave,
  actBenchClose,
  actLaterUse,
} from './campaign.js';

const ACTIONS = {
  submit: { fn: actSubmit, stale: 'turn', effect: 'broadcast' },
  settings: { fn: actSettings, who: 'directorSeat', effect: 'broadcast' },
  claude: { fn: actClaude, who: 'director', effect: 'touch' }, // a draft comes back; nothing is committed
  saveScenes: { fn: actSaveScenes, who: 'director', effect: 'broadcast' }, // the whole map at once (older browsers; loading)
  mapOp: { fn: actMapOp, who: 'directorSeat', effect: 'broadcast' }, // one change of the map (server/campaign.js)
  closeups: { fn: actCloseups, who: 'directorSeat', effect: 'broadcast' },
  dialogue: { fn: actDialogue, who: 'directorSeat', effect: 'broadcast' }, // dialogue trees, kept with the campaign (server/dialogue.js)
  randomScene: { fn: actRandomScene, who: 'director' },
  end: { fn: actEnd, who: 'director', effect: 'broadcast' },
  aside: { fn: actAside, who: 'directorSeat', effect: 'broadcast' }, // working on the campaign, not the turn: the clock holds
  roll: { fn: actRoll, stale: 'player', effect: 'touch' }, // only the Player sees the die, until the turn ends
  battle: { fn: actBattle, stale: 'player', effect: 'broadcast' },
  battlePause: { fn: actBattlePause, who: 'directorSeat', stale: 'battle', effect: 'broadcast' },
  battleDirect: { fn: actBattleDirect, who: 'directorSeat', stale: 'battle', effect: 'broadcast' },
  saveGame: { fn: actSaveGame, who: 'director' },
  test: { fn: actTest, effect: 'broadcast' }, // anyone in the story may stop a test; only the Director starts one
  prepSave: { fn: actPrepSave, who: 'director', effect: 'touch' }, // preparing: the stage, its scene of the map, the hero (autosave)
  keepStage: { fn: actPrepSave, who: 'director', effect: 'touch' }, // the same, by its older name
  addAsset: { fn: actAddAsset, who: 'director', effect: 'broadcast' },
  /* campaigns (server/campaign.js): pictures with their ids first, then the campaign that uses them */
  assetsPut: { fn: actAssetsPut, who: 'director', effect: 'broadcast' },
  campaignLoad: { fn: actCampaignLoad, who: 'director', effect: 'broadcast' },
  campaignMeta: { fn: actCampaignMeta, who: 'directorSeat', effect: 'broadcast' }, // the campaign's name, start, hero, locks...
  /* the workbench: another stage prepared while the story is played, unseen by the Player until it is saved */
  benchOpen: { fn: actBenchOpen, who: 'director', effect: 'broadcast' },
  benchSave: { fn: actBenchSave, who: 'director', effect: 'touch' }, // it saves itself as it is changed
  benchClose: { fn: actBenchClose, who: 'director', effect: 'broadcast' }, // save to campaign, keep for later, discard
  laterUse: { fn: actLaterUse, who: 'director', effect: 'broadcast' }, // a copy kept for later: into the campaign, or forgotten
  generate: { fn: actGenerate, who: 'director', effect: 'broadcast' },
  /* dungeon mode keeps its own rules about who does what (the Overlord, the browser running the game); live
     commands and snapshots go straight to the other side's browser, and a snapshot is kept only now and then */
  rpgDef: { fn: actRpgDef, effect: 'touch' },
  rpgStart: { fn: actRpgStart, effect: 'broadcast' },
  rpgAgain: { fn: actRpgAgain, effect: 'broadcast' },
  rpgCmd: { fn: actRpgCmd },
  rpgSnap: { fn: actRpgSnap },
};
const MAY = { director: (room, who) => who.role === 'director', directorSeat: isDirector };
/** Requests that may be as large as a saved game: they bring pictures along. */
export const BIG_ACTIONS = new Set(['campaignLoad', 'assetsPut']);

export async function act(room, token, body) {
  const a = Object.hasOwn(ACTIONS, body.type) ? ACTIONS[body.type] : null;
  if (!a) throw fail(400, 'Unknown action');
  const who = { role: roleOf(room, token), token };
  if (a.who && !MAY[a.who](room, who)) throw fail(403, 'Only the Director can do that');
  if (a.stale && stale(room, body, who, a.stale)) return { ok: true, stale: true };
  const out = await a.fn(room, body, who);
  if (out && out.stale) return out; // nothing changed
  if (a.effect) touch(room);
  if (a.effect === 'broadcast') broadcast(room);
  return out;
}
useAct(act); // the computer partner plays through the same door
