/* Drawing a scene on a stage element: backdrop, level, things, bubbles, strips and overlays.
 * renderStage() can be called as often as you like; it only touches what changed. */
import { isDoll, poseDoll, feelDoll, turnDoll, dollSocket, heldAt, heldPlace, swingPose } from '../core/dolls.js';
import { assetLabel, backdropCss, plainName, pixelInfo } from '../core/catalog.js';
import { glyphNode, spriteUrl } from '../core/picture.js';
import { fitHit, fitDoll } from './hit.js';
import { h, clamp } from '../core/dom.js';
import { LIGHTS } from '../shared/options.js';
import { rollTotal, rollText, attrName } from '../shared/stats.js';
import { baseOf, nameOf, pointText } from '../shared/scene-model.js';
import { besideSign, connected } from '../shared/campaign.js';
import {
  UNITS,
  UNITS_TALL,
  LIGHT_LIFT,
  HELD_DROP,
  HAND_BOX,
  plainHand,
  BUBBLE_GAP,
  headY,
  tallU,
  aboveFeet,
  pct,
  posStyle,
  boxStyle,
  spriteFont,
  camTransform,
  camFrame,
  worldToScreen,
} from '../core/geom.js';
import { talkRows } from '../shared/dialogue.js';
import { theName } from '../shared/names.js';

/**
 * What the Player did this turn, as rows of [kind, text]: says, does, tries, goes, gives, rolls. An action reads the
 * same everywhere — "Open Old chest", "Use Brass key on Old chest" — in the words the Player was offered (`say`: the
 * Director's name for an action, for the Player's own line). `brief` (the line over the stage): only the turn's action,
 * not what clickable things answered at once ("tries", for the Director's card).
 */
export function actionParts(scene, pendingRoll, brief, say = (v) => v) {
  const parts = [];
  const name = (e) => nameOf(e) || theName(plainName(e.asset)) || 'this'; // a thing nobody named: what its picture shows, “the key rack”
  if (scene.said) parts.push(['says', `“${scene.said}”`]);
  if (scene.felt) parts.push(['feels', 'feels ' + scene.felt]);
  const item = scene.use && scene.sheet.inv.find((i) => i.id === scene.use);
  const t = scene.target && scene.entities.find((e) => e.id === scene.target);
  const a = scene.answer;
  if (item && t) parts.push(['does', `${say('Use')} ${assetLabel(item.asset, item.name)} on ${name(t)}`]);
  else if (item) parts.push(['does', `${say('Use')} ${assetLabel(item.asset, item.name)}`]);
  else if (t && a && a.kind === 'target') parts.push(['does', `${a.verb}: ${name(t)}`]);
  else if (t && !(a && a.kind === 'battle')) parts.push(['does', 'reaches for ' + name(t)]); // a battle is told below, line by line
  if (a && a.kind === 'battle') for (const line of a.lines || []) parts.push(['battle', line]);
  if (a && a.kind === 'place') parts.push(['goes', 'goes to ' + a.label]);
  if (a && a.kind === 'discard') parts.push(['gives', 'discards ' + assetLabel(a.asset, a.name)]);
  if (!brief)
    for (const r of scene.reacted || []) {
      const e = scene.entities.find((x) => x.id === r.id),
        re = e && e.active && e.active.re && e.active.re[r.verb];
      if (e) parts.push(['tries', `${say(r.verb)} ${name(e)}${re && re.text ? ` — “${re.text}”` : ''}`]); // answered at once: not the action
    }
  for (const r of scene.talked || []) parts.push(...talkRows(r, brief)); // conversations held at once (shared/dialogue.js)
  const trap = scene.tripped && scene.entities.find((x) => x.id === scene.tripped);
  if (trap) parts.push(['does', `came too close to ${name(trap)} — something happened!`]);
  const ex = scene.exit && (scene.exits || []).find((x) => x.id === scene.exit);
  if (ex) parts.push(['goes', 'heads for ' + ex.label]);
  if (scene.point) parts.push(['does', pointText({ ...scene, point: { ...scene.point, verb: say(scene.point.verb) } }, name)]);
  if (scene.action) parts.push(['does', scene.action]);
  if (scene.roll && scene.roll.by === 'player') {
    const need = a && a.kind === 'roll' && a.dc ? (rollTotal(scene.roll) >= a.dc ? ` — success (needed ${a.dc})` : ` — fails (needed ${a.dc})`) : '';
    parts.push(['rolls', `rolls ${rollText(scene.roll)} (d${scene.roll.sides})${need}`]);
  } else if (pendingRoll) parts.push(['rolls', `will roll a d${pendingRoll}`]);
  return parts;
}
/** The same as one line, for the strip on the stage. */
export function actionText(scene, names, pendingRoll, say) {
  const parts = actionParts(scene, pendingRoll, true, say); // a conversation in short: who they talked with
  return parts.length ? `${names.player}: ${parts.map((x) => x[1]).join(' · ')}` : '';
}

const SVG = 'http://www.w3.org/2000/svg';
/** The kinds of light, by id (the first of each id counts, as it always did). */
const LIGHT = new Map();
for (const l of LIGHTS) if (!LIGHT.has(l[0])) LIGHT.set(l[0], l);
/** Counts the fonts that finished loading: text then takes another size, so bubbles are placed again. */
let fontsLoaded = 0;
if (typeof document !== 'undefined' && document.fonts) document.fonts.addEventListener('loadingdone', () => fontsLoaded++);
/** Set an inline style only when it changes (the stage is drawn on every frame of a cut scene). */
function put(node, k, v) {
  const w = node._w || (node._w = {});
  if (w[k] !== v) {
    w[k] = v;
    node.style[k] = v;
  }
}
/** Set a class name only when it changes. */
function setClass(node, cls) {
  if (node._cls !== cls) {
    node._cls = cls;
    node.className = cls;
  }
}
/** Set a text only when it changes. */
/** The page of a letter over the stage: what is written so far, the pen, and — unseen — the rest, so that no word
 * jumps to the next line while it is being written. */
function letterPart() {
  const ink = h('span', { class: 'ink' }),
    pen = h('span', { class: 'pen' }),
    rest = h('span', { class: 'rest' }),
    el = h('div', { class: 'letterov', hidden: true }, h('div', { class: 'sheet' }, ink, pen, rest));
  return Object.assign(el, { _ink: ink, _rest: rest });
}
/** o.letter: { text, paper, n } — n letters of it written so far (none given: all of it). */
function drawLetter(el, L) {
  if (el.hidden !== !L) el.hidden = !L;
  if (!L) return;
  if (el.dataset.paper !== L.paper) el.dataset.paper = L.paper;
  const n = L.n == null ? L.text.length : L.n;
  setText(el._ink, L.text.slice(0, n));
  setText(el._rest, L.text.slice(n));
  el.classList.toggle('writing', n < L.text.length);
}
function setText(node, text) {
  if (node.textContent !== text) node.textContent = text;
}
/** 0..1 as the two hex digits of a colour's alpha. */
const hex2 = (a) =>
  Math.round(Math.max(0, Math.min(1, a)) * 255)
    .toString(16)
    .padStart(2, '0');

/* Names are drawn in a layer above the floor, so a thing keeps its place among the others while it is pointed at. */
function showNames(root, layer) {
  const ids = new Set(root._hot || []);
  if (root._hover) ids.add(root._hover);
  const want = [...ids].map((id) => [id, root._named.get(id)]).filter(([, n]) => n),
    key = JSON.stringify(want);
  if (layer._key === key) return;
  layer._key = key;
  layer.replaceChildren(...want.map(([, n]) => h('span', { style: posStyle(n.x, n.y) }, n.name)));
}
function nameLayer(root) {
  const over = (ev) => {
    const el = ev.type === 'pointerleave' ? null : ev.target.closest && ev.target.closest('.ent.named'),
      id = el ? el.dataset.id : null;
    if (id === root._hover) return;
    root._hover = id;
    if (root._st && root._named) showNames(root, root._st.names);
  };
  root.addEventListener('pointermove', over);
  root.addEventListener('pointerleave', over);
}

/**
 * Draw `scene` into `root`. Options:
 *   code, names        story code (for custom asset urls) and player names
 *   selId              entity to outline (Director editing)
 *   pendingRoll        die the Player has asked to roll this turn
 *   pop, card, dice, newStrokes   used by playCut while presenting
 */
export function renderStage(root, scene, o = {}) {
  let st = root._st;
  if (!st) {
    const draw = document.createElementNS(SVG, 'svg');
    draw.setAttribute('class', 'draw');
    draw.setAttribute('viewBox', '0 0 400 300');
    draw.setAttribute('preserveAspectRatio', 'none');
    const part = (cls, hidden) => h('div', hidden ? { class: cls, hidden: true } : { class: cls });
    /* the parts of the stage, kept by name: other screens add things of their own to it (a stinger, a burst) */
    st = root._st = {
      world: part('world'),
      bg: part('bg'),
      level: part('level'),
      draw,
      marks: part('marks'),
      ents: part('ents'),
      dark: part('darkov'),
      glow: part('glowov'),
      weather: part('weather'),
      dest: part('dest'),
      cam: part('camframe'),
      names: part('names'),
      act: part('strip act'),
      narr: part('strip narr'),
      card: part('cardov'),
      letter: letterPart(),
      dice: part('diceov'),
      award: part('awardov'),
      bubbles: part('bubbles'),
      told: part('toldov', true),
      fight: part('fightmsg', true),
      end: part('fightend', true),
      levelup: part('levelov', true),
      said: new Map(), // the speech bubbles, by who says it: kept while the line is typed, so it fades in only once
      u: 0, // the width of the stage, as last measured
    };
    // the world (everything the camera looks at) and, over it, the things that stay put on the screen
    st.world.append(st.bg, st.level, draw, st.marks, st.ents, st.dark, st.glow, st.weather, st.dest, st.cam, st.names);
    root.append(
      st.world,
      st.act,
      st.narr,
      st.card,
      st.letter,
      st.dice,
      st.award,
      part('bar top'),
      part('bar bot'),
      st.bubbles,
      st.told,
      st.fight,
      st.end,
      st.levelup,
    );
    root._els = new Map();
    nameLayer(root);
    const fit = () => {
      st.u = root.clientWidth;
      root.style.setProperty('--u', root.clientWidth / UNITS + 'px');
    };
    (st.ro = new ResizeObserver(fit)).observe(root);
    fit();
  }
  const { world, bg, level, draw, marks, ents, weather } = st;
  const code = o.code || '';
  const css = backdropCss(code, scene.backdrop);
  if (bg._css !== css) {
    bg._css = css;
    bg.style.background = css;
  }
  setClass(weather, 'weather' + (scene.weather ? ' w-' + scene.weather : ''));
  // camera: zoom the world onto a point — in a film only (shown as a frame while the Director edits; the live stage is whole)
  const camView = camTransform(o.camFrame || o.noCam ? null : scene.cam); // where a point of the world ends up on screen (speech bubbles live on the screen)
  put(world, 'transform', camView.transform);
  const camCss = o.camFrame ? camFrame(scene.cam) : 'display:none';
  if (st.cam._css !== camCss) st.cam.style.cssText = st.cam._css = camCss;

  const lkey = scene.level ? scene.level.cells + scene.level.pal.map((t) => t.a + t.k).join() + (o.showKinds ? 'k' : '') : '';
  if (level._key !== lkey) {
    level._key = lkey;
    level.replaceChildren(
      ...(scene.level
        ? [...scene.level.cells].map((ch) => {
            const t = scene.level.pal[parseInt(ch, 36) - 1],
              d = document.createElement('i');
            if (t) {
              d.style.backgroundImage = `url("${spriteUrl(code, t.a)}")`;
              if (o.showKinds && t.k === 'w') d.className = 'wall';
            }
            return d;
          })
        : []),
    );
  }
  const destCss = o.dest ? 'display:block;' + posStyle(o.dest.x, o.dest.y) : 'display:none'; // where the hero is walking to
  if (st.dest._css !== destCss) st.dest.style.cssText = st.dest._css = destCss;

  // exits to other scenes, and places the Director marked for the Player to choose from
  const places = scene.ask && scene.ask.kind === 'place' ? scene.ask.places : [];
  const ptSpot = scene.point && scene.point.id == null ? scene.point : null;
  const exits = scene.exits.filter((x) => o.seeHidden || !x.hidden), // a hidden way out is the Director's alone
    start = o.showStart && scene.start,
    arrive = arrivals(exits, o);
  const mkey = JSON.stringify([exits, places, scene.exit, o.pickPlace, ptSpot, start, !!o.seeHidden, arrive]);
  if (marks._key !== mkey) {
    marks._key = mkey;
    marks.replaceChildren(
      ...exits.map((x) => {
        const d = h(
          'div',
          {
            class: 'exit' + (x.locked ? ' locked' : '') + (x.hidden ? ' unseen' : '') + (scene.exit === x.id ? ' on' : ''),
            style: signStyle(x.x, x.y),
          },
          String(x.label),
        );
        d.dataset.exit = x.id;
        return d;
      }),
      ...(start
        ? [h('div', { class: 'startmark', title: 'Where the Player starts in this scene', style: posStyle(start.x, start.y) }, 'START')]
        : []),
      ...arrive.flatMap(arriveMark),
      ...(ptSpot ? [h('div', { class: 'pointmark', style: posStyle(ptSpot.x, ptSpot.y) }, '→')] : []),
      ...places.map((pl, i) => {
        const d = h('div', { class: 'place' + (o.pickPlace === i ? ' on' : ''), style: signStyle(pl.x, pl.y) }, String(pl.label));
        d.dataset.place = i;
        return d;
      }),
    );
  }

  /* (a shape being dragged keeps its number of points while they move: what they add up to tells it changed) */
  const dkey =
    scene.drawing.map((d) => d.id + d.pts.length + (d.f ? 'f' : '') + ':' + d.pts.reduce((a, v, i) => a + v * ((i % 7) + 1), 0).toFixed(3)).join() +
    (o.newStrokes ? 'n' : '');
  if (draw._key !== dkey) {
    draw._key = dkey;
    draw.replaceChildren(
      ...scene.drawing.map((d) => {
        const pl = document.createElementNS(SVG, 'polyline');
        let pts = '';
        for (let i = 0; i + 1 < d.pts.length; i += 2) pts += `${d.pts[i] * 400},${d.pts[i + 1] * 300} `;
        if (d.pts.length === 2) pts += pts;
        pl.setAttribute('points', pts);
        pl.setAttribute('stroke', d.c);
        pl.setAttribute('stroke-width', Number(d.w) || 4);
        pl.setAttribute('pathLength', '1');
        if (d.f) pl.style.fill = d.c; // filled
        pl.setAttribute('class', (d.f ? 'filled ' : '') + (o.newStrokes && o.newStrokes.has(d.id) ? 'new' : ''));
        return pl;
      }),
    );
  }

  const byId = new Map(scene.entities.map((e) => [e.id, e]));
  const heroHolds = (at) => !!at.held && at.held.id === scene.heroId;
  const faces = (e) => e.flip !== (e.face || (o.facing && o.facing.get(e.id)) || 0) < 0; // mirrored: flipped by the Director, walking to the left right now, or facing an opponent
  /** Which way a thing is seen right now: as the Director turned it — but a being that is walking away up the
   * stage shows its back, and one walking down towards us its front (e.turn, set while a walk plays). */
  const being = (e) => isDoll(e.asset) || e.id === scene.heroId || pixelInfo(e.asset).group === 'char';
  const seen = (e) => (e.turn && being(e) ? (e.turn === 'back' ? 'back' : e.view === 'back' ? '' : e.view) : e.view) || '';
  /** Where a thing is on the stage. A tied thing follows whatever it is tied to: it is drawn inside it (see the end of
   * the loop below), so it moves with it exactly; this says where that is, for its light, its name and its line. */
  const spot = (e) => {
    const p = e.tie && byId.get(e.tie.to);
    const lift = (e.layer || 0) * 3000; // sent to the back / brought to the front by the Director
    const dy = (e.base && e.base.dy) || 0; // layered by its base line, not by where the picture happens to end
    if (!p || p === e || p.tie) return { x: e.x, y: e.y, z: Math.round((e.y + dy) * 1000) + 1 + (e.base ? 1 : 0) + lift };
    if (e.tie.hand && isDoll(p.asset)) return { ...heldAt(p, e, faces(p)), held: p, hand: true }; // in a hand: it turns with the arm
    if (e.tie.hand) {
      /* in the hand of a figure that is not a paper doll: at its hand, left or right (core/geom.js plainHand) */
      const hp = plainHand(p, e.tie.hand, faces(p));
      return { x: hp.x + e.tie.dx * p.scale * (faces(p) ? -1 : 1), y: hp.y + e.tie.dy * p.scale + HELD_DROP * e.scale, held: p, palm: true };
    }
    return { x: p.x + e.tie.dx * p.scale * (faces(p) ? -1 : 1), y: p.y + e.tie.dy * p.scale, held: p };
  };
  const live = new Set(),
    fresh = [], // numbers that just came up over a head: [element, where its figure stands]
    inside = new Map(), // tied things: drawn inside what carries them { held, hand, front }
    floatOf = new Map(),
    named = new Map(); // where the name of each named thing goes
  for (const f of o.floats || []) if (!floatOf.has(f.id)) floatOf.set(f.id, f);
  const unseen = new Set(scene.entities.filter((e) => e.hidden).map((e) => e.id)); // invisible to the Player
  /* background: the Player sees it, but cannot point at it — the pointer finds what is behind it (unless it is to be
     attacked, or picked as the answer to the Director's question) */
  const pickable = new Set([...(o.hot || []), ...((scene.ask && scene.ask.kind === 'target' && scene.ask.targets) || [])]),
    scenery = (e) => !!(o.bgOff && e.bg && !pickable.has(e.id));
  for (const e of scene.entities) {
    if (!o.seeHidden && (unseen.has(e.id) || (e.tie && unseen.has(e.tie.to)))) continue; // not there at all for the Player
    live.add(e.id);
    let el = root._els.get(e.id);
    if (!el) {
      el = h(
        'div',
        { class: 'ent' },
        h('div', { class: 'fxw' }),
        h('span', { class: 'emote' }),
        h('div', { class: 'hp' }, h('i', {})),
        h('span', { class: 'float' }),
      );
      el.dataset.id = e.id;
      root._els.set(e.id, el);
      ents.append(el);
    }
    const [fxw, emote, hp, fl] = el.children,
      at = spot(e),
      name = nameOf(e);
    const way = seen(e),
      pic = isDoll(e.asset) ? e.asset : e.asset + '|' + way + (e.used ? '|used' : '') + (e.fine ? '|fine' : '');
    if (el._asset !== pic) {
      el._asset = pic;
      const g = glyphNode(code, e.asset, 'glyph', way, e.used, { fine: e.fine }); // fine: as it was drawn, finer than the stage
      /* a picture takes the pointer only where it is drawn: an empty element over it, cut to its pixels (stage/hit.js) */
      el._hit = g.tagName === 'IMG' ? h('i', { class: 'hit' + (g.classList.contains('mirrored') ? ' mirrored' : '') }) : null;
      fxw.replaceChildren(g, ...(el._hit ? [el._hit] : []));
    }
    if (isDoll(e.asset)) {
      turnDoll(fxw.firstChild, way === 'back');
      poseDoll(fxw.firstChild, e.pose);
      feelDoll(fxw.firstChild, e.feel);
      fitDoll(fxw.firstChild); // each part takes the pointer where it is drawn
    } else if (el._hit) fitHit(el._hit, fxw.firstChild);
    setClass(
      el,
      'ent' +
        (e.id === scene.heroId ? ' hero' : '') +
        (e.id === o.selId ? ' sel' : '') +
        (e.id === scene.target || (scene.point && e.id === scene.point.id) || (o.pickId && e.id === o.pickId) ? ' target' : '') +
        (e.fresh ? ' fresh' : '') +
        (e.gone ? ' gone' : '') +
        (e.tracked || (at.held && at.held.tracked) ? ' tracked' : '') +
        (at.held && (at.held.gone || at.held.fresh) ? ' gone' : '') +
        (o.showKinds && e.solid ? ' solid' : '') +
        (e.active ? ' active' : '') +
        (scenery(e) ? ' bg' : nameOf(e) && !heroHolds(at) ? ' named' : '') + // what the hero holds is the hero's: no name of its own
        (at.palm ? ' palm' : '') +
        (o.hot && o.hot.has(e.id) ? ' hot' : '') +
        (o.speaker === e.id ? ' speaking' : '') +
        (e.walk && !e.fx ? ' walk' : '') +
        (e.pop ? ' popin' : '') +
        (unseen.has(e.id) ? ' unseen' : ''), // the Director sees it faintly
    );
    if (el.dataset.name !== name) el.dataset.name = name; // shown when the pointer is over it — only once the Director has named it
    setClass(fxw, 'fxw' + (e.fx ? ' fx-' + e.fx : '') + (o.playing && e.once ? ' once-' + e.once : ''));
    const turn = `${e.rot || 0}deg`, // in a hand, the arm turns it as well
      mirror = faces(e) !== !!(at.held && !at.hand && faces(at.held)) ? '-1 1' : ''; // mirrored at once: nobody is seen turning round (a hand mirrors what it holds)
    for (const n of el._hit ? [fxw.firstChild, el._hit] : [fxw.firstChild]) {
      put(n, 'rotate', turn);
      put(n, 'scale', mirror);
    }
    if (name && !heroHolds(at) && !scenery(e)) named.set(e.id, { name, x: at.x, y: headY(e, at) }); // just above its head
    setText(emote, e.emote || '');
    const bar = e.hp != null && (e.id !== scene.heroId || !!scene.battle); // the hero's health shows over the head in a battle only (the inventory has it)
    put(hp, 'display', bar ? 'block' : 'none');
    if (bar) put(hp.firstChild, 'width', clamp((e.hp / (e.maxHp || 1)) * 100, 0, 100) + '%');
    const f = floatOf.get(e.id),
      ft = f ? f.text : '';
    if (fl.textContent !== ft) {
      fl.textContent = ft;
      fl.style.color = f ? f.c : '';
      fl.className = f && f.big ? 'float big' : 'float'; // a critical or heavy blow, with Dramatic Battle Effects
      if (ft && !at.held) fresh.push([fl, at.x]);
    }
    if (at.hand) {
      /* in a hand: placed in the hand's socket (core/dolls.js) */
      const pl = heldPlace(at.held, e);
      put(el, 'left', pl.left + '%');
      put(el, 'top', pl.top + '%');
      put(el, 'zIndex', '');
    } else if (at.held) {
      /* carried: placed from the carrier's foot — or its hand — in front of it or behind it */
      const m = faces(at.held) ? -1 : 1,
        hand = at.palm ? (e.tie.hand === 'l' ? -1 : 1) * m * HAND_BOX.x * 100 : 0;
      put(el, 'left', `calc(${50 + hand}% + var(--u) * ${e.tie.dx * at.held.scale * m * UNITS})`);
      put(
        el,
        'top',
        at.palm
          ? `calc(${HAND_BOX.y * 100}% + var(--u) * ${(e.tie.dy * at.held.scale + HELD_DROP * e.scale) * UNITS_TALL})`
          : `calc(100% + var(--u) * ${e.tie.dy * at.held.scale * UNITS_TALL})`,
      );
      put(el, 'zIndex', e.tie.front ? '1' : '-1');
    } else {
      put(el, 'left', pct(at.x));
      put(el, 'top', pct(at.y));
      put(el, 'zIndex', at.z);
    }
    put(el, 'fontSize', spriteFont(e.scale));
    if (at.held) inside.set(e.id, { held: at.held.id, hand: at.hand && e.tie.hand, front: e.tie.front });
  }
  keepFloatsIn(root, fresh, camView);
  /* names: of whatever the pointer is over, and of everything the Player may choose from */
  root._named = named;
  root._hot = o.hot || null;
  showNames(root, st.names);

  /* light and dark: the dark lies over the room, every light source cuts a soft hole in it and adds its colour */
  root._relight = () => drawLights(root, st, scene, spot, faces);
  root._relight();

  /* the base of the thing whose base is being set (and, with showKinds, of every solid thing) */
  const based = scene.entities.filter((e) => !e.gone && (e.id === o.showBase || (o.showBases && e.solid && e.id !== scene.heroId)));
  const bsig = based.map((e) => JSON.stringify([e.id, e.x, e.y, e.scale, e.view, e.used, e.flip, e.base, e.asset, e.id === o.showBase])).join();
  if (root._bases !== bsig) {
    root._bases = bsig;
    for (const old of world.querySelectorAll('.basebar')) old.remove();
    for (const e of based) {
      const b = baseOf(e);
      world.append(h('div', { class: 'basebar' + (e.id === o.showBase ? ' on' : ''), style: boxStyle(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0) }));
    }
  }
  for (const [id, el] of root._els)
    if (!live.has(id)) {
      el.remove();
      root._els.delete(id);
    }
  /* a tied thing lives inside what carries it — a hand's socket, or the carrier itself — so it moves with it exactly,
     whatever moves it (a pose and its swing, a walk, a blow, a move, the camera); everything else stands on the floor */
  for (const [id, el] of root._els) {
    const t = inside.get(id),
      carrier = t && root._els.get(t.held);
    let box = ents;
    if (carrier) {
      const fxw = carrier.firstChild,
        doll = fxw.firstChild;
      box = t.hand && doll && doll.classList.contains('doll') ? dollSocket(doll, t.hand, t.front) : fxw;
    }
    if (el.parentNode !== box) box.append(el);
  }

  const size = (n) => (n > 100 ? ' xlong' : n > 45 ? ' long' : ''); // longer text is set smaller and wider, so it never fills the stage
  const speakers = scene.entities.filter((e) => e.say && !e.gone).sort((a, b) => (b.id === o.speaker) - (a.id === o.speaker)); // whoever speaks now gets the best spot
  /* speech bubbles: one each, kept from frame to frame while the line is typed out */
  const said = st.said,
    want = speakers.map((e) => {
      const at = spot(e),
        p = worldToScreen(camView, at.x, at.y);
      let b = said.get(e.id);
      if (!b) {
        b = h('div', { class: 'bubble', 'data-id': e.id });
        said.set(e.id, b);
      }
      setClass(b, 'bubble' + (o.pop === e.id ? ' pop' : '') + (o.speaker && o.speaker !== e.id ? ' old' : '') + size(e.sayLen || e.say.length));
      put(b, 'left', `${clamp(p.x, 4, 96)}%`);
      put(b, 'bottom', `calc(${100 - p.y}% + var(--u) * ${(tallU(e) + BUBBLE_GAP) * camView.zoom})`);
      setText(b, e.say);
      return b;
    });
  for (const [id, b] of said)
    if (!want.includes(b)) {
      b.remove();
      said.delete(id);
    }
  want.forEach((b, i) => {
    if (st.bubbles.children[i] !== b) st.bubbles.insertBefore(b, st.bubbles.children[i] || null); // in order: whoever speaks now first
  });
  const droll = scene.roll && scene.roll.by === 'director' ? `${scene.roll.value} (d${scene.roll.sides})  ` : '';
  setText(st.narr, droll + (scene.narration || ''));
  setClass(st.narr, 'strip narr' + size((scene.narrLen || (scene.narration || '').length) / 2));
  /* placing them measures the page, so it is done again only when something it depends on changed */
  const bkey = [
    st.u,
    fontsLoaded,
    root.classList.contains('cine'),
    st.narr._cls,
    st.narr.textContent,
    ...want.map((b) => [b._cls, b._w.left, b._w.bottom, b.textContent].join('|')),
  ].join('\n');
  if (st.bubbles._key !== bkey) {
    st.bubbles._key = bkey;
    layoutBubbles(root, st.bubbles, st.narr);
  }
  setText(st.act, o.noAct ? '' : actionText(scene, o.names || { player: 'Player' }, o.pendingRoll, o.say));
  const card = o.travel ? 'Travelling to\n' + o.travel : o.card || '';
  setText(st.card, card);
  st.card.classList.toggle('travel', !!o.travel);
  drawLetter(st.letter, o.letter);
  const dice = o.dice ? (o.dice.rolling ? '' : String(o.dice.value)) : '';
  setText(st.dice, dice);
  st.dice.classList.toggle('rolling', !!(o.dice && o.dice.rolling));
  const told = o.told ? o.told.who + '\n' + o.told.text : '';
  if (st.told._key !== told) {
    st.told._key = told;
    st.told.hidden = !o.told;
    st.told.replaceChildren(...(o.told ? [h('b', {}, o.told.who), h('p', {}, o.told.text)] : []));
  }
  /* a battle: the message window, and the word that ends it */
  if (st.fight.textContent !== (o.fightMsg || '')) {
    st.fight.textContent = o.fightMsg || '';
    st.fight.hidden = !o.fightMsg;
  }
  if (st.end.textContent !== (o.fightEnd || '')) {
    st.end.textContent = o.fightEnd || '';
    st.end.hidden = !o.fightEnd;
  }
  /* level ups: one banner, a line per stat — each line comes in a moment after the one before */
  const ups = o.levelup ? (Array.isArray(o.levelup) ? o.levelup : [o.levelup]) : [],
    lv = ups.map((u) => `${u.stat}|${u.by}|${u.to}`).join(',');
  if (st.levelup._key !== lv) {
    st.levelup._key = lv;
    st.levelup.hidden = !ups.length;
    st.levelup.classList.toggle('many', ups.length > 1);
    st.levelup.replaceChildren(
      ...(ups.length
        ? [
            h('b', {}, 'Level up!'),
            ...ups.map((u, i) =>
              h(
                'p',
                { class: 'lvline', style: `--i:${i}` },
                h('span', {}, `${attrName(u.stat)} ${u.by >= 0 ? 'increased' : 'decreased'} by ${Math.abs(u.by)}`),
                h('small', {}, ups.length > 1 ? ` → ${u.to}` : `now ${u.to}`),
              ),
            ),
          ]
        : []),
    );
  }
  const award = o.award ? `${o.award.n >= 0 ? '+' : ''}${o.award.n} *${o.award.text ? '\n' + o.award.text : ''}` : '';
  setText(st.award, award);
}

/** A stage that is no longer shown (a thumbnail thrown away): stop watching its size. */
export function dropStage(root) {
  if (root._st && root._st.ro) root._st.ro.disconnect();
}

/**
 * The dark over the room and the lights that cut through it, where they are now. A light in the hand of a paper doll
 * follows the arm as it swings into a new pose: drawn again on every frame of the swing (core/dolls.js swingPose).
 */
function drawLights(root, st, scene, spot, faces) {
  let swinging = false;
  const lights = scene.entities
    .filter((e) => e.glow && !e.gone)
    .map((e) => {
      const L = LIGHT.get(e.glow);
      let at = spot(e); // where it is drawn: a light that is carried goes along
      if (at.hand) {
        const doll = root._els.get(at.held.id)?.firstChild?.firstChild,
          now = swingPose(doll);
        if (now) [at, swinging] = [heldAt({ ...at.held, pose: now }, e, faces(at.held)), true];
      }
      const shine = e.shine || 1; // a stronger light reaches further and colours more
      return (
        L && {
          x: at.x * 100,
          y: aboveFeet(at.y, e.scale, LIGHT_LIFT) * 100,
          col: L[2],
          r: L[3] * Math.max(0.6, e.scale) * Math.sqrt(shine),
          a: Math.min(1, 0.4 * shine),
          flick: L[4],
        }
      );
    })
    .filter(Boolean);
  const sig =
    (scene.dark || 0) + '|' + lights.map((l) => `${l.x.toFixed(1)},${l.y.toFixed(1)},${l.col},${l.r.toFixed(2)},${l.a.toFixed(2)}`).join(';');
  if (root._light !== sig) {
    root._light = sig;
    const dark = [0, 0.45, 0.72, 0.93][scene.dark || 0];
    const darkEl = st.dark,
      glowEl = st.glow;
    darkEl.style.background = dark ? `rgba(4, 4, 12, ${dark})` : '';
    const holes = lights
      .map((l) => `radial-gradient(circle calc(var(--u) * ${l.r}) at ${l.x}% ${l.y}%, transparent 0, transparent 30%, #000 100%)`)
      .join(',');
    darkEl.style.maskImage = darkEl.style.webkitMaskImage = dark && holes ? holes : '';
    darkEl.style.maskComposite = 'intersect';
    darkEl.style.webkitMaskComposite = 'source-in';
    glowEl.style.background = lights
      .map(
        (l) =>
          `radial-gradient(circle calc(var(--u) * ${l.r * 0.9}) at ${l.x}% ${l.y}%, ${l.col}${hex2(l.a)} 0, ${l.col}${hex2(l.a / 3)} 45%, transparent 100%)`,
      )
      .join(',');
    glowEl.className = 'glowov' + (lights.some((l) => l.flick) ? ' flicker' : '');
  }
  if (swinging && !root._lightRaf)
    root._lightRaf = requestAnimationFrame(() => {
      root._lightRaf = 0;
      if (root._relight) root._relight();
    });
}

/** A number over a head (a blow, a heal) stays on the stage, as speech bubbles do: near an edge it is pushed in
 * (--nudge, in the world's pixels; the camera's zoom is the one it is moving to, so a swoop does not throw it off). */
function keepFloatsIn(root, fresh, view) {
  const W = root.clientWidth;
  for (const [fl, x] of fresh) {
    const half = (fl.offsetWidth * view.zoom * 1.15) / 2, // (a big one swells to 1.15 on its way up)
      mid = (worldToScreen(view, x, 0).x / 100) * W,
      push = Math.max(0, 4 + half - mid) - Math.max(0, mid + half - (W - 4));
    fl.style.setProperty('--nudge', `${push / view.zoom}px`);
  }
}
/** Place speech bubbles: always fully on the stage, clear of the narration, and not on top of each other. */
function layoutBubbles(root, layer, narrEl) {
  if (!layer.children.length) return;
  const st = root.getBoundingClientRect(),
    nb = narrEl.getBoundingClientRect();
  const floor = (nb.height > 4 ? nb.top : st.bottom) - 3,
    placed = [];
  for (const b of layer.children) {
    b.style.transform = 'translate(-50%, 0)';
    const r = b.getBoundingClientRect(),
      w = r.width,
      hh = r.height;
    const fit = (dx, dy) => {
      const L = Math.max(st.left + 3, Math.min(st.right - w - 3, r.left + dx)),
        T = Math.max(st.top + 3, Math.min(floor - hh, r.top + dy));
      return { L, T, R: L + w, B: T + hh };
    };
    const over = (q) =>
      placed.reduce((a, p) => a + Math.max(0, Math.min(q.R, p.R) - Math.max(q.L, p.L)) * Math.max(0, Math.min(q.B, p.B) - Math.max(q.T, p.T)), 0);
    // its natural spot if that is free; otherwise the free spot nearest to it, searched over the whole stage
    let best = { q: fit(0, 0), d: 0 };
    best.ov = over(best.q);
    if (best.ov) {
      for (let T = st.top + 3; T <= floor - hh; T += 14)
        for (const L of [r.left, st.left + 3, st.right - w - 3, (st.left + st.right - w) / 2, r.left - w * 0.6, r.left + w * 0.6]) {
          const q = fit(L - r.left, T - r.top),
            ov = over(q),
            d = Math.hypot(q.L - r.left, q.T - r.top);
          if (ov < best.ov - 1 || (Math.abs(ov - best.ov) <= 1 && d < best.d)) best = { q, ov, d };
        }
    }
    placed.push(best.q);
    const mx = best.q.L - r.left,
      my = best.q.T - r.top;
    b.style.transform = `translate(calc(-50% + ${mx}px), ${my}px)`;
    b.classList.toggle('moved', Math.abs(mx) > 10 || Math.abs(my) > 10); // its pointer would point at the wrong place
  }
}
/** A shake, flash or hurt of the whole stage, or confetti. later(ms, fn) clears it away again: a timeline's own
 * (stage/timeline.js), so it follows the timeline's speed and goes at once when the film is skipped. */
export function burst(root, kind, later = (ms, fn) => setTimeout(fn, ms)) {
  if (kind === 'confetti') {
    const box = h(
      'div',
      { class: 'confetti' },
      Array.from({ length: 28 }, (_, i) =>
        h('i', { style: `left:${Math.random() * 100}%;animation-delay:${Math.random() * 0.5}s;background:hsl(${i * 47} 90% 60%)` }),
      ),
    );
    root.append(box);
    later(2600, () => box.remove());
    return;
  }
  root.classList.remove('b-shake', 'b-flash', 'b-hurt');
  void root.offsetWidth;
  root.classList.add('b-' + kind);
  later(900, () => root.classList.remove('b-' + kind));
}

/** Where a sign (or a marked place) stands: its box is held by the same share of its width as its spot is of the stage's
 * width (and height), so a sign by the wall is whole on the stage, however long its words (CSS: .exit, .place). */
const signStyle = (x, y) => `${posStyle(x, y)};--ax:${Math.min(1, Math.max(0, x))};--ay:${Math.min(1, Math.max(0, y))}`;

/* ---------- arrival points: where whoever comes in through a way stands (the Director's alone) ---------- */
/** The arrival points to show: o.showArrive is true (all of them) or the id of one way (its screen is open). */
function arrivals(exits, o) {
  if (!o.showArrive) return [];
  return exits
    .filter((x) => connected(x) && (o.showArrive === true || o.showArrive === x.id) && !(o.oneWay && o.oneWay.has(x.id)))
    .map((x) => {
      const at = x.arrive || besideSign(x);
      return {
        id: x.id,
        x: at.x,
        y: at.y,
        sx: x.x,
        sy: x.y,
        set: !!x.arrive,
        live: o.dragArrive === x.id,
        from: (o.sceneNames && o.sceneNames[x.to]) || '',
      };
    });
}
/** A spot on the floor with a dotted line to its sign ("in from the Cellar"); dragged to move it. */
function arriveMark(a) {
  const dx = a.sx - a.x,
    dy = (a.sy - a.y) * 0.75; // the stage is 4:3: a line's length and angle in its own proportions
  const line = h('i', {
    class: 'arriveline',
    style: `${posStyle(a.x, a.y)};width:${Math.hypot(dx, dy) * 100}%;transform:rotate(${Math.atan2(dy, dx)}rad)`,
  });
  const mark = h(
    'div',
    {
      class: 'arrivemark' + (a.set ? ' set' : '') + (a.live ? ' live' : ''), // only the mark of the way whose screen is open is dragged
      style: signStyle(a.x, a.y), // (its words, under it, stay on the stage as a sign does)
      title: 'Whoever comes in through this way stands here — drag it to move it',
    },
    h('span', {}, a.from ? `in from ${a.from}` : 'in here'),
  );
  Object.assign(mark.dataset, { arrive: a.id, x: a.x, y: a.y });
  return [line, mark];
}
