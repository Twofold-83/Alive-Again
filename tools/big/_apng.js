/*
 * Moving pictures (animated PNG, as the roused beings of tools/big/beings/ are): read one frame by frame, and write
 * one from its frames. 8 bit, palette or RGBA, not interlaced.
 *
 *   frames(buf)                  -> { w, h, plays, frames: [{ rgba, delay: [num, den] }] }  each frame as it is shown
 *                                   (the frames before it drawn under it, as the APNG rules say)
 *   write(canvases, delays, plays) -> Buffer   kit canvases of one size, each shown for its delay [num, den] seconds
 */
const zlib = require('zlib');

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function chunk(type, data) {
  const head = Buffer.alloc(4),
    body = Buffer.concat([Buffer.from(type, 'latin1'), data]),
    tail = Buffer.alloc(4);
  head.writeUInt32BE(data.length);
  let c = 0xffffffff;
  for (const b of body) c = CRC[(c ^ b) & 255] ^ (c >>> 8);
  tail.writeUInt32BE((c ^ 0xffffffff) >>> 0);
  return Buffer.concat([head, body, tail]);
}

function unfilter(raw, w, h, bpp) {
  const line = w * bpp,
    out = new Uint8Array(line * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (line + 1)];
    for (let i = 0; i < line; i++) {
      const v = raw[y * (line + 1) + 1 + i],
        a = i >= bpp ? out[y * line + i - bpp] : 0,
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
      } else if (f !== 0) throw new Error('bad PNG filter ' + f);
      out[y * line + i] = (v + p) & 255;
    }
  }
  return out;
}

/** Every frame of a moving picture as it is shown (RGBA, the whole picture), with how long it is shown. */
function frames(buf) {
  let o = 8,
    w = 0,
    h = 0,
    type = 6,
    pal = null,
    trns = null,
    plays = 0,
    cur = null;
  const list = [];
  while (o < buf.length) {
    const len = buf.readUInt32BE(o),
      t = buf.toString('latin1', o + 4, o + 8),
      d = buf.subarray(o + 8, o + 8 + len);
    o += len + 12;
    if (t === 'IHDR') {
      w = d.readUInt32BE(0);
      h = d.readUInt32BE(4);
      type = d[9];
      if (d[8] !== 8 || d[12] || (type !== 3 && type !== 6)) throw new Error('unsupported PNG');
    } else if (t === 'PLTE') pal = d;
    else if (t === 'tRNS') trns = d;
    else if (t === 'acTL') plays = d.readUInt32BE(4);
    else if (t === 'fcTL') {
      cur = {
        w: d.readUInt32BE(4),
        h: d.readUInt32BE(8),
        x: d.readUInt32BE(12),
        y: d.readUInt32BE(16),
        dn: d.readUInt16BE(20),
        dd: d.readUInt16BE(22),
        dop: d[24],
        bop: d[25],
        data: [],
      };
      list.push(cur);
    } else if (t === 'IDAT') {
      if (!cur) {
        cur = { w, h, x: 0, y: 0, dn: 1, dd: 10, dop: 0, bop: 0, data: [], hidden: true }; // a still picture that is not a frame
        list.push(cur);
      }
      cur.data.push(d);
    } else if (t === 'fdAT') cur.data.push(d.subarray(4));
    else if (t === 'IEND') break;
  }
  const bpp = type === 3 ? 1 : 4,
    colour = (pix, i) =>
      type === 3
        ? [pal[pix[i] * 3], pal[pix[i] * 3 + 1], pal[pix[i] * 3 + 2], trns && pix[i] < trns.length ? trns[pix[i]] : 255]
        : [pix[i * 4], pix[i * 4 + 1], pix[i * 4 + 2], pix[i * 4 + 3]];
  let canvas = new Uint8Array(w * h * 4);
  const shown = [];
  const played = list.filter((f) => !f.hidden);
  for (const f of played.length ? played : list) {
    const pix = unfilter(zlib.inflateSync(Buffer.concat(f.data)), f.w, f.h, bpp),
      before = f.dop === 2 ? canvas.slice() : null;
    for (let y = 0; y < f.h; y++)
      for (let x = 0; x < f.w; x++) {
        const c = colour(pix, y * f.w + x),
          at = ((f.y + y) * w + f.x + x) * 4;
        if (f.bop === 0 || c[3] === 255) canvas.set(c, at);
        else if (c[3]) {
          const a = c[3] / 255,
            b = canvas[at + 3] / 255,
            oa = a + b * (1 - a);
          for (let k = 0; k < 3; k++) canvas[at + k] = Math.round((c[k] * a + canvas[at + k] * b * (1 - a)) / oa);
          canvas[at + 3] = Math.round(oa * 255);
        }
      }
    shown.push({ w, h, rgba: canvas.slice(), delay: [f.dn, f.dd || 100] });
    if (f.dop === 1) for (let y = 0; y < f.h; y++) canvas.fill(0, ((f.y + y) * w + f.x) * 4, ((f.y + y) * w + f.x + f.w) * 4);
    else if (f.dop === 2) canvas = before;
  }
  return { w, h, plays, frames: shown };
}

/** Write a moving picture from kit canvases (null or [r, g, b(, a)] pixels): palette colours where they fit; each
 * frame after the first holds only the box that changed. */
function write(canvases, delays, plays = 0) {
  const W = canvases[0].w,
    H = canvases[0].h,
    key = (p) => (p ? ((p[0] << 24) >>> 0) + (p[1] << 16) + (p[2] << 8) + (p.length > 3 ? p[3] : 255) : 0),
    cols = new Map([[0, 0]]);
  for (const c of canvases) {
    if (c.w !== W || c.h !== H) throw new Error('the frames of a moving picture are of one size');
    for (const p of c.px) if (!cols.has(key(p))) cols.set(key(p), cols.size);
  }
  const indexed = cols.size <= 256,
    bpp = indexed ? 1 : 4,
    out = [Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])],
    head = Buffer.alloc(13);
  head.writeUInt32BE(W, 0);
  head.writeUInt32BE(H, 4);
  head[8] = 8;
  head[9] = indexed ? 3 : 6;
  out.push(chunk('IHDR', head));
  const ac = Buffer.alloc(8);
  ac.writeUInt32BE(canvases.length, 0);
  ac.writeUInt32BE(plays, 4);
  out.push(chunk('acTL', ac));
  if (indexed) {
    const keys = [...cols.keys()];
    out.push(chunk('PLTE', Buffer.from(keys.flatMap((k) => (k ? [(k >>> 24) & 255, (k >>> 16) & 255, (k >>> 8) & 255] : [0, 0, 0])))));
    out.push(chunk('tRNS', Buffer.from(keys.map((k) => k & 255))));
  }
  let seq = 0;
  canvases.forEach((c, n) => {
    let x0 = 0,
      y0 = 0,
      x1 = W - 1,
      y1 = H - 1;
    if (n) {
      const was = canvases[n - 1].px;
      [x0, y0, x1, y1] = [W, H, -1, -1];
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++)
          if (key(was[y * W + x]) !== key(c.px[y * W + x])) {
            x0 = Math.min(x0, x);
            y0 = Math.min(y0, y);
            x1 = Math.max(x1, x);
            y1 = Math.max(y1, y);
          }
      if (x1 < 0) [x0, y0, x1, y1] = [0, 0, 0, 0];
    }
    const fw = x1 - x0 + 1,
      fh = y1 - y0 + 1,
      raw = Buffer.alloc((fw * bpp + 1) * fh);
    for (let y = 0; y < fh; y++)
      for (let x = 0; x < fw; x++) {
        const p = c.px[(y0 + y) * W + x0 + x],
          at = y * (fw * bpp + 1) + 1 + x * bpp;
        if (indexed) raw[at] = cols.get(key(p));
        else if (p) raw.set([p[0], p[1], p[2], p.length > 3 ? p[3] : 255], at);
      }
    const fc = Buffer.alloc(26),
      [dn, dd] = delays[n] || [1, 10];
    fc.writeUInt32BE(seq++, 0);
    fc.writeUInt32BE(fw, 4);
    fc.writeUInt32BE(fh, 8);
    fc.writeUInt32BE(x0, 12);
    fc.writeUInt32BE(y0, 16);
    fc.writeUInt16BE(dn, 20);
    fc.writeUInt16BE(dd, 22);
    fc[24] = 0; // the frame stays as it is under the next (which only changes its box)
    fc[25] = 0; // and is written over what was there, not blended with it
    out.push(chunk('fcTL', fc));
    const z = zlib.deflateSync(raw, { level: 9 });
    if (!n) out.push(chunk('IDAT', z));
    else {
      const s = Buffer.alloc(4);
      s.writeUInt32BE(seq++);
      out.push(chunk('fdAT', Buffer.concat([s, z])));
    }
  });
  out.push(chunk('IEND', Buffer.alloc(0)));
  return Buffer.concat(out);
}

module.exports = { frames, write };
