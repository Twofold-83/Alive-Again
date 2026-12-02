/*
 * The ending screen (DESIGN-C 3.7.4): when a story ends on one of the campaign's endings, both sides see it once the
 * last turn has played — its picture filling the screen, its title large, its words typed out, its tune, a warm (good),
 * cold (bad) or plain tint — with "Read the story" and "Back to the start screen". The Director can preview one from the
 * Campaign Overview. A story that ends without an ending keeps the banner "The End."
 */
import { h, $ } from '../core/dom.js';
import { assetUrl } from '../core/catalog.js';
import { audio } from '../core/audio.js';
import { app } from '../core/state.js';
import { openOverlay, closeOverlay, overlayOpen } from '../core/overlay.js';
import { openStory } from './viewer.js';
import { leave } from '../shell/home.js';

let typing = 0,
  shown = null; // the ending on the screen now (its tune plays while it is)

/** The tune of the ending on the screen, or '' (story/view.js plays the stage's otherwise). */
export const endingMood = () => (shown && overlayOpen('ending') ? shown.mood || 'm:none' : '');
export const endingOpen = () => overlayOpen('ending');

/**
 * The ending `e` ({ name, title, text, image, mood, kind }) over everything. `preview`: the Director looks at it from the
 * Campaign Overview (it closes again). `endTest`: the story is a test of a campaign — the way back to preparing it.
 */
export function showEnding(e, { preview = false, endTest = null } = {}) {
  if (!e) return;
  clearInterval(typing);
  shown = { ...e, preview };
  const el = openOverlay('ending', {
    modal: true,
    class: `ending ${e.kind || 'plain'}${e.image ? ' pic' : ''}${preview ? ' preview' : ''}`,
    onEscape: () => closeEnding(),
    onClose: () => {
      clearInterval(typing);
      shown = null;
      audio.setMood(app.S && app.S.scene ? app.S.scene.mood : 'm:none');
    },
  });
  el.style.backgroundImage = e.image ? `url("${assetUrl(app.code, e.image)}")` : '';
  const words = h('p', { class: 'endwords' }),
    full = e.text || '';
  el.replaceChildren(
    h('div', { class: 'endtint' }),
    h(
      'div',
      { class: 'endbody', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'endingTitle' },
      h('small', { class: 'endkind' }, preview ? `Preview — ${e.name}` : 'The End'),
      h('h2', { id: 'endingTitle' }, e.title || e.name),
      words,
      h(
        'div',
        { class: 'row endbtns' },
        preview
          ? h('button', { id: 'endingClose', class: 'primary', onclick: () => closeEnding() }, 'Close the preview')
          : [
              h('button', { id: 'endingRead', class: 'primary', onclick: () => openStory() }, 'Read the story'),
              endTest
                ? h(
                    'button',
                    { id: 'endingTestStop', title: 'Back to preparing: everything is as it was before the test', onclick: () => endTest() },
                    '■ End test',
                  )
                : h('button', { id: 'endingLeave', onclick: () => leave() }, 'Back to the start screen'),
              h(
                'button',
                { id: 'endingClose', class: 'link', title: 'Look at the stage (the banner brings the ending back)', onclick: () => closeEnding() },
                'Look at the stage',
              ),
            ],
      ),
    ),
  );
  /* the words, typed out (a press anywhere shows them whole) */
  let n = 0;
  const step = () => {
    n = Math.min(full.length, n + 2);
    words.textContent = full.slice(0, n);
    if (n >= full.length) clearInterval(typing);
  };
  if (full) typing = setInterval(step, 35);
  el.onclick = (ev) => {
    if (ev.target.closest('button')) return;
    n = full.length;
    step();
  };
  audio.unlock();
  audio.setMood(e.mood || 'm:none');
  const first = $('#endingRead') || $('#endingClose');
  if (first) first.focus({ preventScroll: true });
}
export function closeEnding() {
  closeOverlay('ending');
}
/** The story goes on (a test that ended was stopped): an ending on the screen goes — not one the Director previews. */
export function endingGone() {
  if (shown && !shown.preview) closeEnding();
}
