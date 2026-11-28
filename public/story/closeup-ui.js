/*
 * The close-up over the stage. For the Player: the picture to investigate — pick an action, click a hot spot or a
 * named thing, and the turn goes to the Director; Exit closes it. For the Director, while the close-up screen is
 * open: the same picture, where things and hot spots are dragged into place and hot spots sized by their corner.
 * Data: shared/closeups.js; drawing: stage/closeup.js; the Director's tools: screens/closeup.js.
 */
import { h, clamp, toast } from '../core/dom.js';
import { app, directing, myTurn, shown } from '../core/state.js';
import { renderCloseup } from '../stage/closeup.js';
import { G, guidedTool } from './guided.js';
import { audio } from '../core/audio.js';
import { act } from '../core/net.js';
import { submit } from './turn.js';

let saveT = 0;
/** The Director's close-ups changed: keep them with the story (a moment later, so dragging does not flood). */
export function saveCloseups(now) {
  clearTimeout(saveT);
  app.cuPending = app.S.closeups || []; // kept over any state that arrives before the server has them
  const send = () => {
    const list = app.cuPending;
    return act('closeups', { list }, 3)
      .catch((e) => toast(e.message))
      .finally(() => {
        if (app.cuPending === list && !saveT) app.cuPending = null;
      });
  };
  if (now) {
    saveT = 0;
    return send();
  }
  saveT = setTimeout(() => {
    saveT = 0;
    send();
  }, 500);
}

const box = () => document.querySelector('#inspect');
/** Called on every render: puts the right close-up over the stage, or takes it away. */
export function renderInspect(rebuild) {
  const S = app.S,
    list = S.closeups || [];
  let el = box();
  const editing = directing() && guidedTool() === 'closeup' && list.find((c) => c.id === G.cu),
    sc = shown(),
    seeing =
      !editing && S.you === 'player' && sc.inspect && !(myTurn() && app.draft.leftInspect) && !app.cut && list.find((c) => c.id === sc.inspect.id);
  if (!editing && !seeing) {
    if (el) el.remove();
    return;
  }
  const cu = editing || seeing,
    over = editing || (sc.inspect && sc.inspect.over === 'stage');
  if (!el || el._over !== !!over) {
    if (el) el.remove();
    el = h('div', { id: 'inspect', class: over ? 'over' : 'black' });
    el._over = !!over;
    (over ? document.querySelector('#stageWrap') : document.body).append(el);
  }
  if (editing) return drawEditor(el, cu, rebuild);
  drawPlayer(el, cu, sc, rebuild);
}

/* ---------- the Player ---------- */
function drawPlayer(el, cu, sc, rebuild) {
  const mine = myTurn() && !app.submitting,
    verbs = cu.verbs.length ? cu.verbs : ['Look at'],
    narr = (sc.inspect && sc.inspect.narr) || '';
  const frame = el._frame || (el._frame = h('div', { class: 'cuframe' }));
  renderCloseup(frame, app.code, cu, { mark: sc.point && sc.point.cu === cu.id ? sc.point.id : '' });
  const act = (verb, id) => {
    if (!mine) return toast('Wait for your turn');
    app.draft.point = { verb, cu: cu.id, id };
    app.inspectVerb = '';
    audio.sfx('pop');
    submit(); // one action, and the Director answers it
  };
  frame.onclick = (ev) => {
    const t = ev.target.closest('[data-cu]');
    const menu = el.querySelector('.cumenu');
    if (menu) menu.remove();
    if (!t || !mine) return;
    const isSpot = t.classList.contains('cuspot'),
      thing = !isSpot && cu.things.find((x) => x.id === t.dataset.cu);
    if (!isSpot && !(thing && thing.name)) return; // an unnamed thing is part of the picture
    if (app.inspectVerb) return act(app.inspectVerb, t.dataset.cu);
    const r = frame.getBoundingClientRect();
    frame.append(
      h(
        'div',
        {
          class: 'cumenu',
          style: `left:${Math.min(ev.clientX - r.left, r.width - 170)}px;top:${Math.min(ev.clientY - r.top, r.height - 40 * verbs.length)}px`,
        },
        h('b', {}, t.dataset.name || 'this'),
        verbs.map((v) => h('button', { onclick: (e2) => (e2.stopPropagation(), act(v, t.dataset.cu)) }, v)),
      ),
    );
  };
  el.replaceChildren(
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
                class: app.inspectVerb === v ? 'on' : '',
                onclick: () => {
                  app.inspectVerb = app.inspectVerb === v ? '' : v;
                  rebuild();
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
            app.inspectVerb = '';
            rebuild();
          },
        },
        'Exit',
      ),
    ),
    mine &&
      h(
        'small',
        { class: 'dim cuhint' },
        app.inspectVerb ? `${app.inspectVerb} — now click what it is about` : 'Click a hot spot or a named thing — or pick an action first.',
      ),
  );
}

/* ---------- the Director ---------- */
function drawEditor(el, cu, rebuild) {
  const frame = el._frame || (el._frame = h('div', { class: 'cuframe' }));
  renderCloseup(frame, app.code, cu, { edit: true, selId: G.cuSel });
  if (!frame._wired) {
    frame._wired = true;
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
      frame.setPointerCapture(ev.pointerId);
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
