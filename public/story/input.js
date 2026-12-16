/* Pointer and keyboard on the stage during a story: selecting, dragging, recording moves, drawing (Director);
 * walking, pointing, choosing (Player). */
import { paintAt, shapeStart, shapeTo } from './screens/scene/room.js';
import { battleCmd } from './battle-ui.js';
import { clamp, rid, r3, toast, capture } from '../core/dom.js';
import { stage, pen, myTurn, hero, mods, directing, app, isAdventure, playerMode } from '../core/state.js';
import { G, guidedPick, guidedMark, guidedAnswers } from './guided.js';
import { changed, rebuild, undo } from './draft.js';
import { submit } from './turn.js';
import { paint, stageTool, recording, drawingOn } from './stage-opts.js';
import { walkHero, setReply, hideVerbs, showThingMenu, intend, oneAction } from './walk.js';
import { render, invalidate } from './redraw.js';
import { mapOpen } from '../build/map.js';
import { topModal } from '../core/overlay.js';
import { skipCut } from './cuts.js';
import { dropTrack, trackEnd, storeTrack, STEP_MS } from './tracks.js';
import { removeEntity, copyEntity } from './director.js';
import { tiedAt, tieAt, inHand } from './hold.js';
import { stageDown, thingClick } from './actionbar.js';
import { sizeStep } from '../shared/limits.js';
import { shapePoints } from '../shared/shapes.js';

let drag = null;
/** "Put it somewhere" (Move or animate): the glide being set, from where the thing stood when it began { id, off, x, y, end }.
 * Dragging again on that screen sets the same glide anew; any other drag puts a thing in its new place at once. */
let glide = null;
const gliding = () => G.path[G.path.length - 1] === 'move:drag';
/** Keep a glide from where the thing stood to where it was let go, timed by the distance (as the ready-made walks are). */
function storeGlide(e) {
  const g = glide,
    t = app.draft.tracks.find((x) => x.id === e.id);
  if (t) {
    let n = 0;
    while (n < t.pts.length && t.pts[n] <= g.off) n += 3; // what came before this glide stays
    t.pts.length = n;
    if (n < 6) dropTrack(e.id);
  }
  const dist = Math.hypot(e.x - g.x, e.y - g.y);
  if (dist < 0.004) return; // let go where it stood: no glide
  const ms = Math.round(clamp(dist * 3200, 500, 3000));
  if (g.off + ms > STEP_MS) {
    toast('This one already moves for the full 10 seconds of the step');
    Object.assign(e, { x: g.x, y: g.y });
    return;
  }
  storeTrack(e.id, g.off, [g.off, g.x, g.y, g.off + ms, r3(e.x), r3(e.y)]);
  g.end = g.off + ms;
}
function stagePos(ev) {
  const r = stage.firstElementChild.getBoundingClientRect(); // the world layer: correct even while the camera is zoomed in
  return { x: clamp((ev.clientX - r.left) / r.width, 0, 1), y: clamp((ev.clientY - r.top) / r.height, 0, 1) };
}

function onPointerDown(ev) {
  if (app.cut) return void skipCut();
  if ((!myTurn() && !app.bench) || app.submitting) return; // (the workbench is the Director's at any time)
  ev.preventDefault();
  if (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) document.activeElement.blur();
  const p = stagePos(ev);
  const el = ev.target.closest('.ent');
  let hit = el && app.draft.entities.find((x) => x.id === el.dataset.id);
  drag = null;
  if (app.S.you === 'player') {
    const me = hero(app.draft);
    if (hit && hit === me) {
      /* the Player clicks through their own hero: standing in front of a thing must not hide it */
      const behind = document
        .elementsFromPoint(ev.clientX, ev.clientY)
        .map((n) => n.closest && n.closest('#stage .ent'))
        .find((n) => n && n.dataset.id !== me.id);
      hit = (behind && app.draft.entities.find((x) => x.id === behind.dataset.id)) || hit;
    }
    if (stageDown(ev, hit && hit !== me ? hit : null, p)) return; // the action bar's own: a right click, a long press
    if (app.ui.verb) {
      // an action was picked: this click says what it is about
      const verb = app.ui.verb;
      app.ui.verb = '';
      app.ui.actionsOpen = false;
      return intend(verb, hit && hit !== me ? hit : null, p);
    }
    if (app.S.scene.battle) {
      if (hit && hit.hp > 0 && hit !== me) battleCmd('attack', { id: hit.id });
      return;
    }
    if (playerMode() === 'tell') return toast('In this story you write what you want to do, and the Director makes it happen');
    if (!me) return toast('You have no character on stage right now — speak or act instead');
    hideVerbs();
    const exitEl = ev.target.closest('.exit'),
      placeEl = ev.target.closest('.place'),
      ask = app.draft.ask;
    if (exitEl && !app.ui.walkMode) {
      // a way out to another place
      const ex = app.draft.exits.find((x) => x.id === exitEl.dataset.exit);
      if (ex.locked) return toast(`“${ex.label}” is locked`);
      app.draft.exit = app.draft.exit === ex.id ? null : ex.id;
      if (app.draft.exit && !app.draft.walked) return walkHero(ex.x, ex.y);
      return changed();
    }
    if (placeEl && ask && ask.kind === 'place' && !app.ui.walkMode) {
      // one of the places the Director marked
      const i = Number(placeEl.dataset.place);
      setReply({ index: i });
      if (!app.draft.walked) return walkHero(ask.places[i].x, ask.places[i].y);
      return changed();
    }
    if (app.ui.walkMode) return walkHero(p.x, p.y);
    if (hit && hit !== me) {
      if (ask && ask.kind === 'target' && ask.targets.includes(hit.id)) {
        setReply({ id: hit.id });
        return rebuild();
      }
      const reach = () => {
        app.draft.target = app.draft.target === hit.id ? null : hit.id;
        oneAction('item');
        rebuild();
      };
      if (app.draft.use) return reach(); // use the chosen item ON this
      if (thingClick(hit, p, ev)) return; // the action bar's style asks on the stage (verb coin, context menu)
      if (hit.active && hit.active.verbs.length) return showThingMenu(hit, p, ev); // a clickable thing: what to do with it?
      if (isAdventure()) return toast('Pick an action under “Actions” first, then click what it is about');
      if (mods().inventory && playerMode() === 'free') return reach(); // reach for it
    }
    if (isAdventure()) return intend('Walk', null, p); // point and click: a click on the floor is where the hero goes
    return toast(app.draft.walked ? 'You have already walked this turn' : 'Press “Walk”, then click where you want to go');
  } else if (stageTool() === 'paint') {
    const shape = shapeStart(app.draft, p.x, p.y); // a shape of tiles: it follows the pointer until it is let go
    if (shape) drag = { paint: true, shape };
    else {
      const did = paintAt(app.draft, p.x, p.y);
      if (did === 'picked') return rebuild(); // a tile was picked: the brush is ready
      drag = { paint: G.keep.paint?.tool !== 'fill' }; // a fill is one click; the brush goes on along the drag
      if (!drag.paint) {
        drag = null;
        if (!did) return;
        invalidate('panel'); // (the count of tiles under the tools)
        return myTurn() || app.bench ? changed() : render(); // (as a stroke ends: endDrag)
      }
    }
  } else if (drawingOn() && G.pickPen) {
    /* pick a colour: the line nearest the pointer */
    let best = null;
    for (const d of app.draft.drawing)
      for (let i = 0; i + 1 < d.pts.length; i += 2) {
        const dist = Math.hypot(d.pts[i] - p.x, (d.pts[i + 1] - p.y) * 0.75);
        if (!best || dist < best.dist) best = { dist, c: d.c };
      }
    if (!best || best.dist > 0.05) return toast('No line there to pick a colour from');
    pen.c = best.c;
    G.pickPen = false;
    return rebuild();
  } else if (drawingOn()) {
    if (app.draft.drawing.length >= 60) return toast('That is a lot of drawing — clear some first');
    const shape = pen.shape && pen.shape !== 'free' ? pen.shape : '';
    drag = { stroke: { id: rid(), c: pen.c, w: pen.w, pts: [r3(p.x), r3(p.y)] }, figure: shape, from: [p.x, p.y] };
    if (pen.fill && shape !== 'line') drag.stroke.f = 1; // filled (a line has no inside)
    app.draft.drawing.push(drag.stroke);
  } else {
    const mark = ev.target.closest('.exit, .place, .arrivemark'); // exits, marked places and arrival points can be dragged too
    if (mark) {
      const way = mark.dataset.arrive && app.draft.exits.find((x) => x.id === mark.dataset.arrive);
      if (way && !way.arrive) {
        way.arrive = { x: Number(mark.dataset.x), y: Number(mark.dataset.y) }; // beside the sign until now: from here on, where it is put
        invalidate('panel');
      }
      const obj = way
        ? way.arrive
        : mark.dataset.exit
          ? app.draft.exits.find((x) => x.id === mark.dataset.exit)
          : app.draft.ask.places[Number(mark.dataset.place)];
      drag = { e: obj, dx: obj.x - p.x, dy: obj.y - p.y, mark: true };
      if (mark.dataset.exit || way) guidedMark(mark.dataset.exit || way.id); // which opens that exit's tools
      capture(stage, ev);
      return render();
    }
    const tying = G.path[G.path.length - 1] === 'tie' && app.draft.entities.find((e) => e.id === G.sel && e.tie);
    if (hit && tying && tying.tie.to === hit.id && !inHand(hit, tying)) {
      tieAt(hit, tying, p); // tying: a click on the carrier says where it holds the thing
      return rebuild();
    }
    if (hit && guidedAnswers() && hit !== tying) {
      guidedPick(hit.id); // the tap is the answer: what is being set up stays selected, and the tapped thing stays put
      return rebuild();
    }
    app.selId = hit ? hit.id : null;
    app.selInv = null;
    if (hit) guidedPick(hit.id); // answers "which one?", or opens that thing's tools (the panel follows by itself)
    if (hit) {
      const carrier = hit.tie && app.draft.entities.find((x) => x.id === hit.tie.to && !x.tie),
        at = carrier ? tiedAt(carrier, hit) : hit; // a tied thing is grabbed where it is drawn
      drag = { e: hit, dx: at.x - p.x, dy: at.y - p.y, carrier };
      if (recording()) {
        const off = trackEnd(hit.id); // a thing's moves follow each other; different things move together
        if (off >= STEP_MS) {
          toast('This one already moves for the full 10 seconds of the step');
          drag = null;
        } else drag.take = { t0: performance.now(), off, last: off, pts: [off, r3(hit.x), r3(hit.y)] };
      } else if (gliding() && !hit.tie) {
        if (!glide || glide.id !== hit.id || trackEnd(hit.id) !== glide.end)
          glide = { id: hit.id, off: trackEnd(hit.id), x: r3(hit.x), y: r3(hit.y), end: -1 };
        drag.glide = true;
      }
    }
  }
  if (drag) capture(stage, ev);
  render();
}
function onPointerMove(ev) {
  if (!drag) return;
  const p = stagePos(ev);
  if (drag.shape) {
    if (shapeTo(app.draft, drag.shape, p.x, p.y)) paint();
    return;
  }
  if (drag.paint) {
    if (paintAt(app.draft, p.x, p.y)) paint();
    return;
  }
  if (drag.stroke && drag.figure) {
    /* a shape: from where the drag began to the pointer, drawn afresh at every move */
    drag.stroke.pts = shapePoints(drag.figure, ...drag.from, p.x, p.y, stage.clientWidth / stage.clientHeight || 4 / 3).map(r3);
    return paint();
  }
  if (drag.stroke) {
    const s = drag.stroke.pts,
      n = s.length;
    if (n < 400 && Math.hypot(p.x - s[n - 2], p.y - s[n - 1]) > 0.006) s.push(r3(p.x), r3(p.y));
    return paint();
  }
  if (drag.carrier && drag.e.tie) {
    tieAt(drag.carrier, drag.e, { x: p.x + drag.dx, y: p.y + drag.dy }); // a tied thing: dragging changes how it is held — in a hand, how it sits in it
    return paint();
  }
  drag.e.x = clamp(p.x + drag.dx, 0, 1);
  drag.e.y = clamp(p.y + drag.dy, 0.08, 1);
  drag.moved = true;
  if (drag.mark) return paint();
  const tk = drag.take;
  if (tk) {
    const t = Math.round(tk.off + performance.now() - tk.t0);
    if (t >= STEP_MS) return endDrag();
    if (t - tk.last >= 50) {
      tk.pts.push(t, r3(drag.e.x), r3(drag.e.y));
      tk.last = t;
    }
  } else if (app.S.you === 'director' && !drag.dropped && !drag.glide) {
    drag.dropped = true;
    dropTrack(drag.e.id); // put somewhere by hand: it stands there at once when the step plays, it does not walk
  }
  paint();
}
function endDrag() {
  if (!drag) return;
  const d = drag;
  drag = null;
  if (d.take) {
    // store the recorded move
    const tk = d.take,
      t = Math.min(STEP_MS, Math.round(tk.off + performance.now() - tk.t0));
    tk.pts.push(Math.max(t, tk.last + 1), r3(d.e.x), r3(d.e.y));
    storeTrack(d.e.id, tk.off, tk.pts);
    invalidate('panel'); // the step's moves are listed there
  }
  if (d.glide && d.moved) {
    storeGlide(d.e);
    invalidate('panel');
  }
  if (d.paint) invalidate('panel');
  if (d.stroke) {
    if (d.stroke.pts.length < 4) d.stroke.pts.push(d.stroke.pts[0], d.stroke.pts[1]);
    invalidate('panel');
  }
  if (myTurn() || app.bench) changed();
}

/* ---------- keyboard (computers) ---------- */
/** Something covers the story screen: the keys are not for the stage behind it. */
const showing = (sel) => {
  const el = document.querySelector(sel);
  return !!el && !el.hidden;
};
function keysElsewhere() {
  return !app.S || !app.code || app.S.rpg || !!topModal() || showing('#story') || mapOpen() || showing('#dollmaker') || showing('#spriteed');
}
function onKey(ev) {
  if (keysElsewhere()) return;
  if (ev.key === 'Escape' && (app.ui.walkMode || app.ui.verb)) {
    app.ui.walkMode = false;
    app.ui.verb = '';
    return render();
  }
  const typing = /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName);
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z' && !typing && directing()) {
    ev.preventDefault();
    return undo();
  }
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'd' && !typing && directing() && app.selId) {
    ev.preventDefault();
    const src = app.draft.entities.find((e) => e.id === app.selId),
      k = src && copyEntity(src); // the same as Copy in its tools
    if (k) {
      guidedPick(k.id);
      rebuild();
    }
    return;
  }
  if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) {
    ev.preventDefault();
    submit();
  } else if (ev.key === 'Escape' && app.cut) skipCut();
  else if (!typing && directing() && app.selId && stageTool() !== 'closeup' && !(ev.ctrlKey || ev.metaKey || ev.altKey)) {
    // (with Ctrl, Cmd or Alt the key is the browser's: find, reload, zoom)
    const sel = app.draft.entities.find((e) => e.id === app.selId);
    if (!sel) return;
    const step = ev.shiftKey ? 0.05 : 0.01;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[ev.key]) {
      sel.x = clamp(sel.x + moves[ev.key][0], 0, 1);
      sel.y = clamp(sel.y + moves[ev.key][1], 0.08, 1);
      dropTrack(sel.id);
    } else if (ev.key === 'Delete' || ev.key === 'Backspace') removeEntity(sel);
    else if (ev.key === '+' || ev.key === '=')
      sel.scale = sizeStep(sel.scale, 1); // one size up (shared/limits.js SIZES)
    else if (ev.key === '-') sel.scale = sizeStep(sel.scale, -1);
    else if (ev.key === 'r') sel.rot = (sel.rot + 15) % 360;
    else if (ev.key === 'f') sel.flip = !sel.flip;
    else return;
    ev.preventDefault();
    rebuild();
  }
}

/** The stage takes the pointer, the page the keys. */
export function initInput() {
  stage.addEventListener('pointerdown', onPointerDown);
  stage.addEventListener('pointermove', onPointerMove);
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  document.addEventListener('keydown', onKey);
}
