/*
 * The footer under the tool column: whose turn it is and the button that ends it.
 * For the Director that is all. For the Player it is everything they can do on their turn — say something, write a
 * free action, pick an action and aim it at the stage, walk, strike a pose, answer what the Director asked, roll.
 * Which of these are offered depends on the story's rules (rules.player: 'free', 'limited' or 'tell').
 */
import { isDoll, poseEditor, heldPlace, dollSocket } from '../core/dolls.js';
import { assetUrl, plainName } from '../core/catalog.js';
import { h, $, taps } from '../core/dom.js';
import { openCheck, checkOpen } from './dice.js';
import { openOverlay, closeOverlay } from '../core/overlay.js';
import { battleBox } from './battle-ui.js';
import { openInventory, bagOf } from './inventory.js';
import { glyphNode } from '../core/picture.js';
import { nameOf, pointText } from '../shared/scene-model.js';
import { theName } from '../shared/names.js';
import { EMOTES } from '../shared/options.js';
import { rollTotal, rollText } from '../shared/stats.js';
import { audio } from '../core/audio.js';
import { myTurn, other, roleName, hero, app, isAdventure, playerMode, isHotseat, isPrep, isTesting, turnLabel } from '../core/state.js';
import { saveDraft, changedQuiet, rebuild } from './draft.js';
import { submit, testPlay } from './turn.js';
import { walkHero, undoWalk, setReply, oneAction } from './walk.js';
import { render, redraw } from './redraw.js';
import { openStory } from './viewer.js';
import { leave } from '../shell/home.js';
import { footActions } from './actionbar.js';
import { cutWaiting } from './cuts.js';
import { benchFoot } from './bench.js';
import { isPhone } from '../shell/device.js';

/* ---------- what the Director asked for ---------- */
/** A picture the Director shows: over the whole stage; a click closes it — and, if the Director said so, ends the turn. */
function showPicture(ask) {
  closeOverlay('picture'); // a fresh one: the narration of an earlier one stops typing
  const over = ask.over === 'stage', // over the stage, which shows through; or alone on black, over everything
    el = openOverlay('picture', { parent: over ? 'stage' : 'body', class: over ? 'over' : '', modal: true, closeOn: ['turn'] });
  const narr = h('p', { class: 'picnarr' });
  el.replaceChildren(
    h('img', { src: assetUrl(app.code, ask.image), alt: '' }),
    ask.text ? h('p', {}, ask.text) : '',
    ask.narr ? narr : '',
    h('small', {}, taps('Click to go on')),
  );
  /* the narration is typed out, as on the stage */
  const text = ask.narr || '';
  let n = 0;
  const type = () => {
    if (!el.isConnected || n >= text.length) return;
    n = Math.min(text.length, n + 2);
    narr.textContent = text.slice(0, n);
    if (n % 6 < 2) audio.sfx('type');
    setTimeout(type, 45);
  };
  if (text) setTimeout(type, 500);
  el.onclick = () => {
    if (n < text.length) {
      n = text.length; // a first click shows the whole narration at once
      narr.textContent = text;
      return;
    }
    closeOverlay('picture');
    setReply({ seen: true });
    saveDraft();
    if (ask.back) return submit();
    rebuild();
  };
}
/** The card for a roll the Director asked for; what the Player decided goes into the draft. */
function check(ask) {
  if (checkOpen()) return;
  openCheck(ask, (r) => {
    if (r.rolled) {
      if (app.draft.ask) app.draft.ask.rolled = r.rolled;
      setReply({ roll: true });
      saveDraft();
      return submit(); // rolled: the Director takes over at once
    }
    setReply({ decline: true });
    saveDraft();
    rebuild();
  });
}

const ASK_TITLES = {
  roll: () => 'Roll the die.',
  image: () => 'A picture',
  discard: () => 'Give up one of your things.',
  place: () => 'Where do you go?',
  target: (ask) => `${ask.verb || 'Choose'} — who or what?`,
};
/** The box for what the Director asked: { node, answered }. Opens the picture or the skill check by itself, once a turn. */
function askBox(ask) {
  const rp = app.draft.reply || {},
    inv = app.draft.sheet.inv;
  const opt = (label, on, fn) =>
    h(
      'button',
      {
        class: on ? 'on' : '',
        onclick: () => {
          fn();
          rebuild();
        },
      },
      label,
    );
  /* the turn is played back first: the card waits until the film has ended or was skipped (the footer is drawn again
     then), as the close-up and the dialogue box do */
  const once = (flag, fn) => {
    if (app.ui.seen[flag] || app.cut || cutWaiting()) return;
    app.ui.seen[flag] = true;
    setTimeout(() => {
      if (!app.cut) return fn();
      app.ui.seen[flag] = false; // something began to play meanwhile: it opens after that
    }, 350);
  };
  let body,
    answered = true;
  if (ask.kind === 'image') {
    /* a picture from the Director: it fills the stage until it is clicked */
    answered = !!rp.seen;
    body = opt(rp.seen ? 'Look at the picture again' : 'Look at the picture', false, () => showPicture(ask));
    if (!rp.seen) once('pictureSeen', () => showPicture(ask));
  } else if (ask.kind === 'roll') {
    /* the die falls at once: the Player sees the number, and whether it was enough */
    const got = ask.rolled,
      need = ask.dc ? `You needed ${ask.dc} or more.` : '';
    answered = !!got || !!rp.decline;
    body = got
      ? h(
          'div',
          { id: 'rolled', class: 'rolled ' + (!ask.dc ? '' : rollTotal(got) >= ask.dc ? 'good' : 'bad') },
          h('b', {}, String(rollTotal(got))),
          h(
            'span',
            {},
            !ask.dc
              ? `You rolled ${rollText(got)} on the d${got.sides}.`
              : rollTotal(got) >= ask.dc
                ? `${rollText(got)}: success! ${need}`
                : `${rollText(got)}: failed. ${need}`,
          ),
        )
      : opt(rp.decline ? 'You backed out — roll after all?' : `Roll the d${ask.sides}${ask.dc ? ` — you need ${ask.dc} or more` : ''}`, false, () =>
          check(ask),
        );
    if (!got && !rp.decline) once('checkSeen', () => check(ask)); // the turn opens on the skill check card
  } else if (ask.kind === 'discard') {
    answered = !!rp.id || !inv.length;
    body = inv.length
      ? inv.map((it) => opt(glyphNode(app.code, it.asset, 'mini'), rp.id === it.id, () => setReply({ id: it.id })))
      : h('span', { class: 'dim' }, 'You have nothing to give up.');
  } else if (ask.kind === 'place') {
    answered = rp.index != null;
    body = ask.places.map((pl, i) =>
      opt(pl.label, rp.index === i, () => {
        setReply({ index: i });
        if (!app.draft.walked) setTimeout(() => walkHero(pl.x, pl.y), 0);
      }),
    );
  } else if (ask.kind === 'target') {
    answered = !!rp.id;
    body = ask.targets.map((id) => {
      const e = app.draft.entities.find((x) => x.id === id);
      return opt(e ? nameOf(e) || glyphNode(app.code, e.asset, 'mini') : '?', rp.id === id, () => setReply({ id }));
    });
  } else return { node: null, answered: true };
  return {
    node: h('div', { class: 'askbox' }, h('b', {}, ask.text || ASK_TITLES[ask.kind](ask)), h('div', { class: 'chips wrap choices' }, body)),
    answered,
  };
}

/* ---------- the Player's own moves ---------- */
/** A button that changes the draft and redraws the footer. */
const toggle = (o, label, fn) =>
  h(
    'button',
    {
      ...o,
      onclick: () => {
        fn();
        rebuild();
      },
    },
    label,
  );
/** A button that only opens or picks something on the screen: the draft stays as it is (no undo step, nothing saved). */
const uiToggle = (o, label, fn) =>
  h(
    'button',
    {
      ...o,
      onclick: () => {
        fn();
        redraw('panel');
      },
    },
    label,
  );
function sayInput(me) {
  return h('input', {
    id: 'sayInput',
    placeholder: 'Say something…',
    maxlength: 160,
    value: me ? me.say : '',
    disabled: !me,
    enterkeyhint: 'next',
    oninput: (ev) => {
      me.say = ev.target.value;
      changedQuiet();
    },
  });
}
function freeAction() {
  const adventure = isAdventure();
  return h('input', {
    id: 'freeAction',
    placeholder: isPhone() ? 'Free Action…' : adventure ? 'Free Action… (instead of an action)' : 'Free Action… (“open the drawer”)', // (a phone: beside Say)
    maxlength: 160,
    value: app.draft.action,
    enterkeyhint: 'done',
    oninput: (ev) => {
      const d = app.draft,
        other = adventure && ev.target.value.trim() && (d.point || d.use || d.target);
      d.action = ev.target.value;
      if (!other) return changedQuiet();
      oneAction('words'); // one action a turn: these words take the place of what was picked before
      rebuild(); // the panel is redrawn around the typing, which goes on where it was
    },
  });
}
/** Narration only: the Player writes what they want, the Director stages it. */
function tellBox() {
  const ta = h(
    'textarea',
    { id: 'tellBox', rows: 3, maxlength: 300, placeholder: `What do you want to do? ${app.S.names.director} will make it happen.` },
    app.draft.action,
  );
  ta.addEventListener('input', () => {
    app.draft.action = ta.value;
    saveDraft();
  });
  return ta;
}
/** The Director's options, in a story where the Player chooses among them. */
function choiceChips() {
  return h(
    'div',
    { class: 'chips wrap choices' },
    app.draft.choices.map((c) =>
      toggle({ class: app.draft.action === c ? 'on' : '' }, c, () => (app.draft.action = app.draft.action === c ? '' : c)),
    ),
  );
}
function emoteChips(me) {
  return h(
    'div',
    { class: 'chips emotes' },
    EMOTES.slice(0, 8).map((e) =>
      toggle({ class: me.emote === e ? 'on' : '', 'aria-label': 'Emote ' + e }, e, () => (me.emote = me.emote === e ? '' : e)),
    ),
  );
}
/**
 * Point and click: pick an action, then click what it is about — a thing ("Open old chest") or a spot ("Push here").
 * The Minimal style of the action bar (story/actionbar.js has the others): verbs are the actions the Director offers,
 * `name` what each is called.
 */
function actionBar(verbs, name) {
  const open = app.ui.actionsOpen || app.ui.verb;
  return h(
    'div',
    { id: 'actionBar' },
    h(
      'div',
      { class: 'row' },
      uiToggle(
        { id: 'actionsBtn', class: 'grow' + (open ? ' on' : '') },
        app.ui.verb
          ? taps(`${name(app.ui.verb)} — now click on the stage…`)
          : app.draft.point
            ? pointText(
                { ...app.draft, point: { ...app.draft.point, verb: name(app.draft.point.verb) } },
                (e) => theName(plainName(e.asset)) || 'this', // a thing nobody named, as the act line says it: “the key rack”
              )
            : 'Actions',
        () => {
          app.ui.actionsOpen = !app.ui.actionsOpen;
          app.ui.verb = '';
        },
      ),
      app.draft.point && toggle({ id: 'pointClear', title: 'Do not do this after all' }, '✕', () => (app.draft.point = null)),
    ),
    open &&
      h(
        'div',
        { class: 'verbgrid' },
        verbs.map(({ v, name: label }) =>
          uiToggle({ 'data-verb': v, class: app.ui.verb === v ? 'on' : '', disabled: v === 'Walk' && app.draft.walked }, label, () => {
            app.ui.verb = app.ui.verb === v ? '' : v;
            app.ui.walkMode = false;
          }),
        ),
      ),
  );
}
function walkButton() {
  if (app.draft.walked) return h('button', { id: 'walkBtn', class: 'grow', onclick: undoWalk }, '↶ Take the walk back');
  return h(
    'button',
    {
      id: 'walkBtn',
      class: 'grow' + (app.ui.walkMode ? ' recording' : ''),
      onclick: () => {
        app.ui.walkMode = !app.ui.walkMode;
        app.ui.verb = '';
        render();
      },
    },
    app.ui.walkMode ? taps('Click on the stage where to go…') : 'Walk',
  );
}
/** A paper-doll hero: "Act" opens the poses and feelings. How the hero looks is the Director's to decide. */
function dollRow(me) {
  if (!isDoll(me.asset)) return null;
  return h(
    'div',
    { class: 'row', id: 'dollRow' },
    uiToggle({ id: 'poseBtn', class: 'grow' + (app.ui.poseOpen ? ' on' : '') }, 'Act', () => (app.ui.poseOpen = !app.ui.poseOpen)),
  );
}
function poser(me) {
  if (!app.ui.poseOpen || !isDoll(me.asset)) return null;
  const set = (k) => (v) => {
    me[k] = v;
    changedQuiet();
  };
  return poseEditor(me.asset, me.pose, set('pose'), { feel: me.feel, onFeel: set('feel'), hold: (fig) => holdIn(fig, me) });
}
/** What the hero holds, in the hands of the big figure as on the stage (story/hold.js): it turns with the arm. */
function holdIn(fig, me) {
  for (const e of app.draft.entities) {
    if (!(e.tie && e.tie.to === me.id && e.tie.hand)) continue;
    const pl = heldPlace(me, e),
      pic = glyphNode(app.code, e.asset, 'glyph', e.view, e.used, { fine: e.fine });
    Object.assign(pic.style, { rotate: `${e.rot || 0}deg`, scale: e.flip ? '-1 1' : '' });
    dollSocket(fig, e.tie.hand, e.tie.front).append(
      h(
        'div',
        { class: 'ent', style: `left:${pl.left}%;top:${pl.top}%;font-size:${(e.scale / (me.scale || 1)).toFixed(3)}em` },
        h('div', { class: 'fxw' }, pic),
      ),
    );
  }
}
/* ---------- the footer ---------- */
const turnClock = () => h('span', { id: 'tlabel' });
const status = (...kids) => h('div', { class: 'status' }, ...kids);
/** "End turn", or for one person playing both sides "End Director’s turn". */
const endLabel = () => `End ${isHotseat() ? turnLabel() : 'turn'} ▶`;

function directorFoot() {
  const ready = app.S.joined.player;
  if (isPrep() && !isTesting())
    return [
      h(
        'div',
        { class: 'row' },
        h(
          'button',
          {
            id: 'testStart',
            class: 'go primary grow',
            title: 'Play the stage as the Player, its prepared steps first. When the test ends, everything is as it was.',
            onclick: () => testPlay(),
          },
          '▶ Test from here',
        ),
        h(
          'button',
          {
            id: 'testFromStart',
            class: 'go alt grow',
            title: 'Play the campaign the way a Player meets it: its title, its first scene, its hero. When the test ends, everything is as it was.',
            onclick: () => testPlay(false, 'start'),
          },
          '▶ Test from the start',
        ),
      ),
    ];
  return [
    h(
      'button',
      { class: 'go primary', disabled: !ready, onclick: submit },
      ready ? (app.S.turn === 0 ? 'Begin the story ▶' : endLabel()) : 'Waiting for your Player to join…',
      turnClock(),
    ),
  ];
}
/** The Player's own screen: the hero, what they carry and hold, their stats. */
function invButton() {
  if (!isAdventure() && !app.S.rules.modules.inventory) return null;
  const bag = bagOf();
  if (!bag.btn) return null; // the Director keeps the inventory to the bar (and the I key)
  return h('button', { id: 'invBtn', class: 'grow', onclick: () => openInventory(rebuild) }, `${bag.title} (${app.draft.sheet.inv.length})`);
}
/** Two side by side (on a phone: Say beside Free Action, Inventory beside Walk); one alone takes the row. */
const pair = (a, b) => (a && b ? h('div', { class: 'row pair' }, a, b) : a || b);
function playerFoot() {
  const me = hero(app.draft),
    mode = playerMode(),
    ask = mode !== 'tell' && app.draft.ask ? askBox(app.draft.ask) : { node: null, answered: true },
    must = mode === 'limited' && !ask.answered, // limited will: first do what was asked
    choices = app.draft.choices.length > 0;
  const end = (off) =>
    h('div', { class: 'row endrow' }, h('button', { class: 'go primary grow', disabled: !!off, onclick: submit }, endLabel(), turnClock()));
  const walk = me && walkButton(),
    doll = me && [dollRow(me), poser(me)],
    aim = isAdventure() && footActions(actionBar); // the action bar, in the style the Director chose
  if (mode === 'tell') return [tellBox(), end()];
  if (mode === 'limited' && choices)
    return [
      h('div', { class: 'dim small' }, `Choose what you do — ${app.S.names.director} decided the options:`),
      choiceChips(),
      ask.node,
      sayInput(me),
      doll,
      walk,
      end(!app.draft.choices.includes(app.draft.action) || must),
    ];
  if (mode === 'limited' && app.draft.ask) return [ask.node, sayInput(me), app.draft.ask.kind === 'place' ? null : walk, end(must)]; // do exactly what was asked
  if (isPhone())
    /* a phone: the main buttons first, two to a row, so that all are in sight over the turn's button; the looks after them */
    return [ask.node, choices && choiceChips(), pair(sayInput(me), freeAction()), aim, doll, pair(invButton(), walk), me && emoteChips(me), end()];
  return [ask.node, choices && choiceChips(), me && emoteChips(me), sayInput(me), freeAction(), aim, doll, invButton(), walk, end()];
}
export function buildFoot() {
  const f = $('#foot'),
    S = app.S;
  let kids,
    tight = false;
  if (S.ended)
    kids = [
      h('button', { class: 'go primary', onclick: openStory }, 'Read the story'),
      h('button', { class: 'link', onclick: () => leave() }, 'Back to the start screen'), // as the ending screen calls it
    ];
  else if (S.you === 'spectator')
    kids = [S.prep ? status(S.testing ? 'Watching a test' : 'Watching it being prepared') : status(`${S.names[S.whose]}'s turn`, turnClock())];
  else if (app.fight && app.fight.mine)
    [kids, tight] = [[battleBox(() => redraw('panel'))], true]; // a round of my battle is playing (the last one, too, when the turn has already moved on)
  else if (app.fight)
    kids = [status('The battle…')]; // watching a round: nothing to press until it has been played
  else if (app.bench)
    [kids, tight] = [benchFoot({ label: endLabel(), send: submit }), true]; // another stage on the workbench: the way back to the live one
  else if (!myTurn())
    kids = [status(S.joined[other()] ? `Waiting for ${S.names[other()]}` : `Waiting for your ${roleName(other())} to join…`, turnClock())];
  else if (app.submitting) kids = [status('Sending…')];
  else if (S.you === 'player' && S.scene.battle && app.cut)
    kids = [status(S.scene.battle.round > 1 ? 'The battle goes on…' : 'The battle begins…')]; // the turn that leads into it is still playing: nothing of the fight before the stage shows it
  else if (S.you === 'player' && S.scene.battle)
    [kids, tight] = [[battleBox(() => redraw('panel'))], true]; // locked in battle: nothing but its commands until it is over
  else if (S.you === 'director') [kids, tight] = [directorFoot(), true];
  else kids = playerFoot();
  kids = kids.flat().filter(Boolean);
  /* on a phone the steps of the Director's turn (setting a stage: the Undo, beside the button) come down from the menu to
     the turn's button: the menu, drawn just before (story/guided.js), then ends above them, and no option lies under them */
  const bar = isPhone() && $('#panel > :is(.stepbar, .setupbar)');
  if (bar) kids = bar.classList.contains('setupbar') ? [h('div', { class: 'row barrow' }, bar, ...kids)] : [bar, ...kids];
  f.classList.toggle('tight', tight);
  f.replaceChildren(...kids);
}
