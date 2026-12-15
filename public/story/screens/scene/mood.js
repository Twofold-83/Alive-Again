/* How the place feels in this step: light and dark, weather, music, a title card, a moment with a sound — and
 * going somewhere else (a scene from the map, an exit, a surprise scene). */
import { SFX, SFX_GROUPS, MOODS } from '../../../core/audio.js';
import { h, add } from '../../../core/dom.js';
import { BURSTS, WEATHER, LIGHTS, DARKNESS, SHINE } from '../../../shared/options.js';
import { PAPERS, MAX_LETTER } from '../../../shared/scene-schema.js';
import { freeSpot } from '../../../shared/scene-model.js';
import { short } from '../../guided.js';
import { newExit } from '../exit.js';
import { cls } from '../ui.js';

/** A heading between the options of a menu: one row across the whole grid. */
export const section = (text) => h('small', { class: 'dim grp gsec' }, text);

/* ================= the Mood menu ================= */
export function screenScene(kit) {
  const { p, c, d, S, enter, done, head, opt } = kit;
  head('Mood', 'Light and dark, weather, music: how the place feels.');
  add(
    p,
    h(
      'div',
      { class: 'gopts' },
      section('How the place feels'),
      opt(
        'light-bulb',
        'Light and dark',
        d.dark ? DARKNESS[d.dark][1] + ', ' + d.entities.filter((e) => e.glow).length + ' lights' : 'A dark room, lamps, fire, neon',
        () => enter('scene:light'),
      ),
      /* each says how it stands now, as Light and dark does */
      opt('rain-cloud', 'The weather', d.weather ? (WEATHER.find((w) => w[0] === d.weather) || [0, d.weather])[1] : 'Clear — rain, fog, snow…', () =>
        enter('scene:weather'),
      ),
      opt('music-note', 'The music', `Playing: ${(MOODS.find((m) => m.id === d.mood) || MOODS[0]).name}`, () => enter('scene:music')),
      opt('book-red', 'A title card', d.card ? `“${short(d.card, 30)}”` : 'None — “Chapter 2”, “Later that night”', () => enter('scene:card')),
      opt('letter', 'A letter', d.letter ? `“${short(d.letter.text, 30)}”` : 'None — a note, a telegram, a page written before their eyes', () =>
        enter('scene:letter'),
      ),
      S.camp &&
        S.mode !== 'prep' &&
        opt(
          'hourglass',
          'Ending',
          d.ending ? `The story ends on “${endingName(S, d.ending)}”` : 'End the story on one of your endings',
          () => enter('scene:ending'),
          !!d.ending,
        ),
      section('Somewhere else'),
      opt('map', 'Go to a scene from the map', `${(S.scenes || []).length} on the map`, () => enter('scene:prepared')),
      S.rules.type === 'adventure' && opt('door', 'Add an exit', 'A way out to another prepared scene', () => newExit(kit)),
      opt('dice', 'A surprise scene', 'A ready-made place and cast', async () => {
        if (await c.randomScene()) done('A whole new scene');
      }),
      section('Stuck?'),
      opt('thought-bubble', 'Give me an idea', 'A random story twist', () => c.idea()),
    ),
  );
}

export function screenScenePrepared(kit) {
  const { p, c, S, done, head } = kit;
  head('Go to a scene from the map', 'It replaces the place, the level and everything on stage except the hero.');
  const list = S.scenes || [];
  add(
    p,
    list.length
      ? h(
          'div',
          { class: 'col' },
          list.map((sc) =>
            h(
              'button',
              {
                class: 'prep',
                onclick: () => {
                  c.useScene(sc);
                  done(`The scene changes to “${sc.name}”`);
                },
              },
              h('b', {}, sc.name),
              h('small', { class: 'dim' }, `${sc.scene.entities.length - 1} things${sc.scene.level ? ' · has a level' : ''}`),
            ),
          ),
        )
      : h('p', { class: 'dim' }, 'The map is empty. Build a room on the stage and keep it on the map first.'),
    h('button', { onclick: () => c.map() }, 'Open the map'),
  );
}

/* ================= light and dark: how dark the place is, and what shines in it ================= */
/** What a new light source looks like on the stage, where a bare bulb would be wrong. */
const LIGHT_THING = {
  candle: 'candle-stub',
  fire: 'campfire',
  torch: 'campfire',
  ember: 'campfire',
  hellfire: 'campfire',
  screen: 'monitor-text',
  tv: 'monitor-text',
  moon: 'window-frame-dark',
  day: 'window-frame-dark',
  dawn: 'window-frame-dark',
};
/** How strongly a light shines: a select of the SHINE levels. `now` null means "they differ". */
export function shineSelect(now, set, c) {
  return h(
    'select',
    {
      class: 'shine',
      title: 'How strongly it shines',
      'aria-label': 'How strongly it shines',
      onchange: (ev) => {
        set(Number(ev.target.value));
        c.rebuild();
      },
    },
    now == null && h('option', { value: '1', selected: '' }, 'Mixed'),
    SHINE.map(([v, label]) => h('option', { value: v, selected: now === v ? '' : null }, label)),
  );
}
export function screenSceneLight(kit) {
  const { p, c, d, head, title, doneBtn, edit, seg, label } = kit;
  head('Light and dark', 'Darken the place, then put light sources into it. Any thing can shine: press it on the stage and choose its light.');
  const lit = d.entities.filter((e) => e.glow);
  add(
    p,
    label('How dark is it?'),
    seg(
      DARKNESS.map(([n, text]) => [n, text]),
      d.dark || 0,
      edit((n) => (d.dark = n)),
      { attr: 'data-dark', id: 'darkRow' },
    ),
    label('Add a light source'),
    h(
      'div',
      { class: 'lightgrid', id: 'lightGrid' },
      LIGHTS.map(([id, text, col]) =>
        h(
          'button',
          {
            'data-light': id,
            onclick: edit(() => {
              const e = c.addEntity('p:' + (LIGHT_THING[id] || 'lamp-bare-bulb'));
              if (e) {
                e.glow = id;
                Object.assign(e, freeSpot(d));
              }
            }),
          },
          h('i', { style: `background:${col};box-shadow:0 0 10px 3px ${col}` }),
          h('span', {}, text),
        ),
      ),
    ),
    lit.length > 0 && label('Shining now (drag them on the stage)'),
    lit.length > 1 &&
      h(
        'div',
        { class: 'row shinerow', id: 'shineAll' },
        h('span', { class: 'grow' }, 'All lights'),
        shineSelect(
          lit.every((e) => (e.shine || 1) === (lit[0].shine || 1)) ? lit[0].shine || 1 : null,
          (v) => {
            for (const e of lit) e.shine = v;
          },
          c,
        ),
      ),
    lit.map((e) =>
      h(
        'div',
        { class: 'row shinerow' },
        h(
          'span',
          { class: 'grow', title: `${title(e)} — ${(LIGHTS.find((l) => l[0] === e.glow) || [0, ''])[1]}` },
          title(e),
          h('small', { class: 'dim' }, ' — ' + (LIGHTS.find((l) => l[0] === e.glow) || [0, ''])[1]),
        ),
        shineSelect(e.shine || 1, (v) => (e.shine = v), c),
        h('button', { title: 'Put this light out', onclick: edit(() => (e.glow = '')) }, 'Put out'),
      ),
    ),
    doneBtn(() => (d.dark ? `It is ${DARKNESS[d.dark][1].toLowerCase()} now` : 'The light changes')),
  );
}

/* ================= weather, music, title card ================= */
export function screenSceneWeather(kit) {
  const { p, d, head, doneBtn, chips } = kit;
  head('The weather');
  add(
    p,
    chips(WEATHER, 'weather'),
    doneBtn(() => `Weather: ${(WEATHER.find((w) => w[0] === d.weather) || WEATHER[0])[1]}`),
  );
}

export function screenSceneMusic(kit) {
  const { p, c, d, head, doneBtn } = kit;
  head('The music', 'Click a tune to hear it. It keeps playing until you change it.');
  add(
    p,
    h(
      'div',
      { class: 'list' },
      MOODS.map((m) =>
        h(
          'button',
          {
            'data-mark': `mood=${m.id}`,
            class: cls(d.mood === m.id && 'on'),
            onclick: () => {
              c.audio.unlock();
              d.mood = m.id;
              c.changed(); // the button lights up by its mark: the panel stays
            },
          },
          m.name,
        ),
      ),
    ),
    doneBtn(() => `Music: ${(MOODS.find((m) => m.id === d.mood) || MOODS[0]).name}`),
  );
}

export function screenSceneCard(kit) {
  const { p, d, head, doneBtn, field } = kit;
  head('Title card', 'Shown full-screen before this step plays.');
  add(
    p,
    field({ placeholder: '“Chapter 2 — The Cave”', maxlength: 60, value: d.card, set: (v) => (d.card = v) }),
    doneBtn(() => (d.card ? `Title card “${short(d.card)}”` : '')),
  );
}

/* ================= a letter: a page written out over the stage ================= */
const PAPER_NAMES = { letter: 'Letter', note: 'Note', parchment: 'Parchment', telegram: 'Telegram', typed: 'Typewritten', diary: 'Diary page' };
export function screenSceneLetter(kit) {
  const { p, d, c, head, doneBtn, field, label } = kit;
  head('A letter', 'Written out over the stage, letter by letter, before this step plays. One to a step: a chain of steps is a chain of pages.');
  const now = { text: d.letter ? d.letter.text : '', paper: d.letter ? d.letter.paper : PAPERS[0] },
    keep = () => (d.letter = now.text.trim() ? { text: now.text, paper: now.paper } : null),
    sheet = h('div', { class: 'sheet' }, now.text || 'Dear…'),
    page = h('div', { class: 'letterov letterprev', id: 'letterPreview', 'data-paper': now.paper }, sheet);
  add(
    p,
    field({
      area: true,
      id: 'letterText',
      rows: 6,
      maxlength: MAX_LETTER,
      placeholder: 'Dear Anna,\nI write in haste…',
      value: now.text,
      set(v) {
        now.text = v;
        sheet.textContent = v || 'Dear…';
        keep();
      },
    }),
    label('The paper'),
    h(
      'div',
      { class: 'chips wrap', id: 'letterPapers' },
      PAPERS.map((v) =>
        h(
          'button',
          {
            class: now.paper === v ? 'on' : '',
            'data-paper': v,
            onclick: () => {
              now.paper = v;
              keep();
              c.redraw();
            },
          },
          PAPER_NAMES[v],
        ),
      ),
    ),
    page,
    doneBtn(() => (d.letter ? `A letter “${short(d.letter.text)}”` : '')),
  );
}

/* ================= an ending ================= */
const endingName = (S, id) => ((S.camp.endings || []).find((e) => e.id === id) || { name: 'an ending that is gone' }).name;
/** This step ends the story on one of the campaign's endings: both sides see it when the turn has played. */
export function screenSceneEnding(kit) {
  const { p, c, d, S, head, doneBtn, note, edit } = kit;
  const list = (S.camp && S.camp.endings) || [];
  head('Ending', 'The story ends when this turn has played.');
  add(
    p,
    list.length
      ? h(
          'div',
          { class: 'list', id: 'endPick' },
          h('button', { class: cls(!d.ending && 'on'), onclick: edit(() => (d.ending = '')) }, 'No ending — the story goes on'),
          list.map((e) =>
            h(
              'button',
              { 'data-ending': e.id, class: cls(d.ending === e.id && 'on'), onclick: edit(() => (d.ending = e.id)) },
              `${e.name}${e.title ? ` — “${e.title}”` : ''}`,
            ),
          ),
        )
      : note('This campaign has no endings yet. Make them in the Campaign overview: Endings.'),
    note(
      `${S.names.player} watches the turn, then the ending fills the screen — its picture, its title, its words, its tune. A story can also end on one through a way out that leads to it, or with End the story (Story settings).`,
    ),
    h('button', { id: 'toEndings', onclick: () => c.overview('endings') }, 'Endings in the Campaign overview ▶'),
    doneBtn(() => (d.ending ? `The story ends: “${endingName(S, d.ending)}”` : '')),
  );
}

/* ================= a moment and a sound ================= */
export function screenMoment(kit) {
  const { p, c, d, head, doneBtn, chips, label } = kit;
  head('Moment and sound', 'Happens once, as this step plays.');
  add(
    p,
    label('On screen'),
    chips(BURSTS, 'burst'),
    label('Sound — click one to hear it'),
    chips([SFX[0]], 'sfx'),
    ...SFX_GROUPS.flatMap(([name, list]) => [
      label(name, { class: 'grp' }),
      chips(list, 'sfx', (v) => {
        c.audio.unlock();
        c.audio.sfx(v);
      }),
    ]),
    doneBtn(() =>
      [d.burst && (BURSTS.find((x) => x[0] === d.burst) || [])[1], d.sfx && (SFX.find((x) => x[0] === d.sfx) || [])[1]].filter(Boolean).join(' + '),
    ),
  );
}
