/* Paper-doll characters: a person put together from a head, a torso, an arm sprite and a leg sprite
 * (public/doll, made by tools/make-dolls.js), whose head, arms and legs can be turned at the joints.
 *
 * On the stage such a character is an ordinary thing whose `asset` names its parts:
 *     d:h012.t033.a005.l010
 * and whose `pose` holds five angles in degrees: [head, left arm, right arm, left leg, right leg]
 * ("left" is the left side of the picture). 0 means hanging straight down (the head: upright). */
import { h } from './dom.js';
import { FEELS } from '../shared/options.js';
import { spritePx, widthToHeight, HELD_DROP } from './geom.js';
import { dragOn, loadImage } from '../build/overlay.js';

export const DOLLS = { heads: [], torsos: [], arms: [], legs: [], feels: [] };
const BACKS = new Set(); // the parts that have a picture of their back (doll/b-<id>.png)
export async function loadDolls() {
  try {
    const r = await fetch('doll/index.json', { cache: 'no-cache' });
    if (r.ok) Object.assign(DOLLS, await r.json());
    for (const p of [...DOLLS.heads, ...DOLLS.torsos]) if (p.b) BACKS.add(p.id);
  } catch {
    /* no doll parts: the character maker stays empty */
  }
}

/** Where each part sits in the figure, in figure pixels (the whole figure is 16 x 33), and the joint it turns about. */
const RIG = {
  ll: { x: 3, y: 21, w: 6, h: 12, px: 3, py: 0.5, mirror: true },
  lr: { x: 7, y: 21, w: 6, h: 12, px: 3, py: 0.5 },
  t: { x: 2, y: 11, w: 12, h: 11, px: 6, py: 5 },
  al: { x: 0, y: 12, w: 5, h: 12, px: 2.5, py: 1 },
  ar: { x: 11, y: 12, w: 5, h: 12, px: 2.5, py: 1, mirror: true },
  h: { x: 1, y: 0, w: 14, h: 13, px: 7, py: 12 },
};
export const DOLL_W = 16,
  DOLL_H = 33;
/** The order of the angles in a pose. */
export const JOINTS = ['h', 'al', 'ar', 'll', 'lr'];
export const REST = [0, 6, -6, 0, 0];
/** Ready-made poses, for one press. */
export const POSES = [
  ['Stand', REST],
  ['Arms up', [0, 160, -160, 0, 0]],
  ['Wave', [8, 6, -150, 0, 0]],
  ['Point', [0, 6, -92, 0, 0]],
  ['Reach', [0, 78, -78, 0, 0]],
  ['Cower', [18, 150, -150, 8, -8]],
  ['Stride', [0, -28, -28, 22, 22]],
  ['Run', [6, -60, -60, 40, 40]],
  ['Kick', [0, 30, -30, 0, -75]],
  ['Shrug', [0, 40, -40, 0, 0]],
  ['Hang head', [28, 2, -2, 0, 0]],
  ['Sprawl', [-20, 110, -70, 35, -40]],
  ['Sit', [0, 24, -24, 82, 82]],
  ['Creep', [16, -50, -72, 26, -14]],
  ['Dance', [-8, 124, -40, -22, 26]],
  ['Hide face', [20, 172, -172, 0, 0]],
  ['Beg', [-14, 120, -120, 0, 0]],
  ['Stagger', [-24, 44, -12, -18, 30]],
];

/** How far a figure's mutations reach out of the figure (0, 0 to 16, 33), in figure pixels, each turned about its
 * joint: { top, bottom } — what its box needs above and below it to hold them all. */
export function dollReach(parts) {
  let y0 = 0,
    y1 = DOLL_H;
  for (const e of parts.x || []) {
    const g = RIG[{ h: 'h', a: 'al', l: 'lr' }[e.id[0]]],
      t = ((e.r || 0) * Math.PI) / 180;
    for (const [dx, dy] of [
      [-g.px, -g.py],
      [g.w - g.px, -g.py],
      [-g.px, g.h - g.py],
      [g.w - g.px, g.h - g.py],
    ]) {
      const y = e.y + g.py + dx * Math.sin(t) + dy * Math.cos(t);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }
  return { top: -y0, bottom: y1 - DOLL_H };
}

/** Keep a figure inside its box: room is made above and below for the mutations that reach out of it, and the whole
 * is shrunk to the height of a plain figure. A doll of class "fit" takes --fit as its size (stage.css); the character
 * maker's big one has a rule of its own. */
export function fitDoll(el, parts) {
  const { top, bottom } = dollReach(parts),
    over = (n) => Math.max(0, n);
  el.style.marginTop = u(over(top).toFixed(2));
  el.style.marginBottom = u(over(bottom).toFixed(2));
  el.style.setProperty('--fit', Math.min(1, DOLL_H / (DOLL_H + over(top) + over(bottom))).toFixed(3));
  return el;
}

export const isDoll = (asset) => typeof asset === 'string' && asset.startsWith('d:');
export function dollParts(asset) {
  const m = /^d:(h\d+)\.(t\d+)\.(a\d+)\.(l\d+)((?:~[^~]+)*)$/.exec(asset || '');
  if (!m) return { h: 'h001', t: 't001', a: 'a001', l: 'l001', x: [] };
  /* mutations: more heads, arms and legs, each "~<part>,<x>,<y>,<turn>,<mirrored>" in figure pixels and degrees */
  const x = m[5]
    .split('~')
    .filter(Boolean)
    .map((s) => {
      const [id, px, py, r, f] = s.split(',');
      return { id, x: +px || 0, y: +py || 0, r: +r || 0, f: f === '1' };
    })
    .filter((e) => /^[hal]\d{3}$/.test(e.id))
    .slice(0, MAX_EXTRA);
  return { h: m[1], t: m[2], a: m[3], l: m[4], x };
}
export const MAX_EXTRA = 6;
export const dollAsset = (p) =>
  `d:${p.h}.${p.t}.${p.a}.${p.l}` +
  (p.x || []).map((e) => `~${e.id},${Math.round(e.x)},${Math.round(e.y)},${Math.round(e.r)},${e.f ? 1 : 0}`).join('');
export function randomDoll() {
  const pick = (list, fallback) => (list.length ? list[Math.floor(Math.random() * list.length)].id : fallback);
  return dollAsset({ h: pick(DOLLS.heads, 'h001'), t: pick(DOLLS.torsos, 't001'), a: pick(DOLLS.arms, 'a001'), l: pick(DOLLS.legs, 'l001') });
}
const u = (n) => `calc(var(--dp) * ${n})`;
/** The file of one part (h012, t033, a005, l010), and the sheet of faces drawn for a head. */
export const dollPartUrl = (id) => `doll/${id}.png`,
  dollFaceUrl = (head) => `doll/f-${head}.png`;

/** The figure as an element. It scales with the font size around it (a whole figure is about 1.55em tall). */
export function dollNode(asset, cls = '', pose, feel) {
  const p = dollParts(asset),
    src = { ll: p.l, lr: p.l, t: p.t, al: p.a, ar: p.a, h: p.h };
  const el = h('span', { class: 'doll ' + cls });
  for (const key of ['ll', 'lr', 't', 'al', 'ar', 'h']) {
    const g = RIG[key];
    const part = h(
      'span',
      { class: 'dpart ' + key, style: `left:${u(g.x)};top:${u(g.y)};width:${u(g.w)};height:${u(g.h)};transform-origin:${u(g.px)} ${u(g.py)}` },
      h('img', { src: dollPartUrl(src[key]), alt: '', draggable: 'false', class: g.mirror ? 'flip' : '', 'data-id': src[key] }),
    );
    part.dataset.part = key;
    el.append(part);
  }
  /* mutations: limbs go behind the body, heads on top; each turns about its own joint */
  (p.x || []).forEach((e, i) => {
    const g = RIG[{ h: 'h', a: 'al', l: 'lr' }[e.id[0]]];
    const part = h(
      'span',
      {
        class: 'dpart x',
        style: `left:${u(e.x)};top:${u(e.y)};width:${u(g.w)};height:${u(g.h)};transform-origin:${u(g.px)} ${u(g.py)};transform:rotate(${e.r}deg)`,
      },
      h('img', { src: dollPartUrl(e.id), alt: '', draggable: 'false', class: e.f ? 'flip' : '', 'data-id': e.id }),
    );
    part.dataset.x = i;
    if (e.id[0] === 'h') el.append(part);
    else el.insertBefore(part, el.querySelector('.dpart.t'));
  });
  el.dataset.head = p.h;
  poseDoll(el, pose);
  feelDoll(el, feel);
  return el;
}
/** Turn a figure made by dollNode to look north, away from us, or towards us again: its head and its body show
 * their backs (where a back is drawn), and the feeling on its face is out of sight. */
export function turnDoll(el, away) {
  away = !!away;
  if (el.classList.contains('away') === away) return;
  el.classList.toggle('away', away);
  for (const im of el.querySelectorAll('.dpart > img')) {
    const id = im.dataset.id;
    if (BACKS.has(id)) im.src = away ? `doll/b-${id}.png` : dollPartUrl(id);
  }
}
/** The whole figure as one picture (16 x 33, standing at rest), for the sprite editor. */
export async function dollDataUrl(asset, feel) {
  const p = dollParts(asset),
    src = { ll: p.l, lr: p.l, t: p.t, al: p.a, ar: p.a, h: p.h },
    cv = Object.assign(document.createElement('canvas'), { width: DOLL_W, height: DOLL_H }),
    g = cv.getContext('2d');
  for (const key of ['ll', 'lr', 't', 'al', 'ar', 'h']) {
    const r = RIG[key],
      fi = key === 'h' ? DOLLS.feels.indexOf(feel) : -1,
      im = await loadImage(fi >= 0 ? dollFaceUrl(p.h) : dollPartUrl(src[key]));
    if (!im) continue;
    g.save();
    if (r.mirror) {
      g.translate(r.x + r.w, r.y);
      g.scale(-1, 1);
    } else g.translate(r.x, r.y);
    g.drawImage(im, fi >= 0 ? fi * r.w : 0, 0, r.w, r.h, 0, 0, r.w, r.h);
    g.restore();
  }
  return cv.toDataURL('image/png');
}
/** Put a feeling on the face of a figure made by dollNode ('' for the face the head came with). */
export function feelDoll(el, feel) {
  feel = feel || '';
  if ((el.dataset.feel || '') === feel) return;
  el.dataset.feel = feel;
  const head = el.querySelector('.dpart.h:not(.x)'),
    n = DOLLS.feels.length,
    i = DOLLS.feels.indexOf(feel);
  let face = head.querySelector('.face');
  if (i < 0) return void (face && face.remove());
  if (!face) head.append((face = h('i', { class: 'face' })));
  face.style.cssText = `background-image:url("${dollFaceUrl(el.dataset.head)}");background-size:${n * 100}% 100%;background-position:${(i / (n - 1)) * 100}% 0`;
}
/**
 * Where a paper doll's hand is on the stage (fractions of the stage), and the angle of its arm — for a thing held
 * in that hand. hand: 'l' or 'r' (the left or right of the picture); mirrored: the figure faces the other way.
 * (One doll pixel is a sprite pixel of the figure's scale: see core/geom.js.)
 */
export function handPoint(par, hand, mirrored) {
  const pose = Array.isArray(par.pose) && par.pose.length === 5 ? par.pose : REST,
    a = pose[hand === 'l' ? 1 : 2] || 0,
    g = RIG[hand === 'l' ? 'al' : 'ar'],
    rad = (a * Math.PI) / 180,
    hx = g.x + g.px - 9 * Math.sin(rad), // the hand is nine pixels down the arm from the shoulder
    hy = g.y + g.py + 9 * Math.cos(rad),
    k = spritePx(par.scale || 1),
    m = mirrored ? -1 : 1;
  return { x: par.x + (hx - DOLL_W / 2) * k * m, y: par.y + widthToHeight((hy - DOLL_H) * k), a: a * m };
}
/** Turn the joints of a figure made by dollNode (and the hands' sockets with their arms). */
export function poseDoll(el, pose) {
  const a = Array.isArray(pose) && pose.length === 5 ? pose : REST,
    key = a.join();
  if (el._pose === key) return; // the stage asks on every frame; most of the time nothing moved
  /* the joints swing into the new pose (stage.css .dpart, 0.45 s): what follows a hand — a light — follows the swing */
  if (el._pose) el._swing = { from: swingPose(el) || el._pose.split(',').map(Number), to: [...a], t0: performance.now() };
  el._pose = key;
  el._joints ||= JOINTS.map((k) => el.querySelector('.dpart.' + k + ':not(.x):not(.sock)'));
  el._joints.forEach((part, i) => {
    if (part) part.style.transform = `rotate(${a[i] || 0}deg)`;
  });
  for (const [k, sock] of Object.entries(el._socks || {})) sock.style.transform = `rotate(${a[k[0] === 'l' ? 1 : 2] || 0}deg)`;
}

/** How long a joint takes to swing into a new pose (stage.css .dpart and .sock). */
export const SWING_MS = 450;
/** CSS's "ease", cubic-bezier(0.25, 0.1, 0.25, 1), at time k of 0…1: how far a joint has swung. */
function ease(k) {
  const bx = (t) => 3 * (1 - t) ** 2 * t * 0.25 + 3 * (1 - t) * t * t * 0.25 + t ** 3,
    dbx = (t) => 3 * (1 - t) ** 2 * 0.25 + 3 * t * t * 0.75;
  let t = k;
  for (let i = 0; i < 8; i++) t = Math.min(1, Math.max(0, t - (bx(t) - k) / (dbx(t) || 1)));
  return 3 * (1 - t) ** 2 * t * 0.1 + 3 * (1 - t) * t * t + t ** 3;
}
/** The pose a figure on the stage shows right now while it swings into a new one, or null once it stands still. */
export function swingPose(el) {
  const s = el && el._swing;
  if (!s) return null;
  const k = (performance.now() - s.t0) / SWING_MS;
  if (k >= 1) return (el._swing = null);
  const e = ease(k);
  return s.from.map((v, i) => v + (s.to[i] - v) * e);
}

/*
 * Held in a hand. A thing a paper doll holds is drawn INSIDE the figure, in a socket: an empty copy of the arm (same
 * place, same joint, turned by poseDoll at the same moment, swinging with the same walk), in front of the whole figure
 * or behind it. So it goes wherever the hand goes, exactly, on every frame — a new pose and its swing, a blow in a
 * battle, a walk, the camera, a mirrored figure — with nothing worked out twice.
 *
 * Where it sits in the hand: tie { dx, dy } (fractions of the stage per scale of whoever holds it, as for anything
 * tied), measured from the hand in the arm's own frame (as if the arm hung straight down), plus a little drop
 * (HELD_DROP) so that it is gripped a little above its foot. It turns about that grip with its own `rot`.
 */
const TIE_PX = spritePx(1); // a tie's unit (a stage width per scale), in doll pixels: one over this
/** The socket of a hand ('l' | 'r') of a figure made by dollNode: in front of the whole figure, or behind it. */
export function dollSocket(el, hand, front) {
  const key = (hand === 'l' ? 'l' : 'r') + (front ? 'f' : 'b'),
    socks = (el._socks ||= {});
  if (socks[key] && socks[key].parentNode === el) return socks[key];
  const name = key[0] === 'l' ? 'al' : 'ar',
    g = RIG[name],
    pose = el._pose ? el._pose.split(',').map(Number) : REST;
  const sock = h('span', {
    class: 'sock s' + key[0], // not a .dpart: it has no picture, and is never taken for the arm itself
    style: `left:${u(g.x)};top:${u(g.y)};width:${u(g.w)};height:${u(g.h)};transform-origin:${u(g.px)} ${u(g.py)};transform:rotate(${pose[name === 'al' ? 1 : 2] || 0}deg)`,
  });
  if (front) el.append(sock);
  else el.prepend(sock);
  return (socks[key] = sock);
}
/** The hand's grip in its socket, and where the held thing's foot goes from there, in doll pixels of the holder. */
function heldOffset(par, e) {
  const t = e.tie;
  return { x: t.dx / TIE_PX, y: (t.dy * 3) / 4 / TIE_PX + (HELD_DROP * (e.scale || 1)) / widthToHeight(TIE_PX * (par.scale || 1)) };
}
/** Where the foot of a held thing goes in its socket, as left/top percentages of the socket. */
export function heldPlace(par, e) {
  const g = RIG[e.tie.hand === 'l' ? 'al' : 'ar'],
    o = heldOffset(par, e);
  return { left: ((g.px + o.x) / g.w) * 100, top: ((g.py + 9 + o.y) / g.h) * 100 };
}
/** Where a held thing stands on the stage (its foot), and how far its arm turns it: for its light, name and line. */
export function heldAt(par, e, mirrored) {
  const hp = handPoint(par, e.tie.hand, mirrored),
    m = mirrored ? -1 : 1,
    rad = (hp.a * m * Math.PI) / 180,
    o = heldOffset(par, e),
    k = spritePx(par.scale || 1);
  const rx = o.x * Math.cos(rad) - o.y * Math.sin(rad),
    ry = o.x * Math.sin(rad) + o.y * Math.cos(rad);
  return { x: hp.x + rx * k * m, y: hp.y + widthToHeight(ry * k), a: hp.a };
}
/** The tie { dx, dy } that puts the foot of held thing `e` at the point p of the stage (dragging it in the hand). */
export function holdAt(par, e, p, mirrored) {
  const hp = handPoint(par, e.tie.hand, mirrored),
    m = mirrored ? -1 : 1,
    rad = (hp.a * m * Math.PI) / 180,
    k = spritePx(par.scale || 1);
  const vx = ((p.x - hp.x) / k) * m,
    vy = (p.y - hp.y) / widthToHeight(k);
  const lx = vx * Math.cos(rad) + vy * Math.sin(rad),
    ly = -vx * Math.sin(rad) + vy * Math.cos(rad) - (HELD_DROP * (e.scale || 1)) / widthToHeight(k);
  return { dx: lx * TIE_PX, dy: widthToHeight(ly * TIE_PX) };
}

/**
 * What a character does and feels: a big figure whose head, arms and legs are turned by dragging them, ready-made
 * things to do, and the feelings that show on the face.
 * onChange(pose) is called while dragging and after a preset; o.feel is the feeling now, o.onFeel(feel) a new one.
 */
export function poseEditor(asset, pose, onChange, o = {}) {
  let cur = [...(Array.isArray(pose) && pose.length === 5 ? pose : REST)];
  const figure = dollNode(asset, 'big live', cur);
  const set = (next) => {
    cur = next.map((v) => Math.round(v));
    poseDoll(figure, cur);
    onChange([...cur]);
  };
  const turn = (ev, drag) => {
    const g = RIG[drag],
      box = figure.getBoundingClientRect(),
      dp = box.width / DOLL_W;
    const dx = ev.clientX - (box.left + (g.x + g.px) * dp),
      dy = ev.clientY - (box.top + (g.y + g.py) * dp);
    if (Math.hypot(dx, dy) < dp * 1.5) return;
    let deg = drag === 'h' ? (Math.atan2(dx, -dy) * 180) / Math.PI : (Math.atan2(-dx, dy) * 180) / Math.PI;
    if (drag === 'h') deg = Math.max(-45, Math.min(45, deg));
    const next = [...cur];
    next[JOINTS.indexOf(drag)] = deg;
    set(next);
  };
  dragOn(figure, {
    down(ev) {
      const part = ev.target.closest('.dpart');
      if (!part || part.dataset.part === 't' || part.classList.contains('x')) return null; // a mutation is moved in the character maker, not posed
      figure.classList.add('dragging');
      return part.dataset.part;
    },
    move: turn,
    up: () => figure.classList.remove('dragging'),
  });
  let feel = o.feel || '';
  feelDoll(figure, feel);
  const feels = h('div', { class: 'chips wrap feels' });
  const drawFeels = () =>
    feels.replaceChildren(
      ...[['', 'As usual'], ...FEELS].map(([id, label]) =>
        h(
          'button',
          {
            'data-feel': id || 'none',
            class: id === feel ? 'on' : '',
            onclick: () => {
              feel = id;
              feelDoll(figure, feel);
              drawFeels();
              o.onFeel(feel);
            },
          },
          label,
        ),
      ),
    );
  drawFeels();
  if (o.hold) o.hold(figure); // what the figure holds, in its hands
  return h(
    'div',
    { class: 'poser' },
    h('div', { class: 'poserstage' }, figure),
    h('small', { class: 'dim' }, 'Drag the head, an arm or a leg to turn it.'),
    o.onFeel && h('b', { class: 'actlab' }, 'Feels'),
    o.onFeel && feels,
    h('b', { class: 'actlab' }, 'Does'),
    h(
      'div',
      { class: 'chips wrap' },
      POSES.map(([name, angles]) => h('button', { 'data-pose': name, onclick: () => set([...angles]) }, name)),
    ),
  );
}
