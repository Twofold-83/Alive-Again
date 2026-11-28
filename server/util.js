/* Small helpers for checking what clients send: the shared ones (public/shared/clean.js), and clone. */
export { uid, str, text, num, int, clamp, r3, arr, fin, HEX, okId, okPic, fail } from '../public/shared/clean.js';

export function clone(o) {
  return JSON.parse(JSON.stringify(o));
}
