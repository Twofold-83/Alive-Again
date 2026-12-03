/* A battle: before it, who the enemies are and how hard it is; while it is paused, its state and calling it off. */
import { BATTLE_LEVELS, planBattle } from '../../../shared/battle.js';
import { h, add } from '../../../core/dom.js';
import { G } from '../../guided.js';
import { fightNames } from '../../battle-ui.js';

const levelName = (id) => (BATTLE_LEVELS.find((l) => l[0] === id) || [0, ''])[1];

export function screenBattle(kit) {
  const { c, d, me } = kit;
  const hpStat = c.mods().stats && d.sheet.stats.find((st) => /health|hp|life/i.test(st.name));
  const ctx = {
    hpStat,
    heroHp: () => (hpStat ? hpStat.value : me && me.hp != null ? me.hp : 10),
    heroMax: () => (hpStat ? (hpStat.max ?? hpStat.value) : me && me.hp != null ? me.maxHp : 10),
    /** Health back in full (after a lost fight the hero has none left, and no battle can begin); a Health stat with no
     * maximum gets as much as a new hero has. */
    heal: () => {
      if (hpStat) hpStat.value = hpStat.max ?? Math.max(hpStat.value, 10);
      else if (me && me.hp != null) me.hp = me.maxHp;
    },
    armed: d.entities.some((e) => e.tie && e.tie.to === d.heroId),
  };
  if (!d.battle) battleSetup(kit, ctx);
  else battlePaused(kit, ctx);
}

/** The Director's switch for Dramatic Battle Effects, and what it does. */
function dramaToggle(kit, on, set) {
  return [
    kit.toggle({
      id: 'battleDrama',
      on,
      yes: 'Dramatic Battle Effects: on',
      no: 'Dramatic Battle Effects: off',
      title: 'Camera swoops, flashes and frozen blows, big numbers, the beaten break up, battle sounds',
      onclick: () => set(!on),
    }),
    kit.note(
      on
        ? 'Like an old console battle: the camera swoops onto who acts, the hero strikes the way their weapon wants (slash, smash, thrust, stabs, a shot, a spell, punches), blows land with a flash, a freeze and a shake, the beaten break up. Luck decides criticals (1% at Luck 1, 25% at 18), and a critical does 2.5 times the damage. Rounds take a little longer.'
        : 'Turn it on for camera swoops, flashes, criticals and battle sounds.',
    ),
  ];
}

/** Before the battle: who the enemies are, how hard it is, and how dramatic. */
function battleSetup(kit, { hpStat, heroHp, heroMax, heal, armed }) {
  const { p, d, S, me, done, head, view, edit, label, entityGrid } = kit;
  head(
    'Start a battle',
    `Pick the enemies and how hard it is. Then the whole fight is ${S.names.player}’s: you watch every blow, and can pause it whenever you like.`,
  );
  const level = G.keep.level,
    cand = d.entities.filter((e) => e.id !== d.heroId && !e.tie),
    chosen = cand.filter((e) => G.step.foes.includes(e.id)),
    plan = planBattle(level, { heroHp: heroHp(), weapon: armed, foes: chosen.length }),
    called = fightNames(d);
  const foes = G.step.foes,
    spent = heroHp() <= 0; // a lost fight left the hero with no health: a battle could not even begin
  add(
    p,
    (spent || heroHp() < heroMax()) &&
      h(
        'div',
        { class: 'row', id: 'btHealth' },
        h(
          'span',
          { class: 'grow' + (spent ? ' spent' : ' dim') },
          spent
            ? `${S.names.player} has no health left. Give it back before a new battle.`
            : `${S.names.player} has ${heroHp()} of ${heroMax()} health.`,
        ),
        h('button', { id: 'btHeal', class: spent ? 'primary' : '', onclick: edit(heal) }, 'Restore health'),
      ),
    label('Enemies'),
    cand.length
      ? entityGrid(cand, {
          on: (e) => foes.includes(e.id),
          pick: view((e) => (G.step.foes = foes.includes(e.id) ? foes.filter((x) => x !== e.id) : [...foes, e.id])),
          name: called, // as the fight will call it: look-alikes numbered from left to right ("Ghoul 2")
          tag: called.number,
        })
      : h('p', { class: 'dim' }, 'Put an enemy on the stage first.'),
    label('How hard is it?'),
    levelGrid(
      kit,
      level,
      view((id) => (G.keep.level = id)),
      'battleLevels',
    ),
    h(
      'p',
      { class: 'estimate', id: 'btEstimate' },
      chosen.length
        ? `${levelName(level)}: ${S.names.player} (${heroHp()} health${armed ? ', armed' : ''}) against ${chosen.length} ${chosen.length > 1 ? 'enemies' : 'enemy'} with ${plan.foeHp} health each — about ${plan.rounds} rounds, costing about ${Math.min(plan.damage, 99)} health. ${S.names.player} hits ${plan.hit} times in 100, an enemy ${plan.foeHit}; escaping works ${plan.flee} times in 100.`
        : 'Pick at least one enemy.',
    ),
    ...dramaToggle(
      kit,
      G.keep.dramatic,
      view((on) => (G.keep.dramatic = on)),
    ),
    h(
      'button',
      {
        class: 'primary gdone',
        id: 'battleStart',
        disabled: !chosen.length || spent,
        onclick: () => {
          for (const e of chosen) e.hp = e.maxHp = plan.foeHp;
          const heroGets = !hpStat && me && me.hp == null;
          if (heroGets) me.hp = me.maxHp = 10;
          d.battle = {
            level: plan.level,
            round: 1,
            atk: plan.atk,
            hit: plan.hit,
            foeAtk: plan.foeAtk,
            foeHit: plan.foeHit,
            flee: plan.flee,
            guard: false,
            paused: false,
            log: [],
            foes: chosen.map((e) => e.id), // who got health for it, so calling it off later takes back only that
            heroHp: heroGets,
            ...(G.keep.dramatic && { dramatic: true }),
          };
          d.ask = null;
          d.choices = [];
          d.sfx ||= 'alarm';
          d.card ||= 'Battle!';
          G.step.foes = [];
          done(`A ${levelName(plan.level).toLowerCase()} battle begins when you end your turn`);
        },
      },
      'Begin the battle',
    ),
  );
}

/** The battle is paused (or about to begin): it is the Director's turn. */
function battlePaused(kit, { heroHp, armed }) {
  const { p, d, S, me, done, head, doneBtn, edit, label } = kit;
  const foes = d.entities.filter((e) => e.hp != null && e.hp > 0 && e.id !== d.heroId),
    called = fightNames(d); // as the fight calls them ("Ghoul 2")
  head(
    d.battle.paused ? 'The battle is paused' : 'The battle is about to begin',
    `Stage whatever you like with the usual tools. When you end your turn the fight is ${S.names.player}’s again.`,
  );
  add(
    p,
    h(
      'div',
      { class: 'card' },
      h('b', {}, `${levelName(d.battle.level)} — round ${d.battle.round}`),
      h('div', { class: 'row statrow' }, h('span', { class: 'grow' }, S.names.player), h('b', {}, `${heroHp()} health`)),
      foes.map((e) => h('div', { class: 'row statrow' }, h('span', { class: 'grow' }, called(e)), h('b', {}, `${e.hp} / ${e.maxHp}`))),
      d.battle.log.length > 0 &&
        h(
          'div',
          { class: 'battlelog', id: 'battleLog' },
          d.battle.log.map((l) => h('p', {}, l)),
        ),
    ),
    ...dramaToggle(
      kit,
      !!d.battle.dramatic,
      edit((on) => {
        if (on) d.battle.dramatic = true;
        else delete d.battle.dramatic;
      }),
    ),
    label('Change how hard it is from here on'),
    levelGrid(
      kit,
      d.battle.level,
      edit((id) => {
        const plan = planBattle(id, { heroHp: heroHp(), weapon: armed, foes: Math.max(1, foes.length) });
        Object.assign(d.battle, { level: id, hit: plan.hit, foeAtk: plan.foeAtk, foeHit: plan.foeHit, flee: plan.flee });
      }),
    ),
    h(
      'button',
      {
        id: 'battleEnd',
        onclick: () => {
          /* only what got health for this battle loses it; a battle begun some other way (a bot Director) keeps no
             list, and there every thing with health is in it */
          const gave = d.battle.foes;
          for (const e of d.entities) if (e.id !== d.heroId && (!gave || gave.includes(e.id))) e.hp = e.maxHp = null;
          if (d.battle.heroHp && me) me.hp = me.maxHp = null;
          d.battle = null;
          d.ask = null;
          done('The battle is called off');
        },
      },
      'Call the battle off',
    ),
    doneBtn(() => ''),
  );
}

/** The six levels, from very easy to basically impossible. */
function levelGrid(kit, now, pick, id) {
  return h(
    'div',
    { class: 'levelgrid', id },
    kit.segButtons(
      BATTLE_LEVELS.map(([v, text]) => [v, text]),
      now,
      pick,
      { attr: 'data-level', grow: false },
    ),
  );
}
