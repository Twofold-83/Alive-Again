/*
 * How large a picture of a story's own is, and how much of it is empty at its left and at its right: what the stage
 * needs to make the base of a thing as long as what is drawn of it (public/shared/scene-model.js baseOf). The server
 * measures each picture once, when it first needs it, and keeps the answer with the picture (asset.box: [w, h, left,
 * right] in pixels of the picture; null where it cannot be read), so the browser and the server walk the same floor.
 * PNG is read to its last pixel (a drawing of the sprite editor is one); a JPEG or a WebP only for its size (neither
 * is ever see-through at its sides); an SVG not at all.
 */
import zlib from 'node:zlib';
import { knowPictures } from '../public/shared/scene-model.js';

/** [w, h, left, right], or null. */
export function pictureBox(mime, buf) {
  try {
    if (mime === 'image/png') return pngBox(buf);
    if (mime === 'image/jpeg') return jpegSize(buf);
    if (mime === 'image/webp') return webpSize(buf);
  } catch {
    /* not a picture that can be read: it keeps the base of a tile */
  }
  return null;
}

/** A PNG: its size, and the first and last columns with anything drawn in them. */
function pngBox(buf) {
  if (buf.length < 33 || buf.toString('latin1', 1, 4) !== 'PNG') return null;
  let o = 8,
    w = 0,
    h = 0,
    depth = 8,
    type = 6,
    laced = 0,
    trns = null;
  const idat = [];
  while (o + 8 <= buf.length) {
    const len = buf.readUInt32BE(o),
      t = buf.toString('latin1', o + 4, o + 8),
      d = buf.subarray(o + 8, o + 8 + len);
    if (t === 'IHDR') {
      w = d.readUInt32BE(0);
      h = d.readUInt32BE(4);
      depth = d[8];
      type = d[9];
      laced = d[12];
    } else if (t === 'tRNS') trns = d;
    else if (t === 'IDAT') idat.push(d);
    else if (t === 'IEND') break;
    o += len + 12;
  }
  if (!w || !h) return null;
  /* only a picture that can be see-through is read pixel by pixel: with an alpha channel, or a palette with one */
  const alpha = type === 6 || type === 4 || (type === 3 && trns);
  if (!alpha || laced || w * h > 4e6) return [w, h, 0, 0];
  const chans = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type],
    bits = chans * depth,
    line = Math.ceil((w * bits) / 8),
    bpp = Math.max(1, bits >> 3),
    raw = zlib.inflateSync(Buffer.concat(idat)),
    out = Buffer.alloc(line * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (line + 1)],
      at = y * (line + 1) + 1;
    for (let i = 0; i < line; i++) {
      const a = i >= bpp ? out[y * line + i - bpp] : 0,
        b = y ? out[(y - 1) * line + i] : 0,
        c = y && i >= bpp ? out[(y - 1) * line + i - bpp] : 0;
      let p = 0;
      if (f === 1) p = a;
      else if (f === 2) p = b;
      else if (f === 3) p = (a + b) >> 1;
      else if (f === 4) {
        const q = a + b - c,
          pa = Math.abs(q - a),
          pb = Math.abs(q - b),
          pc = Math.abs(q - c);
        p = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      out[y * line + i] = (raw[at + i] + p) & 255;
    }
  }
  /* is the pixel at (x, y) drawn? */
  const drawn = (x, y) => {
    const row = y * line;
    if (type === 3) {
      const per = 8 / depth,
        byte = out[row + Math.floor(x / per)],
        k = (byte >> ((per - 1 - (x % per)) * depth)) & ((1 << depth) - 1);
      return k >= trns.length || trns[k] > 0;
    }
    const step = bits >> 3,
      last = row + x * step + step - (depth === 16 ? 2 : 1); // the alpha (its high byte, sixteen bits deep)
    return out[last] > 0;
  };
  let l = w,
    r = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < Math.min(l, w); x++)
      if (drawn(x, y)) {
        l = x;
        break;
      }
    for (let x = w - 1; x > r; x--)
      if (drawn(x, y)) {
        r = x;
        break;
      }
  }
  return r < 0 ? [w, h, 0, 0] : [w, h, l, w - 1 - r];
}

/** A JPEG: its size, from its first frame header. */
function jpegSize(buf) {
  let o = 2;
  while (o + 9 < buf.length) {
    if (buf[o] !== 0xff) return null;
    const m = buf[o + 1],
      len = buf.readUInt16BE(o + 2);
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [buf.readUInt16BE(o + 7), buf.readUInt16BE(o + 5), 0, 0];
    o += 2 + len;
  }
  return null;
}

/** A WebP: its size, from whichever kind of picture it holds. (A see-through WebP is taken as drawn to its edges.) */
function webpSize(buf) {
  if (buf.toString('latin1', 0, 4) !== 'RIFF' || buf.toString('latin1', 8, 12) !== 'WEBP') return null;
  const kind = buf.toString('latin1', 12, 16);
  if (kind === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff, 0, 0];
  if (kind === 'VP8L') {
    const b = buf.readUInt32LE(21);
    return [(b & 0x3fff) + 1, ((b >> 14) & 0x3fff) + 1, 0, 0];
  }
  if (kind === 'VP8X') return [buf.readUIntLE(24, 3) + 1, buf.readUIntLE(27, 3) + 1, 0, 0];
  return null;
}

/** Measure every picture of the story that has not been measured yet (kept with it), and let the stage's rules know
 * them all: called before a request is carried out, and before the story is sent. */
export function measurePictures(room) {
  for (const a of room.assets || [])
    if (a.box === undefined && a.kind !== 'backdrop') a.box = pictureBox(a.mime, Buffer.from(a.data || '', 'base64'));
  knowPictures(room.assets);
}
