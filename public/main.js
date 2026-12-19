/* Teller & Told in the browser. Every screen lives in its own module (see README, "How the code is laid out");
 * this file starts them, in order, and wires the few things that belong to no screen in particular.
 * Importing a module does nothing by itself: what it listens to and draws starts here. */
import { initDisplay } from './shell/display.js';
import { initDevice } from './shell/device.js';
import { initDesktop } from './shell/desktop.js';
import { initChrome, renderChrome } from './shell/chrome.js';
import { initHome, boot, leave } from './shell/home.js';
import { showState, dungeonEvent, initDungeon } from './shell/modes.js';
import { loadDolls } from './core/dolls.js';
import { audio } from './core/audio.js';
import { $ } from './core/dom.js';
import { app } from './core/state.js';
import { initNet } from './core/net.js';
import { initOverlays } from './core/overlay.js';
import { loadPack, loadPixel, loadOwn } from './core/catalog.js';
import { initKept } from './core/kept.js';
import { initView } from './story/view.js';
import { render } from './story/redraw.js';
import { initDraftSaving } from './story/draft.js';
import { initAutosave } from './story/autosave.js';
import { initInput } from './story/input.js';
import { initViewer } from './story/viewer.js';

document.addEventListener(
  'pointerdown',
  () => {
    audio.unlock();
    $('#musicHint').hidden = true;
  },
  { capture: true },
);
document.addEventListener('keydown', () => audio.unlock(), { capture: true });
/* a soft click on every button, so the whole interface feels alive */
document.addEventListener(
  'click',
  (e) => {
    if (e.target.closest && e.target.closest('button, .ent.hot, select')) audio.sfx('ui');
  },
  { capture: true },
);

initDesktop(); // in the desktop app (the Steam version) only: its buttons, music without a click
/* the device first: the layout everything else is drawn into */
initDevice({
  changed() {
    if (!app.S) return;
    renderChrome();
    if (!app.S.rpg) render();
  },
});
initOverlays(); // before anything that listens to keys: Escape closes the top overlay first
initView();
initDraftSaving();
initAutosave(); // preparing a campaign, every change is saved by itself
initInput();
initViewer();
initChrome();
initNet({ state: showState, rpg: dungeonEvent, gone: () => leave('That story no longer exists.'), status: () => renderChrome() });
initDungeon();
initDisplay();
initHome(); // its buttons wait for the library on this device (initKept) before they open a story
const library = initKept().then(loadOwn); // what this device keeps: read into memory once, before any story uses it
Promise.all([loadPack(), loadPixel(), loadDolls(), library]).then(boot);
