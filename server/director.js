/* Things only the Director may ask for: "Tell Claude", the scenes on the map, a random place, custom art
 * (see actions.js for who may ask, and how both sides are told). */
import * as directorAI from './director-ai.js';
import { MAX_ASSET_BYTES, MAX_ASSETS, ASSET_MIME, MAX_AI_CALLS, FINE } from './config.js';
import { uid, str, fail } from './util.js';
import { cleanScene } from './scene.js';
import { cleanMapScenes } from '../public/shared/save.js';
import { cleanCloseups } from '../public/shared/closeups.js';
import { cleanActionUi } from '../public/shared/actionui.js';
import { randomPlace } from './bots.js';
import { campChanged } from './campaign.js';
import { generateAsset } from './providers.js';

const aiBusy = new Set(); // codes of stories whose last "Tell Claude" is still being worked on (never saved: a restart frees them)

/** How many things the hero can carry in this story: the Director sets it for an adventure (the Player's screen). */
const bagMax = (room) => (room.rules.type === 'adventure' ? cleanActionUi(room.settings.actionUi).bag.max : undefined);

function storeAsset(room, kind, name, mime, data, link) {
  if (!ASSET_MIME.test(mime)) throw fail(400, 'Unsupported image type');
  if (!Buffer.isBuffer(data) || !data.length || data.length > MAX_ASSET_BYTES) throw fail(413, 'Image is too large');
  if (room.assets.length >= MAX_ASSETS) throw fail(409, 'This story already has the maximum number of custom assets');
  const asset = {
    id: uid(),
    kind: kind === 'backdrop' ? 'backdrop' : 'sprite',
    name: str(name, 40) || 'custom',
    mime,
    data: data.toString('base64'),
  };
  /* another picture of a thing already here: its side view, its used state, or both (see the sprite editor) */
  const base = link && room.assets.find((a) => a.id === link.of && a.kind === 'sprite' && !a.part);
  if (base && ['side', 'used', 'sideUsed', 'down', 'back', 'backUsed'].includes(link.view)) {
    asset.part = true;
    const old = base.views && base.views[link.view];
    if (old) room.assets = room.assets.filter((a) => a.id !== old); // drawn again: the earlier picture goes
    base.views = { ...(base.views || {}), [link.view]: asset.id };
  }
  if (link && link.base === 'side') asset.base = 'side'; // the main picture is the side view
  if (link && FINE.includes(link.res)) asset.res = link.res; // drawn finer: so many of its pixels to one pixel of a figure
  room.assets.push(asset);
  return { id: asset.id, kind: asset.kind, name: asset.name };
}
export async function actClaude(room, body) {
  // "tell Claude what happens": returns a new draft scene, commits nothing
  const text = str(body.text, 600);
  if (!text) throw fail(400, 'Describe what should happen first');
  if ((room.aiCalls || 0) >= MAX_AI_CALLS) throw fail(429, 'This story has used up its Claude requests');
  if (aiBusy.has(room.code)) throw fail(429, 'Claude is still working on your last request');
  const raw = body.scene && typeof body.scene === 'object' ? body.scene : {};
  const scene = cleanScene(raw, room.scene);
  const said = { said: str(raw.said, 160), action: str(raw.action, 300), target: raw.target, use: raw.use, roll: room.scene.roll };
  aiBusy.add(room.code);
  try {
    const out = await directorAI.interpret(directorAI.describe({ text, scene, raw: said, rules: room.rules, names: room.names }));
    room.aiCalls = (room.aiCalls || 0) + 1;
    return {
      ok: true,
      note: str(out && out.note, 300),
      scene: cleanScene(directorAI.applyOps(scene, out && out.ops, room.rules, { maxInv: bagMax(room) }), room.scene),
    };
  } finally {
    aiBusy.delete(room.code);
  }
}
/** The Director's close-ups: pictures to investigate, kept with the story (every change stays). */
export function actCloseups(room, body) {
  room.closeups = cleanCloseups(body.list);
  /* a close-up that is gone can no longer be looked at */
  for (const sc of [room.scene, ...room.scene.steps]) if (sc.inspect && !room.closeups.some((c) => c.id === sc.inspect.id)) sc.inspect = null;
  campChanged(room); // close-ups are the campaign's
  return { ok: true };
}
export async function actSaveScenes(room, body) {
  // the Director's prepared scenes (the scene workshop)
  room.scenes = cleanMapScenes(body.scenes);
  return { ok: true };
}
export async function actRandomScene() {
  return { ok: true, place: randomPlace() };
}
export async function actAddAsset(room, body) {
  const m = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(typeof body.dataUrl === 'string' ? body.dataUrl : '');
  if (!m) throw fail(400, 'Please pick a PNG, JPEG or WebP image');
  return {
    ok: true,
    asset: storeAsset(room, body.kind, body.name, m[1], Buffer.from(m[2], 'base64'), {
      of: body.of,
      view: body.view,
      base: body.base,
      res: body.res,
    }),
  };
}
export async function actGenerate(room, body) {
  const prompt = str(body.prompt, 200);
  if (!prompt) throw fail(400, 'Describe what you want first');
  const kind = body.kind === 'backdrop' ? 'backdrop' : 'sprite';
  const out = await generateAsset({ kind, prompt });
  return { ok: true, asset: storeAsset(room, kind, out.name || prompt, out.mime, out.data) };
}
