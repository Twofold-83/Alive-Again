/* Story settings: the type of story, the title screen, how the story plays, saving the game, the clock, inviting. */
import { assetUrl } from '../../../core/catalog.js';
import { h, add } from '../../../core/dom.js';

/* ================= the title screen: what the Player sees before the story begins ================= */
/** A small picture of the title screen as the Player will see it. */
function titlePreview(code, info) {
  const has = info.title || info.text || info.image;
  return h(
    'div',
    {
      class: 'titleprev' + (info.image ? ' pic' : ''),
      id: 'titlePreview',
      style: info.image ? `background-image:linear-gradient(rgba(0,0,0,.25), rgba(0,0,0,.6)), url("${assetUrl(code, info.image)}")` : '',
    },
    has
      ? [!(info.image && info.onTop) && h('b', {}, info.title || 'A new story'), info.text && h('p', {}, info.text)]
      : h('small', { class: 'dim' }, 'No title screen: the story opens straight on the stage.'),
  );
}
/**
 * Title, instructions, a picture of your own: for the story, and kept with a campaign when it is saved.
 * What is typed is sent a moment after the typing stops; c.info() has it meanwhile, so a panel drawn again in
 * between shows every letter.
 */
export function titleCard(kit, heading = 'Title screen and instructions', note = '') {
  const { c, code, pictureGrid } = kit;
  const was = c.info(),
    info = { title: was.title, text: was.text, image: was.image || '', onTop: !!was.onTop };
  let preview = titlePreview(code, info);
  const typed = () => {
    const now = titlePreview(code, info); // the preview follows every letter
    preview.replaceWith(now);
    preview = now;
    c.setInfo({ ...info }, true);
  };
  const pick = (image) => {
    info.image = image;
    if (!image) info.onTop = false;
    c.setInfo({ ...info });
    c.redraw();
  };
  return h(
    'div',
    { class: 'card', id: 'titleCard' },
    h('h3', {}, heading),
    preview,
    h('input', {
      id: 'infoTitle',
      placeholder: 'Title of your story',
      maxlength: 60,
      value: info.title,
      oninput: (ev) => {
        info.title = ev.target.value;
        typed();
      },
    }),
    h(
      'textarea',
      {
        id: 'infoText',
        rows: 4,
        maxlength: 800,
        placeholder: 'A few lines for the Player: what the story is about, how to play, what the goal is…',
        oninput: (ev) => {
          info.text = ev.target.value;
          typed();
        },
      },
      info.text,
    ),
    h(
      'p',
      { class: 'dim small' },
      note || 'The Player sees this while you set the stage, the story opens on the title, and the instructions stay in their side panel.',
    ),
    /* a title card of your own: any picture you upload or draw fills the title screen */
    h('b', { class: 'actlab' }, 'Title picture'),
    pictureGrid({ id: 'titlePics', now: info.image, pick, none: { label: 'None' } }),
    info.image &&
      h(
        'label',
        { class: 'row' },
        h('input', {
          type: 'checkbox',
          checked: info.onTop,
          onchange: (ev) => {
            info.onTop = ev.target.checked;
            c.setInfo({ ...info });
            c.redraw();
          },
        }),
        h('span', {}, 'The picture already holds the title: do not write it over the picture'),
      ),
  );
}

/* ================= settings ================= */
const TIMES = [
  [0, 'No time limit'],
  [30, '30 seconds'],
  [60, '1 minute'],
  [90, '1½ minutes'],
  [120, '2 minutes'],
  [180, '3 minutes'],
  [300, '5 minutes'],
  [600, '10 minutes'],
];

export function screenRules(kit) {
  const { p, c, S, code, head, doneBtn, note, enter } = kit;
  head('Story settings', 'These apply from now on.');
  /** A story setting: sent to the server, kept here at once (what the Player is shown follows it). */
  const setting = (patch) => {
    Object.assign(S.settings, patch);
    c.send('settings', patch);
  };
  add(
    p,
    c.typeCard(),
    titleCard(kit),
    h(
      'div',
      { class: 'card', id: 'playCard' },
      h('h3', {}, 'While you play'),
      h(
        'label',
        { class: 'row' },
        h('input', { type: 'checkbox', id: 'keepSets', checked: !!S.settings.keepSets, onchange: (ev) => setting({ keepSets: ev.target.checked }) }),
        h(
          'span',
          {},
          h('b', {}, 'Saved stage-sets'),
          ' — every place keeps what happened in it: a fridge left open is still open when the story comes back',
        ),
      ),
      h(
        'label',
        { class: 'row' },
        h('input', {
          type: 'checkbox',
          id: 'actLine',
          checked: S.settings.actLine !== false,
          onchange: (ev) => {
            setting({ actLine: ev.target.checked });
            c.rebuild();
          },
        }),
        h('span', {}, h('b', {}, 'The orange line on top'), ` — what ${S.names.player} did, written across the top of the stage`),
      ),
    ),
    S.rules.type === 'adventure' &&
      h(
        'div',
        { class: 'card', id: 'actionUiCard' },
        h('h3', {}, 'The Player’s controls'),
        note('How the actions look: from one “Actions” button to the classic verbs under the stage, a verb coin, typed commands…'),
        h('button', { id: 'actionUiOpen', class: 'grow', onclick: () => enter('actionui') }, 'Choose how the actions look ▶'),
      ),
    saveGameCard(kit),
    h(
      'div',
      { class: 'card' },
      h('h3', {}, 'Time per turn'),
      h(
        'select',
        { onchange: (ev) => c.send('settings', { turnSeconds: Number(ev.target.value) }) },
        TIMES.map(([v, l]) => h('option', { value: v, selected: S.settings.turnSeconds === v }, l)),
      ),
      note('Applies from the next turn. The clock pauses if either of you drops off.'),
    ),
    h(
      'div',
      { class: 'card' },
      h('h3', {}, `Story code: ${code}`),
      h(
        'div',
        { class: 'row' },
        h('button', { class: 'grow', onclick: c.shareLink }, S.bot || S.hotseat ? 'Let someone watch' : 'Copy invite link'),
        h('button', { class: 'grow', onclick: c.openStory }, 'Story so far'),
      ),
    ),
    h(
      'div',
      { class: 'row' },
      h(
        'button',
        {
          class: 'danger grow',
          onclick: () => {
            if (confirm('End the story?')) c.send('end');
          },
        },
        'End the story',
      ),
      h('button', { class: 'grow', onclick: c.leave }, 'Leave to the start screen'),
    ),
    doneBtn(''),
  );
}

/** A running game saved to be gone on with another day: on this device, or as a file. */
function saveGameCard({ c, S, note }) {
  const name = h('input', {
    id: 'saveGameName',
    class: 'grow',
    maxlength: 40,
    placeholder: S.info.title || 'Name of the save',
    value: S.info.title || '',
  });
  const go = (toFile) => c.saveGame(name.value.trim() || S.info.title || 'Saved game', toFile).catch((e) => c.toast(e.message));
  return h(
    'div',
    { class: 'card', id: 'saveGameCard' },
    h('h3', {}, 'Save the game'),
    note(
      'Taking a break? Save the game as it stands — the stage, the map, the sheet, the title, every picture of your own — and go on with it another day from the start screen. (This is not the same as saving a prepared campaign.)',
    ),
    h(
      'div',
      { class: 'col' },
      name,
      h(
        'div',
        { class: 'row' },
        h('button', { id: 'saveGameBtn', class: 'primary grow', onclick: () => go(false) }, 'Save on this device'),
        h('button', { id: 'saveGameFile', class: 'grow', onclick: () => go(true) }, 'Save as a file'),
      ),
    ),
  );
}
