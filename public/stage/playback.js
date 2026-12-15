/* Playing a finished turn as a small film: things glide, recorded moves replay, lines are typed out,
 * the camera leans in. A Director's turn plays its steps in order; a Player's turn plays in the order they acted. */
import { playerFields, called } from '../shared/scene-model.js';
import { clone, h, taps } from '../core/dom.js';
import { renderStage, burst, actionParts } from './render.js';
import { sample } from './level.js';
import { createTimeline } from './timeline.js';
import { SPEAKER_LIFT, aboveFeet, walkTurn } from '../core/geom.js';
import {
  LEAD_MS,
  CARD_MS,
  CARD_GAP_MS,
  LETTER_IN_MS,
  LETTER_CHAR_MS,
  letterMs,
  TRAVEL_MS,
  LEVELUP_LINE_MS,
  levelupMs,
  AWARD_MS,
  DICE_MS,
} from '../shared/cut-timing.js'; // the server's clock allows for these
const ENCOUNTER_MS = 1000; // a dramatic battle's opening swirl, before its card shows

/** Where a thing stands, how big it is, how it is turned and mirrored. Nothing slides across the stage unless the Director
 * chose a move for it (a track: walk, glide, a recorded path, entering, the Player's walk): any other change of these
 * happens at once, when the step begins — the first step of a Director's turn right when its opening look at the old
 * scene ends. A thing with a move in the step stands where that move begins. */
const PLACE = ['x', 'y', 'scale', 'rot', 'flip'];
/** How a thing looks, as far as a step can change it: shown as before until the step plays, then as the step left it
 * (a paper doll swings into its new pose: that is the "Pose it" of Move or animate). */
const LOOKS = ['fx', 'pose', 'feel', 'view', 'used', 'glow', 'shine'];
const pick = (from, keys) => Object.fromEntries(keys.map((k) => [k, from[k]]));

/** A moment as it stands once it has played: a Player's turn tells no narration (it was the Director's, heard before). */
const settled = (sc, o) => (o.by === 'player' && sc.narration ? { ...sc, narration: '' } : sc);

/**
 * Present the step from scene `before` to scene `after`: things glide, recorded
 * moves play, new drawing draws itself, lines appear one after another.
 * o.by says whose turn produced `after`. Returns { skip(), total }.
 */
export function playCut(root, before, after, o, done) {
  const { skip, total } = cut(root, before, after, o, () => {
    root.classList.remove('cut', 'fade', 'encounter');
    renderStage(root, settled(after, o), o);
    if (done) done();
  });
  return { skip, total };
}
/** The film itself; end(skipped) is called once it is over (the stage classes it set are still on). */
function cut(root, before, after, o, end) {
  const frame = clone(after);
  const prev = new Map((before ? before.entities : []).map((e) => [e.id, e]));
  const fin = new Map(after.entities.map((e) => [e.id, e]));
  const old = new Set((before ? before.drawing : []).map((d) => d.id));
  const newStrokes = new Set(after.drawing.filter((d) => !old.has(d.id)).map((d) => d.id));
  const tracks = after.tracks,
    tracked = new Set(tracks.map((t) => t.id));
  const trackEnd = Math.max(0, ...tracks.map((t) => t.pts[t.pts.length - 3]));
  const trackOf = new Map(tracks.map((t) => [t.id, t.pts]));
  let moved = false; // something comes or goes: the step takes a moment for it
  for (const e of frame.entities) {
    const p = prev.get(e.id);
    if (!p || p.say !== e.say) e.say = ''; // unchanged lines simply stay up; new ones appear in turn
    e.emote = p ? p.emote : '';
    e.once = '';
    if (p)
      Object.assign(e, pick(p, PLACE), pick(p, LOOKS)); // it starts as it was, and changes when the step plays
    else if (before) {
      e.fresh = true;
      moved = true;
    }
    if (tracked.has(e.id)) e.tracked = true;
  }
  for (const p of prev.values())
    if (!fin.has(p.id)) {
      frame.entities.push({ ...p, say: '', emote: '' });
      moved = true;
    }
  const byId = new Map(frame.entities.map((e) => [e.id, e]));
  const told = o.by !== 'player', // a Player's turn plays no narration: what the Director narrated was heard in their own turn
    sameNarr = told && !!before && before.narration === after.narration;
  Object.assign(frame, playerFields(), {
    roll: null,
    narration: sameNarr ? after.narration : '',
    drawing: after.drawing.filter((d) => !newStrokes.has(d.id)),
  }); // what the Player did appears in its own beat
  if (before) {
    frame.backdrop = before.backdrop;
    frame.weather = before.weather;
    frame.cam = before.cam;
    frame.exits = before.exits;
    frame.level = before.level;
    frame.dark = before.dark; // the light changes when the step plays, not before
  }

  const view = { ...o, playing: true },
    tl = createTimeline({ speed: o.speed }), // speed > 1 plays faster (used by the simulations)
    at = tl.at,
    types = []; // lines being typed out
  const autoCam = o.autoCam !== false && !after.cam && !(before && before.cam);
  /* a Director's turn opens on the scene as the Player left it, for a moment: then it is clear what changes */
  const lead = o.by === 'director' && before && !(o.frameNo > 1) && !o.noLead ? LEAD_MS : 0;
  let t = lead;
  /** Where things stand, at once: as the step left them, or where their chosen move begins. */
  const place = () => {
    for (const e of frame.entities) {
      const f = fin.get(e.id),
        tr = trackOf.get(e.id);
      if (!f) continue;
      Object.assign(e, pick(f, PLACE));
      if (tr) Object.assign(e, { x: tr[1], y: tr[2] });
    }
  };
  const swap = () => {
    frame.backdrop = after.backdrop;
    frame.level = after.level;
    frame.exits = after.exits;
    place();
  };
  if (after.travel) {
    // "Travelling to ..." between two places
    at(lead, () => {
      root.classList.add('fade');
      if (o.sfx) o.sfx('whoosh');
    });
    at(lead + 380, () => {
      swap();
      view.travel = after.travel;
    });
    at(lead + 2300, () => {
      view.travel = '';
      root.classList.remove('fade');
    });
    t = lead + TRAVEL_MS;
  } else if (before && (before.backdrop !== after.backdrop || JSON.stringify(before.level) !== JSON.stringify(after.level))) {
    // fade through black
    at(lead, () => root.classList.add('fade'));
    at(lead + 380, swap);
    at(lead + 760, () => root.classList.remove('fade'));
    t = lead + 760;
  } else if (lead) at(lead, swap);
  else swap(); // before anything is drawn: the step begins with things where they are
  if (after.card && after.battle && after.battle.dramatic && !(before && before.battle)) {
    /* a battle begins with Dramatic Battle Effects: the world swirls away into black, then the card (same time as a card) */
    const t0 = t;
    at(t0, () => {
      root.classList.add('encounter');
      if (o.sfx) o.sfx('encounter');
    });
    at(t0 + ENCOUNTER_MS, () => {
      view.card = after.card;
    });
    at(t0 + CARD_MS - 160, () => root.classList.remove('encounter'));
    t += CARD_MS;
    at(t, () => {
      view.card = '';
    });
    t += CARD_GAP_MS;
  } else if (after.card) {
    at(t, () => {
      view.card = after.card;
    });
    t += CARD_MS;
    at(t, () => {
      view.card = '';
    });
    t += CARD_GAP_MS;
  }
  if (after.letter) {
    /* a letter: the page comes up, is written out letter by letter, stays to be read, and goes */
    const L = after.letter,
      n = L.text.length,
      t0 = t,
      keys = L.paper === 'typed' || L.paper === 'telegram';
    at(t0, () => {
      view.letter = { text: L.text, paper: L.paper, n: 0 };
      if (o.sfx && !tl.skipping) o.sfx('swish');
    });
    tl.span(t0 + LETTER_IN_MS, t0 + LETTER_IN_MS + n * LETTER_CHAR_MS, (ms) => {
      const k = Math.min(n, Math.floor((ms - t0 - LETTER_IN_MS) / LETTER_CHAR_MS));
      if (!view.letter || k === view.letter.n) return false;
      if (keys && o.sfx && k % 3 === 0 && /\S/.test(L.text[k - 1] || '')) o.sfx('type');
      view.letter.n = k;
      return true;
    });
    at(t0 + LETTER_IN_MS + n * LETTER_CHAR_MS, () => {
      if (view.letter) view.letter.n = n;
    });
    t = t0 + letterMs(n);
    at(t, () => {
      view.letter = null;
    });
    t += CARD_GAP_MS;
  }
  /* The rest is a few acts. A Director's step always plays: movement, lines, dice. A Player's turn plays speaking, walking
   * and acting in the order the Player did them (after.order). */
  let tM = t,
    tEnd = t,
    popped = false;
  const actMove = () => {
    tM = t;
    at(tM, () => {
      // everything starts moving
      frame.weather = after.weather;
      frame.dark = after.dark;
      frame.drawing = after.drawing;
      view.newStrokes = newStrokes;
      frame.cam = after.cam;
      for (const e of frame.entities) {
        const f = fin.get(e.id);
        if (!f) {
          e.gone = true;
          continue;
        }
        if (e.fresh) {
          e.pop = true;
          if (o.sfx && !after.sfx && !popped) {
            popped = true;
            o.sfx('pop');
          }
        } // newcomers pop in
        e.fresh = false;
        if (e.tracked) e.walk = true; // on its chosen way: it bobs along, facing the way it goes (see the track below)
        Object.assign(e, { once: f.once, hp: f.hp, maxHp: f.maxHp, tie: f.tie }, pick(f, LOOKS)); // a paper doll swings into its new pose
        if (!f.say) e.emote = f.emote;
      }
      if (after.burst) burst(root, after.burst, tl.later);
      if (after.sfx && o.sfx) o.sfx(after.sfx);
    });
    if (after.floats.length) {
      at(tM + 300, () => {
        view.floats = after.floats;
        if (o.sfx && !after.sfx) o.sfx('hit');
      });
      at(tM + 1700, () => {
        view.floats = [];
      });
    }
    const camMoved = JSON.stringify(before ? before.cam : null) !== JSON.stringify(after.cam),
      acting = after.entities.some((e) => e.once) || after.floats.length;
    t = tM + Math.max(trackEnd ? trackEnd + 250 : 0, moved || newStrokes.size || camMoved ? 950 : 300, acting ? 1100 : 0);
    if (after.levelup) {
      /* stats go up: one banner for all of them, a fanfare, and a chime as each further stat comes in */
      const ups = after.levelup;
      at(t, () => {
        view.levelup = ups;
        if (o.sfx) o.sfx('levelup');
      });
      for (let i = 1; i < ups.length; i++) at(t + 450 + i * LEVELUP_LINE_MS, () => o.sfx && o.sfx('pickup'));
      t += levelupMs(ups);
      at(t, () => {
        view.levelup = null;
      });
    }
    if (after.award) {
      at(t, () => {
        view.award = after.award;
        if (o.sfx) o.sfx(after.award.n < 0 ? 'fail' : 'coin');
      });
      t += AWARD_MS;
      at(t, () => {
        view.award = null;
      });
    }
    tEnd = t;
    at(t, () => {
      for (const e of frame.entities) {
        e.walk = false;
        e.face = 0;
        e.turn = '';
        if (e.tracked) {
          const f = fin.get(e.id);
          e.tracked = false;
          e.x = f.x;
          e.y = f.y;
        }
      }
    });
  };
  const actSay = () => {
    const sayers = after.entities.filter((e) => e.say && !(prev.has(e.id) && prev.get(e.id).say === e.say));
    if (o.by === 'player') sayers.sort((a, b) => (b.id === after.heroId) - (a.id === after.heroId));
    for (const e of sayers) {
      // each line is typed out, the camera leans in on who speaks
      at(t, () => {
        const fe = byId.get(e.id);
        fe.emote = e.emote;
        view.pop = e.id;
        view.speaker = e.id;
        if (autoCam) frame.cam = { x: fe.x, y: Math.max(0, aboveFeet(fe.y, e.scale, SPEAKER_LIFT)), z: 1.16 };
      });
      types.push({ t0: t, id: e.id, text: e.say, n: 0 });
      byId.get(e.id).sayLen = e.say.length;
      t += Math.min(7500, e.say.length * 24 + Math.max(1100, 600 + 28 * e.say.length));
    }
    if (sayers.length)
      at(t, () => {
        view.speaker = null;
        view.pop = null;
        frame.cam = after.cam;
      });
  };
  const actDo = () => {
    /* what the Player did is told once, in the first picture of their turn (a battle adds one picture per enemy's blow) */
    if (o.by !== 'player' || o.frameNo > 1) return;
    const did = { action: after.action, target: after.target, point: after.point, use: after.use, exit: after.exit, answer: after.answer },
      all = { ...did, reacted: after.reacted, tripped: after.tripped, felt: after.felt, talked: after.talked };
    if (!Object.values(all).some((v) => (Array.isArray(v) ? v.length : v))) return;
    const battle = after.answer && after.answer.kind === 'battle';
    if (battle) {
      // a round of a fight: its lines go up at once, the blows are the show
      at(t, () => {
        view.pop = null;
        Object.assign(frame, did);
      });
      t += 1300;
      return;
    }
    /* typed out for the Director, line by line, the way the Player read it: what they did, and what a thing answered */
    const lines = [];
    for (const r of after.reacted || []) {
      const e = fin.get(r.id),
        re = e && e.active && e.active.re && e.active.re[r.verb];
      if (!e) continue;
      lines.push(`${r.verb} ${called(e)}`); // a clickable thing that answered by itself: the Player read this
      if (re && re.text) lines.push(`“${re.text}”`);
    }
    lines.push(...actionParts({ ...after, said: '', roll: null, reacted: [] }).map(([, text]) => text[0].toUpperCase() + text.slice(1)));
    const text = lines.join('\n');
    at(t, () => {
      view.pop = null;
      view.told = { who: (o.names && o.names.player) || 'Player', text: '' };
      view.noAct = true; // the line at the top comes back once it has been told
      Object.assign(frame, { target: after.target, point: after.point, exit: after.exit }); // what it is about is marked on the stage
    });
    types.push({ t0: t, told: true, text, n: 0 });
    t += text.length * 24 + Math.min(4000, 1300 + 22 * text.length);
    at(t, () => {
      view.told = null;
      view.noAct = o.noAct;
      Object.assign(frame, all);
    });
  };
  const acts = { walk: actMove, say: actSay, act: actDo };
  const order = o.by === 'player' ? [...new Set([...(after.order || []).filter((k) => acts[k]), 'walk', 'say', 'act'])] : ['walk', 'say', 'act'];
  for (const k of order) acts[k]();
  const asked = o.by === 'player' && after.answer && after.answer.kind === 'roll'; // the Player saw this die fall already; the Director gets the result in words
  if (after.roll && after.roll.by === o.by && asked) at(t, () => (frame.roll = after.roll));
  else if (after.roll && after.roll.by === o.by) {
    at(t, () => {
      view.dice = { ...after.roll, rolling: true };
      if (o.sfx) o.sfx('dice');
    });
    at(t + 700, () => {
      view.dice = { ...after.roll };
    });
    t += DICE_MS;
    at(t, () => {
      view.dice = null;
      frame.roll = after.roll;
    });
  }
  if (told && after.narration && !sameNarr) {
    frame.narrLen = after.narration.length;
    types.push({ t0: t, id: null, text: after.narration, n: 0 });
    t += Math.min(8000, after.narration.length * 22 + Math.max(1300, 700 + 26 * after.narration.length));
  }
  const total = t + 250;

  /* what moves between the steps: recorded walks, lines typed out letter by letter, footsteps */
  if (trackEnd)
    tl.span(tM, tM + trackEnd + 250, (el) => {
      for (const tr of tracks) {
        const e = byId.get(tr.id),
          p = e && e.tracked && sample(tr.pts, el - tM);
        if (p) {
          const dx = p[0] - e.x,
            dy = p[1] - e.y;
          if (Math.abs(dx) > 0.0008) e.face = Math.sign(dx);
          e.turn = walkTurn(dx, dy, e.turn); // walking away up the stage a being shows its back (see seen() in render.js)
          e.x = p[0];
          e.y = p[1];
        }
      }
      return true;
    });
  tl.span(0, Infinity, (el) => {
    let dirty = false;
    for (const ty of types) {
      // typewriter, with a soft tick every few letters
      if (el < ty.t0 || ty.n >= ty.text.length) continue;
      const n = Math.min(ty.text.length, Math.floor((el - ty.t0) / (ty.id || ty.told ? 24 : 22)) + 1);
      if (n === ty.n) continue;
      if (o.sfx && Math.floor(n / 3) !== Math.floor(ty.n / 3)) o.sfx(ty.id ? 'talk' : 'type');
      ty.n = n;
      dirty = true;
      if (ty.told) {
        if (view.told) view.told = { ...view.told, text: ty.text.slice(0, n) };
      } else if (ty.id) {
        const fe = byId.get(ty.id);
        if (fe) fe.say = ty.text.slice(0, n);
      } else frame.narration = ty.text.slice(0, n);
    }
    return dirty;
  });
  let lastStep = -999;
  if (o.sfx)
    tl.span(tM, tEnd, (el) => {
      if (el < tEnd && el - lastStep > 290 && frame.entities.some((e) => e.walk && !e.gone)) {
        lastStep = el;
        o.sfx('step');
      }
    });

  root.classList.add('cut');
  return { ...tl.run({ total, draw: () => renderStage(root, frame, view), end }), flush: tl.flush };
}

/**
 * Present a whole turn. A step-by-step turn carries its earlier moments in
 * after.steps; they are played one after another, in the order they were made,
 * each with its own moves, sounds and narration, ending on `after` itself.
 */
export function playTurn(root, before, after, o, done) {
  const frames = [...(after.steps || []), after];
  let i = 0,
    cur = null,
    stopped = false,
    wait = 0;
  const played = []; // the moments so far: what they left fading goes at once when the turn is skipped
  const bars = () => root.querySelectorAll('.bar');
  const end = () => {
    // curtain: bars away, and a "Your turn" cue if control comes back to this player
    root.classList.remove('cine');
    for (const b of bars()) b.textContent = '';
    if (o.stinger) {
      const st = h('div', { class: 'stinger' }, o.stinger);
      root.append(st);
      setTimeout(() => st.remove(), 1500 / (o.speed || 1));
    }
    if (done) done();
  };
  const next = () => {
    if (stopped) return;
    if (i >= frames.length) return end();
    const prev = i ? frames[i - 1] : before,
      frame = frames[i++],
      fo = { ...o, frameNo: i }; // which moment of the turn this is (the caller's options stay as they were)
    root.dataset.step = i;
    played.push(
      (cur = cut(root, prev, frame, fo, () => {
        cur = null;
        root.classList.remove('cut', 'fade', 'encounter');
        if (stopped) return; // skipped: the turn draws its own end
        renderStage(root, settled(frame, fo), fo);
        wait = setTimeout(next, 220 / (o.speed || 1));
      })),
    );
  };
  renderStage(root, before || frames[0], o); // make sure the stage exists before the bars are labelled
  void root.offsetWidth; // the stage stands as the turn began, at once: nothing glides into the film from what was shown before
  root.classList.add('cine');
  if (bars()[0])
    bars()[0].textContent = o.who ? `${o.who}${frames.length > 1 ? `  ·  ${frames.length} moments` : ''}  ·  ${taps('click to skip')}` : '';
  next();
  return {
    skip() {
      if (stopped) return;
      stopped = true;
      clearTimeout(wait);
      if (cur) cur.skip();
      for (const c of played) c.flush();
      renderStage(root, settled(after, o), o); // straight to how the turn ends, drawn once
      end();
    },
  };
}
