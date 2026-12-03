/*
 * The close-up over the stage. For the Player: the picture to investigate — pick an action, click a hot spot or a
 * named thing, and the turn goes to the Director; Exit closes it. For the Director, while the close-up screen is
 * open: the same picture, where things and hot spots are dragged into place and hot spots sized by their corner.
 * Data: shared/closeups.js; drawing: stage/closeup.js; the Director's tools: screens/closeup.js.
 */
import { h, clamp, toast, capture, fill, taps } from '../core/dom.js';
import { app, directing, myTurn, shown, markPending, settlePending } from '../core/state.js';
import { renderCloseup } from '../stage/closeup.js';
import { G, guidedTool } from './guided.js';
import { audio } from '../core/audio.js';
import { send } from '../core/net.js';
import { submit } from './turn.js';
import { changed } from './draft.js';
import { openOverlay, closeOverlay } from '../core/overlay.js';
import { isPhone } from '../shell/device.js';

let saveT = 0;
/** The Director's close-ups changed: keep them with the story (a moment later, so dragging does not flood). */
export function saveCloseups(now) {
  clearTimeout(saveT);
  const list = app.S.closeups || [];
  markPending('closeups', list); // kept over any state that arrives before the server has them
  const push = () =>
    send('closeups', { list }).finally(() => {
      if (!saveT) settlePending('closeups', list); // answered, and nothing newer on its way
    });
  if (now) {
    saveT = 0;
    return push();
  }
  saveT = setTimeout(() => {
    saveT = 0;
    push();
  }, 500);
}
/** A change of the close-ups still waiting goes now (the turn is about to be handed over). */
export const flushCloseups = () => (saveT ? saveCloseups(true) : null);

const frames = { player: null, editor: null }; // each picture frame is made once; the editor's has its drag wired in
/** Called on every render: puts the right close-up over the stage, or takes it away. */
export function renderInspect(rebuild) {
  const S = app.S,
    list = S.closeups || [];
  const editing = directing() && guidedTool() === 'closeup' && list.find((c) => c.id === G.cu),
    sc = shown(),
    seeing =
      !editing &&
      S.you === 'player' &&
      !S.ended && // the story is over: its ending is shown, not a picture left open
      sc.inspect &&
      !(myTurn() && app.draft.leftInspect) &&
      !app.cut &&
      list.find((c) => c.id === sc.inspect.id);
  if (!editing && !seeing) return closeOverlay('inspect', 'code');
  const cu = editing || seeing,
    over = editing || (sc.inspect && sc.inspect.over === 'stage');
  const el = openOverlay('inspect', { parent: over ? 'stage' : 'body', class: over ? 'over' : 'black', modal: !editing }); // the Director works on it with the menu beside it
  if (editing) return drawEditor(el, cu, rebuild);
  drawPlayer(el, cu, sc, rebuild);
}

/* ---------- the Player ---------- */
/** The actions offered on what was clicked in the picture: beside it, never over it or its name, and inside the screen;
 * where there is no room beside it (a phone), as a sheet along the foot of the screen. */
function placeMenu(menu, thing, box) {
  const m = menu.getBoundingClientRect(),
    gap = 8,
    right = thing.right - box.left + gap,
    left = thing.left - box.left - m.width - gap,
    x = right + m.width <= box.width - gap ? right : left >= gap ? left : null;
  if (isPhone() || x == null || m.height > box.height - 2 * gap) return menu.classList.add('sheet');
  menu.style.left = x + 'px';
  menu.style.top = clamp(thing.top - box.top + thing.height / 2 - m.height / 2, gap, box.height - m.height - gap) + 'px';
}
let menuKey = '';
function drawPlayer(el, cu, sc, rebuild) {
  const mine = myTurn() && !app.submitting,
    verbs = cu.verbs.length ? cu.verbs : ['Look at'],
    narr = (sc.inspect && sc.inspect.narr) || '';
  const frame = (frames.player ||= h('div', { class: 'cuframe' }));
  renderCloseup(frame, app.code, cu, { mark: sc.point && sc.point.cu === cu.id ? sc.point.id : '' });
  const closeMenu = () => el.querySelector('.cumenu')?.remove();
  /* a menu belongs to the turn, and the picture, it was opened in */
  const key = [cu.id, app.S.turn, mine].join('|');
  if (key !== menuKey) [menuKey] = [key, closeMenu()];
  const act = (verb, id) => {
    if (!mine) return toast('Wait for your turn');
    closeMenu();
    app.draft.point = { verb, cu: cu.id, id };
    app.ui.inspectVerb = '';
    audio.sfx('pop');
    submit(); // one action, and the Director answers it
  };
  frame.onclick = (ev) => {
    const t = ev.target.closest('[data-cu]');
    closeMenu();
    if (!t || !mine) return;
    const isSpot = t.classList.contains('cuspot'),
      thing = !isSpot && cu.things.find((x) => x.id === t.dataset.cu);
    if (!isSpot && !(thing && thing.name)) return; // an unnamed thing is part of the picture
    if (app.ui.inspectVerb) return act(app.ui.inspectVerb, t.dataset.cu);
    const menu = h(
      'div',
      { class: 'cumenu' },
      h('b', {}, t.dataset.name || 'this'),
      verbs.map((v) => h('button', { 'data-verb': v, onclick: () => act(v, t.dataset.cu) }, v)),
      h('button', { class: 'link', onclick: closeMenu }, 'never mind'),
    );
    el.append(menu);
    placeMenu(menu, (t.querySelector('img') || t).getBoundingClientRect(), el.getBoundingClientRect());
  };
  const menu = el.querySelector('.cumenu');
  fill(
    el,
    h('div', { class: 'cutitle' }, h('b', {}, cu.name)),
    frame,
    narr && h('p', { class: 'cunarr' }, narr),
    h(
      'div',
      { class: 'cubar' },
      mine
        ? verbs.map((v) =>
            h(
              'button',
              {
                'data-verb': v,
                class: app.ui.inspectVerb === v ? 'on' : '',
                onclick: () => {
                  app.ui.inspectVerb = app.ui.inspectVerb === v ? '' : v;
                  renderInspect(rebuild); // only the close-up shows which action is picked
                },
              },
              v,
            ),
          )
        : h('span', { class: 'dim' }, app.submitting ? '…' : `${app.S.names.director} is deciding what happens…`),
      h('span', { class: 'grow' }),
      h(
        'button',
        {
          id: 'cuExit',
          class: 'danger',
          disabled: !mine,
          onclick: () => {
            app.draft.leftInspect = true; // told with the turn; until then the stage is theirs again
            app.ui.inspectVerb = '';
            changed();
          },
        },
        'Exit',
      ),
    ),
    mine &&
      h(
        'small',
        { class: 'dim cuhint' },
        taps(
          app.ui.inspectVerb ? `${app.ui.inspectVerb} — now click what it is about` : 'Click a hot spot or a named thing — or pick an action first.',
        ),
      ),
    menu, // (an open menu stays open while the close-up is drawn again)
  );
}

/* ---------- the Director ---------- */
function drawEditor(el, cu, rebuild) {
  const fresh = !frames.editor,
    frame = (frames.editor ||= h('div', { class: 'cuframe' }));
  renderCloseup(frame, app.code, cu, { edit: true, selId: G.cuSel });
  if (fresh) {
    let drag = null;
    frame.addEventListener('pointerdown', (ev) => {
      const cur = (app.S.closeups || []).find((c) => c.id === G.cu);
      if (!cur) return;
      const t = ev.target.closest('[data-cu]'),
        r = frame.getBoundingClientRect(),
        at = (e) => ({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height });
      G.cuSel = t ? t.dataset.cu : '';
      if (!t) return rebuild();
      ev.preventDefault();
      capture(frame, ev);
      const obj = cur.spots.find((s) => s.id === t.dataset.cu) || cur.things.find((s) => s.id === t.dataset.cu),
        p0 = at(ev);
      drag = { obj, p0, x0: obj.x, y0: obj.y, w0: obj.w, h0: obj.h, grip: ev.target.classList.contains('cugrip'), at };
    });
    frame.addEventListener('pointermove', (ev) => {
      if (!drag) return;
      const p = drag.at(ev),
        o = drag.obj;
      if (drag.grip) {
        o.w = clamp(Math.round((drag.w0 + p.x - drag.p0.x) * 1000) / 1000, 0.03, 1 - o.x);
        o.h = clamp(Math.round((drag.h0 + p.y - drag.p0.y) * 1000) / 1000, 0.03, 1 - o.y);
      } else {
        o.x = clamp(Math.round((drag.x0 + p.x - drag.p0.x) * 1000) / 1000, 0, o.w != null ? 1 - o.w : 1);
        o.y = clamp(Math.round((drag.y0 + p.y - drag.p0.y) * 1000) / 1000, 0, o.h != null ? 1 - o.h : 1);
      }
      renderCloseup(
        frame,
        app.code,
        (app.S.closeups || []).find((c) => c.id === G.cu),
        { edit: true, selId: G.cuSel },
      );
    });
    const up = () => {
      if (!drag) return;
      drag = null;
      saveCloseups();
      rebuild();
    };
    frame.addEventListener('pointerup', up);
    frame.addEventListener('pointercancel', up);
  }
  if (!el.contains(frame))
    el.replaceChildren(
      h('div', { class: 'cutitle' }, h('b', {}, cu.name), h('small', { class: 'dim' }, '  — only you see this while you work on it')),
      frame,
    );
  else el.firstChild.firstChild.textContent = cu.name;
}
