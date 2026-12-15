/* The safe: a copy of a browser's library kept on the server, so that clearing the browser's data loses nothing.
 *
 * Whoever asks for one gets a recovery code (XXXX-XXXX-XXXX-XXXX); the code is the only key — there are no accounts —
 * and the server keeps the copy under a hash of it, so the files do not give the codes away. A copy is the lists of
 * the library (public/core/kept.js backupAll, without the pictures' data) and every picture once, each in a file of
 * its own, so a change sends only what changed. Once a day the lists that are replaced are put aside (the last five
 * days stay): a library emptied by mistake can be had back as it was.
 *
 *   POST   /api/safe                      -> { code }
 *   GET    /api/safe/<code>               -> { at, count, pics: [ids], earlier: [at, ...] }
 *   GET    /api/safe/<code>/lists[?at=N]  -> the lists (an earlier copy with at)
 *   PUT    /api/safe/<code>/lists         <- { at, lists, meta, settings }  (force: true to put empty lists over full ones)
 *   GET    /api/safe/<code>/pic/<id>      -> a picture record;  PUT the same to keep one
 *   DELETE /api/safe/<code>               the copy is thrown away
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DATA_DIR, MAX_RESTORE } from './config.js';
import { fail } from './util.js';

const DIR = path.join(DATA_DIR, 'safe');
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O, 1/I: a code is copied by hand
const MAX_SAFES = 5000,
  MAX_PIC = 6 * 1024 * 1024,
  MAX_PICS = 4000,
  MAX_BYTES = 600 * 1024 * 1024, // all the pictures of one safe
  KEEP_EARLIER = 5,
  DAY = 24 * 3600 * 1000;
export const SAFE_PATH = /^\/api\/safe(?:\/([A-Za-z0-9-]{16,24}))?(?:\/(lists|pic)(?:\/([A-Za-z0-9_-]{1,40}))?)?$/;

const clean = (code) =>
  String(code || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
const dirOf = (code) => path.join(DIR, crypto.createHash('sha256').update(clean(code)).digest('hex').slice(0, 40));
const read = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
function write(file, obj) {
  fs.writeFileSync(file + '.tmp', JSON.stringify(obj));
  fs.renameSync(file + '.tmp', file);
}
const count = (lists) => Object.values(lists || {}).reduce((n, l) => n + (Array.isArray(l) ? l.length : 0), 0);
const picsOf = (lists) =>
  Object.values(lists || {}).flatMap((l) => (Array.isArray(l) ? l : []).flatMap((x) => (x && Array.isArray(x.pics) ? x.pics : [])));
const earlier = (dir) =>
  fs
    .readdirSync(dir)
    .map((f) => /^lists\.(\d+)\.json$/.exec(f))
    .filter(Boolean)
    .map((m) => Number(m[1]))
    .sort((a, b) => b - a);

function open(code) {
  const dir = dirOf(code);
  if (clean(code).length !== 16 || !fs.existsSync(dir)) throw fail(404, 'No copy is kept under that code');
  return dir;
}

/** Answer a request to /api/safe…: `m` is SAFE_PATH's match, body() reads the request's JSON (up to a size). */
export async function safe(req, m, url, body) {
  const [, code, what, id] = m;
  if (!code) {
    if (req.method !== 'POST') throw fail(405, 'Method not allowed');
    fs.mkdirSync(DIR, { recursive: true });
    if (fs.readdirSync(DIR).length >= MAX_SAFES) throw fail(503, 'This server keeps no more copies');
    const raw = [...crypto.randomBytes(16)].map((b) => ALPHABET[b % 32]).join('');
    fs.mkdirSync(path.join(dirOf(raw), 'pics'), { recursive: true });
    write(path.join(dirOf(raw), 'lists.json'), { at: 0, lists: {}, meta: {}, settings: {} });
    return { code: raw.match(/.{4}/g).join('-') };
  }
  const dir = open(code),
    listsFile = path.join(dir, 'lists.json'),
    pics = path.join(dir, 'pics');
  if (!what) {
    if (req.method === 'DELETE') {
      fs.rmSync(dir, { recursive: true, force: true });
      return { ok: true };
    }
    if (req.method !== 'GET') throw fail(405, 'Method not allowed');
    const now = read(listsFile);
    return { at: now.at || 0, count: count(now.lists), pics: fs.readdirSync(pics).map((f) => f.replace(/\.json$/, '')), earlier: earlier(dir) };
  }
  if (what === 'lists' && req.method === 'GET') {
    const at = Number(url.searchParams.get('at'));
    if (at && !earlier(dir).includes(at)) throw fail(404, 'No such earlier copy');
    return read(at ? path.join(dir, `lists.${at}.json`) : listsFile);
  }
  if (what === 'lists' && req.method === 'PUT') {
    const b = await body(MAX_RESTORE);
    if (!b || typeof b.lists !== 'object' || !b.lists) throw fail(400, 'No lists');
    const had = read(listsFile);
    if (count(had.lists) && !count(b.lists) && !b.force) throw fail(409, 'The copy on the server holds things and these lists are empty');
    /* what is replaced is put aside once a day */
    const kept = earlier(dir);
    if (count(had.lists) && (!kept.length || Date.now() - kept[0] > DAY)) {
      write(path.join(dir, `lists.${Date.now()}.json`), had);
      for (const old of earlier(dir).slice(KEEP_EARLIER)) fs.rmSync(path.join(dir, `lists.${old}.json`), { force: true });
    }
    const now = { at: Date.now(), lists: b.lists, meta: b.meta || {}, settings: b.settings || {} };
    write(listsFile, now);
    /* pictures nothing uses any more — not the lists, not an earlier copy — go */
    const used = new Set(picsOf(now.lists));
    for (const at of earlier(dir)) for (const p of picsOf(read(path.join(dir, `lists.${at}.json`)).lists)) used.add(p);
    for (const f of fs.readdirSync(pics)) if (!used.has(f.replace(/\.json$/, ''))) fs.rmSync(path.join(pics, f), { force: true });
    return { at: now.at, count: count(now.lists) };
  }
  if (what === 'pic' && id) {
    const file = path.join(pics, id + '.json');
    if (req.method === 'GET') {
      if (!fs.existsSync(file)) throw fail(404, 'No such picture');
      return read(file);
    }
    if (req.method === 'PUT') {
      const rec = await body(MAX_PIC);
      if (!rec || rec.id !== id || typeof rec.data !== 'string') throw fail(400, 'Not a picture');
      const all = fs.readdirSync(pics);
      if (all.length >= MAX_PICS || all.reduce((n, f) => n + fs.statSync(path.join(pics, f)).size, 0) > MAX_BYTES)
        throw fail(413, 'The copy on the server is full');
      write(file, rec);
      return { ok: true };
    }
  }
  throw fail(405, 'Method not allowed');
}
