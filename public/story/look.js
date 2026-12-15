/*
 * The Player's screen as the Director made it (settings.actionUi, shared/actionui.js): the letters, how big they are,
 * how much room the stage takes and what frames it, which side the tools are on and how wide, and whether the colours
 * of the action bar colour everything. All of it is the Player's alone: the Director's own screen stays as it is, and
 * so does a story that is not an adventure.
 *
 *   actionUi()    the controls as they stand, cleaned once per change
 *   applyLook()   puts the look on the page (body.pl and its variables: css/look.css), or takes it off; story/view.js
 *                 calls it with every render, shell/home.js when the story is left
 */
import { app } from '../core/state.js';
import { cleanActionUi, fontFamily, textTimes, stageTimes, panelWidth, ownColors } from '../shared/actionui.js';

let uiSrc = null,
  uiNow = cleanActionUi();
/** settings.actionUi as it stands (cleaned once per change: an older story has none, and gets the Minimal style). */
export function actionUi() {
  const src = app.S && app.S.settings && app.S.settings.actionUi;
  if (src !== uiSrc) [uiSrc, uiNow] = [src, cleanActionUi(src)];
  return uiNow;
}
/** What the controls were made from: changes when they do (for a bar that is drawn again only when it must be). */
export const actionUiSource = () => uiSrc;

const OWN = ['--own-bg', '--own-ink', '--own-acc'];
let key = '';
export function applyLook() {
  const S = app.S,
    b = document.body,
    on = !!S && S.you === 'player' && S.rules.type === 'adventure' && !document.querySelector('#game').hidden,
    ui = on ? actionUi() : null,
    now = on ? JSON.stringify([ui.font, ui.text, ui.stage, ui.frame, ui.side, ui.panel, ui.skin, ui.theme, ui.colors]) : '';
  if (now === key) return;
  key = now;
  b.classList.toggle('pl', on);
  b.classList.toggle('abskin', on && ui.skin);
  const set = (name, v) => (v ? b.style.setProperty(name, v) : b.style.removeProperty(name)),
    data = (name, v) => (v ? (b.dataset[name] = v) : delete b.dataset[name]);
  set('--font', on && fontFamily(ui));
  set('--pl-zoom', on && ui.text !== 'm' && String(textTimes(ui)));
  set('--pl-stage', on && ui.stage !== 'full' && String(stageTimes(ui)));
  set('--pl-panel', on && ui.panel !== 'm' && panelWidth(ui) + 'px');
  data('plFrame', on && ui.frame !== 'none' && ui.frame);
  data('plSide', on && ui.side !== 'right' && ui.side);
  data('theme', on && ui.skin && ui.theme);
  const own = on && ui.skin ? ownColors(ui) : {};
  for (const k of OWN) set(k, own[k]);
}
