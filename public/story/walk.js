/* What the Player does on the stage: walking (once per turn), answering what the Director asked, verbs on active objects. */
import { clamp, h, add, toast, taps } from '../core/dom.js';
import { findWalk, sample } from '../stage/level.js';
import { hero, heroStart, heroTurn, app, isAdventure, playerMode } from '../core/state.js';
import { walkTurn } from '../core/geom.js';
import { openOverlay, closeOverlay } from '../core/overlay.js';
import { saveDraft, changed, rebuild } from './draft.js';
import { paint } from './stage-opts.js';
import { submit } from './turn.js';
import { audio } from '../core/audio.js';
import { walkable, called, withinReach } from '../shared/scene-model.js';
import { render } from './redraw.js';
import { openTalk } from './dialogue-ui.js';
import { actionUi } from './actionbar.js';
import { verbName } from '../shared/actionui.js';

/** An action as the Player reads it: by the Director's name for it ("Take" for Pick up), if it has one. */
const say = (v) => verbName(actionUi(), v);

/* ---------- the Player's walk: press Walk, click where to go; once per turn ---------- */
export function stopWalkAnim() {
  cancelAnimationFrame(app.walkAnim);
  app.walkAnim = 0;
  const me = app.draft && hero(app.draft);
  if (me) delete me.turn;
}
/** Send the hero to (x,y). It finds its own way around walls and solid things and walks there at an easy pace. */
export function walkHero(x, y) {
  closeNote(); // walking on: what a thing answered has been read
  const me = hero(app.draft),
    st = heroStart() || me;
  const track = findWalk(app.draft, st.x, st.y, x, clamp(y, 0.08, 1));
  app.ui.walkMode = false;
  if (!track) {
    toast('There is no way to get there');
    return render();
  }
  /* a trap on the way: the walk stops there and something happens */
  let sprung = null;
  const traps = app.draft.entities.filter((e) => e.near && !e.hidden && e.id !== me.id);
  if (traps.length)
    for (let t = 0, last = track[track.length - 3]; t <= last && !sprung; t += 40) {
      const pt = sample(track, t);
      const hit = pt && traps.find((e) => Math.hypot(pt[0] - e.x, (pt[1] - e.y) * 0.75) < 0.085 * Math.max(1, e.scale));
      if (hit && t > 0) {
        const kept = [];
        for (let i = 0; i < track.length && track[i] < t; i += 3) kept.push(track[i], track[i + 1], track[i + 2]);
        kept.push(t, pt[0], pt[1]);
        track.length = 0;
        track.push(...kept);
        sprung = hit;
      }
    }
  app.draft.heroTrack = track;
  app.draft.walked = true;
  const end = track[track.length - 3],
    t0 = performance.now(),
    fx = track[track.length - 2],
    fy = track[track.length - 1];
  const frame = () => {
    // show the walk right away; the Director sees the same on their turn
    const t = performance.now() - t0,
      p = sample(track, t);
    if (t >= end || !p) {
      me.x = fx;
      me.y = fy;
      delete me.turn;
      app.walkAnim = 0;
      if (sprung) return spring(me, sprung);
      return changed();
    }
    me.turn = walkTurn(p[0] - me.x, p[1] - me.y, me.turn); // walking up the stage, away from us, the hero shows their back
    me.x = p[0];
    me.y = p[1];
    paint();
    app.walkAnim = requestAnimationFrame(frame);
  };
  stopWalkAnim();
  me.x = fx;
  me.y = fy;
  saveDraft();
  render();
  me.x = st.x;
  me.y = st.y;
  app.walkAnim = requestAnimationFrame(frame);
}
/** The hero walked into a trap: both shake, "Something happened!", and the turn goes to the Director. */
function spring(me, thing) {
  app.draft.tripped = thing.id;
  me.fx = 'shake';
  thing.fx = 'shake';
  toast('Something happened!');
  audio.sfx('alarm');
  saveDraft();
  render();
  const turn = app.S.turn;
  clearTimeout(app.ui.trapTimer);
  app.ui.trapTimer = setTimeout(() => {
    app.ui.trapTimer = 0;
    me.fx = '';
    if (app.S && app.S.turn === turn && heroTurn()) submit();
  }, 1300);
}
export function undoWalk() {
  const me = hero(app.draft),
    st = heroStart();
  closeNote(); // the hero is somewhere else now: what was answered there has gone
  stopWalkAnim();
  if (app.ui.trapTimer || app.draft.tripped) {
    /* taken back before the trap could go off: nothing happened after all */
    clearTimeout(app.ui.trapTimer);
    app.ui.trapTimer = 0;
    const thing = app.draft.entities.find((e) => e.id === app.draft.tripped);
    if (thing) thing.fx = '';
    if (me) me.fx = '';
    app.draft.tripped = '';
  }
  if (me && st) {
    me.x = st.x;
    me.y = st.y;
  }
  app.draft.heroTrack = null;
  app.draft.walked = false;
  rebuild();
}
/** The Player's answer to what the Director asked; also mirrored into the draft so the stage previews it. */
export function setReply(r) {
  const ask = app.draft.ask || {};
  app.draft.reply = r;
  app.draft.answer = null;
  if (ask.kind === 'target') app.draft.target = null;
  if (!r) return;
  if (ask.kind === 'place') app.draft.answer = { kind: 'place', label: ask.places[r.index].label };
  if (ask.kind === 'discard') {
    const it = app.draft.sheet.inv.find((i) => i.id === r.id);
    if (it) app.draft.answer = { kind: 'discard', asset: it.asset, name: it.name };
  }
  if (ask.kind === 'target') {
    app.draft.answer = { kind: 'target', verb: ask.verb || 'chooses' };
    app.draft.target = r.id;
  }
}
/* ---------- acting on the stage: a verb, aimed at a thing or at a spot ---------- */
export function hideVerbs() {
  closeOverlay('verbs');
}
/** A menu that opens under the finger (a clickable thing's menu, the verb coin, the context menu): its buttons act only
 * for a press that started on it, or from the keyboard. The click a phone sends after the tap that opened the menu lands
 * on whatever is under the finger by then, and is not one (as note() below). */
export function pressedFirst(menu) {
  let pressed = false;
  menu.onpointerdown = () => (pressed = true);
  menu.addEventListener(
    'click',
    (ev) => {
      if (!pressed && ev.detail) ev.stopPropagation(); // (detail 0: Enter or Space on a button)
    },
    true,
  );
}
/** Where the hero ends up for a click at x, y: on the spot if one can stand there, else straight below it (a click high on a wall). */
function standBelow(x, y) {
  for (let yy = clamp(y, 0.08, 0.98); yy <= 0.985; yy += 0.01) if (walkable(app.draft, x, yy)) return yy;
  return null;
}
/** What the Director set up for this action on a clickable thing: shown at once, the turn goes on. */
function react(e, verb) {
  const re = e.active && e.active.re && e.active.re[verb];
  if (!re) return false;
  if (re.dialogue) {
    if (openTalk(e, re.dialogue)) {
      closeOverlay('reaction'); // a conversation opens (story/dialogue-ui.js): the box speaks for it
      audio.sfx('pop');
      changed();
      return true;
    }
    if (!re.text && !re.used && !re.closeup) return false; // its conversation is gone: the action goes to the Director
  }
  if (re.used) e.used = true;
  if (re.closeup && (app.S.closeups || []).some((x) => x.id === re.closeup)) {
    app.draft.inspect = { id: re.closeup, over: 'black', narr: '' }; // a picture to investigate opens
    app.draft.openInspect = re.closeup;
    app.draft.leftInspect = false;
  }
  app.draft.reacted = [...(app.draft.reacted || []).filter((r) => !(r.id === e.id && r.verb === verb)), { id: e.id, verb }].slice(-8);
  if (re.text) note(`${say(verb)} ${called(e)}`, re.text);
  else closeNote();
  audio.sfx('pop');
  changed();
  return true;
}
/** A note over the stage: what a thing answered, or why nothing happened. It goes when the Player clicks it, walks or
 * does something else, and by itself once there was time to read it. */
let noteTimer = 0;
export function note(title, text) {
  closeNote();
  const box = openOverlay('reaction', { parent: 'stage', closeOn: ['turn'], onEscape: closeNote, onClose: () => clearTimeout(noteTimer) });
  /* closed by a press that starts on it: the click a phone sends after the tap that opened it lands here too, and is not one */
  let pressed = false;
  box.onpointerdown = () => (pressed = true);
  box.onclick = () => pressed && closeNote();
  box.replaceChildren(h('b', {}, title), h('p', {}, text), h('small', {}, taps('click to close')));
  noteTimer = setTimeout(closeNote, Math.min(14000, 3500 + 55 * (title.length + text.length)));
}
export function closeNote() {
  closeOverlay('reaction');
}
/**
 * In an adventure a turn holds one walk and one action. The action is whichever came last: something aimed at the
 * stage ('point'), a free action in words ('words') or an item used ('item'); choosing one drops the others.
 * (What a clickable thing answers by itself is not an action: it plays out at once, as often as the Player likes.)
 */
export function oneAction(kind) {
  if (!isAdventure()) return;
  const d = app.draft,
    chosen = playerMode() === 'limited' && d.choices.length; // then `action` is the Director's option, not a free one
  if (kind !== 'point') d.point = null;
  if (kind !== 'words' && !chosen) d.action = '';
  if (kind !== 'item') Object.assign(d, { use: null, target: null });
}
/**
 * The Player does something on the stage: `verb`, to a thing (`what`) or to the spot `p` ("Push here").
 * Walking happens at once. A clickable thing must be close enough. If the Director prepared an answer for exactly
 * this action on this thing, it shows at once too. Anything else is told to the Director with the turn (draft.point).
 */
export function intend(verb, what, p) {
  closeNote(); // doing something else: the last answer goes (a new one may come)
  if (verb === 'Walk') {
    if (app.draft.walked) return toast('You have already walked this turn — take the walk back to go somewhere else');
    const y = standBelow(p.x, p.y);
    if (y == null) return toast('There is nowhere to stand there');
    return walkHero(p.x, y);
  }
  if (what && what.active && !withinReach(app.draft, what)) {
    audio.sfx('fail');
    return note(`${say(verb)} ${called(what)}`, 'It’s too far away.');
  }
  if (!(what && react(what, verb))) {
    app.draft.point = what ? { verb, id: what.id } : { verb, x: Math.round(p.x * 1000) / 1000, y: Math.round(p.y * 1000) / 1000 };
    app.draft.target = null; // not reaching for something else at the same time
    oneAction('point');
  }
  rebuild();
}
/** A clickable thing was clicked: the actions the Director offers on it. */
export function showThingMenu(what, p, ev) {
  hideVerbs();
  const menu = openOverlay('verbs', { parent: 'stage', class: 'clickmenu', closeOn: ['turn'], onEscape: hideVerbs }),
    r = menu.parentElement.getBoundingClientRect();
  menu.style.cssText = `left:${Math.min(Math.max(4, ev.clientX - r.left), r.width - 190)}px;top:${Math.max(4, Math.min(ev.clientY - r.top - 20, r.height - 190))}px`;
  pressedFirst(menu);
  add(
    menu,
    h('b', {}, called(what)),
    what.active.verbs.map((v) =>
      h(
        'button',
        {
          onclick: () => {
            hideVerbs();
            intend(v, what, p);
          },
        },
        say(v),
      ),
    ),
    h('button', { class: 'link', onclick: hideVerbs }, 'never mind'),
  );
}
