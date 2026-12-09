/*
 * This story and the library on this device (core/kept.js). Whatever is kept from a story — a campaign, a room, a
 * saved game — is kept with every picture of the story's own that it uses, fetched from the story once and stored
 * under its own id, so it shows in any story, and after this one has expired.
 */
import { app } from '../core/state.js';
import { assetUrl } from '../core/catalog.js';
import { kept, hasPicture, keepWith, campaignEntry, roomOf, freeName } from '../core/kept.js';
import { uid } from '../shared/clean.js';
import { rid } from '../core/dom.js';
import { picsOf } from '../shared/campaign.js';

/** Base64 of a picture's bytes. */
async function base64(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
/** One picture of this story, as the library keeps it — or null if the story does not have it. */
async function storyPicture(id) {
  const a = (app.S.assets || []).find((x) => x.id === id);
  if (!a) return null;
  const r = await fetch(assetUrl(app.code, 'c:' + id));
  if (!r.ok) return null;
  const blob = await r.blob();
  return {
    id,
    kind: a.kind,
    name: a.name,
    mime: blob.type || r.headers.get('content-type') || 'image/png',
    data: await base64(blob),
    ...(a.part ? { part: true } : {}),
    ...(a.views ? { views: a.views } : {}),
    ...(a.base ? { base: a.base } : {}),
    ...(a.res ? { res: a.res } : {}),
    at: Date.now(),
  };
}
/** The pictures among `ids` this device does not have yet, from this story. */
export async function storyPictures(ids) {
  const want = [...new Set(ids)].filter((id) => !hasPicture(id));
  return (await Promise.all(want.map((id) => storyPicture(id).catch(() => null)))).filter(Boolean);
}

/** Keep a campaign (shared/campaign.js, campaignOf) in the library, with its pictures. `same`: 'id' saves over the
 * campaign of the same id; 'name' over one of the same name. `ver`: the version this write makes (every write of a
 * campaign makes a new one: story/autosave.js tells by it whether the library changed elsewhere). True when it is kept. */
export async function keepCampaign(c, same = 'id', ver = rid()) {
  const entry = { ...campaignEntry(c, app.S.assets || []), ver };
  return keepWith('campaigns', entry, await storyPictures(entry.pics), same);
}

/** Keep the stage as a room for any story, with the pictures of its own it uses. Saved over a room of the same name. */
export async function keepRoom(name, scene) {
  const room = roomOf(name, scene);
  room.pics = picsOf(room.scene, app.S.assets || []);
  return keepWith('rooms', room, await storyPictures(room.pics), 'name');
}

/** Keep a cut scene — the steps of a turn — on the shelf, with the pictures of its own it uses. Kept over the cut scene
 * of the same name. */
export async function keepCut(name, frames) {
  const old = kept.shelf.all().find((x) => x.cut && x.name === name),
    item = { asset: old ? old.asset : 'cut:' + rid(), cut: true, name, at: Date.now(), frames, pics: picsOf(frames, app.S.assets || []) };
  return keepWith('shelf', item, await storyPictures(item.pics), 'asset');
}

/** Keep a cast set-up ({ id, name, at, things }) in the library, with the pictures of its own its things use. Saved
 * over one of the same name. */
export async function keepCast(set) {
  const item = { ...set, pics: picsOf(set.things, app.S.assets || []) };
  return keepWith('casts', item, await storyPictures(item.pics), 'name');
}

/** Keep a place — scenes with the ways between them ({ id, name, at, scenes }) — in the library. Saved over one of the
 * same name. */
export async function keepPlace(place) {
  const item = { ...place, pics: picsOf(place.scenes, app.S.assets || []) };
  return keepWith('places', item, await storyPictures(item.pics), 'name');
}

/** What a file brings (a campaign, a room, a cast set-up, a place, a saved game: `item` for the list `l`, with its
 * pictures `assets`) goes into the library; saved over one of the same name — a campaign over the one of its id only. */
export async function keepFromFile(l, item, assets = []) {
  const recs = assets.filter((a) => a && a.id && a.data && !hasPicture(a.id)).map((a) => ({ ...a, at: a.at || Date.now() }));
  const camp = l === 'campaigns',
    it = { ...item, pics: [...new Set([...(item.pics || []), ...assets.map((a) => a.id)])], ...(camp ? { ver: rid() } : {}) };
  return keepWith(l, it, recs, camp ? 'id' : 'name');
}
/** A campaign read from a file (shared/campaign.js cleanCampaign, with its pictures) goes into the library: in place of
 * `over` (a kept campaign it replaces: it takes its id), or beside every other one — with an id of its own if the
 * library has its id already, and a name not taken. The kept entry, or null. */
export async function keepCampaignFile(c, over = null) {
  const item = campaignEntry(c, c.assets || []);
  if (over) item.id = over.id;
  else {
    if (kept.campaigns.get(item.id)) item.id = uid();
    item.name = freeName('campaigns', item.name);
  }
  return (await keepFromFile('campaigns', item, c.assets || [])) ? kept.campaigns.get(item.id) : null;
}

/** Pictures of this story, with their data, to go into a file. */
export async function filePictures(ids) {
  const have = new Set(ids),
    recs = await Promise.all([...have].map((id) => storyPicture(id).catch(() => null)));
  return recs.filter(Boolean).map((r) => {
    const out = { ...r };
    delete out.at;
    return out;
  });
}

/** Keep a saved game (shared/save.js) in the library: its pictures go with the library's pictures. `o`: { id, name,
 * auto } — a game kept by itself after every turn (id 'autosave:<code>', replaced each time; auto: the story's code). */
export async function keepGame(save, o = {}) {
  const assets = (save.assets || []).filter((a) => a && a.id), // (a picture without its data is one this device has)
    entry = {
      id: o.id || rid(),
      name: o.name || save.name,
      at: save.at,
      turn: save.turn,
      ...(o.auto ? { auto: o.auto } : {}),
      save: { ...save, assets: [] },
      pics: assets.map((a) => a.id),
    };
  return keepWith(
    'games',
    entry,
    assets.filter((a) => a.data && !hasPicture(a.id)),
    o.id ? 'id' : 'name',
  );
}
