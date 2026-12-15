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
import { picturesOf } from '../core/catalog.js';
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
/*
 * The hero's ways of striking with Dramatic Battle Effects, one per kind of weapon (shared/stats.js WEAPON_KINDS).
 * Poses are written for a weapon in the right hand: [head, other arm, weapon arm, left leg, right leg]; for the
 * left hand they are mirrored (handPose).
 */
const STYLE_POSES = {
  blade: { ready: [-6, 30, -170, -10, 16], mid: [4, 40, -120, 6, -6], hit: [14, 20, -30, 20, -22] },
  heavy: { ready: [-12, 165, -175, -6, 8], air: [-14, 170, -178, -20, 24], hit: [22, 40, -40, 26, -24] },
  pole: { ready: [0, 60, -95, -12, 18], hit: [8, 85, -92, 26, -30] },
  dagger: { ready: [4, 40, -100, -6, 10], a: [10, 60, -80, 14, -12], b: [10, 100, -40, 10, -14], hit: [14, 30, -110, 18, -18] },
  ranged: { ready: [0, 88, -92, -4, 8], hit: [-10, 70, -120, -2, 6] },
  magic: { ready: [-14, 150, -155, 0, 0], hit: [8, 95, -95, 6, -6] },
  fist: { ready: [6, 110, -100, -8, 12], a: [8, 100, -85, 12, -14], hit: [-14, 60, -160, 16, -18] },
};
const handPose = (p, hand) => (hand === 'l' ? [p[0], -p[2], -p[1], p[3], p[4]] : p);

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
  const impact = (e, big, cls = '') => {
    if (tl.skipping) return;
    const el = h('div', {
      class: 'impact' + (big ? ' big' : '') + (drama ? ' drama' : '') + (cls ? ' ' + cls : ''),
      style: posStyle(e.x, aboveFeet(e.y, e.scale, IMPACT_LIFT)),
    });
    root.firstChild.append(el);
    tl.later(drama ? 560 : 420, () => el.remove());
  };
  /** Something in the world for ms (it zooms with the camera): a slash, a shock wave, a magic circle. */
  const fx = (cls, x, y, ms, style = '') => {
    if (tl.skipping) return null;
    const el = h('div', { class: cls, style: posStyle(x, y) + (style ? ';' + style : '') });
    root.firstChild.append(el);
    tl.later(ms, () => el.remove());
    return el;
  };
  /** Something that flies from one figure to another: an arrow, a bullet, a spell. */
  const fly = (cls, a, b, ms) => {
    const from = aboveFeet(a.y, a.scale, IMPACT_LIFT),
      to = aboveFeet(b.y, b.scale, IMPACT_LIFT),
      el = fx(cls, a.x, from, ms + 120, `--fly:${ms}ms;rotate:${(Math.atan2((to - from) * 0.75, b.x - a.x) * 180) / Math.PI}deg`);
    if (el) requestAnimationFrame(() => requestAnimationFrame(() => Object.assign(el.style, { left: pct(b.x), top: pct(to) })));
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

  /**
   * The hero strikes with Dramatic Battle Effects, the way the weapon in hand wants it. Puts the wind-up, the
   * approach and the strike on the timeline from T; returns when the blow lands (hit) and when all is back (done),
   * as times after T — both inside eventTime(ev, true) — and a class for the burst.
   */
  function heroStrike(ev, T, { A, B, dir, stance }) {
    const dartTo = (gap, lift = 0) => {
      const a = A(),
        b = B();
      Object.assign(a, { x: b.x - dir() * gap, y: b.y + 0.004 - lift });
    };
    const feet = (e) => [e.x, e.y],
      chest = (e) => [e.x, aboveFeet(e.y, e.scale, IMPACT_LIFT)],
      jab = () => {
        if (!ev.hit) return;
        const b = B();
        impact(b, false, 'small');
        b.once = 'hit';
        sfx('hit');
      };
    switch (ev.style) {
      case 'heavy': // a leap, high in the air, and an overhead smash that shakes the ground
        at(T + 600, () => {
          dartTo(0.085, 0.07);
          shoot(1.8, B());
          overlay('speedlines', 380);
          sfx('whoosh');
        });
        at(T + 780, () => stance('air'));
        at(T + 900, () => {
          dartTo(0.085);
          stance('hit');
          fx('shockwave', ...feet(B()), 700);
          const w = ev.weapon && ent(ev.weapon);
          if (w) w.once = 'swing';
        });
        return { hit: 940, done: 1850, fxCls: 'heavy' };
      case 'pole': // held back, then a long lunge: the point reaches from far away
        at(T + 600, () => {
          dartTo(0.14);
          shoot(1.7, A(), B());
          overlay('thrustlines', 360);
          sfx('slash');
        });
        at(T + 700, () => stance('hit'));
        return { hit: 780, done: 1650, fxCls: 'pierce' };
      case 'dagger': // in close, and three quick stabs: the last one counts
        at(T + 550, () => {
          dartTo(0.06);
          shoot(2, B());
          sfx('slash');
        });
        at(T + 700, () => (stance('a'), jab()));
        at(T + 880, () => (stance('b'), jab(), sfx('slash')));
        at(T + 1060, () => {
          stance('hit');
          sfx('slash');
        });
        return { hit: 1140, done: 2050, fxCls: '' };
      case 'ranged': // from where they stand: aim, a breath, and the shot flies
        at(T + 850, () => {
          const a = A(),
            gun = !/\bbow|crossbow|sling/.test(`${(ev.weapon && ent(ev.weapon) && ent(ev.weapon).asset) || ''}`.replace(/[-_]/g, ' '));
          stance('hit');
          shoot(1.45, a, B());
          fly(gun ? 'bolt bullet' : 'bolt arrow', a, B(), 220);
          if (gun) fx('muzzle', ...chest(a), 160, `scale:${dir()} 1`);
          sfx(gun ? 'shot' : 'bowshot');
        });
        return { hit: 1080, done: 1800, fxCls: 'pierce' };
      case 'magic': // arms up, a circle of light at the feet, then the spell flies
        at(T + 50, () => {
          fx('magiccircle', ...feet(A()), 1100);
          sfx('magic');
        });
        at(T + 850, () => {
          stance('hit');
          shoot(1.45, A(), B());
          fly('spellorb', A(), B(), 250);
          sfx('spell');
        });
        return { hit: 1100, done: 1950, fxCls: 'spell' };
      case 'fist': // in close: a jab, then an uppercut
        at(T + 550, () => {
          dartTo(0.055);
          shoot(2, B());
          overlay('speedlines', 300);
          sfx('whoosh');
        });
        at(T + 700, () => (stance('a'), jab()));
        at(T + 880, () => stance('hit'));
        return { hit: 940, done: 1850, fxCls: '' };
      default: // a blade: raised behind the head, a dash, and a slash that leaves its arc in the air
        at(T + 600, () => {
          dartTo(0.075);
          stance('mid');
          shoot(1.9, B());
          overlay('speedlines', 380);
          sfx('slash');
        });
        at(T + 820, () => {
          stance('hit');
          fx('slashtrail', ...chest(B()), 420, `scale:${dir()} 1`);
          const w = ev.weapon && ent(ev.weapon);
          if (w) w.once = 'swing';
        });
        return { hit: 900, done: 1650, fxCls: 'slash' };
    }
  }

  /* ---- the timeline: every event gets its stretch of time (eventTime), one after the other ---- */
  let t = 250;
  for (const ev of events) {
    const T = t,
      A = () => ent(ev.who),
      B = () => ent(ev.target),
      hero = ev.who === frame.heroId;
    if (ev.t === 'attack') {
      const dir = () => Math.sign(B().x - A().x) || 1,
        styled = drama && hero && !ev.thrown && STYLE_POSES[ev.style], // the hero's own way of striking with this weapon
        D = drama ? 450 : 0, // the attacker charges up while the camera is on them
        H = drama ? 300 : 0; // and the blow is held a moment longer
      const hand = () => {
        const w = ev.weapon && ent(ev.weapon);
        return (w && w.tie && w.tie.hand) || 'r';
      };
      const stance = (k) => pose(A(), handPose(styled[k], hand()));
      at(T, () => {
        say(ev.text.split(' — ')[0].replace(/ and misses$/, ''));
        view.floats = [];
        A().face = dir();
        if (styled) stance('ready');
        else pose(A(), ev.thrown ? THROW : WINDUP);
        if (drama) {
          shoot(1.6, A());
          A().once = 'charge';
          sfx('charge');
        }
      });
      /** The blow lands (or misses): the burst, the number, the bar draining — and with drama, the flash and the freeze. */
      const land = (fxCls = '') => {
        const b = B();
        if (!ev.hit) {
          /* a miss: the target steps aside */
          float(b.id, 'MISS', '#bbb9c4');
          b.x += dir() * 0.03;
          say(ev.text);
          if (drama) sfx('miss');
          return;
        }
        const big = ev.crit || ev.heavy || (styled && ev.style === 'heavy');
        impact(b, big, fxCls);
        float(b.id, (ev.crit ? 'CRIT ' : '') + '-' + ev.dmg, b.id === frame.heroId ? '#e0766a' : '#ffffff', ev.crit || ev.heavy);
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
        sfx(ev.crit ? 'crit' : big ? 'smash' : 'hit');
        tl.later(130, () => {
          b.once = 'hit';
          if (b.id === frame.heroId && ev.dmg > 0) pose(b, [16, 60, -20, -10, 12]);
          if (!tl.skipping) burst(root, big ? 'quake' : 'shake', tl.later);
        });
      };
      /** Everybody back where they stood, the camera back on the whole stage. */
      const settle = () => {
        shoot();
        back(A());
        const b = B();
        if (b && !(ev.down && b.id === frame.heroId)) back(b);
        const w = ev.weapon && ent(ev.weapon);
        if (w) w.once = '';
      };
      if (styled) {
        const { hit, done, fxCls } = heroStrike(ev, T, { A, B, dir, stance });
        at(T + hit, () => land(fxCls));
        at(T + done, settle);
      } else {
        if (ev.thrown) {
          /* something is thrown: it flies from the hand to the target */
          at(T + 260 + D, () => {
            pose(A(), STRIKE);
            shoot(1.5, A(), B());
            sfx(drama ? 'slash' : 'whoosh');
            if (tl.skipping) return;
            const a = A(),
              b = B(),
              sharp = ((picturesOf(o.code, ev.thrown) || {}).res || 1) >= 8,
              el = h('img', {
                class: 'thrown' + (sharp ? ' sharp' : ''),
                src: spriteUrl(o.code, ev.thrown),
                alt: '',
                style: posStyle(a.x, a.y - THROW_FROM),
              });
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
        at(T + (ev.thrown ? 560 : 500) + D, () => land());
        at(T + 900 + D + H, settle);
      }
    } else if (ev.t === 'down') {
      const D = drama ? 700 : 0;
      const b = A();
      /* a creature drawn lying beaten falls down on the floor, lies there a moment and fades away */
      const falls = !!b && !isDoll(b.asset) && !!((picturesOf(o.code, b.asset) || { pics: {} }).pics || {}).down;
      at(T, () => {
        const e = A();
        if (!e) return;
        say(ev.text);
        view.floats = [];
        if (falls) {
          Object.assign(e, { view: 'down', used: false, once: drama ? 'fallslow' : 'fall' });
          delete e.hp; // no empty health bar over the fallen
          delete e.turn; // lying as drawn, whichever way it faced
          if (drama) shoot(1.7, e);
          sfx('fall');
          return;
        }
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
          if (e && !falls) e.once = 'shatter';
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
