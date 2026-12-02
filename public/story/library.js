/*
 * This story and the library on this device (core/kept.js). Whatever is kept from a story — a campaign, a room, a
 * saved game — is kept with every picture of the story's own that it uses, fetched from the story once and stored
 * under its own id, so it shows in any story, and after this one has expired.
 */
import { app } from '../core/state.js';
import { assetUrl } from '../core/catalog.js';
import { hasPicture, keepWith, campaignEntry, roomOf } from '../core/kept.js';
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
    at: Date.now(),
  };
}
/** The pictures among `ids` this device does not have yet, from this story. */
export async function storyPictures(ids) {
  const want = [...new Set(ids)].filter((id) => !hasPicture(id));
  return (await Promise.all(want.map((id) => storyPicture(id).catch(() => null)))).filter(Boolean);
}

/** Keep a campaign (shared/campaign.js, campaignOf) in the library, with its pictures. `same`: 'id' saves over the
 * campaign of the same id; 'name' over one of the same name. True when it is kept. */
export async function keepCampaign(c, same = 'id') {
  const entry = campaignEntry(c, app.S.assets || []);
  return keepWith('campaigns', entry, await storyPictures(entry.pics), same);
}

/** Keep the stage as a room for any story, with the pictures of its own it uses. Saved over a room of the same name. */
export async function keepRoom(name, scene) {
  const room = roomOf(name, scene);
  room.pics = picsOf(room.scene, app.S.assets || []);
  return keepWith('rooms', room, await storyPictures(room.pics), 'name');
}

/** Keep a saved game (shared/save.js) in the library: its pictures go with the library's pictures. */
export async function keepGame(save) {
  const assets = (save.assets || []).filter((a) => a && a.id && a.data),
    entry = { id: rid(), name: save.name, at: save.at, turn: save.turn, save: { ...save, assets: [] }, pics: assets.map((a) => a.id) };
  return keepWith(
    'games',
    entry,
    assets.filter((a) => !hasPicture(a.id)),
    'name',
  );
}
