/* The Director's dialogue trees: what a being says, and the answers the Player may choose from. Made for a being (its
 * tools → Dialogue) or from the list of all of them. Every line is a card: what is said, the answers and where each
 * leads, whether the Player may also answer in their own words. ▶ Test-read shows it as the Player will see it.
 * When the Player answers in their own words, the Director's turn opens here: lead them to any line (and change it
 * first), write a new line on the spot, or end the conversation; ending the turn opens the Player's box on that line.
 * Trees are kept with the campaign, not with the turn: a change is saved at once (saveTrees). The conversation going
 * on (scene.talk) is part of the turn. Data: shared/dialogue.js; the box: story/dialogue-ui.js. */
import { h, add } from '../../core/dom.js';
import { ask } from '../../core/ask.js';
import { glyphNode } from '../../core/picture.js';
import { plainName } from '../../core/catalog.js';
import { uid } from '../../shared/clean.js';
import { G } from '../guided.js';
import { saveTrees, tryTree, stopTry } from '../dialogue-ui.js';
import { isBeing } from './thing/fight.js';
import {
  newTree,
  newNode,
  newAnswer,
  treeOf,
  nodeOf,
  treeOfThing,
  opensTree,
  speakerOf,
  END,
  MAX_TREES,
  MAX_NODES,
  MAX_ANSWERS,
  LINE_LEN,
  ANSWER_LEN,
} from '../../shared/dialogue.js';

const TALK = 'Talk to';
const short = (s, n = 34) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
/** What a being is called: its name, or what it is ("Innkeeper"). */
const nameOf = (e) => e.name || plainName(e.asset) || 'Stranger';

export function screenDialogue(kit) {
  const list = (kit.S.dialogue ||= []),
    tree = treeOf(list, G.step.dlg);
  if (tree) oneTree(kit, list, tree);
  else allTrees(kit, list);
}

/** The Director's turn opens on the Player's own words: where do they lead? */
export function talkStart(d) {
  const t = d && d.talk;
  if (t && t.said && (d.talked || []).some((r) => r.free && r.t === t.tree)) {
    G.path = ['dialogue'];
    G.step.dlg = t.tree;
  }
}
/** At the top of the step's menu: their own words, still waiting for where they lead. */
export function talkCard(kit) {
  const { d, S, code, enter } = kit,
    t = d.talk,
    tree = t && t.said && treeOf(S.dialogue, t.tree),
    own = tree && (d.talked || []).find((r) => r.free && r.t === tree.id);
  if (!own) return null;
  const sp = speakerOf(d, tree, t);
  return h(
    'div',
    { class: 'card ask dlgroute', id: 'dlgPending' },
    h('b', {}, sp && glyphNode(code, sp.asset, 'mini'), ` ${S.names.player} to ${sp ? nameOf(sp) : tree.name}: “${own.q}”`),
    h(
      'button',
      {
        class: 'primary',
        onclick: () => {
          G.step.dlg = tree.id;
          enter('dialogue');
        },
      },
      'Where does it lead? ▶',
    ),
  );
}

/** A being's "Talk to" opens this tree (it becomes clickable, with a name, if it was not). */
function link(e, treeId) {
  const a = (e.active ||= { verbs: [], re: {}, far: false });
  if (!a.verbs.includes(TALK)) a.verbs = [...a.verbs.slice(0, 5), TALK];
  a.re ||= {};
  a.re[TALK] = { text: '', used: false, closeup: '', ...(a.re[TALK] || {}), dialogue: treeId };
  if (!e.name) e.name = nameOf(e); // the Player sees who they talk to
}
function unlink(e, treeId) {
  const re = e.active && e.active.re;
  for (const r of Object.values(re || {})) if (r.dialogue === treeId) delete r.dialogue;
}

/* ---------- all trees, or those of one being ---------- */
function allTrees(kit, list) {
  const { p, c, d, S, sel, head, note, edit } = kit;
  const being = sel && sel.id !== d.heroId ? sel : null,
    open = (t) => {
      G.step.dlg = t.id;
      G.step.dlgNode = t.start;
      stopTry();
    };
  const make = (e) => {
    if (list.length >= MAX_TREES) return c.toast(`A campaign holds ${MAX_TREES} dialogue trees`);
    const t = newTree({ name: e ? nameOf(e) : `Conversation ${list.length + 1}`, speaker: e ? e.id : '' });
    list.push(t);
    saveTrees();
    if (e) link(e, t.id);
    open(t);
  };
  const mine = being ? list.filter((t) => t.speaker === being.id || opensTree(being, t.id)) : list;
  head(
    being ? `${nameOf(being)}: dialogue` : 'Dialogue trees',
    being ? 'What it says, and the answers to choose from.' : 'What beings say, and the answers to choose from. Every change stays.',
  );
  add(
    p,
    h(
      'button',
      { id: 'dlgNew', class: 'primary', onclick: edit(() => make(being)) },
      being ? `＋ New conversation for ${short(nameOf(being), 22)}` : '＋ New dialogue tree',
    ),
    mine.length
      ? h(
          'div',
          { class: 'dlgtrees', id: 'dlgList' },
          mine.map((t) => {
            const sp = d.entities.find((e) => e.id === t.speaker),
              opens = being && treeOfThing(being, TALK) === t.id;
            return h(
              'button',
              { class: 'mapdoc' + (d.talk && d.talk.tree === t.id ? ' on' : ''), 'data-tree': t.id, onclick: kit.view(() => open(t)) },
              h('i', { class: 'dlgicon' }, sp ? glyphNode(kit.code, sp.asset) : ''),
              h(
                'span',
                {},
                h('b', {}, t.name),
                h(
                  'small',
                  {},
                  `${t.nodes.length} line${t.nodes.length === 1 ? '' : 's'}` +
                    (opens ? ' · “Talk to” opens it' : sp ? ` · ${nameOf(sp)}` : t.speaker ? ' · not on this stage' : ''),
                ),
              ),
            );
          }),
        )
      : note(
          being
            ? `None yet. A conversation is the lines ${nameOf(being)} says and the answers ${S.names.player} may give — each answer leads to another line, or ends it.`
            : 'None yet. Make one here, or from a being on the stage: click it, then Dialogue.',
        ),
  );
  /* a being may use a tree made for another (the same guard in every scene) */
  const others = being ? list.filter((t) => !mine.includes(t)) : [];
  if (others.length)
    add(
      p,
      h(
        'select',
        {
          id: 'dlgUse',
          title: 'Talk to opens another conversation',
          onchange: edit((ev) => {
            const t = treeOf(list, ev.target.value);
            if (t) link(being, t.id);
          }),
        },
        h('option', { value: '' }, `“Talk to” opens another conversation…`),
        others.map((t) => h('option', { value: t.id }, t.name)),
      ),
    );
  if (!being)
    add(p, note('A being on any stage can open a tree: click it, then Dialogue — or Make it clickable, and pick the conversation for an action.'));
}

/* ---------- one tree ---------- */
function oneTree(kit, list, tree) {
  const { p, c, d, S, code, head, note, label, toggle, edit, view } = kit;
  const save =
    (fn) =>
    (...a) => {
      fn(...a);
      saveTrees();
      c.redraw();
    };
  const sp = d.entities.find((e) => e.id === tree.speaker),
    beings = d.entities.filter((e) => e.id !== d.heroId && !e.tie && isBeing(e)),
    reading = G.step.dlgTry && G.step.dlgTry.tree === tree.id ? G.step.dlgTry : null;
  head(tree.name, 'Each card is a line it says. Every answer leads to another line, or ends the conversation.');
  add(
    p,
    routeCard(kit, tree),
    h('input', {
      id: 'dlgName',
      maxlength: 40,
      value: tree.name,
      placeholder: 'Name of this conversation (only you see it)',
      oninput: (ev) => {
        tree.name = ev.target.value;
        saveTrees();
      },
    }),
    /* who says it */
    h(
      'div',
      { class: 'row', id: 'dlgWho' },
      sp && glyphNode(code, sp.asset, 'mini'),
      h(
        'select',
        { id: 'dlgSpeaker', class: 'grow', title: 'Who says it', onchange: save((ev) => (tree.speaker = ev.target.value)) },
        h('option', { value: '' }, tree.speaker && !sp ? 'Spoken by a being on another stage' : 'Spoken by nobody in particular'),
        beings.map((e) => h('option', { value: e.id, selected: e.id === tree.speaker ? '' : null }, `Spoken by ${nameOf(e)}`)),
      ),
    ),
    sp &&
      toggle({
        id: 'dlgTalkTo',
        on: treeOfThing(sp, TALK) === tree.id,
        yes: `“Talk to” ${short(nameOf(sp), 18)} opens it ✓`,
        no: `Let “Talk to” ${short(nameOf(sp), 18)} open it`,
        title: `${S.names.player} clicks it, picks Talk to — and the conversation begins (close enough, like any clickable thing)`,
        onclick: edit(() => (treeOfThing(sp, TALK) === tree.id ? unlink(sp, tree.id) : link(sp, tree.id))),
      }),
    h(
      'div',
      { class: 'row' },
      reading
        ? h('button', { id: 'dlgTry', class: 'grow on', onclick: view(() => stopTry()) }, '■ Stop reading')
        : h('button', { id: 'dlgTry', class: 'grow', onclick: view(() => tryTree(tree.id)) }, '▶ Test-read'),
    ),
    label(`${tree.nodes.length} line${tree.nodes.length === 1 ? '' : 's'} — click one to change it`),
    h(
      'div',
      { class: 'col', id: 'dlgNodes' },
      tree.nodes.map((n, i) => nodeCard(kit, tree, n, i, save, reading)),
    ),
    h(
      'button',
      {
        id: 'dlgAddLine',
        onclick: save(() => {
          if (tree.nodes.length >= MAX_NODES) return c.toast(`A conversation holds ${MAX_NODES} lines`);
          const n = newNode();
          tree.nodes.push(n);
          G.step.dlgNode = n.id;
        }),
      },
      '＋ Line',
    ),
    note(
      `${S.names.player} sees the lines and answers, never your notes. After a line without answers they can only leave — or, where you allow it, answer in their own words.`,
    ),
    h(
      'div',
      { class: 'row' },
      h(
        'button',
        {
          class: 'grow',
          onclick: view(() => {
            G.step.dlg = '';
            stopTry();
          }),
        },
        'All dialogue trees',
      ),
      h(
        'button',
        {
          class: 'danger',
          id: 'dlgDelete',
          onclick: async () => {
            if (!(await ask(`Delete “${tree.name}”? Every line and answer in it goes.`, { yes: 'Delete', danger: true }))) return;
            list.splice(list.indexOf(tree), 1);
            saveTrees(true);
            edit(() => {
              for (const e of d.entities) unlink(e, tree.id);
              if (d.talk && d.talk.tree === tree.id) d.talk = null;
              G.step.dlg = '';
              stopTry();
            })();
          },
        },
        'Delete',
      ),
    ),
  );
}

/** One line of the tree: closed, its words and how many answers; open, everything about it. */
function nodeCard(kit, tree, n, i, save, reading) {
  const { c, d, S, toggle } = kit;
  const opened = G.step.dlgNode === n.id,
    start = tree.start === n.id,
    move = (by) =>
      save(() => {
        const j = i + by;
        if (j < 0 || j >= tree.nodes.length) return;
        tree.nodes.splice(i, 1);
        tree.nodes.splice(j, 0, n);
      });
  const head = h(
    'div',
    { class: 'dlgnodehead' },
    h('span', { class: 'dlgtag' }, start ? `${i + 1} · Start` : String(i + 1)),
    h(
      'button',
      { class: 'grow', 'data-open': n.id, onclick: kit.view(() => (G.step.dlgNode = opened ? '' : n.id)) },
      h('span', { class: 'dlgpreview' }, n.line ? `“${n.line}”` : '(nothing said yet)'),
      h(
        'span',
        { class: 'dlgsub' },
        `${n.answers.length} answer${n.answers.length === 1 ? '' : 's'}${n.free ? ' + own words' : ''}${n.note ? ' · note' : ''}`,
      ),
    ),
    h('button', { title: 'Move up', 'aria-label': 'Move up', disabled: i === 0, onclick: move(-1) }, '▲'),
    h('button', { title: 'Move down', 'aria-label': 'Move down', disabled: i === tree.nodes.length - 1, onclick: move(1) }, '▼'),
  );
  const cls = 'dlgnode' + (start ? ' start' : '') + (opened ? ' open' : '') + (reading && reading.node === n.id ? ' trying' : '');
  if (!opened) return h('div', { class: cls, 'data-node': n.id }, head);
  return h(
    'div',
    { class: cls, 'data-node': n.id },
    head,
    h(
      'textarea',
      {
        id: 'dlgLine',
        rows: 2,
        maxlength: LINE_LEN,
        placeholder: 'What it says…',
        oninput: (ev) => {
          n.line = ev.target.value.replace(/\n/g, ' ');
          saveTrees();
        },
      },
      n.line,
    ),
    n.answers.map((a, k) =>
      h(
        'div',
        { class: 'dlganswer', 'data-answer': a.id },
        h('input', {
          maxlength: ANSWER_LEN,
          placeholder: `What ${S.names.player} may say`,
          value: a.text,
          oninput: (ev) => {
            a.text = ev.target.value;
            saveTrees();
          },
        }),
        h(
          'div',
          { class: 'dlgans-tools' },
          h(
            'button',
            {
              title: 'Move up',
              'aria-label': 'Move up',
              disabled: k === 0,
              onclick: save(() => n.answers.splice(k - 1, 0, n.answers.splice(k, 1)[0])),
            },
            '▲',
          ),
          h('button', { title: 'Remove this answer', 'aria-label': 'Remove this answer', onclick: save(() => n.answers.splice(k, 1)) }, '✕'),
        ),
        h(
          'select',
          {
            'data-leads': a.id,
            title: 'Where it leads',
            onchange: save((ev) => {
              if (ev.target.value !== '+') return void (a.to = ev.target.value);
              if (tree.nodes.length >= MAX_NODES) return c.toast(`A conversation holds ${MAX_NODES} lines`);
              const m = newNode();
              tree.nodes.push(m);
              a.to = m.id;
              G.step.dlgNode = m.id;
            }),
          },
          h('option', { value: END, selected: a.to === END ? '' : null }, '→ and the conversation ends'),
          tree.nodes.map((x, j) =>
            h(
              'option',
              { value: x.id, selected: a.to === x.id ? '' : null },
              `→ ${j + 1}: ${x.line ? short(x.line, 40) : '(nothing said yet)'}${x === n ? ' (again)' : ''}`,
            ),
          ),
          h('option', { value: '+' }, '→ ＋ a new line'),
        ),
        varRow(kit, a, 'need', save),
        varRow(kit, a, 'set', save),
      ),
    ),
    h(
      'div',
      { class: 'row' },
      h(
        'button',
        { id: 'dlgAddAnswer', class: 'grow', disabled: n.answers.length >= MAX_ANSWERS, onclick: save(() => n.answers.push(newAnswer())) },
        n.answers.length >= MAX_ANSWERS ? `${MAX_ANSWERS} answers at most` : '＋ Answer',
      ),
      toggle({
        id: 'dlgFree',
        grow: true,
        on: n.free,
        yes: 'Own words allowed ✓',
        no: 'Own words: no',
        title: `${S.names.player} may also answer in their own words — that is their action for the turn, and you decide where it leads`,
        onclick: save(() => (n.free = !n.free)),
      }),
    ),
    h('input', {
      class: 'dlgnote',
      maxlength: 200,
      placeholder: 'Your note (only you see it)',
      value: n.note,
      oninput: (ev) => {
        n.note = ev.target.value;
        saveTrees();
      },
    }),
    h(
      'div',
      { class: 'row' },
      !start && h('button', { id: 'dlgStart', class: 'grow', onclick: save(() => (tree.start = n.id)) }, 'Start here'),
      h('button', { class: 'grow', onclick: kit.view(() => tryTree(tree.id, n.id)) }, '▶ Read from here'),
      tree.nodes.length > 1 &&
        h(
          'button',
          {
            class: 'danger',
            onclick: save(() => {
              tree.nodes = tree.nodes.filter((x) => x !== n);
              for (const x of tree.nodes) for (const a of x.answers) if (a.to === n.id) a.to = END; // what led here ends now
              if (tree.start === n.id) tree.start = tree.nodes[0].id;
              if (d.talk && d.talk.tree === tree.id && d.talk.node === n.id) d.talk = null;
              G.step.dlgNode = '';
            }),
          },
          'Remove line',
        ),
    ),
  );
}

/** An answer's condition (need) or change (set) on one of the campaign's variables — only when it has some. */
function varRow(kit, a, key, save) {
  const defs = (kit.S.camp && kit.S.camp.vars) || [];
  if (!defs.length) return null;
  const ref = a[key],
    d = ref && defs.find((x) => x.id === ref.v),
    need = key === 'need',
    what = (x) =>
      need ? `Only if ${x.name} ${x.kind === 'num' ? 'is at least' : 'is'}…` : `Then ${x.name} ${x.kind === 'num' ? 'changes by' : 'becomes'}…`;
  const value = !d
    ? null
    : d.kind === 'flag'
      ? h(
          'select',
          { [`data-${key}-val`]: a.id, onchange: save((ev) => (ref.val = ev.target.value === 'yes')) },
          h('option', { value: 'yes', selected: ref.val === true ? '' : null }, 'yes'),
          h('option', { value: 'no', selected: ref.val !== true ? '' : null }, 'no'),
        )
      : h('input', {
          [`data-${key}-val`]: a.id,
          type: d.kind === 'num' ? 'number' : 'text',
          maxlength: 60,
          value: String(ref.val ?? ''),
          oninput: (ev) => {
            ref.val = d.kind === 'num' ? Math.round(Number(ev.target.value)) || 0 : ev.target.value;
            saveTrees();
          },
        });
  return h(
    'div',
    { class: 'dlgvar' },
    h(
      'select',
      {
        [`data-${key}`]: a.id,
        title: need ? 'Offered only while a variable holds' : 'Choosing it changes a variable',
        onchange: save((ev) => {
          const x = defs.find((y) => y.id === ev.target.value);
          if (x) a[key] = { v: x.id, val: x.kind === 'num' ? 1 : x.kind === 'flag' ? true : '' };
          else delete a[key];
        }),
      },
      h('option', { value: '' }, need ? 'Offered always' : 'Changes nothing'),
      defs.map((x) => h('option', { value: x.id, selected: d && d.id === x.id ? '' : null }, what(x))),
    ),
    value,
  );
}

/* ---------- the conversation going on: the Player's own words, and where they lead ---------- */
function routeCard(kit, tree) {
  const { c, d, S, code, edit, note, label } = kit;
  const t = d.talk;
  if (!t || t.tree !== tree.id) return null;
  const sp = speakerOf(d, tree, t),
    who = sp ? nameOf(sp) : tree.name,
    told = (d.talked || []).filter((r) => r.t === tree.id),
    own = told.find((r) => r.free),
    waiting = !!(own && t.said),
    at = nodeOf(tree, t.node);
  const lead = (id, text) =>
    edit(() => {
      d.talk = { ...t, node: id, said: '' };
      if (!kit.setup) G.log.push(text || `${who} answers`);
    });
  const lines = [];
  for (const r of told) {
    if (r.open) lines.push(h('p', {}, h('b', {}, `${r.who}: `), `“${r.a}”`));
    if (r.q && !r.free) lines.push(h('p', { class: 'hero' }, h('b', {}, `${S.names.player}: `), `“${r.q}”`));
    if (r.a && !r.open) lines.push(h('p', {}, h('b', {}, `${r.who}: `), `“${r.a}”`));
    if (r.free) lines.push(h('p', { class: 'hero own' }, h('b', {}, `${S.names.player}, in their own words: `), `“${r.q}”`));
  }
  if (!told.length && at) lines.push(h('p', {}, h('b', {}, `${who}: `), `“${at.line}”`));
  /* a conversation going on from an earlier turn: it starts with the line the Player heard when their turn began */
  const was = S.before && S.before.talk && S.before.talk.tree === tree.id && nodeOf(tree, S.before.talk.node);
  if (told.length && !told[0].open && was && was.line) lines.unshift(h('p', {}, h('b', {}, `${who}: `), `“${was.line}”`));
  const routes = h(
    'div',
    { class: 'dlgroutes', id: 'dlgRoutes' },
    tree.nodes.map((n, j) =>
      h(
        'button',
        { 'data-route': n.id, class: !waiting && t.node === n.id ? 'on' : '', onclick: lead(n.id) },
        `${j + 1}: ${n.line ? short(n.line, 46) : '(nothing said yet)'}`,
      ),
    ),
  );
  /* what is typed here, and the tick, are kept with the screen: drawn again (a drag on the stage, Undo), they stay */
  const newLine = h(
      'textarea',
      {
        id: 'dlgNewLine',
        rows: 2,
        maxlength: LINE_LEN,
        placeholder: `What ${who} says to that…`,
        oninput: (ev) => (G.step.dlgNewLine = ev.target.value),
      },
      G.step.dlgNewLine || '',
    ),
    keep = h('input', { type: 'checkbox', id: 'dlgKeep', checked: G.step.dlgKeep !== false, onchange: (ev) => (G.step.dlgKeep = ev.target.checked) });
  const useNew = () => {
    const line = newLine.value.trim().replace(/\n/g, ' ');
    if (!line) return c.toast(`Write what ${who} says first`);
    if (tree.nodes.length >= MAX_NODES) return c.toast(`A conversation holds ${MAX_NODES} lines`);
    const from = at || nodeOf(tree, tree.start),
      n = newNode({ line, free: from ? from.free : true, answers: from ? from.answers.map((a) => ({ ...a, id: uid() })) : [] }); // it goes on as before
    tree.nodes.push(n);
    if (keep.checked && own && from && from.answers.length < MAX_ANSWERS)
      from.answers.push(newAnswer({ text: own.q.slice(0, ANSWER_LEN), to: n.id }));
    saveTrees();
    G.step.dlgNewLine = '';
    lead(n.id, `${who} answers`)();
  };
  return h(
    'div',
    { class: 'card ask dlgroute', id: 'dlgRoute' },
    h('h3', {}, waiting ? `${S.names.player} answers ${who} in their own words` : `${S.names.player} is talking with ${who}`),
    lines.length && h('div', { class: 'dlglog' }, lines),
    waiting && at && at.note && note(`Your note on that line: ${at.note}`),
    waiting
      ? label('Where does it lead? Pick the line they hear next:')
      : at && label(`When your turn ends, ${S.names.player} goes on at line ${tree.nodes.indexOf(at) + 1}. Lead elsewhere:`),
    routes,
    !waiting &&
      at &&
      h(
        'textarea',
        {
          id: 'dlgQuick',
          rows: 2,
          maxlength: LINE_LEN,
          title: 'Change what they hear',
          oninput: (ev) => {
            at.line = ev.target.value.replace(/\n/g, ' ');
            saveTrees();
          },
        },
        at.line,
      ),
    !waiting && at && note('Change the line here before they hear it — the tree keeps the change.'),
    label('Or write a new line on the spot:'),
    newLine,
    own && h('label', { class: 'row' }, keep, h('span', {}, `Keep “${short(own.q, 30)}” as an answer to choose next time`)),
    h(
      'div',
      { class: 'row' },
      h('button', { id: 'dlgUseNew', class: 'primary grow', onclick: useNew }, '✓ They hear this'),
      h(
        'button',
        {
          id: 'dlgEnd',
          class: 'grow',
          onclick: edit(() => {
            d.talk = null;
            if (!kit.setup) G.log.push(`The conversation with ${who} ends`);
          }),
        },
        'End the conversation',
      ),
    ),
    waiting && note(`If you decide nothing, ${S.names.player} hears line ${at ? tree.nodes.indexOf(at) + 1 : 1} again.`),
    sp && h('small', { class: 'dim' }, glyphNode(code, sp.asset, 'mini'), ` ${who} is on this stage.`),
  );
}
