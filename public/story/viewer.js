/* "The story so far": flip through every turn, play it back, save it as a file. */
import { normScene } from '../shared/scene-model.js';
import { renderStage } from '../stage/render.js';
import { playTurn } from '../stage/playback.js';
import { h } from '../core/dom.js';
import { $, toast } from '../core/dom.js';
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
  $('#story').hidden = false;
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
  $('#story').hidden = true;
}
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
$('#storySave').onclick = () => {
  const a = h('a', {
    href: URL.createObjectURL(new Blob([JSON.stringify(story, null, 1)], { type: 'application/json' })),
    download: `twofold-${app.code}.json`,
  });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
