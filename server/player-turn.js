/* The Player ends a turn: only what a Player may change — the reply to what the Director asked, the hero's line and
 * walk, an action aimed at the stage, what clickable things answered, a conversation held, a trap sprung. Each part
 * is checked here. */
import { fail, str, num, r3, arr } from './util.js';
import { rollDie, cleanTrackPts, cleanPose, cleanFeel } from './scene.js';
import { closeupTarget } from '../public/shared/closeups.js';
import { walkable, equipHands, endStep } from '../public/shared/scene-model.js';
import { applyTalk } from './dialogue.js';

export function submitPlayer(room, body) {
  const sc = room.scene,
    mode = room.rules.player,
    ask = sc.ask;
  if (sc.battle) throw fail(400, 'You are in a battle: fight, or try to escape');
  const hero = sc.entities.find((e) => e.id === sc.heroId);
  const action = str(body.action, mode === 'tell' ? 300 : 160);
  const chosen = mode === 'limited' && sc.choices.length > 0; // then the action is one of the Director's options
  if (chosen && !sc.choices.includes(action)) throw fail(400, 'Pick one of the Director’s options first');
  const { answer, askRoll, askTarget } = applyAnswer(sc, body.answer);
  if (mode === 'limited' && ask && ask.kind !== 'battle' && !answer) throw fail(400, 'Do what the Director asked first');
  endStep(sc, { did: true, steps: true, lines: 'others', once: true, temp: true }); // the Director's one-turn extras are over, and lines already heard
  if (hero) applyHero(sc, hero, body, mode);
  applyAim(room, sc, body, { mode, action, chosen, askTarget });
  sc.answer = answer;
  const roll = (ask && ask.kind === 'roll' && ask.rolled) || rollDie(askRoll || (room.bot === 'player' ? body.roll : 0)); // the Player rolls only when the Director asks
  sc.roll = roll ? { by: 'player', ...roll } : null;
  sc.choices = [];
  sc.ask = null;
  applyReactions(sc, body);
  applyTalk(room, sc, body); // the conversation they held: pre-set answers at once, their own words for the Director
  applyTrap(sc, hero, body.tripped);
}

/** The reply to what the Director asked: { answer, askRoll (the die to roll for it), askTarget (the thing picked) }. */
function applyAnswer(sc, sent) {
  const ask = sc.ask,
    ans = sent && typeof sent === 'object' ? sent : null,
    out = { answer: null, askRoll: 0, askTarget: null };
  if (ask && ask.kind === 'roll' && ask.rolled) {
    out.answer = { kind: 'roll', dc: ask.dc, ...(ask.stat ? { stat: ask.stat } : {}) }; // rolled already, in front of the Player (see actRoll)
  } else if (ask && ans) {
    if (ask.kind === 'image' && ans.seen) out.answer = { kind: 'image' };
    else if (ask.kind === 'roll' && ans.decline)
      out.answer = { kind: 'roll', dc: ask.dc, declined: true }; // looked at the check and backed out
    else if (ask.kind === 'roll' && ans.roll) {
      out.askRoll = ask.sides;
      out.answer = { kind: 'roll', dc: ask.dc };
    } else if (ask.kind === 'discard') {
      const it = sc.sheet.inv.find((i) => i.id === ans.id);
      if (it) {
        sc.sheet.inv = sc.sheet.inv.filter((i) => i !== it);
        out.answer = { kind: 'discard', asset: it.asset, name: it.name };
      }
    } else if (ask.kind === 'place' && ask.places[ans.index]) out.answer = { kind: 'place', label: ask.places[ans.index].label };
    else if (ask.kind === 'target' && ask.targets.includes(ans.id)) {
      out.askTarget = ans.id;
      out.answer = { kind: 'target', verb: ask.verb || 'chooses' };
    }
  }
  return out;
}

/** The hero's line, look and walk (free and limited will), and what the hero holds. */
function applyHero(sc, hero, body, mode) {
  if (mode !== 'tell') {
    hero.say = str(body.say, 160);
    hero.emote = str(body.emote, 16);
    /* a paper-doll hero: the Player may strike a pose (how the hero looks is the Director's to decide) */
    if (hero.asset.startsWith('d:') && cleanPose(body.pose)) hero.pose = cleanPose(body.pose);
    if (hero.asset.startsWith('d:') && typeof body.feel === 'string' && cleanFeel(body.feel) !== (hero.feel || '')) {
      hero.feel = cleanFeel(body.feel);
      sc.felt = hero.feel; // told to the Director along with what the hero says and does
    }
  }
  if (body.equip && typeof body.equip === 'object') equipHands(sc, { l: str(body.equip.l, 24), r: str(body.equip.r, 24) });
  if (mode === 'tell') return;
  // the hero may walk, once per turn
  const x = num(body.x, 0, 1, hero.x),
    y = num(body.y, 0, 1, hero.y);
  let track = Array.isArray(body.track) ? cleanTrackPts(body.track).map((v, i) => (i % 3 ? Math.min(1, Math.max(0, v)) : v)) : [];
  for (let i = 0; i < track.length; i += 3)
    if (!walkable(sc, track[i + 1], track[i + 2])) {
      track = [];
      break;
    }
  if (track.length >= 6) sc.tracks = [{ id: hero.id, pts: track }]; // the Player recorded how their hero moves
  if (walkable(sc, x, y)) {
    hero.x = r3(x);
    hero.y = r3(y);
  } else sc.tracks = []; // walls and solid things stop the hero
}

/** What the Player did: an item used, a thing reached for, a way out, an action aimed at the stage or in a close-up, words. */
function applyAim(room, sc, body, { mode, action, chosen, askTarget }) {
  const closeups = room.closeups || [];
  if (mode !== 'tell') {
    sc.use = sc.sheet.inv.some((i) => i.id === body.use) ? body.use : null;
    const thing = sc.entities.find((e) => e.id === body.target && e.id !== sc.heroId && !e.hidden && !e.bg); // (background cannot be reached for)
    if (thing && (mode === 'free' || sc.use)) sc.target = thing.id; // reach for it, or use an item on it
    const ex = sc.exits.find((x) => x.id === body.exit && !x.locked && !x.hidden);
    if (ex) sc.exit = ex.id;
    if (askTarget) sc.target = askTarget;
  }
  sc.order = [...new Set(arr(body.order).filter((k) => ['say', 'walk', 'act'].includes(k)))]; // the order the Player did things in, for the replay
  /* a clickable thing opened a close-up for the Player: they may already have acted in it */
  if (typeof body.openInspect === 'string' && closeups.some((c) => c.id === body.openInspect))
    for (const r of reactions(sc, body)) if (r.re.closeup === body.openInspect) sc.inspect = { id: r.re.closeup, over: 'black', narr: '' };
  /* an action aimed at the stage: a verb, and the thing or the spot it is about */
  if (mode !== 'tell' && body.point && typeof body.point === 'object') {
    const verb = str(body.point.verb, 16) || 'Look at',
      thing = sc.entities.find((e) => e.id === body.point.id && e.id !== sc.heroId && !e.hidden && !e.bg), // aimed at the background: at its spot
      cu = sc.inspect && body.point.cu === sc.inspect.id && closeups.find((c) => c.id === sc.inspect.id),
      inCu = cu && cu.verbs.includes(verb) && closeupTarget(cu, body.point.id);
    if (inCu)
      sc.point = { verb, cu: cu.id, id: inCu.id, name: inCu.name, where: cu.name }; // in a close-up
    else if (thing) sc.point = { verb, id: thing.id };
    else if (Number.isFinite(Number(body.point.x)) && Number.isFinite(Number(body.point.y)))
      sc.point = { verb, x: r3(num(body.point.x, 0, 1, 0.5)), y: r3(num(body.point.y, 0, 1, 0.5)) };
  }
  sc.action = action;
  if (room.rules.type === 'adventure') {
    /* an adventure turn holds one action: something aimed at the stage, an item used, or a free action in words */
    if (sc.point) Object.assign(sc, { use: null, target: askTarget });
    if ((sc.point || sc.use || (sc.target && !askTarget)) && !chosen) sc.action = '';
  }
}

/** The clickable things the Player says answered them: [{ e, verb, re }] for those that really have that reaction. */
function reactions(sc, body) {
  const out = [];
  for (const r of arr(body.reacted).slice(0, 8)) {
    const e = r && sc.entities.find((x) => x.id === r.id && !x.bg),
      re = e && e.active && e.active.re && e.active.re[r.verb];
    if (re) out.push({ e, verb: r.verb, re });
  }
  return out;
}
/** Reactions the Player already saw on clickable things: note them for the Director, and leave the thing used where
 * the reaction says so. Exit closes the close-up the Player was looking at. */
function applyReactions(sc, body) {
  for (const { e, verb, re } of reactions(sc, body)) {
    if (re.used) e.used = true;
    sc.reacted.push({ id: e.id, verb: String(verb) });
  }
  if (body.leaveInspect && !(sc.point && sc.point.cu)) sc.inspect = null;
}

/** A trap sprung: the hero walked too close to something. */
function applyTrap(sc, hero, tripped) {
  const trap = typeof tripped === 'string' && sc.entities.find((e) => e.id === tripped && e.near);
  if (!trap) return;
  trap.near = false; // it happens once
  trap.once = 'hit';
  if (hero) hero.once = 'hit';
  sc.tripped = trap.id;
  sc.card = 'Something happened!';
  sc.sfx = 'alarm';
}
