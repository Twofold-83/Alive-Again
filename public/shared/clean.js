/*
 * Small helpers for checking what clients send, for the browser and the server alike. Every cleaner of the
 * shared model (scenes, close-ups, stats, battles, saved games) is built from these, so a value is cut to size the
 * same way wherever it comes in.
 */

/** One line of text: control characters (line breaks too) become spaces, trimmed, at most `max` long. */
export function str(v, max) {
  return typeof v === 'string'
    ? v
        .replace(/[\u0000-\u001f\u007f]/g, ' ')
        .trim()
        .slice(0, max)
    : '';
}
/** Text that may run over several lines (a story's opening words): only line breaks survive. */
export function text(v, max) {
  return typeof v === 'string'
    ? v
        .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ')
        .trim()
        .slice(0, max)
    : '';
}
/** A number between lo and hi, or d when it is none. */
export function num(v, lo, hi, d) {
  v = Number(v);
  return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
}
/** A whole number between lo and hi, or d when it is none. */
export function int(v, lo, hi, d) {
  v = Number(v);
  return Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : d;
}
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
/** Stage positions are kept to three decimals. */
export const r3 = (v) => Math.round(v * 1000) / 1000;
export const arr = (v) => (Array.isArray(v) ? v : []);
/** A real, finite number (not a string that looks like one). */
export const fin = (v) => typeof v === 'number' && Number.isFinite(v);
export const HEX = /^#[0-9a-fA-F]{6}$/;
/** The id of a thing, an exit, a close-up or a spot in it. */
export const okId = (v) => typeof v === 'string' && /^[\w-]{1,24}$/.test(v);
/** A picture stored with the story: 'c:<id>'. */
export const okPic = (v) => typeof v === 'string' && /^c:[A-Za-z0-9_-]{1,40}$/.test(v);
/** A fresh id: twelve hex digits (the form a custom picture's id has to have). */
export function uid() {
  const b = new Uint8Array(6);
  if (globalThis.crypto) globalThis.crypto.getRandomValues(b);
  else for (let i = 0; i < b.length; i++) b[i] = Math.floor(Math.random() * 256); // a very old Node
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}
/** An error the server answers with: fail(400, 'Bad token'). */
export function fail(status, message) {
  return Object.assign(new Error(message), { status });
}
