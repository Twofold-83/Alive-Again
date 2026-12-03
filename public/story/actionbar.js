/*
 * The Player's action bar in an adventure, in the style the Director chose (settings.actionUi, shared/actionui.js).
 *
 *   renderDock()      the bar under, over or beside the stage (#actionDock in #left); drawn by story/view.js render()
 *                     (a phone held sideways has no room there: the bar goes with the tools, see placed())
 *   footActions()     the bar with the tools (#foot), for the styles placed there — and the Minimal style, as it was
 *   stageDown()       story/input.js asks first on a press on the stage: a right click, a long press
 *   thingClick()      story/input.js asks when a thing is clicked with no action picked: the coin, the context menu
 *
 * Every style does what the Minimal style does, the same way: an action picked is app.ui.verb and the next click on
 * the stage says what it is about (walk.js intend); an item picked is draft.use and the next click is what it is used
 * on; one walk and one action a turn (walk.js oneAction). The server sees no difference.
 */
import { h, $, toast, keepFocus } from '../core/dom.js';
import { assetLabel, spriteTitle, pixelInfo } from '../core/catalog.js';
import { app, myTurn, heroTurn, shown, isAdventure, playerMode, stage, isHotseat } from '../core/state.js';
import { topModal } from '../core/overlay.js';
import { nameOf } from '../shared/scene-model.js';
import { cleanActionUi, offeredVerbs, verbName, VERB_LIST } from '../shared/actionui.js';
import { buildBar, drawsBar } from './actionbar-parts.js';
import { showCoin, showContext } from './actionbar-coin.js';
import { parse } from './actionbar-parser.js';
import { intend, oneAction, hideVerbs, note } from './walk.js';
import { weaponStats, signed } from '../shared/stats.js';
import { itemHeals } from '../shared/battle.js';
import { openInventory } from './inventory.js';
import { rebuild, changed } from './draft.js';
import { render, redraw } from './redraw.js';
import { isPhone } from '../shell/device.js';

/* ---------- the controls the Director chose ---------- */
let uiSrc = null,
  uiNow = cleanActionUi();
/** settings.actionUi as it stands (cleaned once per change: an older story has none, and gets the Minimal style). */
export function actionUi() {
  const src = app.S && app.S.settings && app.S.settings.actionUi;
  if (src !== uiSrc) [uiSrc, uiNow] = [src, cleanActionUi(src)];
  return uiNow;
}
const ICON = Object.fromEntries(VERB_LIST.map(([v, , icon]) => [v, icon]));
/** The actions of a clickable thing, as the bar shows actions (its own words; the Director's names where the bar has them). */
const ownVerbs = (ui, e) => e.active.verbs.map((v) => ({ v, name: verbName(ui, v), icon: ICON[v] || 'hand-wall' }));
const label = (e) => nameOf(e) || assetLabel(e.asset).replace(/^the /, '');
const itemName = (it) => it.name || assetLabel(it.asset, '').replace(/^the /, '') || 'something';

/* ---------- when the bar is there, and when it can be pressed ---------- */
/** The Player in an adventure, with actions to aim (not in a battle, not when only words are allowed). */
function barShown() {
  const S = app.S;
  return !!S && !S.ended && S.you === 'player' && isAdventure() && playerMode() !== 'tell' && !S.scene.battle && !app.fight;
}
/** The Player's own turn, with nothing playing and nothing else they must do instead (the Director's options). */
function canAim() {
  if (!heroTurn() || app.cut) return false;
  const d = app.draft;
  return !(playerMode() === 'limited' && (d.choices.length || d.ask));
}

/* ---------- the sentence line: what will happen, what was chosen ---------- */
function sentence(ui) {
  if (!canAim()) return { text: myTurn() ? '' : 'Wait for your turn…' };
  const d = app.draft,
    hover = app.ui.abHover || '',
    name = (v) => verbName(ui, v),
    thing = (id) => {
      const e = d.entities.find((x) => x.id === id);
      return e ? label(e) : 'something';
    };
  if (app.ui.verb)
    return { text: `${name(app.ui.verb)}${app.ui.verb === 'Walk' && name('Walk') === 'Walk' ? ' to' : ''} ${hover || '…'}`, aim: true };
  if (d.use) {
    const it = d.sheet.inv.find((i) => i.id === d.use),
      give = app.ui.abUse === 'Give';
    return {
      text: `${name(give ? 'Give' : 'Use')} ${it ? itemName(it) : 'it'} ${give ? 'to' : 'on'} ${d.target ? thing(d.target) : hover || '…'}`,
      done: !!d.target,
      aim: !d.target,
    };
  }
  const pt = d.point;
  if (pt) return { text: pt.cu ? `${name(pt.verb)} ${pt.name || 'this'}` : `${name(pt.verb)} ${pt.id ? thing(pt.id) : 'here'}`, done: true };
  if (d.action && !(playerMode() === 'limited' && d.choices.length)) return { text: `“${d.action}”`, done: true, free: true };
  return { text: hover };
}
/** Only the words of the line change (the pointer moved over something): no need to draw the bar again. */
function patchLine() {
  const l = sentence(actionUi());
  for (const el of document.querySelectorAll('#actionDock .abtext, #actionFoot .abtext')) el.textContent = l.text || '';
}

/* ---------- the model of the bar, and what its presses do ---------- */
function model(ui) {
  const sc = shown(),
    d = canAim() ? app.draft : null,
    me = sc.heroId;
  return {
    ui,
    live: true,
    verbs: offeredVerbs(ui),
    verb: d ? app.ui.verb : '',
    folder: app.ui.abFolder || '',
    line: sentence(ui),
    items: sc.sheet.inv.map((it) => ({ id: it.id, asset: it.asset, name: itemName(it), on: !!d && d.use === it.id })),
    code: app.code,
    off: !d,
    walked: !!(d && d.walked),
    things: sc.entities.filter((e) => e.id !== me && !e.hidden && nameOf(e)).map(nameOf),
    typed: app.ui.abTyped || '',
  };
}
const on = {
  verb(v) {
    if (!canAim()) return;
    hideVerbs();
    app.ui.verb = app.ui.verb === v ? '' : v;
    app.ui.walkMode = false;
    app.ui.actionsOpen = false;
    render();
  },
  folder(f) {
    app.ui.abFolder = app.ui.abFolder === f ? '' : f;
    redraw('panel'); // (with the tools, the bar is drawn with them)
  },
  /** An item from the bar: to be used (or given) on the next thing clicked — the same as picking it under the stage. */
  item(id) {
    if (!canAim()) return;
    const d = app.draft,
      v = app.ui.verb;
    app.ui.verb = '';
    if (LOOKS.includes(v)) return lookItem(id, v); // a closer look: what it is
    d.use = d.use === id ? null : id;
    if (d.use) {
      oneAction('item'); // in an adventure this is the turn's one action
      app.ui.abUse = v === 'Give' ? 'Give' : 'Use';
    }
    changed();
  },
  clear() {
    const d = app.draft;
    if (!d) return;
    if (d.point) d.point = null;
    else if (d.use) Object.assign(d, { use: null, target: null });
    else d.action = '';
    rebuild();
  },
  bag: () => openInventory(rebuild),
  type: (t) => (app.ui.abTyped = t),
  parse: (t) => command(t),
};

/** The actions that only look: on an item carried they tell what it is, and are not the turn's action. */
const LOOKS = ['Look at', 'Read', 'Search', 'Smell'];
/** A closer look at an item carried: its name and what is known of it, in the note a clickable thing answers with. */
function lookItem(id, v) {
  const it = app.draft.sheet.inv.find((i) => i.id === id);
  if (!it) return;
  const w = weaponStats(it),
    facts = [
      it.eq ? `You hold it in your ${it.eq === 'l' ? 'left' : 'right'} hand.` : 'You carry it.',
      w && `A weapon — damage ${signed(w.dmg)}, speed ${signed(w.speed)}, aim ${signed(w.hit)}%.`,
      itemHeals(it) && 'It heals, in a battle.',
    ];
  note(`${verbName(actionUi(), v)} ${itemName(it)}`, facts.filter(Boolean).join(' '));
  render();
}

/* ---------- typed commands ---------- */
/** Every way a thing may be called in a command: its name, its picture's short and long names. */
const namesOf = (name, asset) => [name, assetLabel(asset, ''), spriteTitle(asset), pixelInfo(asset).name].filter(Boolean);
function command(text) {
  if (!canAim()) return;
  const d = app.draft,
    ui = actionUi();
  const things = d.entities.filter((e) => e.id !== d.heroId && !e.hidden).map((e) => ({ id: e.id, e, names: namesOf(nameOf(e), e.asset) })),
    items = d.sheet.inv.map((it) => ({ id: it.id, names: namesOf(it.name, it.asset) })),
    r = parse(text, { verbs: offeredVerbs(ui), things, items }),
    at = (e) => ({ x: e.x, y: e.y });
  if (r.kind === 'none') {
    /* not understood: said why — and pressed again, the words become the turn's Free Action, and it says so */
    if (app.ui.abTried !== text.trim()) {
      app.ui.abTried = text.trim();
      return toast(`${r.why} Press Enter again to make it your Free Action.`);
    }
    d.action = text.trim().slice(0, 160);
    oneAction('words');
    const reads = isHotseat() // one person on both sides: as the dialogue box says it
      ? 'you decide where it leads on your Director’s turn'
      : `${app.S.names.director} reads it when you end the turn`;
    toast(`Your Free Action: “${d.action}” — ${reads}`);
  } else if (r.kind === 'walk') {
    typedDone();
    return intend('Walk', null, at(r.what.e));
  } else if (r.kind === 'verb' && !r.what) {
    app.ui.verb = r.v;
    toast(`${verbName(ui, r.v)}: now click what it is about`);
  } else if (r.kind === 'verb') {
    typedDone();
    return intend(r.v, r.what.e, at(r.what.e));
  } else if (r.kind === 'item' && LOOKS.includes(r.v) && !r.what) {
    typedDone();
    return lookItem(r.item.id, r.v);
  } else {
    d.use = r.item.id;
    oneAction('item');
    app.ui.abUse = r.v === 'Give' ? 'Give' : 'Use';
    if (r.what) d.target = r.what.id;
  }
  typedDone();
  rebuild();
}
/** A command was understood (or made the Free Action): the field is emptied for the next one, as the bar is drawn again. */
function typedDone() {
  app.ui.abTyped = '';
  app.ui.abTried = '';
  dockKey = '';
  for (const el of document.querySelectorAll('#actionDock input, #actionFoot input')) el.value = '';
}

/* ---------- where the bar is drawn ---------- */
/* a phone held sideways (as css/phone.css says it) has no room for a bar over, under or beside the stage: the stage
   would be a strip. The bar goes with the tools there, as when the Director places it so; turned upright, it is back */
const SIDEWAYS = matchMedia('(orientation: landscape) and (max-height: 520px)');
SIDEWAYS.addEventListener('change', () => app.S && isPhone() && redraw('panel'));
/** The bar as it is drawn on this screen: where the Director placed it, or with the tools on a phone held sideways. */
const placed = (ui) => (ui.place !== 'panel' && isPhone() && SIDEWAYS.matches ? { ...ui, place: 'panel' } : ui);
let dockKey = '';
/** The bar under, over or beside the stage. Drawn again only when what it shows changed. */
export function renderDock() {
  init();
  const dock = $('#actionDock'),
    left = $('#left'),
    ui = placed(actionUi()),
    show = barShown() && drawsBar(ui) && ui.place !== 'panel';
  stage.classList.toggle('aiming', heroTurn() && !!app.ui.verb);
  const d = canAim() && app.draft,
    key = show
      ? JSON.stringify([
          uiSrc,
          app.code,
          d ? [app.ui.verb, app.ui.abFolder, d.point, d.use, d.target, d.walked, d.action, app.ui.abUse] : [myTurn(), !!app.cut],
          shown().sheet.inv.map((i) => i.id + i.asset + i.name),
          ui.style === 'parser' && shown().entities.map((e) => e.name + e.hidden),
        ])
      : '';
  if (key === dockKey) return;
  dockKey = key;
  for (const p of ['above', 'below', 'left', 'right']) left.classList.toggle('ab-' + p, show && ui.place === p);
  left.classList.toggle('ab-inv', show && ui.inv); // the bar holds the things carried: the sheet under the stage need not
  dock.hidden = !show;
  if (!show) return void dock.replaceChildren();
  /* over the stage it comes first in the column; under it, right after the stage; beside it, the grid places it */
  const wrap = $('#stageWrap');
  if (ui.place === 'above' ? dock.nextElementSibling !== wrap : wrap.nextElementSibling !== dock)
    ui.place === 'above' ? wrap.before(dock) : wrap.after(dock);
  keepFocus(dock, () => dock.replaceChildren(buildBar(model(ui), on)));
}
/** The bar under, over or beside the stage holds the things carried: the sheet under the stage then leaves them out (also
 * when a phone held sideways has put it with the tools). */
export function barHoldsItems() {
  const ui = actionUi();
  return barShown() && drawsBar(ui) && ui.place !== 'panel' && !!ui.inv;
}
/** An item picked anywhere (the bar, the sheet under the stage) while an action is chosen: what that action does with it. */
export const pickItem = (id) => on.item(id);
/** For the footer (story/player.js): the Minimal style's own bar, or a bar placed with the tools, or nothing. */
export function footActions(minimal) {
  const ui = placed(actionUi());
  if (ui.style === 'minimal') return minimal(offeredVerbs(ui), (v) => verbName(ui, v));
  if (ui.place !== 'panel' || !drawsBar(ui)) return null;
  return h('div', { id: 'actionFoot' }, buildBar(model(ui), on));
}

/** For the Player's tip (story/view.js): how to act, in the style the Director chose. */
const TIPS = {
  minimal: 'For your action, pick one under “Actions” and click what it is about — or write a Free Action instead.',
  folders: 'For your action, open a folder in the bar, pick one and click what it is about — or write a Free Action instead.',
  classic: 'For your action, pick a verb in the bar (or press its underlined letter) and click what it is about — or write a Free Action instead.',
  icons:
    'For your action, pick a picture in the bar (a right click on the stage turns to the next one) and click what it is about — or write a Free Action instead.',
  coin: 'For your action, press a thing on the stage: a ring of actions opens around it. Or write a Free Action instead.',
  context:
    'For your action, click a thing on the stage to see what can be done with it; a right click (on a phone, a long press) looks at it. Or write a Free Action instead.',
  parser: 'For your action, type it in the bar — “use key on chest” — or build it from the chips.',
};
export const actionTip = () => TIPS[actionUi().style] || TIPS.classic;

/* ---------- on the stage ---------- */
let press = null; // a long press under way: { timer, hit, p, ev }
/**
 * A press on the stage, before anything else is made of it (story/input.js). True: it was taken care of here.
 * A right click: looks at a thing (Context only) or turns to the next action (Icon bar). A long press on a phone
 * (Context only): looks at the thing; a short one shows what can be done with it.
 */
export function stageDown(ev, hit, p) {
  const ui = actionUi();
  if (ui.style === 'minimal' || !barShown() || !canAim()) return false;
  if (ev.button === 2) {
    if (ui.style === 'icons') {
      const vs = offeredVerbs(ui).filter((x) => !(x.v === 'Walk' && app.draft.walked)),
        i = vs.findIndex((x) => x.v === app.ui.verb);
      if (vs.length) on.verb(vs[(i + 1) % vs.length].v);
      return true;
    }
    if (ui.style === 'context' && hit && !app.draft.use) intend('Look at', hit, p);
    return true; // a right click never walks
  }
  if (
    ui.style === 'context' &&
    ev.pointerType === 'touch' &&
    hit &&
    !app.ui.verb &&
    !app.draft.use &&
    !(app.draft.ask && app.draft.ask.kind === 'target')
  ) {
    clearTimeout(press && press.timer);
    press = {
      hit,
      p,
      ev: { clientX: ev.clientX, clientY: ev.clientY },
      timer: setTimeout(() => {
        press = null;
        intend('Look at', hit, p);
      }, 450),
    };
    return true;
  }
  return false;
}
function pressUp() {
  if (!press) return;
  clearTimeout(press.timer);
  const { hit, p, ev } = press;
  press = null;
  thingClick(hit, p, ev, true);
}
/**
 * A thing was clicked with no action picked and no item in hand (story/input.js). True: taken care of here — the
 * coin or the context menu opened, or the Player was told to pick an action first. A clickable thing keeps its own
 * menu in the bar styles; the Minimal style is left as it always was.
 */
export function thingClick(hit, p, ev, force = false) {
  const ui = actionUi();
  if (ui.style === 'minimal' || !barShown()) return false;
  const own = hit.active && hit.active.verbs.length ? ownVerbs(ui, hit) : null;
  if (ui.style === 'coin' || ui.style === 'context') {
    if (!force && ui.style === 'context' && ev.pointerType === 'touch') return true; // a long press is being timed
    const verbs = own || offeredVerbs(ui).filter((x) => x.v !== 'Walk');
    (ui.style === 'coin' ? showCoin : showContext)(ev, label(hit), verbs, (v) => intend(v, hit, p));
    return true;
  }
  if (own) return false; // its own menu, as always
  toast(ui.style === 'parser' ? 'Type what to do with it — or pick an action chip first' : 'Pick an action first, then click what it is about');
  return true;
}

/* ---------- the pointer over the stage, the keys ---------- */
let ready = false;
function init() {
  if (ready) return;
  ready = true;
  /* the sentence line names what the pointer is over */
  stage.addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'mouse' || !barShown() || !canAim()) return;
    const el = ev.target.closest && ev.target.closest('.ent'),
      e = el && app.draft.entities.find((x) => x.id === el.dataset.id && x.id !== app.draft.heroId),
      name = e ? nameOf(e) || (app.ui.verb || app.draft.use ? label(e) : '') : '';
    if (name === (app.ui.abHover || '')) return;
    app.ui.abHover = name;
    patchLine();
  });
  stage.addEventListener('pointerleave', () => {
    if (!app.ui.abHover) return;
    app.ui.abHover = '';
    patchLine();
  });
  stage.addEventListener('pointerup', pressUp);
  stage.addEventListener('pointercancel', () => {
    if (press) clearTimeout(press.timer);
    press = null;
  });
  /* no browser menu on the stage where a right click means something */
  stage.addEventListener('contextmenu', (ev) => {
    if (barShown() && actionUi().style !== 'minimal') ev.preventDefault();
  });
  document.addEventListener('keydown', onKey);
}
/** The classic styles: the underlined letter picks an action; I opens the bag. */
function onKey(ev) {
  const ui = actionUi();
  if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat || ev.key.length !== 1) return;
  if (ui.style === 'minimal' || ui.style === 'parser' || !barShown() || !canAim() || topModal()) return;
  if (/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName) || ev.target.isContentEditable) return;
  if (document.querySelector('#story:not([hidden]), #dollmaker:not([hidden]), #spriteed:not([hidden])')) return;
  const k = ev.key.toLowerCase(),
    verbs = offeredVerbs(ui),
    x = verbs.find((y) => y.key === k);
  if (k === 'i')
    on.bag(); // (no action takes the I: shared/actionui.js)
  else if (x && !(x.v === 'Walk' && app.draft.walked)) on.verb(x.v);
  else return;
  ev.preventDefault();
}
