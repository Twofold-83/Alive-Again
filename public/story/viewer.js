/* "The story so far": flip through every turn, play it back, save it as a file. */
import { normScene } from '../shared/scene-model.js';
import { renderStage } from '../stage/render.js';
import { playTurn } from '../stage/playback.js';
import { $, toast, download } from '../core/dom.js';
import { openOverlay, closeOverlay, overlayOpen, topModal } from '../core/overlay.js';
import { api } from '../core/net.js';
import { audio } from '../core/audio.js';
import { app } from '../core/state.js';

let story = null,
  storyAt = 0,
  storyCut = null,
  playing = false,
  nextPage = 0;
function storyOpts() {
  return { code: app.code, names: story.names, seeHidden: app.S && app.S.you === 'director' };
}
function caption(i) {
  const fr = story.history[i];
  return `Page ${i + 1} of ${story.history.length} · ${fr.by === 'director' ? '' + story.names.director : '' + story.names.player}${fr.timeout ? ' (ran out of time)' : ''}`;
}
export async function openStory() {
  try {
    story = await api(`/api/rooms/${app.code}/history?token=${encodeURIComponent(app.token || '')}`);
  } catch (e) {
    return toast(e.message);
  }
  if (!story.history.length) return toast('The story has not begun yet');
  story.history.forEach((x) => normScene(x.scene));
  storyAt = story.history.length - 1;
  openOverlay('story', { modal: true, keep: true, onEscape: closeStory, onClose: stopPlay }); // over everything: Escape closes it
  $('#storyPlay').focus({ preventScroll: true }); // (not the button behind it that opened it)
  showFrame();
}
function showFrame() {
  renderStage($('#storyStage'), story.history[storyAt].scene, storyOpts());
  $('#storyCap').textContent = caption(storyAt);
}
function stopPlay() {
  playing = false;
  clearTimeout(nextPage); // a page waiting to start must not start a second playback
  nextPage = 0;
  if (storyCut) storyCut.skip();
  storyCut = null;
  $('#storyPlay').textContent = '▶ Play';
}
function playFrom(i) {
  if (!playing || i >= story.history.length) return stopPlay();
  storyAt = i;
  $('#storyCap').textContent = caption(i);
  storyCut = playTurn(
    $('#storyStage'),
    i ? story.history[i - 1].scene : null,
    story.history[i].scene,
    { ...storyOpts(), by: story.history[i].by, sfx: audio.sfx },
    () => {
      storyCut = null;
      if (playing) nextPage = setTimeout(() => playFrom(i + 1), 700);
    },
  );
}
/** Close the story so far (also when the story is left). */
export function closeStory() {
  if (story) stopPlay();
  if (overlayOpen('story')) closeOverlay('story');
  else $('#story').hidden = true;
}
/** Its keys, while it is on top: ← and → turn the pages, Space plays or pauses — whichever button has the focus
 * (Escape closes it: core/overlay.js). */
function keys(ev) {
  if (topModal() !== 'story' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const press = { ArrowLeft: '#storyPrev', ArrowRight: '#storyNext', ' ': '#storyPlay' }[ev.key];
  if (!press) return;
  ev.preventDefault();
  ev.stopPropagation();
  if (ev.type === 'keydown' && !(ev.repeat && ev.key === ' ')) $(press).click(); // (the keyup of Space would press the focused button too)
}
/** The viewer's buttons. */
export function initViewer() {
  $('#storyPrev').onclick = () => {
    stopPlay();
    storyAt = Math.max(0, storyAt - 1);
    showFrame();
  };
  $('#storyNext').onclick = () => {
    stopPlay();
    storyAt = Math.min(story.history.length - 1, storyAt + 1);
    showFrame();
  };
  $('#storyPlay').onclick = () => {
    if (playing) {
      stopPlay();
      return showFrame();
    }
    playing = true;
    $('#storyPlay').textContent = 'Pause';
    playFrom(storyAt >= story.history.length - 1 ? 0 : storyAt);
  };
  $('#storyClose').onclick = closeStory;
  document.addEventListener('keydown', keys, true);
  document.addEventListener('keyup', keys, true);
  $('#storySave').onclick = () => download(`teller-and-told-${app.code}.json`, JSON.stringify(story, null, 1));
}
