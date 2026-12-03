/* At the top of the step's menu: what the Player just did, and the questions their turn left for the Director —
 * do they get what they reached for, go through the exit, use the item up; the battle; options a limited will needs. */
import { assetLabel } from '../../../core/catalog.js';
import { h, add } from '../../../core/dom.js';
import { actionParts } from '../../../stage/render.js';
import { glyphNode } from '../../../core/picture.js';
import { talkCard } from '../dialogue.js';

/** Where the hero walked in the Player's turn, in words ("walks up to the old chest", "walks across the room to the
 * left") — '' when they stayed where they stood. From the scene before their turn to the scene after it. */
function walked(S, lab) {
  const id = S.scene.heroId,
    from = S.before && S.before.entities.find((e) => e.id === id),
    to = S.scene.entities.find((e) => e.id === id);
  if (!from || !to || Math.hypot(to.x - from.x, to.y - from.y) < 0.03) return '';
  const [gap, near] = S.scene.entities
    .filter((e) => e.id !== id && !e.hidden && !e.tie)
    .map((e) => [Math.hypot(e.x - to.x, (e.y - to.y) * 1.5), e])
    .reduce((a, b) => (b[0] < a[0] ? b : a), [Infinity, null]);
  if (near && gap < 0.14) return `walks up to ${lab(near)}`;
  const dx = to.x - from.x,
    dy = to.y - from.y,
    way = Math.abs(dx) >= Math.abs(dy) ? `to the ${dx < 0 ? 'left' : 'right'}` : dy < 0 ? 'to the back' : 'to the front';
  return `walks ${Math.hypot(dx, dy) > 0.3 ? 'across the room' : 'a few steps'} ${way}`;
}
/** The Player's last turn, read out like the log of an old adventure game. */
function toldCard({ S, code, lab }) {
  /* told from the Player's turn as it came, not from the stage being made: that may be another scene by now (the story
     travelled), where nothing of it is left */
  const turn = S.scene,
    hero = turn.entities.find((e) => e.id === turn.heroId),
    walk = S.turn > 1 && walked(S, lab),
    parts = [...(walk ? [['goes', walk]] : []), ...actionParts({ ...turn, said: hero ? hero.say : '' })];
  return h(
    'div',
    { class: 'card told' },
    h('div', { class: 'toldhead' }, hero && glyphNode(code, hero.asset), h('b', {}, S.names.player), h('small', {}, parts.length ? 'last turn' : '')),
    parts.length
      ? parts.map(([kind, text]) => h('div', { class: 'toldrow ' + kind }, h('span', {}, kind), h('p', {}, text)))
      : h('div', { class: 'toldrow none' }, h('p', {}, S.turn > 1 ? 'waited — nothing done or said this turn.' : 'has not done anything yet.')),
  );
}

/** They reached for something (or picked it up from the Actions list): do they get it? (An item used ON a thing is
 * not a reach for it: usedCard asks about that.) */
function reachCard(kit) {
  const { c, d, S, code, lab, done, edit, askCard } = kit;
  const reach = !d.use && d.target,
    wants = reach || (d.point && d.point.verb === 'Pick up' && d.point.id),
    tgt = wants && d.entities.find((e) => e.id === wants && e.id !== d.heroId);
  if (!tgt || !c.mods().inventory) return null;
  return askCard(
    [`${S.names.player} ${reach ? 'reaches for' : 'wants to pick up'} `, glyphNode(code, tgt.asset, 'mini'), ' — do they get it?'],
    {
      label: 'Yes, they take it',
      onclick: () => {
        const l = lab(tgt);
        if (c.giveToPlayer(tgt)) done(`${S.names.player} takes ${l}`);
      },
    },
    {
      label: 'No',
      onclick: edit(() => {
        d.target = null;
        if (d.point && d.point.id === tgt.id) d.point = null;
      }),
    },
  );
}

/** They head for an exit: do they go through? Into a scene with changes kept for later (the workbench), the Director
 * also says whether the story finds those changes there. */
function exitCard(kit) {
  const { c, d, S, done, edit, askCard } = kit;
  const ex = d.exit && d.exits.find((x) => x.id === d.exit);
  if (!ex) return null;
  if ((S.later || {})[ex.to]) return laterCard(kit, ex);
  const end = ex.to && ex.to.startsWith('end:') && ((S.camp && S.camp.endings) || []).find((e) => 'end:' + e.id === ex.to);
  if (end)
    return askCard(
      `${S.names.player} heads for “${ex.label}” — the way to the ending “${end.name}”. Does the story end?`,
      { id: 'travelYes', label: 'Yes, the story ends', onclick: () => c.travelTo(ex.to, ex) && done(`The story ends: “${end.name}”`) },
      { label: 'Not now', onclick: edit(() => (d.exit = null)) },
    );
  return askCard(
    `${S.names.player} heads for “${ex.label}” — do they go through?`,
    {
      id: 'travelYes',
      label: 'Yes, travel there',
      onclick: () => {
        const doc = c.travelTo(ex.to, ex); // through the exit they headed for: they arrive by the end it comes in by
        if (doc) done(`Travelling to “${doc.name}”`);
      },
    },
    { label: 'Not now', onclick: edit(() => (d.exit = null)) },
  );
}

/** Travelling into a scene changed on the workbench and kept for later: use those changes there, or not now. */
function laterCard({ c, d, S, done, edit }, ex) {
  const go = (useThem) => async () => {
    if (useThem && !(await c.useLater(ex.to, 'save'))) return; // the changes become the scene first: the story arrives in it
    const doc = c.travelTo(ex.to, ex);
    if (doc) done(`Travelling to “${doc.name}”`);
  };
  const doc = (S.scenes || []).find((x) => x.id === ex.to);
  return h(
    'div',
    { class: 'card ask', id: 'laterAsk' },
    h('b', {}, `${S.names.player} heads for “${ex.label}” — do they go through?`),
    h('small', { class: 'dim' }, `You kept changes to “${doc ? doc.name : ex.label}” for later. Use the changes kept for later?`),
    h(
      'div',
      { class: 'col' },
      h(
        'button',
        { class: 'primary', id: 'travelLater', title: 'They become the scene, in this game and in your library', onclick: go(true) },
        'Yes, with the changes kept for later',
      ),
      h('button', { id: 'travelYes', title: 'The changes stay kept for later', onclick: go(false) }, 'Yes, as the scene is now'),
      h('button', { onclick: edit(() => (d.exit = null)) }, 'Not now'),
    ),
  );
}
/** A battle is on (paused, or about to begin). */
function battleCard({ d, enter, label }) {
  if (!d.battle) return null;
  return h(
    'div',
    { class: 'card ask' },
    h('b', {}, d.battle.paused ? `The battle is paused — round ${d.battle.round}` : 'A battle begins when you end your turn'),
    label('Stage what you like; ending your turn gives the fight back.'),
    h('button', { id: 'battleOpen', onclick: () => enter('battle') }, 'Battle: difficulty, call it off'),
  );
}

/** They used an item — on a thing, if they aimed it at one: is it used up? What it does to the thing is staged. */
function usedCard(kit) {
  const { d, S, code, lab, done, edit, askCard, note } = kit;
  const used = d.use && d.sheet.inv.find((i) => i.id === d.use),
    on = used && d.target && d.entities.find((e) => e.id === d.target && e.id !== d.heroId);
  if (!used) return null;
  const card = askCard(
    [`${S.names.player} uses `, glyphNode(code, used.asset, 'mini'), ...(on ? [' on ', glyphNode(code, on.asset, 'mini')] : []), ' — is it used up?'],
    {
      label: 'Yes, it is gone',
      onclick: () => {
        d.sheet.inv = d.sheet.inv.filter((i) => i !== used);
        Object.assign(d, { use: null, target: null }); // (the thing it was used on stays where it is)
        done(`${assetLabel(used.asset, used.name)} is used up`);
      },
    },
    { label: 'No, they keep it', onclick: edit(() => Object.assign(d, { use: null, target: null })) },
  );
  if (on) card.insertBefore(note(`What it does to ${lab(on)}: show it on the stage.`), card.lastChild);
  return card;
}

/** A limited will: without options for next turn, the Player can act freely. */
function optionsCard({ d, S, enter, note }) {
  if (S.rules.player !== 'limited' || d.choices.filter(Boolean).length || d.ask) return null;
  return h(
    'div',
    { class: 'card ask' },
    h('b', {}, `Limited will: ${S.names.player} needs options`),
    note('Write up to three things they may do next turn. Without options they can act freely.'),
    h('button', { class: 'primary', onclick: () => enter('ask') }, '? Decide what they may do'),
  );
}

/** Everything the Player's turn asks of this step, in the order it is answered. */
export function pendingCards(kit) {
  add(kit.p, toldCard(kit), talkCard(kit), reachCard(kit), exitCard(kit), battleCard(kit), usedCard(kit), optionsCard(kit));
}
