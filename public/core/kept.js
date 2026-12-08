/*
 * Kept on this device: the library. What a person builds up apart from any one story — campaigns, rooms, cast
 * set-ups, places, saved games, their cast of characters, the Director's shelf, objects they drew — lives in the
 * browser's IndexedDB (database `twofold`), one store per list, and every picture of a story's own that any of them
 * uses is kept once, in the store `pictures`. This is the one place that reads and writes them.
 *
 *   kept.campaigns  campaigns (shared/campaign.js) without their pictures' data   { id, name, ..., pics: [picture ids] }
 *   kept.rooms      saved rooms, for any story                  { id, name, scene, at, pics }
 *   kept.casts      cast set-ups                                 { id, name, at, things, pics }
 *   kept.places     scenes with the ways between them           { id, name, at, scenes, pics }
 *   kept.games      saved games of a running story              { id, name, at, turn, save (its pictures left out), pics }
 *   kept.cast       characters from the character maker        { asset, pose }                  one per character
 *   kept.shelf      things the Director put aside               { asset, pose, name, ... }       one per thing
 *   kept.objects    drawings from the sprite editor             (see catalog.js)
 *   pictures        { id, kind, name, mime, data (base64), part, views, base, at }   (getPictures, keepPictures)
 *
 * initKept() reads every list into memory before anything uses them, so reading a list is immediate. A write changes
 * the memory at once and the device a moment later, and answers true or false: no list has a maximum, and a write
 * that fails is said out loud (onKeptFail), after which the list is what the device really has. Where IndexedDB
 * cannot be opened (some private windows) the same lists live in localStorage, which holds very little.
 * What the first version kept in localStorage (tf.cast, tf.prep, tf.savedRooms, tf.campaigns, tf.objects, tf.own,
 * tf.games, tf.working) is brought in once; those keys are left as they are, as a backup, and never written again.
 * Importing this file touches nothing: only initKept() does.
 */
import { clone, rid, toast } from './dom.js';
import { normScene, endStep, withNewIds } from '../shared/scene-model.js';
import { migrateCampaign, picsOf } from '../shared/campaign.js';

/* every list, and the field that tells its items apart */
const LISTS = { campaigns: 'id', rooms: 'id', casts: 'id', places: 'id', games: 'id', cast: 'asset', shelf: 'asset', objects: 'id' };
const LABEL = { cast: 'this character', shelf: 'this thing', objects: 'your drawings', games: 'this game' };
const mem = Object.fromEntries(Object.keys(LISTS).map((l) => [l, []])); // newest first
const picIds = new Set(), // the pictures this device has
  pinned = new Map(); // pictures being kept right now (with the item that uses them): never swept away meanwhile
let back = null, // where the lists live: IndexedDB, or localStorage
  meta = {},
  order = 0, // newer items get higher numbers: the order of a list
  chan = null,
  askedPersist = false,
  starting = null;

/* Every change (here, or in another tab of this browser) counts up, so a screen showing what is kept knows when to
 * look again without reading it all back every time it is drawn. */
let version = 0;
export const keptVersion = () => version;
/** Where this device keeps the library: 'idb' (IndexedDB), 'local' (localStorage: very little room), '' (not yet). */
export const keptWhere = () => (back ? back.kind : '');

let failed = (what, why) => toast(`This device could not keep “${what}”: ${why} — export it as a file to be safe`);
/** Who is told when the device refuses to keep something: fn(what, why). */
export const onKeptFail = (fn) => (failed = fn);
const why = (e) => (e && /quota/i.test(e.name + ' ' + e.message) ? 'it is full' : (e && e.message) || 'it refused');

/* ---------- where the lists live ---------- */
const within = (p, ms) => Promise.race([p, new Promise((ok, no) => setTimeout(() => no(new Error('too slow')), ms))]);
function openIdb() {
  return new Promise((ok, no) => {
    if (typeof indexedDB === 'undefined') return no(new Error('no IndexedDB'));
    const r = indexedDB.open('twofold', 1);
    r.onupgradeneeded = () => {
      const db = r.result;
      for (const l of Object.keys(LISTS)) if (!db.objectStoreNames.contains(l)) db.createObjectStore(l, { keyPath: 'k' });
      if (!db.objectStoreNames.contains('pictures')) db.createObjectStore('pictures', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta', { keyPath: 'key' });
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
    r.onblocked = () => no(new Error('blocked'));
  });
}
/** IndexedDB: a list's items are kept as { k: key, n: order, v: item }. */
function idbBackend(db) {
  const run = (stores, mode, fn) =>
    new Promise((ok, no) => {
      let t, out;
      try {
        t = db.transaction(stores, mode);
        out = fn(t);
      } catch (e) {
        try {
          if (t) t.abort();
        } catch {
          /* already over */
        }
        return no(e);
      }
      t.oncomplete = () => ok(out);
      t.onabort = () => no(t.error || new Error('the write was stopped'));
    });
  const ask = (store, how, arg) =>
    run([store], 'readonly', (t) => {
      const out = {},
        r = t.objectStore(store)[how](arg);
      r.onsuccess = () => (out.v = r.result);
      return out;
    }).then((o) => o.v);
  return {
    kind: 'idb',
    load: (l) => ask(l, 'getAll'),
    write: (l, puts, dels) =>
      run([l], 'readwrite', (t) => {
        const s = t.objectStore(l);
        for (const k of dels) s.delete(k);
        for (const r of puts) s.put(r);
      }),
    picKeys: () => ask('pictures', 'getAllKeys'),
    picGet: (ids) =>
      run(['pictures'], 'readonly', (t) => {
        const s = t.objectStore('pictures'),
          out = [];
        for (const id of ids) s.get(id).onsuccess = (ev) => ev.target.result && out.push(ev.target.result);
        return out;
      }),
    picPut: (recs) =>
      run(['pictures'], 'readwrite', (t) => {
        for (const r of recs) t.objectStore('pictures').put(r);
      }),
    picDel: (ids) =>
      run(['pictures'], 'readwrite', (t) => {
        for (const id of ids) t.objectStore('pictures').delete(id);
      }),
    metaGet: () => ask('meta', 'getAll').then((rows) => Object.fromEntries(rows.map((r) => [r.key, r.value]))),
    metaPut: (key, value) => run(['meta'], 'readwrite', (t) => t.objectStore('meta').put({ key, value })),
  };
}
/** localStorage, where IndexedDB cannot be had: the same records under keys of their own (tf.k.*). */
function localBackend() {
  const K = (l) => 'tf.k.' + l,
    P = 'tf.k.pic.';
  const read = (key, d) => {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return v == null ? d : v;
    } catch {
      return d;
    }
  };
  const save = (key, v) => localStorage.setItem(key, JSON.stringify(v)); // throws when the device is full
  return {
    kind: 'local',
    load: async (l) => read(K(l), []),
    async write(l, puts, dels) {
      const gone = new Set([...dels, ...puts.map((r) => r.k)]);
      save(K(l), [...read(K(l), []).filter((r) => !gone.has(r.k)), ...puts]);
    },
    picKeys: async () => Object.keys(localStorage).flatMap((k) => (k.startsWith(P) ? [k.slice(P.length)] : [])),
    picGet: async (ids) => ids.map((id) => read(P + id, null)).filter(Boolean),
    async picPut(recs) {
      for (const r of recs) save(P + r.id, r);
    },
    async picDel(ids) {
      for (const id of ids) localStorage.removeItem(P + id);
    },
    metaGet: async () => read(K('meta'), {}),
    metaPut: async (key, value) => save(K('meta'), { ...read(K('meta'), {}), [key]: value }),
  };
}

/* ---------- start ---------- */
/** Open the library and read every list into memory (once; every call answers the same promise). */
export function initKept() {
  return (starting ||= start());
}
async function start() {
  try {
    back = idbBackend(await within(openIdb(), 5000));
  } catch {
    back = localBackend();
  }
  try {
    for (const l of Object.keys(LISTS)) await loadList(l);
    for (const id of await back.picKeys()) picIds.add(id);
    meta = await back.metaGet();
  } catch {
    /* nothing could be read: the lists start empty */
  }
  if (!meta.migrated) await bringInOld().catch(() => {});
  if (typeof BroadcastChannel === 'function') {
    chan = new BroadcastChannel('twofold-kept');
    chan.onmessage = (ev) => heard(ev.data);
  }
  version++;
}
async function loadList(l) {
  const rows = (await back.load(l)).filter((r) => r && r.v);
  rows.sort((a, b) => b.n - a.n);
  mem[l] = rows.map((r) => r.v);
  for (const r of rows) order = Math.max(order, r.n);
}
/** Another tab of this browser kept something: read it again. */
async function heard(what) {
  try {
    if (what === 'pictures') {
      const ids = await back.picKeys();
      picIds.clear();
      for (const id of ids) picIds.add(id);
    } else if (what === 'meta') meta = await back.metaGet();
    else if (LISTS[what]) await loadList(what);
  } catch {
    /* read again the next time */
  }
  version++;
}
const heard2 = new Set();
/** Told after every change the device has kept (a list, the pictures, the pointers): the safe copies it (core/safe.js). */
export const onKeptChange = (fn) => heard2.add(fn);
const tell = (what) => {
  if (chan) chan.postMessage(what);
  for (const fn of heard2) fn(what);
};
/** The first time anything is kept, the browser is asked to keep the library even when space runs low. */
function persistOnce() {
  if (askedPersist || typeof navigator === 'undefined' || !navigator.storage || !navigator.storage.persist) return;
  askedPersist = true;
  navigator.storage.persist().catch(() => {});
}

/* ---------- writing: memory at once, the device a moment later, one write after another per list ---------- */
const tails = {},
  pending = {},
  stale = new Set();
function records(l, items) {
  const top = (order = Math.max(order, Date.now()) + items.length);
  return items.map((v, i) => ({ k: v[LISTS[l]], n: top - i, v }));
}
async function write(l, items, dels, what) {
  version++;
  pending[l] = (pending[l] || 0) + 1;
  const recs = records(l, items);
  let err = null;
  const mine = (tails[l] || Promise.resolve()).then(() =>
    back.write(l, recs, dels).catch((e) => {
      err = e || new Error('it refused');
      stale.add(l);
    }),
  );
  tails[l] = mine;
  await mine;
  if (--pending[l] === 0 && stale.delete(l)) {
    await loadList(l).catch(() => {}); // what the device really has, now that every write to the list is done
    version++;
  }
  if (err) {
    failed(what, why(err)); // said once the list shows what is really kept
    return false;
  }
  tell(l);
  persistOnce();
  return true;
}
/** Pictures no item lists any more are deleted (only those of items that were just forgotten or replaced). */
async function sweep(ids) {
  const used = new Set();
  for (const l of Object.keys(LISTS)) for (const x of mem[l]) if (Array.isArray(x.pics)) for (const id of x.pics) used.add(id);
  const gone = [...new Set(ids)].filter((id) => picIds.has(id) && !used.has(id) && !pinned.has(id));
  if (!gone.length) return;
  try {
    await back.picDel(gone);
    for (const id of gone) picIds.delete(id);
    tell('pictures');
  } catch {
    /* they stay until the next time */
  }
}
const picsIn = (items) => items.flatMap((x) => (Array.isArray(x.pics) ? x.pics : []));

function list(l) {
  const key = LISTS[l],
    k = (x) => x[key],
    what = (x) => (x && typeof x.name === 'string' && x.name) || LABEL[l] || 'it';
  const api = {
    /** Every item, newest first (do not change them: clone what you change). */
    all: () => mem[l].slice(),
    get: (id) => mem[l].find((x) => k(x) === id) || null,
    /** Put one in front. Another with the same key — or the same `same` field ('name', say) — makes way for it. */
    async add(item, same = key) {
      const gone = mem[l].filter((x) => k(x) === k(item) || (item[same] !== undefined && x[same] === item[same]));
      mem[l] = [item, ...mem[l].filter((x) => !gone.includes(x))];
      const ok = await write(
        l,
        [item],
        gone.map(k).filter((id) => id !== k(item)),
        what(item),
      );
      if (ok) sweep(picsIn(gone));
      return ok;
    },
    /** Keep this one as it is now (it moves to the front). */
    put: (item) => api.add(item),
    async remove(value, by = key) {
      const gone = mem[l].filter((x) => x[by] === value);
      if (!gone.length) return true;
      mem[l] = mem[l].filter((x) => !gone.includes(x));
      const ok = await write(l, [], gone.map(k), what(gone[0]));
      if (ok) sweep(picsIn(gone));
      return ok;
    },
    /** The whole list, in this order. */
    async set(items) {
      const keep = new Set(items.map(k)),
        gone = mem[l].filter((x) => !keep.has(k(x)));
      mem[l] = items.slice();
      const ok = await write(l, items, gone.map(k), LABEL[l] || 'it');
      if (ok) sweep(picsIn(gone));
      return ok;
    },
  };
  return api;
}
export const kept = Object.fromEntries(Object.keys(LISTS).map((l) => [l, list(l)]));

/* ---------- pictures ---------- */
export const hasPicture = (id) => picIds.has(id);
/** The pictures among `ids` that this device has, with their data. */
export async function getPictures(ids) {
  const want = [...new Set(ids)].filter((id) => picIds.has(id));
  if (!want.length) return [];
  try {
    return await back.picGet(want);
  } catch {
    return [];
  }
}
/** Keep pictures (records with their data). True when they are kept. */
export async function keepPictures(recs, what = 'the pictures') {
  if (!recs.length) return true;
  try {
    await back.picPut(recs.map((r) => ({ ...r, at: r.at || Date.now() })));
  } catch (e) {
    failed(what, why(e));
    return false;
  }
  for (const r of recs) picIds.add(r.id);
  tell('pictures');
  persistOnce();
  return true;
}
/** Keep an item of a list together with the pictures it uses that this device does not have yet (`recs`: records with
 * their data): the pictures first, then the item. True when both are kept. */
export async function keepWith(l, item, recs, same) {
  const ids = recs.map((r) => r.id);
  for (const id of ids) pinned.set(id, (pinned.get(id) || 0) + 1);
  let ok = false;
  try {
    ok = (await keepPictures(recs, item.name)) && (await kept[l].add(item, same));
  } finally {
    for (const id of ids) {
      const n = pinned.get(id) - 1;
      if (n > 0) pinned.set(id, n);
      else pinned.delete(id);
    }
  }
  if (!ok) sweep(ids); // pictures kept for an item that could not be kept
  return ok;
}

/** A kept game as a saved game again (shared/save.js), its pictures back in it. */
export async function savedGame(g) {
  return { ...g.save, assets: await getPictures(g.pics || []) };
}

/* ---------- campaigns ---------- */
/** A campaign as the library keeps it: the campaign object without its pictures' data, with the ids of the pictures
 * it uses (`assets`: what is known of the pictures, for the other views of a thing). */
export function campaignEntry(c, assets = c.assets || []) {
  const e = clone(c);
  delete e.twofoldCampaign;
  delete e.assets;
  e.pics = picsOf(e, assets);
  return e;
}
/** The title screen of a kept campaign, its picture as data: { title, text, onTop, picture (a data URL or '') }. */
export async function titleOf(c) {
  const i = (c && c.info) || {},
    [p] = i.image ? await getPictures([i.image.slice(2)]) : [];
  const picture = p ? `data:${p.mime};base64,${p.data}` : '';
  return { title: i.title || '', text: i.text || '', onTop: !!i.onTop && !!picture, picture };
}
/* Which campaign a story is working on while it is being prepared: story code -> campaign id (kept with the library). */
export const workingOn = (code) => kept.campaigns.get((meta.working || {})[code]) || null;
export function workOn(code, id) {
  meta.working = { ...(meta.working || {}), [code]: id };
  version++;
  if (back)
    back
      .metaPut('working', meta.working)
      .then(() => tell('meta'))
      .catch(() => {}); // only a pointer: without it the next Save asks for a name again
}

/* Which version of its campaign in the library a story preparing it last matched, on this device: story code ->
 * { id, ver, rev } — the campaign's id, the library's version (an entry's `ver`, new with every write) and the story's
 * revision of the campaign at that moment (story/autosave.js tells from it which of the two changed since). */
const SYNCED_MAX = 100;
export const syncedWith = (code) => (meta.synced || {})[code] || null;
export function syncWith(code, rec) {
  const all = Object.entries({ ...(meta.synced || {}), [code]: { ...rec, at: Date.now() } })
    .sort((a, b) => b[1].at - a[1].at)
    .slice(0, SYNCED_MAX); // stories expire: the latest hundred are plenty
  meta.synced = Object.fromEntries(all);
  version++;
  if (back)
    back
      .metaPut('synced', meta.synced)
      .then(() => tell('meta'))
      .catch(() => {});
}
/** A name not taken in list `l` yet: `name` itself, else "name 2", "name 3"... (Keep both, a copy of a campaign). */
export function freeName(l, name) {
  const taken = new Set(mem[l].map((x) => x.name));
  if (!taken.has(name)) return name;
  const numbered = (n) => `${name.slice(0, 39 - String(n).length)} ${n}`; // (a name holds 40 letters)
  let n = 2;
  while (taken.has(numbered(n))) n++;
  return numbered(n);
}

/* ---------- how much room, and how safe ---------- */
/** { used, quota } in bytes (0 when the browser does not say). */
export async function keptSpace() {
  try {
    const e = await navigator.storage.estimate();
    return { used: e.usage || 0, quota: e.quota || 0 };
  } catch {
    return { used: 0, quota: 0 };
  }
}
/** Whether the browser promised to keep the library even when space runs low. */
export async function keptSafe() {
  try {
    return !!(await navigator.storage.persisted());
  } catch {
    return false;
  }
}

/* ---------- a backup of everything: one file that brings it all back after the browser's data was cleared ---------- */
/* what of this browser's own settings goes with it: who I am to the server (my seat in the stories still open), the
 * stories I am in, my name, sound, screen filter, phone or computer, whether games keep themselves, the code of the
 * copy on the server (core/safe.js) */
const SETTINGS = ['tf.token', 'tf.rooms', 'tf.name', 'tf.vol', 'tf.muted', 'tf.look', 'tf.device', 'tf.keepGames', 'tf.showArrive', 'tf.safe'];
/** The ids of every picture this device keeps. */
export const keptPictureIds = () => [...picIds];
/** Everything this device keeps, as one object: { twofoldBackup: 1, at, lists, pictures, meta, settings }
 * (pictures: false leaves the pictures out — the safe sends them one by one). */
export async function backupAll({ pictures = true } = {}) {
  await initKept();
  const settings = {};
  for (const k of SETTINGS) {
    const v = localStorage.getItem(k);
    if (v != null) settings[k] = v;
  }
  return {
    twofoldBackup: 1,
    at: Date.now(),
    lists: Object.fromEntries(Object.keys(LISTS).map((l) => [l, mem[l].slice()])),
    pictures: pictures ? await getPictures([...picIds]) : [],
    meta: { working: meta.working || {}, synced: meta.synced || {} },
    settings,
  };
}
/** How many things a backup holds (null: it is no backup). */
export function backupCount(b) {
  if (!b || b.twofoldBackup !== 1 || !b.lists || typeof b.lists !== 'object') return null;
  return Object.keys(LISTS).reduce((n, l) => n + (Array.isArray(b.lists[l]) ? b.lists[l].length : 0), 0);
}
/** Bring a backup back. Nothing on this device is deleted or replaced: what it lacks is added (`settings`: the
 * browser's settings too — on the start screen only, never inside a story). Answers { added, had, failed, settings }:
 * `settings` true when this browser's seat in the stories was brought back (the page must start again to use it). */
export async function restoreAll(b, { settings = false } = {}) {
  await initKept();
  const out = { added: 0, had: 0, failed: false, settings: false };
  if (backupCount(b) == null) return out;
  /* the pictures first, so no item is ever kept without the pictures it uses */
  const pics = (Array.isArray(b.pictures) ? b.pictures : []).filter(
    (p) => p && typeof p.id === 'string' && typeof p.data === 'string' && !picIds.has(p.id),
  );
  for (let i = 0; i < pics.length; i += 50) if (!(await keepPictures(pics.slice(i, i + 50), 'the backup’s pictures'))) out.failed = true;
  if (out.failed) return out;
  for (const l of Object.keys(LISTS)) {
    const key = LISTS[l],
      have = new Set(mem[l].map((x) => x[key])),
      items = (Array.isArray(b.lists[l]) ? b.lists[l] : []).filter((x) => x && typeof x === 'object' && x[key] != null);
    const missing = items.filter((x) => !have.has(x[key]));
    out.had += items.length - missing.length;
    if (!missing.length) continue;
    /* what was on this device stays in front; what comes back goes after it, in the backup's order */
    if (await kept[l].set([...mem[l], ...missing])) out.added += missing.length;
    else out.failed = true;
  }
  /* which campaign each story was working on, for the stories this device knows nothing about */
  for (const part of ['working', 'synced']) {
    const from = (b.meta && b.meta[part]) || {},
      add = Object.fromEntries(Object.entries(from).filter(([code]) => !(meta[part] || {})[code]));
    if (!Object.keys(add).length) continue;
    meta[part] = { ...add, ...(meta[part] || {}) };
    await back.metaPut(part, meta[part]).catch(() => {});
    tell('meta');
  }
  if (settings && b.settings && typeof b.settings === 'object') {
    let rooms = [];
    try {
      rooms = JSON.parse(localStorage.getItem('tf.rooms') || '[]');
    } catch {
      /* none */
    }
    /* the seat in the stories: only on a browser that is in no story yet (a cleared one), never over another's */
    const fresh = !Array.isArray(rooms) || !rooms.length;
    for (const k of SETTINGS) {
      const v = b.settings[k];
      if (typeof v !== 'string') continue;
      if (k === 'tf.token' || k === 'tf.rooms') {
        if (fresh && localStorage.getItem(k) !== v) {
          localStorage.setItem(k, v);
          out.settings = true;
        }
      } else if (localStorage.getItem(k) == null) localStorage.setItem(k, v);
    }
  }
  version++;
  return out;
}

/* ---------- what the first version kept, brought in once ---------- */
function oldList(key) {
  try {
    const l = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(l) ? l : [];
  } catch {
    return [];
  }
}
async function bringInOld() {
  if (typeof localStorage === 'undefined') return;
  const pics = [],
    lists = { campaigns: [], games: [], rooms: [], objects: [], cast: [], shelf: [] };
  for (const old of oldList('tf.campaigns')) {
    const c = migrateCampaign(old); // the hero of its first scene, its title picture as a picture of its own
    if (!c) continue;
    pics.push(...c.assets);
    lists.campaigns.push(campaignEntry(c));
  }
  for (const g of oldList('tf.games')) {
    if (!g || !g.save || g.save.twofoldSave !== 1) continue;
    const assets = (Array.isArray(g.save.assets) ? g.save.assets : []).filter((a) => a && a.id && a.data);
    pics.push(...assets);
    lists.games.push({
      id: g.id || rid(),
      name: g.name || g.save.name || 'Saved game',
      at: g.at || g.save.at || 0,
      turn: g.save.turn || 0,
      save: { ...g.save, assets: [] },
      pics: assets.map((a) => a.id),
    });
  }
  for (const r of oldList('tf.savedRooms'))
    if (r && r.scene) lists.rooms.push({ id: r.id || rid(), name: r.name || 'A room', scene: r.scene, at: r.at || 0, pics: picsOf(r.scene) });
  lists.objects = oldList('tf.objects').filter((o) => o && o.id && o.pics);
  for (const d of oldList('tf.own'))
    // drawings from the first sprite editor
    if (d && d.id && d.dataUrl && !lists.objects.some((o) => o.id === d.id))
      lists.objects.push({ id: d.id, name: d.name, cat: 'own', base: 'front', pics: { '': d.dataUrl }, in: d.in || {} });
  lists.cast = oldList('tf.cast').filter((c) => c && c.asset);
  lists.shelf = oldList('tf.prep').filter((x) => x && x.asset);
  let working = {};
  try {
    working = JSON.parse(localStorage.getItem('tf.working') || '{}') || {};
  } catch {
    /* no pointer */
  }
  /* into memory first (this session has them whatever happens), then onto the device */
  for (const [l, items] of Object.entries(lists)) {
    const seen = new Set(mem[l].map((x) => x[LISTS[l]]));
    const fresh = items.filter((x) => !seen.has(x[LISTS[l]]) && seen.add(x[LISTS[l]]));
    mem[l] = [...mem[l], ...fresh];
    lists[l] = fresh;
  }
  meta.working = { ...working, ...(meta.working || {}) };
  let ok = true;
  try {
    await back.picPut(pics.map((p) => ({ ...p, at: p.at || Date.now() })));
    for (const p of pics) picIds.add(p.id);
    for (const [l, items] of Object.entries(lists)) if (items.length) await back.write(l, records(l, items), []);
    await back.metaPut('working', meta.working);
  } catch {
    ok = false; // tried again next time; the old keys are still there
  }
  if (!ok) return;
  meta.migrated = 1;
  await back.metaPut('migrated', 1).catch(() => {});
  try {
    localStorage.setItem('tf.kept', back.kind);
  } catch {
    /* only a note */
  }
}

/* ---------- rooms ---------- */
/** A scene as a room for any story. A saved room stands alone: no steps, no ways out, nobody speaking. */
export function roomOf(name, scene) {
  const room = normScene(
    clone({
      backdrop: scene.backdrop,
      level: scene.level,
      weather: scene.weather,
      mood: scene.mood,
      dark: scene.dark,
      drawing: scene.drawing,
      entities: scene.entities,
      heroId: scene.heroId,
    }),
  );
  endStep(room, { lines: 'all', once: true, emote: true }); // nobody speaking
  return { id: rid(), name, scene: room, at: Date.now(), pics: picsOf(room) };
}

/**
 * Bring a saved room into a scene: the place and its things arrive, the hero stays who they are (with whatever
 * they carry) and stands where the room's hero stood.
 */
export function enterRoom(scene, room) {
  const sc = normScene(clone(room.scene)),
    there = sc.entities.find((e) => e.id === sc.heroId),
    hero = scene.entities.find((e) => e.id === scene.heroId);
  Object.assign(scene, {
    backdrop: sc.backdrop,
    level: sc.level,
    weather: sc.weather,
    mood: sc.mood,
    dark: sc.dark,
    drawing: sc.drawing,
    exits: [],
    sceneId: '',
  });
  const ids = new Map(sc.entities.filter((e) => e.id !== sc.heroId).map((e) => [e.id, rid()])); // things tied to each other stay tied
  scene.entities = [
    ...scene.entities.filter((e) => e.id === scene.heroId || (e.tie && e.tie.to === scene.heroId)),
    ...withNewIds(
      sc.entities.filter((e) => ids.has(e.id)),
      ids,
    ),
  ];
  if (hero && there) Object.assign(hero, { x: there.x, y: there.y });
  return scene;
}
