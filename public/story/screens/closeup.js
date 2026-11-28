/* The Director's close-ups: pictures to investigate. Make one, put things and hot spots on it, show it to the
 * Player — and change it as they act in it (take the ketchup out: it is gone from the fridge for good). */
import { h, add } from '../../core/dom.js';
import { assetUrl } from '../../core/catalog.js';
import { CLOSEUP_VERBS } from '../../shared/closeups.js';
import { pointText } from '../../shared/scene-model.js';
import { G } from '../guided.js';

export function screenCloseup(kit) {
  const { p, c, d, S, code, head, done, searchGrid } = kit;
  const list = c.closeups(),
    cu = list.find((x) => x.id === G.cu);
  const save = () => {
    c.saveCloseups();
    c.rebuild();
  };
  /* ---- all close-ups ---- */
  if (!cu) {
    head('Close-ups', 'Pictures the Player can investigate: a picture, things on it, hot spots to click. Every change stays.');
    add(
      p,
      h(
        'button',
        {
          id: 'cuNew',
          class: 'primary',
          onclick: () => {
            const x = { id: c.rid(), name: `Close-up ${list.length + 1}`, image: '', verbs: [...CLOSEUP_VERBS], things: [], spots: [] };
            list.push(x);
            G.cu = x.id;
            G.cuSel = '';
            save();
          },
        },
        '+ New close-up',
      ),
      list.length
        ? h(
            'div',
            { class: 'col', id: 'cuList' },
            list.map((x) =>
              h(
                'button',
                {
                  class: 'mapdoc' + (d.inspect && d.inspect.id === x.id ? ' on' : ''),
                  onclick: () => {
                    G.cu = x.id;
                    G.cuSel = '';
                    c.rebuild();
                  },
                },
                h('i', { style: x.image ? `background:url("${assetUrl(code, x.image)}") center/cover` : 'background:#000' }),
                h('span', {}, h('b', {}, x.name), h('small', {}, `${x.spots.length} hot spots · ${x.things.length} things`)),
              ),
            ),
          )
        : h(
            'p',
            { class: 'dim small' },
            'None yet. A close-up is, for example, what is inside the fridge: a picture with the ketchup and the mustard on it, each something to look at or to take.',
          ),
    );
    return;
  }

  /* ---- one close-up ---- */
  const sel = cu.spots.find((x) => x.id === G.cuSel) || cu.things.find((x) => x.id === G.cuSel) || null,
    isSpot = sel && cu.spots.includes(sel),
    showing = d.inspect && d.inspect.id === cu.id;
  head(cu.name, 'Drag things and hot spots on the picture; drag the corner of a hot spot to size it.');
  const pt = d.point && d.point.cu === cu.id ? d.point : null;
  add(
    p,
    pt &&
      h(
        'div',
        { class: 'card told' },
        h('b', {}, `${S.names.player}: ${pointText(d)}`),
        h(
          'p',
          { class: 'dim small' },
          'Answer it here: change the picture, give them what they took, or say what happens. Then end your turn — they stay in the picture until they press Exit.',
        ),
      ),
    h('input', {
      id: 'cuName',
      maxlength: 40,
      value: cu.name,
      oninput: (ev) => {
        cu.name = ev.target.value;
        c.saveCloseups();
      },
    }),
    h('b', { class: 'actlab' }, 'Picture'),
    h(
      'div',
      { class: 'grid', id: 'cuPics' },
      h(
        'button',
        {
          class: 'cublack' + (cu.image ? '' : ' on'),
          onclick: () => {
            cu.image = '';
            save();
          },
        },
        'Black',
      ),
      S.assets
        .filter((a) => !a.part)
        .map((a) =>
          h(
            'button',
            {
              class: cu.image === 'c:' + a.id ? 'on' : '',
              title: a.name,
              onclick: () => {
                cu.image = 'c:' + a.id;
                save();
              },
            },
            h('img', { src: assetUrl(code, 'c:' + a.id), alt: a.name, class: 'ownimg' }),
          ),
        ),
    ),
    c.maker('backdrop', (id) => {
      cu.image = 'c:' + id;
      save();
    }),
    h(
      'div',
      { class: 'row' },
      h(
        'button',
        {
          id: 'cuAddSpot',
          class: 'grow',
          onclick: () => {
            const s = { id: c.rid(), x: 0.38, y: 0.38, w: 0.22, h: 0.22, name: '' };
            cu.spots.push(s);
            G.cuSel = s.id;
            save();
          },
        },
        '+ Hot spot',
      ),
      h(
        'button',
        {
          id: 'cuAddThing',
          class: 'grow' + (G.cuAdding ? ' on' : ''),
          onclick: () => {
            G.cuAdding = !G.cuAdding;
            c.rebuild();
          },
        },
        '+ Thing on the picture',
      ),
    ),
    G.cuAdding &&
      searchGrid((i) => {
        const t = { id: c.rid(), asset: i.asset, x: 0.5, y: 0.7, scale: 2, name: '', hidden: false };
        cu.things.push(t);
        G.cuSel = t.id;
        G.cuAdding = false;
        save();
      }, 'Search: ketchup, bottle, jar, key…'),
    /* the picked spot or thing */
    sel &&
      h(
        'div',
        { class: 'card', id: 'cuSel' },
        h('h3', {}, isSpot ? 'Hot spot' : 'Thing on the picture'),
        h('input', {
          id: 'cuSelName',
          maxlength: 40,
          placeholder: isSpot ? 'What it is, e.g. “Ketchup”' : 'Its name (unnamed, it cannot be clicked)',
          value: sel.name,
          oninput: (ev) => {
            sel.name = ev.target.value;
            c.saveCloseups();
          },
        }),
        !isSpot &&
          h(
            'div',
            { class: 'row' },
            h('span', { class: 'dim small grow' }, 'Size'),
            h('button', { id: 'cuSmaller', onclick: () => ((sel.scale = Math.max(0.5, Math.round((sel.scale - 0.25) * 100) / 100)), save()) }, '−'),
            h('span', { class: 'attrval' }, `${sel.scale}×`),
            h('button', { id: 'cuBigger', onclick: () => ((sel.scale = Math.min(8, Math.round((sel.scale + 0.25) * 100) / 100)), save()) }, '+'),
            h(
              'button',
              {
                id: 'cuVisible',
                class: sel.hidden ? 'on' : '',
                onclick: () => {
                  sel.hidden = !sel.hidden;
                  save();
                },
              },
              sel.hidden ? 'Invisible to the Player' : 'Visible',
            ),
          ),
        h(
          'div',
          { class: 'row' },
          !isSpot &&
            h(
              'button',
              {
                id: 'cuGive',
                class: 'grow primary',
                title: `It goes into ${S.names.player}’s inventory, and it is gone from the picture`,
                onclick: () => {
                  if (d.sheet.inv.length >= 24) return c.toast('The inventory is full');
                  d.sheet.inv.push({ id: c.rid(), asset: sel.asset, name: sel.name || c.label(sel.asset), weapon: null, eq: '' });
                  cu.things = cu.things.filter((x) => x !== sel);
                  G.cuSel = '';
                  G.log.push(`${S.names.player} takes ${sel.name || c.label(sel.asset)}`);
                  c.changedQuiet();
                  save();
                },
              },
              `Give to ${S.names.player}`,
            ),
          h(
            'button',
            {
              class: 'danger',
              onclick: () => {
                if (isSpot) cu.spots = cu.spots.filter((x) => x !== sel);
                else cu.things = cu.things.filter((x) => x !== sel);
                G.cuSel = '';
                save();
              },
            },
            'Remove',
          ),
        ),
      ),
    /* what the Player may do in it */
    h('b', { class: 'actlab' }, `What ${S.names.player} may do in it`),
    h(
      'div',
      { class: 'chips wrap', id: 'cuVerbs' },
      CLOSEUP_VERBS.map((v) =>
        h(
          'button',
          {
            'data-verb': v,
            class: cu.verbs.includes(v) ? 'on' : '',
            onclick: () => {
              cu.verbs = cu.verbs.includes(v) ? cu.verbs.filter((x) => x !== v) : CLOSEUP_VERBS.filter((x) => x === v || cu.verbs.includes(x));
              save();
            },
          },
          v,
        ),
      ),
    ),
    /* show it */
    h(
      'div',
      { class: 'card', id: 'cuShow' },
      h('h3', {}, showing ? `${S.names.player} is looking at it` : `Show it to ${S.names.player}`),
      h(
        'div',
        { class: 'row' },
        h(
          'button',
          { id: 'cuBlack', class: 'grow' + ((G.cuOver || (d.inspect && d.inspect.over)) !== 'stage' ? ' on' : ''), onclick: () => setOver('black') },
          'On black',
        ),
        h(
          'button',
          { id: 'cuOver', class: 'grow' + ((G.cuOver || (d.inspect && d.inspect.over)) === 'stage' ? ' on' : ''), onclick: () => setOver('stage') },
          'Over the stage',
        ),
      ),
      h('textarea', {
        id: 'cuNarr',
        rows: 2,
        maxlength: 400,
        placeholder: 'Narration when it opens (optional)',
        value: showing ? d.inspect.narr : G.cuNarr || '',
        oninput: (ev) => {
          if (showing) d.inspect.narr = ev.target.value;
          else G.cuNarr = ev.target.value;
          c.changedQuiet();
        },
      }),
      showing
        ? h(
            'button',
            {
              id: 'cuStop',
              onclick: () => {
                d.inspect = null;
                c.changedQuiet();
                c.rebuild();
              },
            },
            'Close it for the Player',
          )
        : h(
            'button',
            {
              id: 'cuShowBtn',
              class: 'primary',
              onclick: () => {
                d.inspect = { id: cu.id, over: G.cuOver || 'black', narr: G.cuNarr || '' };
                done(`${S.names.player} looks at ${cu.name}`);
              },
            },
            `Show it to ${S.names.player}`,
          ),
      h(
        'p',
        { class: 'dim small' },
        `${S.names.player} clicks hot spots and named things; each action comes to you, the picture stays open until they press Exit. A clickable thing can also open it by itself (its actions).`,
      ),
    ),
    h(
      'div',
      { class: 'row' },
      h(
        'button',
        {
          class: 'grow',
          onclick: () => {
            G.cu = '';
            G.cuSel = '';
            c.rebuild();
          },
        },
        'All close-ups',
      ),
      h(
        'button',
        {
          class: 'danger',
          onclick: () => {
            if (!confirm(`Delete “${cu.name}”?`)) return;
            list.splice(list.indexOf(cu), 1);
            if (d.inspect && d.inspect.id === cu.id) d.inspect = null;
            G.cu = '';
            save();
          },
        },
        'Delete',
      ),
    ),
  );
  function setOver(v) {
    G.cuOver = v;
    if (showing) d.inspect.over = v;
    c.changedQuiet();
    c.rebuild();
  }
}
