/* Dungeon mode: drawing a room, its monsters, the hero and the sparks on the canvas, every frame. */
import { $ } from '../core/dom.js';
import { spriteView } from '../core/catalog.js';
import * as R from '../shared/dungeon-rules.js';
import { D, TS, W, H, hot, isLord, heroKeys } from './state.js';

/* ---------- sprites ---------- */
const imgs = new Map();
function img(slug) {
  let i = imgs.get(slug);
  if (!i) {
    i = new Image();
    i.src = spriteView(null, 'p:' + slug).img;
    imgs.set(slug, i);
  }
  return i.complete && i.naturalWidth ? i : null;
}
function spr(g, slug, x, y, o = {}) {
  const i = img(slug);
  if (!i) return;
  const s = TS * (o.scale || 1);
  g.save();
  g.translate(x * TS + TS / 2, y * TS + TS / 2 + (o.dy || 0));
  if (o.rot) g.rotate(o.rot);
  if (o.flip) g.scale(-1, 1);
  if (o.alpha != null) g.globalAlpha *= o.alpha;
  /* pictures keep their shape: a tall figure stands up out of its tile, a wide thing sits on the tile's floor */
  const r = i.naturalHeight / i.naturalWidth,
    dh = r > 1 ? Math.min(s * 1.7, s * r) : s * r,
    dw = dh / r;
  g.drawImage(i, -dw / 2, s / 2 - dh, dw, dh);
  g.restore();
}
/** Words on the canvas are in the screen's own pixel type. */
function font(px) {
  return `${Math.round(px)}px VT323, monospace`;
}
function hash(k, x, y) {
  let n = (x * 73856093) ^ (y * 19349663) ^ (k.charCodeAt(0) * 83492791) ^ (k.charCodeAt(2) * 2971);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) % 100;
}
const SIDE_ROT = { N: 0, S: Math.PI, W: -Math.PI / 2, E: Math.PI / 2 };
const ARROW_ROT = { '>': 0, V: Math.PI / 2, '<': Math.PI, A: -Math.PI / 2 };
const MOB_BY_CH = Object.fromEntries(Object.entries(R.MOBS).map(([k, m]) => [m.ch, k]));
const DIR_ANGLE = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };

function drawTile(g, ch, x, y, key, up, t) {
  const v = hash(key, x, y),
    edge = x === 0 || y === 0 || x === R.RW - 1 || y === R.RH - 1;
  spr(g, v < 6 ? 'dungeon-floor-cracked' : v < 11 ? 'dungeon-floor-mossy' : v < 14 ? 'dungeon-floor-slab' : 'tile-dungeon-floor', x, y);
  const side = R.doorSide(x, y),
    rot = side ? SIDE_ROT[side] : 0;
  switch (ch) {
    case '.':
      break;
    case '#':
      spr(g, edge && v > 92 ? 'dungeon-wall-mossy' : 'dungeon-wall', x, y);
      break;
    case 'T':
      spr(g, 'dungeon-wall-torch', x, y);
      break;
    case '%':
      spr(g, 'dungeon-wall-cracked', x, y);
      break;
    case '~':
      spr(g, 'water', x, y);
      break;
    case 'o':
      spr(g, 'pit', x, y);
      break;
    case '^':
      spr(g, up ? 'dungeon-spikes-up' : 'dungeon-spikes-down', x, y);
      break;
    case 'b':
      spr(g, 'barrel', x, y, { scale: 0.9 });
      break;
    case 'r':
      spr(g, 'rubble', x, y);
      break;
    case 'D':
      g.fillStyle = '#0b0910';
      g.fillRect(x * TS, y * TS, TS, TS);
      spr(g, 'dungeon-doorway', x, y, { rot });
      break;
    case 'L':
      spr(g, 'dungeon-wall', x, y);
      spr(g, 'dungeon-door-locked', x, y, { rot });
      break;
    case 'G':
      if (edge) spr(g, 'dungeon-wall', x, y);
      spr(g, edge ? 'dungeon-door-iron' : 'iron-gate', x, y, { rot });
      break;
    case '_':
      spr(g, 'dungeon-plate', x, y);
      break;
    case '-':
      spr(g, 'dungeon-plate-down', x, y);
      break;
    case '>':
    case '<':
    case 'A':
    case 'V':
      spr(g, 'dungeon-wall', x, y);
      spr(g, 'arrow-right', x, y, { rot: ARROW_ROT[ch], scale: 0.62 });
      break;
    case 'c':
      spr(g, 'chest', x, y, { scale: 0.9 });
      break;
    case 'C':
      spr(g, 'chest-open', x, y, { scale: 0.9 });
      break;
    case 'X':
      spr(g, 'dungeon-floor-rune', x, y);
      g.fillStyle = `rgba(255,220,90,${0.16 + 0.1 * Math.sin(t * 3)})`;
      g.beginPath();
      g.arc(x * TS + TS / 2, y * TS + TS / 2, TS * 0.7, 0, 7);
      g.fill();
      spr(g, 'crown', x, y, { scale: 0.8, dy: Math.sin(t * 3) * 3 - 3 });
      break;
    case 'S':
      spr(g, 'knight', x, y, { alpha: 0.9 });
      break;
    default:
      if (R.LOOT[ch]) spr(g, R.LOOT[ch].sprite, x, y, { scale: 0.7 });
      else if (MOB_BY_CH[ch]) spr(g, R.MOBS[MOB_BY_CH[ch]].sprite, x, y, { scale: R.MOBS[MOB_BY_CH[ch]].big ? 1.5 : 1 });
  }
}
function drawRoom(g, t, key, up, time) {
  for (let y = 0; y < R.RH; y++) for (let x = 0; x < R.RW; x++) drawTile(g, t[y * R.RW + x], x, y, key, up, time);
}

/** Things glide between tiles instead of jumping. */
function glide(id, x, y, dt, speed = 11) {
  let p = D.disp.get(id);
  if (!p || Math.abs(p.x - x) + Math.abs(p.y - y) > 3) {
    p = { x, y };
    D.disp.set(id, p);
  }
  const d = Math.hypot(x - p.x, y - p.y),
    s = speed * dt;
  if (d <= s) {
    p.x = x;
    p.y = y;
  } else {
    p.x += ((x - p.x) / d) * s;
    p.y += ((y - p.y) / d) * s;
  }
  p.seen = D.clock;
  return p;
}

/** The castle being built, or the room the game is in (or the one the Overlord looks into). */
export function draw(dt) {
  const { st, clock, hover, tool } = D,
    cv = $('#rpgCanvas'),
    g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#0b0910';
  g.fillRect(0, 0, W, H);
  const phase = D.S.rpg.phase;
  if (phase === 'build') {
    const { def, editKey } = D;
    if (!def || !isLord() || !def.rooms[editKey]) return;
    drawRoom(g, def.rooms[editKey].t, editKey, true, clock);
    if (hover) {
      g.strokeStyle = '#f2a83b';
      g.lineWidth = 3;
      g.strokeRect(hover.x * TS + 1.5, hover.y * TS + 1.5, TS - 3, TS - 3);
    }
    return;
  }
  if (!st) return;
  const key = isLord() && D.viewKey && st.rooms[D.viewKey] ? D.viewKey : st.cur,
    here = key === st.cur,
    room = st.rooms[key],
    hero = st.hero,
    t = st.t;
  if (D.shake > 0) {
    D.shake -= dt;
    g.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);
  }
  drawRoom(g, room.t, key, st.spikes, clock);
  for (const it of st.items) if (it.r === key) spr(g, R.LOOT[it.k].sprite, it.x, it.y, { scale: 0.66, dy: Math.sin(clock * 4 + it.id) * 2.5 });
  if (here) for (const b of st.bombs) spr(g, 'bomb', b.x, b.y, { scale: 0.7 + 0.12 * Math.sin(clock * 22) });
  for (const m of st.mobs) {
    if (m.r !== key) continue;
    const T = R.MOBS[m.k],
      p = here ? glide(m.id, m.x, m.y, dt, 1.25 / T.iv) : m,
      fresh = Math.min(1, (t - m.born) / 0.8),
      hurt = t - m.hurt < 0.18,
      wind = m.wind > 0;
    g.save();
    if (hurt) g.filter = 'brightness(2.6)';
    spr(g, T.sprite, p.x + (wind ? Math.sin(clock * 60) * 0.04 : 0), p.y, {
      flip: m.dir < 0,
      scale: (T.big ? 1.6 : 1) * (0.5 + fresh * 0.5),
      alpha: fresh < 1 ? 0.35 + fresh * 0.5 : T.ghost ? 0.8 : 1,
      dy: T.fly ? Math.sin(clock * 7 + m.id) * 3 - 3 : 0,
    });
    g.restore();
    if (wind) {
      // about to strike
      g.font = font(TS * 0.8);
      g.textAlign = 'center';
      g.fillStyle = '#1b1220';
      g.fillText('!', p.x * TS + TS / 2 + 2, p.y * TS);
      g.fillStyle = '#ff5a4a';
      g.fillText('!', p.x * TS + TS / 2, p.y * TS - 2);
    }
    if (m.hp < T.hp || T.big) {
      const w = TS * (T.big ? 1.3 : 0.8),
        x0 = p.x * TS + TS / 2 - w / 2,
        y0 = p.y * TS - (T.big ? 16 : 5);
      g.fillStyle = '#1b1220';
      g.fillRect(x0 - 1, y0 - 1, w + 2, 6);
      g.fillStyle = '#e0445a';
      g.fillRect(x0, y0, w * Math.max(0, m.hp / Math.max(T.hp, m.hp)), 4);
    }
  }
  if (here) {
    for (const s of st.shots) {
      const p = glide('s' + s.id, s.x, s.y, dt, 13);
      spr(g, s.k === 'fire' ? 'fireball' : 'arrow-right', p.x, p.y, { rot: Math.atan2(s.dy, s.dx), scale: 0.7 });
    }
    const p = glide('h', hero.x, hero.y, dt, 8.5),
      blink = t < hero.inv && Math.floor(clock * 14) % 2 === 0,
      swing = (t - hero.atk) / 0.2;
    if (!blink && st.phase !== 'lost')
      spr(g, 'knight', p.x, p.y, { flip: hero.dir === 'left', dy: p.x !== hero.x || p.y !== hero.y ? Math.sin(clock * 24) * 2 : 0 });
    if (st.phase === 'lost') spr(g, 'skull', p.x, p.y, { scale: 0.8 });
    if (swing >= 0 && swing < 1 && (st.mode === 'live' || clock - D.swingAt < 0.2)) {
      const a = DIR_ANGLE[hero.dir] + (swing - 0.5) * 1.5,
        d = R.DIRS[hero.dir];
      spr(g, hero.sword > 1 ? 'sword-gold' : 'sword', p.x + d[0] * 0.75 + Math.cos(a) * 0.1, p.y + d[1] * 0.75 + Math.sin(a) * 0.1, {
        rot: a + Math.PI / 4,
        scale: 0.85,
      });
    }
  }
  drawSparks(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (st.dark > t && here) {
    // lights out: the hero sees only what is near
    const p = D.disp.get('h') || hero,
      cx = p.x * TS + TS / 2,
      cy = p.y * TS + TS / 2;
    const grad = g.createRadialGradient(cx, cy, TS * 0.8, cx, cy, TS * 3.1);
    const a = heroKeys() && !hot() ? 0.97 : 0.55;
    grad.addColorStop(0, 'rgba(5,3,10,0)');
    grad.addColorStop(1, `rgba(5,3,10,${a})`);
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
  }
  if (!here) {
    g.fillStyle = 'rgba(40,20,70,.28)';
    g.fillRect(0, 0, W, H);
  }
  if (isLord() && hover && tool && phase === 'play') {
    const ok = R.canPlace(st, key, hover.x, hover.y);
    g.strokeStyle = ok ? '#b98cff' : '#f06a6a';
    g.lineWidth = 3;
    g.strokeRect(hover.x * TS + 1.5, hover.y * TS + 1.5, TS - 3, TS - 3);
    if (ok) {
      g.globalAlpha = 0.6;
      spr(g, tool === 'spikes' ? 'dungeon-spikes-up' : R.MOBS[tool].sprite, hover.x, hover.y);
      g.globalAlpha = 1;
    }
  }
  for (const [id, p] of D.disp) if (p.seen !== clock) D.disp.delete(id);
}
/** Sparks, numbers and explosions (effects.js puts them in D.fxs); each fades out after its time. */
function drawSparks(g) {
  const { fxs, clock } = D;
  for (let i = fxs.length - 1; i >= 0; i--) {
    const f = fxs[i],
      k = (clock - f.t) / f.len;
    if (k >= 1) {
      fxs.splice(i, 1);
      continue;
    }
    if (f.sprite) spr(g, f.sprite, f.x, f.y, { scale: f.scale * (0.6 + k * 0.7), alpha: 1 - k });
    else if (f.text) {
      g.font = font(TS * 0.6);
      g.textAlign = 'center';
      g.globalAlpha = 1 - k * k;
      g.fillStyle = '#1b1220';
      g.fillText(f.text, f.x * TS + TS / 2 + 2, f.y * TS + 10 - k * TS * 0.9 + 2);
      g.fillStyle = f.c;
      g.fillText(f.text, f.x * TS + TS / 2, f.y * TS + 10 - k * TS * 0.9);
      g.globalAlpha = 1;
    } else {
      g.globalAlpha = 1 - k;
      g.fillStyle = f.c;
      for (let j = 0; j < 7; j++) {
        const a = j * 0.9 + f.t,
          r = k * TS * 0.9;
        g.fillRect(f.x * TS + TS / 2 + Math.cos(a) * r - 3, f.y * TS + TS / 2 + Math.sin(a) * r - 3, 6, 6);
      }
      g.globalAlpha = 1;
    }
  }
}
