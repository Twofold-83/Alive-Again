/*
 * The safe: a copy of this device's library kept on the game's server (server/safe.js), so that clearing the
 * browser's data loses nothing. It is asked for once (the start screen, Back up / restore) and comes with a recovery
 * code; from then on every change the device keeps is copied a moment later — the lists as one piece, each picture
 * once. On another browser, or after this one was cleared, the code brings everything back (safeLink).
 *
 *   safeCode()                 the recovery code, '' when no copy is kept
 *   safeStart()                ask the server for a safe and copy everything there; answers the code
 *   safeLink(code)             bring back what is kept under a code, and keep copying there
 *   safeStop(forget)           stop copying (forget: the server throws its copy away)
 *   safeStatus()               { state: 'off' | 'saving' | 'saved' | 'ahead' | 'failed', at, why }
 *   onSafeChange(fn)           told when the status changes
 *   safeEarlier() / safeBack(at)   the earlier copies the server put aside (days), and one of them brought back
 *
 * 'ahead': the server holds things and this device holds none — nothing is copied over them; the things are offered
 * back instead.
 */
import { initKept, backupAll, backupCount, restoreAll, keptPictureIds, getPictures, onKeptChange } from './kept.js';

const KEY = 'tf.safe';
const status = { state: 'off', at: 0, why: '' };
const told = new Set();
let timer = 0,
  running = null,
  again = false,
  lastSent = '';

export const safeCode = () => localStorage.getItem(KEY) || '';
export const safeStatus = () => ({ ...status });
export const onSafeChange = (fn) => told.add(fn);
function say(state, why = '') {
  Object.assign(status, { state, why }, state === 'saved' ? { at: Date.now() } : {});
  for (const fn of told) fn(safeStatus());
}
async function call(method, rest = '', body) {
  const r = await fetch(`/api/safe${rest}`, {
    method,
    ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || 'The server did not answer'), { status: r.status });
  return j;
}
const at = (code) => '/' + encodeURIComponent(code);

/** Copy what changed to the server (one copy at a time; a change meanwhile is copied right after). */
function sync() {
  if (!safeCode()) return Promise.resolve(false);
  if (running) {
    again = true;
    return running;
  }
  running = (async () => {
    const code = safeCode();
    try {
      say('saving');
      await initKept();
      const b = await backupAll({ pictures: false }),
        there = await call('GET', at(code));
      if (!backupCount(b) && there.count) {
        say('ahead'); // an emptied device never empties the copy
        return false;
      }
      const have = new Set(there.pics);
      for (const id of keptPictureIds()) {
        if (have.has(id)) continue;
        const [rec] = await getPictures([id]);
        if (rec) await call('PUT', `${at(code)}/pic/${encodeURIComponent(id)}`, rec);
      }
      const body = { lists: b.lists, meta: b.meta, settings: b.settings },
        now = JSON.stringify(body);
      if (now !== lastSent || !there.at) {
        await call('PUT', `${at(code)}/lists`, body);
        lastSent = now;
      }
      say('saved');
      return true;
    } catch (e) {
      if (e.status === 404) {
        localStorage.removeItem(KEY); // the server no longer has that safe
        say('off', 'The server no longer keeps a copy under that code');
      } else say('failed', e.message);
      return false;
    } finally {
      running = null;
      if (again) {
        again = false;
        later(500);
      }
    }
  })();
  return running;
}
function later(ms = 4000) {
  clearTimeout(timer);
  timer = setTimeout(sync, ms);
}

/** A backup (core/kept.js) made of what the server keeps under a code (`when`: an earlier copy). */
async function fetchBackup(code, when) {
  const lists = await call('GET', `${at(code)}/lists${when ? '?at=' + when : ''}`),
    mine = new Set(keptPictureIds()),
    want = new Set(
      Object.values(lists.lists || {}).flatMap((l) => (Array.isArray(l) ? l : []).flatMap((x) => (x && Array.isArray(x.pics) ? x.pics : []))),
    ),
    pictures = [];
  for (const id of want) {
    if (mine.has(id)) continue;
    const rec = await call('GET', `${at(code)}/pic/${encodeURIComponent(id)}`).catch(() => null);
    if (rec) pictures.push(rec);
  }
  return { twofoldBackup: 1, at: lists.at, lists: lists.lists || {}, pictures, meta: lists.meta || {}, settings: lists.settings || {} };
}

/** Ask the server for a safe and copy everything there. Answers the code (throws when the server will not). */
export async function safeStart() {
  const { code } = await call('POST');
  localStorage.setItem(KEY, code);
  lastSent = '';
  await sync();
  return code;
}
/** Bring back what the server keeps under a code (nothing here is deleted or replaced), and keep copying there.
 * Answers restoreAll's { added, had, failed, settings } (throws when the code is not known). */
export async function safeLink(code) {
  code = String(code || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .replace(/(.{4})(?=.)/g, '$1-');
  await initKept();
  const got = await restoreAll(await fetchBackup(code), { settings: true });
  if (!got.failed) {
    localStorage.setItem(KEY, code);
    lastSent = '';
    await sync();
  }
  return got;
}
/** The earlier copies the server put aside: when each was made, newest first. */
export async function safeEarlier() {
  return safeCode() ? (await call('GET', at(safeCode()))).earlier || [] : [];
}
/** Bring back an earlier copy: what it holds that this device lacks is added. */
export async function safeBack(when) {
  const got = await restoreAll(await fetchBackup(safeCode(), when));
  later(500);
  return got;
}
/** Stop copying; with `forget` the server throws its copy away. */
export async function safeStop(forget) {
  const code = safeCode();
  clearTimeout(timer);
  localStorage.removeItem(KEY);
  if (forget && code) await call('DELETE', at(code)).catch(() => {});
  say('off');
}

/* every change the device keeps is copied a moment later; and once when the page opens */
onKeptChange(() => safeCode() && later());
if (safeCode()) later(1500);
