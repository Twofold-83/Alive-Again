/*
 * Tiles drawn again in the house look (docs/ART-QUEUE.md, list 12): the ore walls and the cold coolant of the
 * spaceship. Each takes the place of the old bright picture of the same name. Like every tile: 16 x 16, fills its
 * square, no outline, no automatic shading, repeats without a seam.
 *
 *   tile-ore-coal, tile-ore-iron, tile-ore-gold, tile-ore-diamond   dark rough stone, as the cave walls, with a dull
 *                                                                     vein of coal, iron, gold or a pale crystal
 *   scifi-coolant                                                     a cold liquid glowing faintly blue-green
 *
 *   node tools/make-big.js --only=tiles-ore --out=<dir>
 */
module.exports = ({ hex, blend, rnd }) => {
  const out = {};
  const tile = (slug, draw, more) => (out[slug] = { w: 16, h: 16, shade: false, outline: false, draw, ...more });
  const wrap = (v) => ((v % 16) + 16) % 16;
  const put = (c, x, y, col) => c.set(wrap(x), wrap(y), col);
  /** the shortest way from a to b round the tile (it repeats) */
  const toward = (a, b) => {
    let d = b - a;
    if (d > 8) d -= 16;
    if (d < -8) d += 16;
    return d;
  };

  /* ---------- rough stone: flat lumps of rock with dark cracks between, lit from the upper left ---------- */
  const CRACK = hex('#1b1524'),
    ROCK = [hex('#262333'), hex('#30303f'), hex('#3a3c50'), hex('#545a6e')];
  /** n points scattered round the tile (it repeats): for every pixel, which point is nearest and how near the next */
  function cells(seed, n, squash = 1.3) {
    const r = rnd(seed),
      pts = [];
    for (let i = 0; i < n; i++) pts.push([r() * 16, r() * 16, r()]);
    const at = [];
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        let d1 = 99,
          d2 = 99,
          id = 0;
        pts.forEach((p, i) => {
          const d = Math.hypot(toward(p[0], x + 0.5), toward(p[1], y + 0.5) * squash);
          if (d < d1) {
            d2 = d1;
            d1 = d;
            id = i;
          } else if (d < d2) d2 = d;
        });
        at.push({ id, d1, d2, p: pts[id] });
      }
    return (x, y) => at[wrap(y) * 16 + wrap(x)];
  }
  /** lumps of rock: each one flat, a light edge where a crack lies above or left of it, a dark one below or right */
  function stone(c, seed, n = 6) {
    const cell = cells(seed, n),
      crack = (x, y) => cell(x, y).d2 - cell(x, y).d1 < 0.95,
      other = (x, y, a, b) => crack(x + a, y + b) || cell(x + a, y + b).id !== cell(x, y).id;
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        if (crack(x, y)) {
          c.set(x, y, CRACK);
          continue;
        }
        const flat = cell(x, y).p[2] < 0.45 ? 1 : 2;
        let k = flat;
        if (other(x, y, 0, -1) || other(x, y, -1, 0)) k = other(x, y, 0, -1) && other(x, y, -1, 0) ? 3 : flat + 1;
        else if (other(x, y, 0, 1) || other(x, y, 1, 0)) k = 0;
        c.set(x, y, ROCK[Math.min(3, k)]);
      }
  }
  /**
   * A vein of ore winding across the tile from edge to edge (it meets itself on the next tile): its middle at row y0,
   * swinging by amp; th(x) its thickness; body and light are its colours, the light along its upper edge; dark is the
   * crack it runs in.
   */
  function vein(c, { y0, amp, phase, th, body, mid, light, dark = CRACK, rough = 0.5 }, seed) {
    const r = rnd(seed),
      span = [];
    for (let x = 0; x < 16; x++) {
      const yc = y0 + amp * Math.sin((2 * Math.PI * x) / 16 + phase) + rough * Math.sin((4 * Math.PI * x) / 16 + phase * 1.7),
        t = th(x),
        a = Math.round(yc - t / 2),
        b = Math.round(yc + t / 2) - (t < 1.5 ? 1 : 0);
      span.push([a, b]);
    }
    for (let x = 0; x < 16; x++) {
      const [a, b] = span[x];
      put(c, x, a - 1, dark); // the crack it lies in
      put(c, x, b + 1, dark);
      for (let y = a; y <= b; y++) put(c, x, y, y === a ? (r() < 0.55 ? light : mid) : y === b ? body : r() < 0.3 ? mid : body);
    }
    return span;
  }

  /* ---------- the four ores ---------- */
  tile('tile-ore-coal', (c) => {
    stone(c, 11);
    const sheen = hex('#464c5e'),
      gloss = hex('#7a8296');
    /* a thick seam of coal, black and glittering coldly where it broke, and a thin one below */
    const s = vein(c, { y0: 5.5, amp: 1.4, phase: 0.4, th: (x) => 3 + (x % 7 === 3 ? 1 : 0), body: hex('#0c0b10'), mid: hex('#18161f'), light: sheen, dark: hex('#5e6274') }, 12);
    const r = rnd(14);
    for (let x = 0; x < 16; x++) {
      const [a, b] = s[x];
      for (let y = a + 1; y < b; y++) if (r() < 0.18) put(c, x, y, sheen);
    }
    for (const x of [3, 9, 14]) put(c, x, s[x][0], gloss);
    vein(c, { y0: 12.5, amp: 1, phase: 2.6, th: () => 1, body: hex('#100e15'), mid: hex('#18161f'), light: sheen, rough: 0.3 }, 13);
  });

  tile('tile-ore-iron', (c) => {
    stone(c, 21);
    /* a band of red-brown ironstone, and its rust bled down the rock under it */
    const s = vein(c, { y0: 7, amp: 2.2, phase: 1.1, th: (x) => 2 + (x % 5 === 2 ? 1 : 0), body: hex('#5a2e24'), mid: hex('#74402e'), light: hex('#94583a'), dark: hex('#201418') }, 22);
    const r = rnd(23);
    for (let x = 0; x < 16; x++) {
      if (r() < 0.45) continue;
      const len = 1 + Math.floor(r() * 3);
      for (let k = 2; k < 2 + len; k++) {
        const y = wrap(s[x][1] + k),
          was = c.get(x, y);
        if (was && was !== CRACK) c.set(x, y, blend(was, hex('#6a3424'), 0.45 - k * 0.07));
      }
    }
    for (const x of [2, 11]) put(c, x, s[x][0], hex('#b0704a')); // a fresh break
  });

  tile('tile-ore-gold', (c) => {
    stone(c, 31);
    /* a thin quartz vein carrying dull gold: ochre more than yellow, with a glint or two */
    const q = vein(c, { y0: 8, amp: 2.6, phase: 4.2, th: (x) => (x % 6 === 1 ? 3 : 2), body: hex('#4c4a50'), mid: hex('#5e5c60'), light: hex('#6e6c6c') }, 32);
    const r = rnd(33);
    for (let x = 0; x < 16; x++) {
      const [a, b] = q[x];
      for (let y = a; y <= b; y++) if (r() < 0.5) put(c, x, y, r() < 0.35 ? hex('#8a6c2c') : hex('#6a5424'));
    }
    for (const x of [4, 12]) {
      put(c, x, q[x][0], hex('#b0923e'));
      put(c, x + 1, q[x][0], hex('#8a6c2c'));
    }
    put(c, 4, q[4][0] - 1, hex('#c8ac5a')); // the glint
  });

  tile('tile-ore-diamond', (c) => {
    stone(c, 41);
    /* a grey quartz vein with two small pale crystals grown out of it */
    const q = vein(c, { y0: 9, amp: 1.8, phase: 5.3, th: () => 2, body: hex('#434a56'), mid: hex('#525a66'), light: hex('#66707c') }, 42);
    const glass = hex('#a8bcc4'),
      pale = hex('#cad8dc'),
      shade = hex('#5e7080'),
      bright = hex('#e4eeee');
    for (const [x, big] of [
      [4, true],
      [12, false],
    ]) {
      const y = q[x][0];
      /* a little six-sided crystal standing up out of the vein: lit face, shaded face, a glint at the point */
      const shape = big
        ? [
            [0, -4, pale],
            [-1, -3, pale],
            [0, -3, glass],
            [1, -3, shade],
            [-1, -2, pale],
            [0, -2, glass],
            [1, -2, shade],
            [-1, -1, glass],
            [0, -1, glass],
            [1, -1, shade],
          ]
        : [
            [0, -2, pale],
            [0, -1, glass],
            [1, -1, shade],
          ];
      for (const [dx, dy, col] of shape) put(c, x + dx, y + dy, col);
      put(c, x, y + (big ? -4 : -2), bright);
      put(c, x - 2, y - 1, CRACK); // the dark round its foot
      put(c, x + 2, y - 1, CRACK);
    }
  });

  /* ---------- the coolant: a cold liquid lit from within, the light playing on it in a net of bright lines ---------- */
  tile('scifi-coolant', (c) => {
    const DEEP = hex('#163842'),
      BASE = hex('#1d4a54'),
      LIFT = hex('#2c6670'),
      GLOW = hex('#4a9498'),
      CREST = hex('#7cc0bc'),
      GLINT = hex('#bfe6de');
    const cell = cells(51, 6, 1.15);
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const { d1, d2 } = cell(x, y),
          e = d2 - d1;
        c.set(x, y, e < 0.6 ? GLOW : e < 1.3 ? LIFT : d1 < 1.6 ? DEEP : BASE);
      }
    /* where the bright lines meet they burn brightest */
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        let n = 0;
        for (const [a, b] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          if (c.get(wrap(x + a), wrap(y + b)) === GLOW) n++;
        if (c.get(x, y) === GLOW && n >= 3) c.set(x, y, CREST);
      }
    put(c, 4, 4, GLINT);
    put(c, 12, 11, GLINT);
  }, { cat: 'scifi', name: 'coolant acid toxic cold glowing liquid pool blue green' });

  return out;
};
