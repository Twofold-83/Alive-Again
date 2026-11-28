/* One place that decides what of the story screen is drawn again. render() (story/view.js) compares what each part
 * shows with what it showed last time and draws only what changed; invalidate() says a part must be drawn even so:
 *
 *   'panel'   the tool column and the footer under it
 *   'chrome'  the top bar and the banner
 *   'prep'    the Director's shelf under the stage
 *
 * Modules that only need "draw what changed" import render() from here, so they need not import the screen itself. */
const dirty = new Set();
let draw = () => {},
  drawQuiet = () => {};

/** story/view.js says how the screen is drawn: all of it, and only what follows typing (the stage, the sheet). */
export function setRenderer(fn, quiet) {
  draw = fn;
  drawQuiet = quiet;
}
/** Draw what changed, now. */
export function render() {
  draw();
}
/** While the person types in the panel: only the stage and the sheet under it follow; the panel is left alone. */
export function renderQuiet() {
  drawQuiet();
}
export function invalidate(...parts) {
  for (const p of parts) dirty.add(p);
}
/** Was this part invalidated? (It is clean again afterwards.) */
export function takeDirty(part) {
  return dirty.delete(part);
}
/** Something only on the screen changed (a menu opened, a tool was picked): draw it, without touching the draft. */
export function redraw(...parts) {
  invalidate(...parts);
  render();
}
