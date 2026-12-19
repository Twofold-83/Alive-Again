/* The desktop app (desktop/, the Steam version): the same game, in a window of its own on the player's computer. The
 * app gives the page window.desktop (desktop/preload.js); in a browser there is none, and nothing here happens. */
import { $, h, toast } from '../core/dom.js';
import { audio } from '../core/audio.js';

/** Whether the game runs in the desktop app. */
export const inApp = () => !!window.desktop;

/** In the app: the music starts without a click, and the start screen gets the buttons of a game on a computer — full
 * screen or a window, the mods folder, quit. */
export function initDesktop() {
  const d = window.desktop;
  if (!d) return;
  document.body.classList.add('desktop');
  $('#musicHint').hidden = true;
  audio.unlock();
  const full = h('button', { id: 'fullBtn', title: 'Full screen or a window (F11)' }, 'Full screen'),
    say = (on) => (full.textContent = on ? 'Window' : 'Full screen');
  full.onclick = () => d.fullScreen().then(say);
  d.isFullScreen().then(say);
  d.onFullScreen(say);
  $('#home .titlecol').append(
    h(
      'div',
      { id: 'desktopRow', class: 'desktoprow' },
      full,
      h(
        'button',
        {
          id: 'modsBtn',
          title: 'Pictures, sounds and looks of your own: a file put in this folder takes the place of the game’s own',
          onclick: () => d.openMods(),
        },
        'Mods folder',
      ),
      h('button', { id: 'quitBtn', title: 'Every story is kept', onclick: () => d.quit() }, 'Quit'),
    ),
  );
  /* a mistake in a mod's list of new things is said here; the rest of the game goes on (server/sprites.js) */
  fetch('/api/mods')
    .then((r) => (r.ok ? r.json() : {}))
    .then(({ notes = [] }) => {
      if (notes.length)
        toast(`Mods: ${notes.length === 1 ? 'a mistake' : notes.length + ' mistakes'} in px/index.json — ${notes[0]} (all of it in logs/app.log)`);
    })
    .catch(() => {});
}
