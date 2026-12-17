/* A selected character or thing: all its tools in one place. Its other screens (moving it, fighting, being
 * clicked, tied, standing somewhere) open from here. */
import { isDoll, dollDataUrl } from '../../../core/dolls.js';
import { PIXEL, pixelInfo, picturesOf, OWN } from '../../../core/catalog.js';
import { h, add } from '../../../core/dom.js';
import { FX, EMOTES, LIGHTS } from '../../../shared/options.js';
import { G } from '../../guided.js';
import { shineSelect } from '../scene/mood.js';
import { openSpriteEditor } from '../../../build/spriteed.js';
import { openTinker } from '../../../build/tinker.js';
import { isBeing } from './fight.js';
import { treeOfThing } from '../../../shared/dialogue.js';

export function screenThing(kit) {
  const { p, c, d, S, sel, lab, Lab, title, enter, done, head, doneBtn, lookRow, sayInput, pickSel, edit, field, toggle, seg, note } = kit;
  if (!sel) return kit.reroute();
  const isHero = sel.id === d.heroId;
  head(title(sel), 'Drag it on the stage to move it.');
  /* its name: until you type one it has none, and the Player sees and says "this" */
  add(
    p,
    field({
      id: 'thingName',
      placeholder: 'A name (the Player sees it)',
      title: 'Its name, as the Player sees it — without one it is just “this”',
      maxlength: 40,
      value: sel.name,
      set: (v) => {
        sel.name = v;
        const t = p.querySelector('.ghead b');
        if (t) t.textContent = title(sel); // the heading follows the name as it is typed
      },
    }),
  );
  const btn = (label, fn, on) => h('button', { class: on ? 'on' : '', onclick: fn }, label);
  add(
    p,
    sayInput('What does it say? (optional)'),
    lookRow(),
    !sel.tie &&
      seg(
        [
          [-1, 'Behind all'],
          [0, 'By position'],
          [1, 'In front'],
        ],
        sel.layer || 0,
        edit((v) => (sel.layer = v)),
        { attr: 'data-lay', label: 'Layer' },
      ),
    h(
      'div',
      { class: 'row', id: 'lightRow' },
      h(
        'select',
        { class: 'grow', title: 'Light', 'aria-label': 'Light', onchange: edit((ev) => (sel.glow = ev.target.value)) },
        [['', 'No light'], ...LIGHTS].map(([v, l]) => h('option', { value: v, selected: sel.glow === v ? '' : null }, l)),
      ),
      sel.glow && shineSelect(sel.shine || 1, (v) => (sel.shine = v), c),
    ),
    h('div', { class: 'row' }, pickSel(FX, 'fx', 'Effect'), pickSel([['', 'No emote'], ...EMOTES.map((e) => [e, e])], 'emote', 'Emote')),
    viewRow(kit),
    h(
      'div',
      { class: 'thingbtns' },
      isDoll(sel.asset) && btn('Act', () => enter('pose'), !!sel.pose || !!sel.feel),
      isDoll(sel.asset) && btn('Change look', () => c.dollMaker(sel)),
      btn('Move / animate', () => enter('move')),
      !isHero && btn(sel.base ? 'Base point ✓' : 'Base point', () => enter('base'), !!sel.base),
      btn('Edit drawing', () => editDrawing(kit)),
      btn('Tinker with it', () => tinkerWith(kit)),
      btn('Turn into…', () => {
        G.step.q = '';
        enter('swap');
      }),
      btn(
        'Copy',
        edit(() => {
          const k = c.copy(sel); // beside it, on free ground
          if (k) {
            G.sel = k.id;
            c.select(k.id);
          }
        }),
      ),
      btn(
        'Player’s character',
        edit(() => (d.heroId = isHero ? null : sel.id)),
        isHero,
      ),
      !isHero &&
        toggle({
          id: 'visibleToggle',
          on: sel.hidden,
          yes: 'Invisible to the Player',
          no: 'Visible',
          title: 'Invisible: the Player does not see it, cannot click it and is not stopped by it — you see it faintly',
          onclick: edit(() => (sel.hidden = !sel.hidden)),
        }),
      !isHero &&
        toggle({
          id: 'bgToggle',
          on: sel.bg,
          yes: 'Background ✓',
          no: 'Background',
          title: 'Background: only scenery — the Player sees it but cannot click it; a click goes to whatever is behind it',
          onclick: edit(() => (sel.bg = !sel.bg)),
        }),
      pixelInfo(sel.asset).hq > 1 &&
        toggle({
          id: 'fineToggle',
          on: sel.fine,
          yes: 'Fine picture ✓',
          no: 'Fine picture',
          title: 'Fine picture: show it as it was first drawn, with smaller pixels than the rest of the art',
          onclick: edit(() => (sel.fine = !sel.fine)),
        }),
      !isHero &&
        toggle({
          id: 'followToggle',
          on: sel.follow,
          yes: 'Goes along ✓',
          no: 'Goes along with the hero',
          title: 'It travels with the hero from scene to scene and stands beside them when they arrive',
          onclick: edit(() => (sel.follow = !sel.follow)),
        }),
      isHero &&
        h(
          'button',
          { id: 'startToggle', title: 'Where the hero arrives is set on each way into a scene', onclick: () => c.overview('ways') },
          'Where the hero arrives →',
        ),
      !isHero &&
        btn(
          'Solid',
          edit(() => (sel.solid = !sel.solid)),
          sel.solid,
        ),
      !isHero && btn(sel.active ? 'Clickable ✓' : 'Make it clickable', () => enter('active'), !!sel.active),
      !isHero && btn(sel.weapon ? 'Weapon ✓' : 'Weapon', () => enter('fight'), !!sel.weapon),
      !isHero && isBeing(sel) && btn(sel.stats ? 'Battle stats ✓' : 'Battle stats', () => enter('fight'), !!sel.stats),
      !isHero &&
        isBeing(sel) &&
        btn(
          treeOfThing(sel) ? 'Dialogue ✓' : 'Dialogue',
          () => {
            G.step.dlg = treeOfThing(sel); // what it says, and the answers to choose from (screens/dialogue.js)
            enter('dialogue');
          },
          !!treeOfThing(sel),
        ),
      btn(sel.tie ? 'Tied — change' : 'Tie to…', () => enter('tie'), !!sel.tie),
      c.mods().inventory &&
        !isHero &&
        btn(`Give to ${S.names.player}`, () => {
          const l = lab(sel);
          if (c.giveToPlayer(sel)) done(`${S.names.player} gets ${l}`);
        }),
      btn('Remove', () => {
        const l = Lab(sel);
        c.removeEntity(sel);
        done(`${l} disappears`);
      }),
    ),
    sel.solid && note('Solid: the Player’s hero cannot walk through it.'),
    sel.hidden && note('Invisible: the Player does not see it and cannot touch it. You see it faintly.'),
    sel.fine &&
      pixelInfo(sel.asset).hq > 1 &&
      note('Fine picture: it is shown as it was first drawn, finer than the rest of the art (switch it off for even pixels).'),
    sel.bg &&
      note(
        'Background: the Player sees it but cannot click it, point at it or pick it — a click goes to whatever is behind it.' +
          (sel.active ? ' Its actions are not offered while it is background.' : ''),
      ),
    isHero &&
      note(
        'Where the hero arrives depends on the way they come in: each way into a scene has its own arrival point (Campaign overview → Ways between scenes, or an exit’s screen).',
      ),
    !isHero && sel.follow && note('Goes along with the hero: it travels with them from scene to scene and arrives beside them.'),
    doneBtn(''),
  );
}

/** A library thing has three pictures: as drawn, turned a quarter, and after someone used it. */
function viewRow(kit) {
  const { sel, edit, segButtons } = kit;
  const all = picturesOf(kit.code, sel.asset),
    has = all ? all.pics : {};
  if (!all && !isDoll(sel.asset)) return null; // not a picture: nothing to turn
  const names = all && all.base === 'side' ? ['Side', 'Front'] : ['Front', 'Side'],
    creature = pixelInfo(sel.asset).group === 'char'; // a being's other picture shows it roused: jaws open, eyes lit
  /* every picture and every paper doll can be turned to look north, away from us: its back */
  const ways = [['drawn', names[0]], ...(has.side ? [['side', names[1]]] : []), ['back', 'Back'], ...(has.down ? [['down', 'Fallen']] : [])]; // fallen: lying on the floor
  return h(
    'div',
    { class: 'row', id: 'viewRow' },
    h('span', { class: 'dim small' }, 'View'),
    segButtons(
      ways,
      sel.view === 'back' || (sel.view === 'side' && has.side) || (sel.view === 'down' && has.down) ? sel.view : 'drawn',
      edit((v) => (sel.view = v === 'drawn' ? '' : v)),
      { attr: 'data-view' },
    ),
    (has.used || has.sideUsed) &&
      h(
        'button',
        { 'data-view': 'used', class: 'grow' + (sel.used ? ' on' : ''), onclick: edit(() => (sel.used = !sel.used)) },
        (creature ? 'Roused' : 'Used') + (sel.used ? ' ✓' : ''),
      ),
  );
}

/**
 * Open all the pictures of this thing in the sprite editor. A library thing is saved as a campaign sprite (or
 * alters the asset for good); one of my own objects is changed; a paper doll becomes a fixed picture.
 */
async function editDrawing(kit) {
  const { sel, title, edit } = kit;
  const swap = edit((id) => {
    sel.asset = 'c:' + id;
    sel.pose = null;
  });
  const mine = sel.asset.startsWith('c:') && [...OWN.values()].find((o) => o.in && o.in[kit.code] === sel.asset.slice(2));
  if (mine) return openSpriteEditor({ edit: mine, onSave: swap });
  if (isDoll(sel.asset)) return openSpriteEditor({ from: { name: title(sel), urls: { '': await dollDataUrl(sel.asset, sel.feel) } }, onSave: swap });
  const all = picturesOf(kit.code, sel.asset, sel.fine),
    urls = Object.fromEntries(Object.entries(all.pics).map(([k, pic]) => [k, pic.url]));
  const slug = sel.asset.startsWith('p:') ? sel.asset.slice(2) : '',
    cat = slug && PIXEL.find((x) => x.items.some((i) => i.asset === sel.asset));
  openSpriteEditor({ from: { name: title(sel), slug, cat: cat ? cat.id : 'own', base: all.base, res: all.res, urls }, onSave: swap });
}
/** Tinker together, starting from this thing: what is put together takes its place on the stage. A thing that was
 * tinkered together on this device is opened as it was left, piece by piece. */
async function tinkerWith(kit) {
  const { sel, title, edit } = kit;
  const swap = edit((id) => {
    sel.asset = 'c:' + id;
    sel.pose = null;
  });
  const mine = sel.asset.startsWith('c:') && [...OWN.values()].find((o) => o.in && o.in[kit.code] === sel.asset.slice(2));
  if (mine && mine.tinker) return openTinker({ edit: mine, onSave: swap });
  if (isDoll(sel.asset)) return openTinker({ from: [{ name: title(sel), src: await dollDataUrl(sel.asset, sel.feel), res: 1 }], onSave: swap });
  const all = picturesOf(kit.code, sel.asset, true); // the fine picture, if it has one: the table keeps its shape best
  if (!all) return kit.c.toast('This one is not a picture: there is nothing to tinker with');
  openTinker({ from: [{ name: title(sel), src: all.pics[''].url, res: all.res }], onSave: swap });
}
