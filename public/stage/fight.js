/*
 * A battle on the stage. The server tells a round as a list of events (shared/battle.js); this plays them one
 * after the other on the stage as it stood before the round: the attacker winds up and darts in, the blow lands
 * with a burst, the number flies up and the health bar drains at that very moment, the beaten fall and fade, a
 * line is spoken and cleared again, and only at the end comes "Victory!". Nothing is shown before it happened.
 *
 * playFight(root, before, events, o, done) -> { skip(), total }
 *   o.onChange(frame, msg)   the stage changed: frame is the scene as it stands right now (health included), msg
 *                            the line of the message window — the battle's own panels are drawn from these
 *   o.sfx(name), o.speed     sound; play faster (tests)
 *
 * With the Director's Dramatic Battle Effects (before.battle.dramatic) the same round is shot like an old console
 * battle: the camera swoops onto whoever acts and follows the blow in, the attacker charges with a glow, a hit lands
 * with a white flash, a frozen moment and a shake, a critical gets its banner, numbers are big, the beaten blink and
 * break up, and victory has its own fanfare. Each event takes a little longer (shared/battle.js DRAMA_MS).
 */
import { clone, h } from '../core/dom.js';
import { renderStage, burst } from './render.js';
import { isDoll, POSES } from '../core/dolls.js';
import { spriteUrl } from '../core/picture.js';
import { eventTime, heroHealth, facing } from '../shared/battle.js';
import { createTimeline } from './timeline.js';
import { IMPACT_LIFT, THROW_FROM, THROW_TO, aboveFeet, headY, pct, posStyle } from '../core/geom.js';

/* a paper doll's joints: [head, left arm, right arm, left leg, right leg] in degrees */
const POSE = new Map(POSES);
const WINDUP = [-6, 24, -165, -8, 14],
  STRIKE = [10, 30, -48, 16, -18],
  GUARD = [10, 128, -128, 4, -4],
  THROW = [6, 20, -100, 10, -10],
  RUN = POSE.get('Run'),
  CHEER = [-8, 160, -160, 0, 0],
  FALLEN = POSE.get('Sprawl');

export function playFight(root, before, events, o, done) {
  const frame = clone(before),
    view = { ...o, playing: true, selId: null, dest: null, camFrame: false, noAct: true, floats: [], fightMsg: '' },
    tl = createTimeline({ speed: o.speed }),
    drama = !!(before.battle && before.battle.dramatic);
  const ent = (id) => frame.entities.find((e) => e.id === id),
    home = new Map(frame.entities.map((e) => [e.id, { x: e.x, y: e.y, pose: e.pose, flip: e.flip, used: e.used }])),
    hp = heroHealth(frame);
  Object.assign(frame, { narration: '', action: '', point: null, target: null, answer: null, reacted: [], cam: null, ask: null });
  for (const e of frame.entities) Object.assign(e, { say: '', once: '', emote: '' });
  view.facing = facing(frame); // the two sides face each other for as long as the fight lasts
  for (const el of root.querySelectorAll('.stinger')) el.remove(); // a "Your turn" still fading must not lie over the fight
  let msg = '';
  const at = tl.at,
    sfx = (name) => o.sfx && !tl.skipping && o.sfx(name),
    say = (text) => {
      msg = view.fightMsg = text;
    },
    float = (id, text, c, big) => {
      view.floats = [...view.floats.filter((f) => f.id !== id), { id, text, c, big: drama && !!big }];
    },
    pose = (e, p) => {
      if (e && isDoll(e.asset)) e.pose = [...p]; // a copy: the ready-made poses are shared
    },
    back = (e) => {
      const was = e && home.get(e.id);
      if (was) Object.assign(e, { x: was.x, y: was.y, pose: was.pose, used: was.used, face: 0, once: '' });
    };
  /** A burst where a blow lands. */
  const impact = (e, big) => {
    if (tl.skipping) return;
    const el = h('div', {
      class: 'impact' + (big ? ' big' : '') + (drama ? ' drama' : ''),
      style: posStyle(e.x, aboveFeet(e.y, e.scale, IMPACT_LIFT)),
    });
    root.firstChild.append(el);
    tl.later(drama ? 560 : 420, () => el.remove());
  };
  /* ---- Dramatic Battle Effects: the camera, and what lies over the whole screen for a moment ---- */
  const middle = (e) => (e.y + headY(e)) / 2; // halfway up a figure
  /** The camera onto one figure, or onto two at once (the attacker and whoever is hit); null: the whole stage. */
  const shoot = (z, a, b) => {
    if (!drama) return;
    if (!a) return void (frame.cam = null);
    frame.cam = b ? { x: (a.x + b.x) / 2, y: (middle(a) + middle(b)) / 2, z } : { x: a.x, y: middle(a), z };
  };
  /** Something over the screen (not the world: it does not zoom) for ms: a flash, speed lines, a banner. */
  const overlay = (cls, ms, text = '') => {
    if (!drama || tl.skipping) return;
    const el = h('div', { class: cls }, text);
    root.append(el);
    tl.later(ms, () => el.remove());
  };
  const setHealth = (id, value) => {
    if (id === frame.heroId) hp.set(value);
    else if (ent(id)) ent(id).hp = value;
  };

  /* ---- the timeline: every event gets its stretch of time (eventTime), one after the other ---- */
  let t = 250;
  for (const ev of events) {
    const T = t,
      A = () => ent(ev.who),
      B = () => ent(ev.target),
      hero = ev.who === frame.heroId;
    if (ev.t === 'attack') {
      const dir = () => Math.sign(B().x - A().x) || 1,
        D = drama ? 450 : 0, // the attacker charges up while the camera is on them
        H = drama ? 300 : 0; // and the blow is held a moment longer
      at(T, () => {
        say(ev.text.split(' — ')[0].replace(/ and misses$/, ''));
        view.floats = [];
        A().face = dir();
        pose(A(), ev.thrown ? THROW : WINDUP);
        if (drama) {
          shoot(1.6, A());
          A().once = 'charge';
          sfx('charge');
        }
      });
      if (ev.thrown) {
        /* something is thrown: it flies from the hand to the target */
        at(T + 260 + D, () => {
          pose(A(), STRIKE);
          shoot(1.5, A(), B());
          sfx(drama ? 'slash' : 'whoosh');
          if (tl.skipping) return;
          const a = A(),
            b = B(),
            el = h('img', { class: 'thrown', src: spriteUrl(o.code, ev.thrown), alt: '', style: posStyle(a.x, a.y - THROW_FROM) });
          root.firstChild.append(el);
          requestAnimationFrame(() => requestAnimationFrame(() => Object.assign(el.style, { left: pct(b.x), top: pct(b.y - THROW_TO) })));
          tl.later(330, () => el.remove());
        });
      } else {
        at(T + 200 + D, () => {
          /* dart in: right up to the target, on its near side */
          const a = A(),
            b = B();
          Object.assign(a, { x: b.x - dir() * 0.075, y: b.y + 0.004 });
          shoot(1.9, b); // the camera follows the blow in
          overlay('speedlines', 380);
          sfx(drama ? 'slash' : 'whoosh');
        });
        at(T + 420 + D, () => {
          pose(A(), STRIKE);
          if (!isDoll(A().asset)) Object.assign(A(), { once: 'roar', used: true }); // a creature rears up as it strikes, and shows itself roused
          const w = ev.weapon && ent(ev.weapon);
          if (w) w.once = 'swing';
        });
      }
      at(T + (ev.thrown ? 560 : 500) + D, () => {
        const b = B();
        if (!ev.hit) {
          /* a miss: the target steps aside */
          float(b.id, 'MISS', '#bbb9c4');
          b.x += dir() * 0.03;
          say(ev.text);
          if (drama) sfx('miss');
          return;
        }
        const big = ev.crit || ev.heavy;
        impact(b, big);
        float(b.id, (ev.crit ? 'CRIT ' : '') + '-' + ev.dmg, b.id === frame.heroId ? '#e0766a' : '#ffffff', big);
        setHealth(b.id, ev.hp); // the bar drains as the blow lands
        say(`${ev.text}${ev.dmg != null ? ` — ${ev.dmg}` : ''}`);
        if (!drama) {
          b.once = 'hit';
          sfx(big ? 'boom' : 'hit');
          if (big && !tl.skipping) burst(root, 'shake', tl.later);
          if (b.id === frame.heroId && ev.dmg > 0) pose(b, [16, 60, -20, -10, 12]);
          return;
        }
        /* dramatic: a white flash and a frozen moment, then the hit goes through — the target reels, the screen shakes */
        overlay('dramaflash' + (big ? ' big' : ''), 320);
        if (ev.crit) overlay('critov', 1100, 'Critical!');
        sfx(ev.crit ? 'crit' : ev.heavy ? 'smash' : 'hit');
        tl.later(130, () => {
          b.once = 'hit';
          if (b.id === frame.heroId && ev.dmg > 0) pose(b, [16, 60, -20, -10, 12]);
          if (!tl.skipping) burst(root, big ? 'quake' : 'shake', tl.later);
        });
      });
      at(T + 900 + D + H, () => {
        shoot();
        back(A());
        const b = B();
        if (b && !(ev.down && b.id === frame.heroId)) back(b);
        const w = ev.weapon && ent(ev.weapon);
        if (w) w.once = '';
      });
    } else if (ev.t === 'down') {
      const D = drama ? 700 : 0;
      at(T, () => {
        const e = A();
        if (!e) return;
        say(ev.text);
        view.floats = [];
        e.hp = 0;
        if (!drama) {
          e.once = 'die';
          sfx('fall');
          return;
        }
        shoot(1.7, e); // the beaten blink white, then break up
        e.once = 'flashw';
      });
      if (drama)
        at(T + 450, () => {
          const e = A();
          if (e) e.once = 'shatter';
          sfx('defeat');
        });
      if (drama) at(T + 1250, () => shoot());
      at(T + 820 + D, () => {
        frame.entities = frame.entities.filter((e) => e.id !== ev.who && !(e.tie && e.tie.to === ev.who));
      });
    } else if (ev.t === 'defend') {
      at(T, () => {
        say(ev.text);
        view.floats = [];
        pose(A(), GUARD);
        A().once = 'cast';
        shoot(1.5, A());
        sfx(drama ? 'guard' : 'clash');
      });
      at(T + 760, () => back(A()));
      if (drama) at(T + 950, () => shoot());
    } else if (ev.t === 'heal') {
      at(T, () => {
        say(ev.text);
        view.floats = [];
        A().once = 'cast';
        pose(A(), CHEER);
        shoot(1.6, A());
        overlay('sparkleov', 1200);
        sfx('heal');
      });
      at(T + 420, () => {
        float(ev.who, '+' + ev.amount, '#a7d68c');
        setHealth(ev.who, ev.hp);
        say(`${ev.text} — +${ev.amount}`);
      });
      at(T + 1100, () => back(A()));
      if (drama) at(T + 1350, () => shoot());
    } else if (ev.t === 'wait') {
      at(T, () => {
        say(ev.text);
        view.floats = [];
        A().emote = '...';
      });
      at(T + 760, () => (A().emote = ''));
    } else if (ev.t === 'escape' || ev.t === 'leave') {
      const edge = () => (A().x < 0.5 ? -0.12 : 1.12);
      at(T, () => {
        say(hero && !ev.ok ? ev.text.split(' — ')[0] + '…' : ev.text);
        view.floats = [];
        const a = A();
        a.face = Math.sign(edge() - a.x);
        pose(a, RUN);
        a.walk = true;
        a.x = hero && !ev.ok ? a.x + a.face * 0.12 : edge();
        sfx('steps');
      });
      if (ev.t === 'leave')
        at(T + 900, () => {
          frame.entities = frame.entities.filter((e) => e.id !== ev.who && !(e.tie && e.tie.to === ev.who));
        });
      else if (!ev.ok)
        at(T + 700, () => {
          /* no way out: back to where they stood */
          const a = A();
          back(a);
          a.walk = false;
          a.once = 'hit';
          say(ev.text);
          sfx('fail');
        });
      at(T + 1300, () => {
        const a = A();
        if (a) Object.assign(a, { walk: false, once: '' });
      });
    } else if (ev.t === 'say') {
      /* a line, typed out over the speaker's head, and taken down again */
      const text = String(ev.text || ''),
        typing = Math.min(2600, text.length * 26);
      at(T, () => {
        say('');
        view.floats = [];
        view.speaker = view.pop = ev.who;
        if (A()) shoot(1.4, A());
      });
      for (let i = 1; i <= text.length; i += 2)
        at(T + (typing * i) / text.length, () => {
          const e = A();
          if (e) e.say = text.slice(0, i + 1);
          if (i % 6 === 1) sfx('talk');
        });
      at(T + eventTime(ev, drama) - 150, () => {
        const e = A();
        if (e) e.say = '';
        view.speaker = view.pop = null;
        shoot();
      });
    } else if (ev.t === 'end') {
      at(T, () => {
        view.floats = [];
        say(ev.text);
        const me = ent(frame.heroId);
        if (ev.result === 'won') {
          pose(me, CHEER);
          sfx(drama ? 'victory' : 'fanfare');
          if (drama && me) {
            shoot(1.7, me);
            overlay('dramaflash', 320);
            if (!tl.skipping) burst(root, 'confetti', tl.later);
          }
        } else if (ev.result === 'lost') {
          if (me) {
            pose(me, FALLEN);
            me.rot = 90;
            me.once = 'hit';
          }
          sfx(drama ? 'gameover' : 'fail');
          if (drama) root.classList.add('gameover'); // the colour drains out of the world
        } else if (ev.result === 'fled') sfx('teleport');
        view.fightEnd = ev.result === 'won' ? 'Victory!' : ev.result === 'lost' ? 'Defeated…' : ev.result === 'fled' ? 'Got away!' : '';
        if (view.fightEnd) view.fightMsg = ''; // the big word says it; the panels keep the line
        for (const e of frame.entities) if (e.id !== frame.heroId) e.hp = e.maxHp = null; // the bars go
      });
      if (drama) at(T + eventTime(ev, drama) - 700, () => shoot());
    }
    /* whatever an event set in motion is settled before the next one begins */
    at(T + eventTime(ev, drama) - 60, () => {
      for (const e of frame.entities) if (e.once && e.once !== 'die' && e.once !== 'shatter') e.once = '';
    });
    t += eventTime(ev, drama);
  }
  const total = t + 200;

  const show = () => {
    renderStage(root, frame, view);
    if (o.onChange) o.onChange(frame, msg);
  };
  root.classList.remove('cut', 'cine', 'gameover');
  root.classList.add('fight');
  root.classList.toggle('dramatic', drama);
  return tl.run({
    total,
    draw: show,
    catchUp: true, // skipped: the round still ends as it would have, only at once and without a sound
    end() {
      tl.flush(); // bursts and thrown things go with the fight
      root.classList.remove('fight', 'dramatic', 'gameover');
      if (done) done();
    },
  });
}
