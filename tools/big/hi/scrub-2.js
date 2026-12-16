/* Weak pictures drawn again (the December quality look-over, docs/ART-QUEUE.md §12), part 2: a thorn bush, sacks,
 * teeth, small animals, a fan, two cranked machines, pigeons, a clipped hedge and two creatures. Each keeps its slug,
 * its size on the stage and every picture it had. */
module.exports = (kit) => {
  const K0 = require('./_kit.js')(kit);
  const { K, hex, lite } = kit;
  const { P, ball, L, on, stroke, put, tilted, holes, add } = require('./_scrub.js')(kit, K0);
  /** A seeded run of numbers from 0 to 1, the same every time it is drawn. */
  const seq = (seed) => {
    let r = (seed * 2654435761) % 4294967296;
    return () => ((r = (r * 1664525 + 1013904223) % 4294967296) / 4294967296);
  };
  /** A quadratic curve from a through b to c, as points. */
  const curve = (a, b, c, n) => {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        u = 1 - t;
      out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
    }
    return out;
  };

  /* ---------- a black thorn bush, dripping ---------- */
  {
    const BR = P(hex('#3a2830'), { hi: hex('#7a6068'), l: hex('#56404a'), d: hex('#281c22'), dd: hex('#1a1216') }),
      THORN = hex('#9a8a86'),
      BLOOD = P(hex('#a01822'), { hi: hex('#e05a5a'), l: hex('#c02a30'), d: hex('#6e1018') });
    /** One cane: thick at the root, thinner to its end, thorns along it, a drop of blood on some. */
    const cane = (c, a, b, e, r, broken) => {
      const pts = curve(a, b, e, 40),
        n = broken ? 26 : pts.length - 1;
      for (let i = 0; i <= n; i++) {
        const [x, y] = pts[i],
          w = i < 12 ? 3 : i < 28 ? 2 : 1;
        c.rect(Math.round(x), Math.round(y), Math.round(x) + w - 1, Math.round(y) + w - 1, i % 7 < 2 ? BR.m : BR.l);
      }
      for (let i = 4; i < n; i += 4) {
        const [x, y] = pts[i],
          [x2, y2] = pts[i + 1],
          dx = x2 - x,
          dy = y2 - y,
          s = (i / 4) % 2 ? 1 : -1,
          nx = Math.round(-dy * s * 2.2),
          ny = Math.round(dx * s * 2.2);
        c.line(Math.round(x), Math.round(y), Math.round(x + nx), Math.round(y + ny), BR.l); // a thorn
        c.set(Math.round(x + nx), Math.round(y + ny), THORN);
        if (r() < 0.3) {
          L(c, `${Math.round(x + nx)},${Math.round(y + ny) + 1}:${Math.round(x + nx)},${Math.round(y + ny) + 2}`, BLOOD.m); // a drop gathering
          c.set(Math.round(x + nx), Math.round(y + ny) + 3, BLOOD.d);
          c.set(Math.round(x + nx), Math.round(y + ny) + 1, BLOOD.hi);
        }
      }
      if (broken) {
        const [x, y] = pts[n];
        L(c, `${Math.round(x) - 1},${Math.round(y)}:${Math.round(x) + 1},${Math.round(y) + 1}`, BLOOD.l); // the snapped end bleeds
        for (let k = 2; k < 12; k++) c.set(Math.round(x) + (k % 3 === 0 ? 1 : 0), Math.round(y) + k, k % 2 ? BLOOD.m : BLOOD.d);
      }
    };
    const bush = (c, w, used, seed) => {
      const r = seq(seed),
        m = Math.round(w / 2),
        b = c.h - 4;
      if (used) {
        L(c, `${m - 20},${b - 2}~${m + 22},${b + 1}`, BLOOD.d); // a pool at its foot
        L(c, `${m - 14},${b - 2}-${m + 10},${b - 2}`, BLOOD.m);
      }
      // each cane: its end, and the point it bows out through (brambles arch over and droop)
      const canes =
        w > 70
          ? [[4, 40, 6, 6], [18, 8, 30, 2], [m - 10, 2, m - 20, 10], [m + 14, 4, m + 4, 2], [w - 10, 10, w - 20, 0], [w - 4, 42, w - 4, 10], [10, 54, 2, 30], [w - 8, 56, w + 2, 36], [m + 24, 26, m + 30, 6]]
          : [[4, 40, 4, 8], [12, 8, 24, 0], [m + 4, 2, m - 8, 6], [w - 8, 10, w - 14, 0], [w - 4, 44, w - 2, 12], [6, 54, 0, 32]];
      canes.forEach(([ex, ey, bx, by], k) => cane(c, [m + (k % 3) - 1, b - 2], [bx, by], [ex, ey], r, used && k === 1));
      L(c, `${m - 8},${b - 6}~${m + 8},${b + 1}`, BR.d); // the dark knot of its roots
      on(c, `${m - 6},${b - 5}-${m + 4},${b - 5}`, BR.m);
    };
    add('hell-thorn-bush-blood', {
      res: 3,
      w: 84,
      h: 66,
      sw: 60,
      sh: 66,
      need: 'side used sideUsed',
      f: (c, used) => bush(c, 84, used, 3),
      s: (c, used) => bush(c, 60, used, 7),
    });
  }

  /* ---------- a pile of grain sacks ---------- */
  {
    const HS = P(hex('#b0915e'), { hi: hex('#dcc48e'), l: hex('#c8a872'), d: hex('#86693e'), dd: hex('#5e4828') }),
      TW = hex('#5a4024'),
      INK = hex('#4a3420'),
      GRAIN = [hex('#d8b458'), hex('#b8923a'), hex('#8a6a2a')],
      RAT = P(hex('#5e5450'));
    /** The weave: a fine check of two tones over the sack. */
    const weave = (c, x0, y0, x1, y1) => {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (c.get(x, y) === HS.m && (x + 2 * y) % 4 === 0) c.set(x, y, HS.l);
    };
    /** A sack lying on its side, its tied neck out to one side (dir -1 left, 1 right). */
    const lying = (c, x0, x1, y0, y1, dir) => {
      ball(c, x0, y0, x1, y1, HS);
      L(c, `${x0 + 3},${y1}-${x1 - 3},${y1}`, HS.dd); // it sags flat on the floor
      weave(c, x0, y0, x1, y1);
      const nx = dir < 0 ? x0 - 5 : x1 + 1,
        ny = Math.round((y0 + y1) / 2);
      L(c, `${nx},${ny - 4}:${nx + 4},${ny + 3}`, HS.m); // the gathered neck
      L(c, `${nx + (dir < 0 ? 3 : 1)},${ny - 4}:${nx + (dir < 0 ? 4 : 2)},${ny + 3}`, TW); // the twine round it
      L(c, `${dir < 0 ? nx - 3 : nx + 5},${ny - 5}:${dir < 0 ? nx : nx + 7},${ny + 4}`, HS.l); // the ruffled end
      for (let y = ny - 5; y <= ny + 4; y += 2) c.set(dir < 0 ? nx - 3 : nx + 7, y, HS.d);
      for (let k = -1; k <= 1; k++) L(c, `${dir < 0 ? x0 + 1 : x1 - 1},${ny + k * 4}-${dir < 0 ? x0 + 7 : x1 - 7},${ny + k * 6}`, HS.d); // folds from the neck
    };
    /** A sack standing up, its neck tied at the top; a mark stencilled on it. */
    const upright = (c, x0, x1, y0, y1) => {
      const m = Math.round((x0 + x1) / 2);
      c.poly([[x0 + 4, y0 + 8], [m - 4, y0 + 4], [m + 4, y0 + 4], [x1 - 4, y0 + 8], [x1, y0 + 16], [x1, y1 - 5], [x1 - 4, y1], [x0 + 4, y1], [x0, y1 - 5], [x0, y0 + 16]], HS.m); // a full sack, slumped
      L(c, `${x0 + 1},${y0 + 16}-${x0 + 1},${y1 - 5} ${x0 + 2},${y0 + 12}-${x0 + 2},${y1 - 3} ${x0 + 4},${y0 + 9}-${m - 4},${y0 + 5}`, HS.l);
      L(c, `${x1 - 1},${y0 + 16}-${x1 - 1},${y1 - 5} ${x1 - 2},${y1 - 4}-${x1 - 4},${y1 - 1} ${x0 + 4},${y1}-${x1 - 4},${y1}`, HS.d);
      L(c, `${x0 + 4},${y1 - 1}-${x1 - 5},${y1 - 1}`, HS.d);
      weave(c, x0, y0 + 4, x1, y1);
      L(c, `${m - 4},${y0 - 1}:${m + 4},${y0 + 5}`, HS.m); // the gathered neck
      L(c, `${m - 4},${y0 + 1}:${m + 4},${y0 + 2}`, TW); // twine
      c.set(m + 5, y0 + 3, TW);
      c.set(m + 6, y0 + 5, TW);
      for (let x = m - 6; x <= m + 6; x++) {
        const h = 3 + ((x * 7) % 4); // the cloth above the twine, bunched and ragged
        L(c, `${x},${y0 - h}:${x},${y0 - 1}`, x % 2 ? HS.l : HS.m);
        c.set(x, y0 - h, x % 3 ? HS.hi : HS.d);
      }
      L(c, `${m - 3},${y0 + 5}-${m - 9},${y0 + 11} ${m + 3},${y0 + 5}-${m + 9},${y0 + 11} ${m},${y0 + 6}-${m},${y0 + 10}`, HS.d); // folds
      // the miller's mark: a ring with a wheat ear in it
      const my = Math.round((y0 + y1) / 2) + 3;
      for (let a = 0; a < 20; a++) c.set(Math.round(m + Math.cos(a / 3.18) * 6), Math.round(my + Math.sin(a / 3.18) * 5), INK);
      L(c, `${m},${my - 3}-${m},${my + 3} ${m - 2},${my - 1}-${m},${my} ${m + 2},${my - 1}-${m},${my} ${m - 2},${my + 1}-${m},${my + 2} ${m + 2},${my + 1}-${m},${my + 2}`, INK);
    };
    const grain = (c, x0, x1, top, b, seed) => {
      const r = seq(seed),
        m = (x0 + x1) / 2,
        hw = (x1 - x0) / 2;
      for (let x = x0; x <= x1; x++) {
        const t = (x - m) / hw,
          yy = Math.round(b - (b - top) * Math.max(0, 1 - t * t));
        for (let y = yy; y <= b; y++) c.set(x, y, GRAIN[r() < 0.5 ? 1 : r() < 0.6 ? 0 : 2]);
      }
    };
    const rat = (c, x, y) => {
      ball(c, x, y - 6, x + 10, y, RAT); // a rat at the spilled grain
      L(c, `${x - 4},${y - 4}:${x + 1},${y - 1}`, RAT.m);
      c.set(x - 5, y - 2, hex('#c89090'));
      c.set(x - 2, y - 4, K);
      L(c, `${x - 1},${y - 7}:${x},${y - 6}`, hex('#c89090'));
      L(c, `${x + 10},${y - 1}-${x + 16},${y}`, hex('#b08080'));
    };
    const pile = (c, used) => {
      lying(c, 10, 38, 33, 54, -1);
      lying(c, 34, 63, 32, 54, 1);
      if (used) {
        // the right-hand sack slit along its belly, the grain running out
        L(c, '44,48-58,46 45,49-57,47', HS.dd);
        grain(c, 50, 79, 44, 54, 5);
        for (let i = 0; i < 6; i++) c.set(52 + i * 2, 49 + (i % 2), GRAIN[0]);
        rat(c, 66, 46);
      }
      upright(c, 21, 50, 12, 41);
    };
    const pileSide = (c, used) => {
      ball(c, 4, 31, 37, 54, HS); // the two below, end on, one behind the other
      weave(c, 4, 31, 37, 54);
      L(c, '5,54-36,54', HS.dd);
      L(c, '6,33:9,36 32,33:35,36', HS.l); // the corners of its stitched bottom
      L(c, '9,37-32,37', HS.d); // the seam
      for (let x = 10; x < 32; x += 3) c.set(x, 36, HS.dd);
      if (used) grain(c, 26, 45, 46, 54, 9);
      upright(c, 7, 34, 12, 40);
    };
    add('medieval-grain-sacks-pile', {
      res: 3,
      w: 72,
      h: 57,
      sw: 42,
      sh: 57,
      u: [81, 57],
      su: [48, 57],
      need: 'side used sideUsed',
      f: (c, used) => pile(c, used),
      s: (c, used) => pileSide(c, used),
    });
  }

  /* ---------- a heap of teeth ---------- */
  {
    const TH = P(hex('#e2dac2'), { hi: hex('#f6f0e0'), l: hex('#ece6d2'), d: hex('#b8ae96'), dd: hex('#8a8270') }),
      GAP = hex('#3a2a24'),
      GOLD = hex('#d0a840'),
      BLOOD = P(hex('#8a1a22')),
      STEEL = P(hex('#7a7e88'), { hi: hex('#c4c8d0') });
    const TEETH = [
      [' hh hh ', 'hllmlld', 'lmmmmmd', 'lmmmmmd', ' mmmmd ', ' dd dd ', ' dd dd ', ' d   d '], // a molar
      [' hhh ', 'hllld', 'lmmmd', 'lmmmd', ' mmd ', ' mmd ', '  d  ', '  d  '], // an incisor
      ['  h  ', ' hld ', 'hlmmd', 'lmmmd', ' mmd ', ' mmd ', '  d  ', '  d  ', '  d  '], // a canine
    ];
    /** One tooth at x, y, turned any of four ways; now and then a gold filling or a speck of blood. */
    const tooth = (c, x, y, kind, turn, r) => {
      let rows = TEETH[kind];
      if (turn & 1) rows = [...rows].reverse(); // roots up
      if (turn & 2) rows = [...rows[0]].map((_, i) => rows.map((row) => row[i]).join('')); // lying on its side
      const pal = { h: TH.hi, l: TH.l, m: TH.m, d: TH.d };
      rows.forEach((row, j) => [...row].forEach((ch, i) => pal[ch] && c.set(x + i, y + j, pal[ch])));
      if (r() < 0.12) c.set(x + 2, y + 2, GOLD);
      if (r() < 0.08) c.set(x + 3, y + 3, BLOOD.m);
    };
    const heap = (c, w, used, seed) => {
      const r = seq(seed),
        b = c.h - 3,
        m = w / 2,
        hw = w / 2 - 4,
        top = b - 26;
      const yTop = (x) => Math.round(b - (b - top) * Math.max(0, 1 - ((x - m) / hw) ** 2) ** 0.8);
      for (let x = 3; x < w - 3; x++) for (let y = yTop(x); y <= b; y++) c.set(x, y, GAP);
      for (let y = top - 4; y <= b - 5; y += 5)
        for (let x = 3 + ((y / 5) % 2) * 3; x < w - 7; x += 6) {
          const xx = Math.round(x + (r() - 0.5) * 3),
            yy = Math.round(y + (r() - 0.5) * 2);
          if (yy + 3 < yTop(xx + 3)) continue;
          tooth(c, xx, yy, Math.floor(r() * 3), Math.floor(r() * 4), r);
        }
      for (let x = 4; x < w - 4; x += 3) if (c.get(x, b)) c.set(x, b, TH.dd);
      if (used) {
        // a pair of dental pliers driven into the heap, a bloody tooth in their jaws
        stroke(c, `${Math.round(m) + 2},${top + 6} ${Math.round(m) + 14},${top - 20}`, 2, STEEL.m);
        stroke(c, `${Math.round(m) + 6},${top + 6} ${Math.round(m) + 18},${top - 20}`, 2, STEEL.d);
        L(c, `${Math.round(m) + 2},${top + 6}-${Math.round(m) + 14},${top - 20}`, STEEL.hi);
        L(c, `${Math.round(m) + 13},${top - 24}:${Math.round(m) + 20},${top - 19}`, STEEL.m); // the joint
        L(c, `${Math.round(m) + 12},${top - 30}:${Math.round(m) + 16},${top - 25}`, TH.m); // the tooth it holds
        L(c, `${Math.round(m) + 13},${top - 25}:${Math.round(m) + 15},${top - 24}`, BLOOD.m);
        for (let k = 0; k < 8; k++) c.set(Math.round(m) + 10 - k, top + 2 + k, BLOOD.m);
      }
    };
    add('nightmare-pile-of-teeth', {
      res: 3,
      w: 66,
      h: 36,
      sw: 48,
      sh: 36,
      u: [66, 60],
      su: [48, 60],
      need: 'side used sideUsed',
      f: (c, used) => heap(c, 66, used, 4),
      s: (c, used) => heap(c, 48, used, 8),
    });
  }

  /* ---------- a pine marten ---------- */
  {
    const FUR = P(hex('#5a3a24'), { hi: hex('#8e6440'), l: hex('#74502f'), d: hex('#40291a'), dd: hex('#2c1c12') }),
      BIB = P(hex('#e0b462'), { l: hex('#f0cc80') }),
      EAR = hex('#d8c4a0'),
      NOSE = hex('#1a1416'),
      EYE = hex('#120e10'),
      TOOTH = hex('#f0ece0'),
      MOUTH = hex('#7a2e2e');
    /** Walking, side on, facing left: a long low body, short legs, a bushy tail. */
    const walk = (c) => {
      L(c, '16,20:18,25 38,19:40,25', FUR.dd); // far legs
      stroke(c, '40,12 46,10 51,12 53,17', 5, FUR.m); // the bushy tail
      L(c, '41,11-50,10 51,11-52,14', FUR.l);
      on(c, '44,15-50,15 51,16-53,20', FUR.d);
      L(c, '52,19:54,21', FUR.dd);
      ball(c, 11, 10, 43, 21, FUR); // the long body
      on(c, '15,10-40,10', FUR.l);
      L(c, '13,19:16,25 34,19:37,25', FUR.d); // near legs
      L(c, '12,24:16,25 33,24:37,25', FUR.dd);
      c.poly([[2, 12], [6, 8], [10, 5], [16, 6], [19, 11], [17, 17], [8, 16], [3, 14]], FUR.m); // the head, tapering to the nose
      L(c, '4,11-8,8 9,7-14,6', FUR.l);
      L(c, '13,15-18,12', FUR.d);
      c.poly([[6, 15], [14, 15], [17, 19], [15, 22], [11, 21], [8, 18]], BIB.m); // the creamy bib, throat to chest
      L(c, '7,15-13,15', BIB.l);
      L(c, '1,12:2,13', NOSE);
      L(c, '7,9:8,10', EYE);
      L(c, '12,2:16,6', FUR.m); // a big round ear, pale-rimmed
      L(c, '12,2-16,2 12,2-12,5', EAR);
      c.clear(16, 2);
    };
    /** Bounding: back arched, forelegs reaching, hind legs thrust out behind, tail streaming. */
    const leap = (c) => {
      stroke(c, '44,14 51,10 57,11 61,15', 5, FUR.m);
      L(c, '50,9-58,10', FUR.l);
      stroke(c, '15,20 9,25 5,28', 3, FUR.d); // forelegs reaching
      stroke(c, '40,20 47,26 52,30', 3, FUR.d); // hind legs thrust back
      c.poly([[12, 14], [22, 6], [34, 5], [44, 10], [46, 18], [36, 22], [20, 22]], FUR.m); // the arched body
      on(c, '16,11-22,7 23,6-34,6 35,6-43,10', FUR.l);
      on(c, '20,21-36,21', FUR.d);
      stroke(c, '18,20 12,26 8,29', 3, FUR.m);
      stroke(c, '38,19 44,26 49,31', 3, FUR.m);
      ball(c, 4, 9, 17, 20, FUR, -0.1);
      L(c, '2,13:6,16', FUR.m);
      c.set(2, 13, NOSE);
      c.set(3, 13, NOSE);
      L(c, '8,18:15,23', BIB.m);
      L(c, '8,12:9,13', EYE);
      L(c, '11,6:14,9', FUR.m);
      L(c, '11,6-14,6', EAR);
    };
    /** Sitting up, face on, the bib bright on its chest; hissing when used. */
    const sit = (c, hiss) => {
      stroke(c, '24,39 30,37 33,31 32,24', 5, FUR.m); // the tail curled round
      L(c, '31,24:33,30', FUR.l);
      ball(c, 11, 15, 25, 41, FUR); // the body, upright and slim
      c.poly([[14, 17], [22, 17], [24, 24], [22, 31], [18, 34], [14, 31], [12, 24]], BIB.m); // the bib
      L(c, '15,18-21,18 13,22-13,28', BIB.l);
      L(c, '15,34 17,35 19,35 21,34', BIB.m);
      L(c, '12,39:16,42 20,39:24,42', FUR.dd); // hind feet
      L(c, '13,27:16,30 20,27:23,30', FUR.d); // forepaws held to the chest
      c.poly([[9, 9], [12, 5], [18, 3], [24, 5], [27, 9], [25, 14], [18, 19], [11, 14]], FUR.m); // the face, broad at the ears, pointed at the nose
      L(c, '11,8-13,5 14,4-18,3', FUR.l);
      L(c, '24,6-26,10 25,11-20,17', FUR.d);
      L(c, '7,1:12,6 24,1:29,6', FUR.m); // big round ears
      L(c, '7,1-12,1 24,1-29,1 7,1-7,5 29,1-29,5', EAR);
      c.clear(7, 1);
      c.clear(29, 1);
      L(c, '15,14:21,17', BIB.l); // the pale muzzle
      L(c, '17,14:19,15', NOSE);
      L(c, '13,9:14,10 22,9:23,10', EYE);
      if (hiss) {
        L(c, '15,16:21,19', MOUTH);
        L(c, '15,16 21,16 16,19 20,19', TOOTH);
        L(c, '7,1:12,3 24,1:29,3', FUR.d); // ears laid back
        L(c, '12,8-15,9 24,8-21,9', FUR.dd);
      }
    };
    add('pine-marten', {
      res: 4,
      w: 56,
      h: 28,
      sw: 36,
      sh: 44,
      u: [64, 36],
      su: [36, 44],
      need: 'side used sideUsed',
      f: (c, used) => (used ? leap(c) : walk(c)),
      s: (c, used) => sit(c, used),
    });
  }

  /* ---------- a paper fan spread on the wall ---------- */
  {
    const PAP = P(hex('#e4d8bc'), { hi: hex('#f4ecd8') }),
      RIB = P(hex('#9a6a3a')),
      LAC = P(hex('#3a1e1e'), { l: hex('#5a2e2c') }),
      SUN = hex('#b83a30'),
      BLOS = hex('#d88a98'),
      BRANCH = hex('#4a3424'),
      TASSEL = P(hex('#a8303a')),
      BRASS = hex('#c8a24a');
    /** The fan open from angle a0 to a1 (radians, 0 = right, going round anticlockwise) about px, py. */
    const fan = (c, px, py, R, a0, a1, painted) => {
      const n = 16,
        r0 = R * 0.36;
      for (let y = py - R - 1; y <= py + 1; y++)
        for (let x = px - R - 1; x <= px + R + 1; x++) {
          const dx = x - px,
            dy = py - y,
            d = Math.hypot(dx, dy),
            a = Math.atan2(dy, dx);
          if (d > R || a < a0 - 0.001 || a > a1 + 0.001) continue;
          const k = Math.floor(((a - a0) / (a1 - a0)) * n),
            f = ((a - a0) / (a1 - a0)) * n - k;
          if (d >= r0) c.set(x, y, f < 0.12 ? PAP.d : k % 2 ? PAP.m : PAP.l); // pleated paper
          else if (Math.abs(f - 0.5) < 0.25 || d < 3) c.set(x, y, RIB.m); // the ribs, bare near the rivet
        }
      if (painted) {
        // a red sun and a blossoming branch painted across the pleats
        const sx = Math.round(px + Math.cos((a0 + a1) / 2 + 0.35) * R * 0.66),
          sy = Math.round(py - Math.sin((a0 + a1) / 2 + 0.35) * R * 0.66);
        for (let y = sy - 4; y <= sy + 4; y++) for (let x = sx - 4; x <= sx + 4; x++) if ((x - sx) ** 2 + (y - sy) ** 2 <= 17 && c.get(x, y)) c.set(x, y, SUN);
        const bx = px - Math.round(R * 0.72),
          by = py - Math.round(R * 0.3);
        for (let i = 0; i < 26; i++) {
          const x = bx + i,
            y = by - Math.round(i * 0.42 + Math.sin(i / 3) * 1.2);
          if (c.get(x, y) && Math.hypot(x - px, py - y) > r0) c.set(x, y, BRANCH);
          if (i % 5 === 2) for (const [ox, oy] of [[0, -1], [1, -1], [0, -2], [-1, -1]]) if (c.get(x + ox, y + oy)) c.set(x + ox, y + oy, BLOS);
        }
      }
      // the lacquered guard sticks at both edges
      for (const a of [a0, a1]) for (let d = 1; d <= R; d++) c.set(Math.round(px + Math.cos(a) * d), Math.round(py - Math.sin(a) * d), d > R - 2 ? LAC.l : LAC.m);
      c.set(px, py, BRASS);
      c.set(px + 1, py, BRASS);
    };
    const tassel = (c, x, y, len) => {
      L(c, `${x},${y}:${x},${y + len}`, TASSEL.d);
      L(c, `${x - 1},${y + len}:${x + 1},${y + len + 1}`, TASSEL.m);
      for (let i = -2; i <= 2; i++) L(c, `${x + i},${y + len + 2}:${x + i},${y + len + 5}`, i % 2 ? TASSEL.m : TASSEL.l);
    };
    add('paper-fan-wall-spread', {
      res: 4,
      w: 56,
      h: 32,
      sw: 24,
      sh: 32,
      u: [40, 44],
      su: [24, 44],
      need: 'side used sideUsed',
      f(c, used) {
        if (!used) return fan(c, 28, 29, 26, 0, Math.PI, true);
        fan(c, 20, 30, 27, Math.PI / 3, (2 * Math.PI) / 3 + 0.25, true); // folded part-way, on a cord
        tassel(c, 20, 31, 3);
      },
      s(c, used) {
        // edge on: the pleats folded against the wall, a thin zigzag
        for (let y = 4; y <= 29; y++) {
          const x = 11 + ((y >> 1) % 2);
          c.rect(x, y, x + 2, y, y % 2 ? PAP.m : PAP.d);
        }
        L(c, '11,4:14,5', LAC.m);
        L(c, '11,28:14,30', RIB.m);
        if (used) tassel(c, 12, 31, 3);
      },
    });
  }

  /* ---------- a sock-knitting machine, cranked by hand ---------- */
  {
    const IR = P(hex('#2c2a30'), { hi: hex('#6a6870'), l: hex('#46444c') }),
      ST = P(hex('#8a8e98'), { hi: hex('#d0d4dc'), l: hex('#aeb2bc') }),
      GILT = hex('#c8a24a'),
      WOOL = P(hex('#8a3a3a'), { hi: hex('#c87a6a'), l: hex('#a85048') }),
      GREY = P(hex('#7a7468')),
      KNOB = hex('#7a5232');
    const machine = (c, used, flip) => {
      const X = (x) => (flip ? 31 - x : x),
        sock = used ? 66 : 47;
      // the yarn mast and its tension spring
      L(c, `${X(16)},3:${X(16)},20`, ST.d);
      L(c, `${Math.min(X(14), X(18))},3:${Math.max(X(14), X(18))},4`, ST.m);
      for (let y = 6; y < 12; y += 2) c.set(X(17), y, ST.hi);
      // a cone of wool on a little shelf, the yarn running up to the mast
      L(c, `${X(1)},24:${X(9)},25`, IR.m);
      L(c, `${X(1)},24-${X(9)},24`, IR.hi);
      for (let y = 12; y <= 23; y++) {
        const hw = 1 + ((y - 12) >> 2);
        L(c, `${X(5 - hw)},${y}-${X(5 + hw)},${y}`, (y >> 1) % 2 ? WOOL.m : WOOL.l);
        c.set(X(5 - hw), y, WOOL.hi);
        c.set(X(5 + hw), y, WOOL.d);
      }
      L(c, `${X(5)},10:${X(5)},11`, GREY.l); // the paper core at its tip
      c.line(X(5), 10, X(15), 3, WOOL.l);
      // the knitted sock coming out underneath, a weight hung on it
      L(c, `${Math.min(X(12), X(19))},38:${Math.max(X(12), X(19))},${sock}`, WOOL.m);
      for (let y = 40; y <= sock; y += 4) L(c, `${Math.min(X(12), X(19))},${y}:${Math.max(X(12), X(19))},${y + 1}`, GREY.m);
      for (let y = 39; y <= sock; y += 2) c.set(X(15), y, WOOL.d);
      if (used) L(c, `${Math.min(X(12), X(20))},${sock - 6}:${Math.max(X(12), X(20))},${sock - 2}`, WOOL.l); // the heel turned
      L(c, `${Math.min(X(13), X(18))},${sock + 1}:${Math.max(X(13), X(18))},${sock + 4}`, IR.m); // the weight
      L(c, `${X(15)},${sock + 1}:${X(16)},${sock + 1}`, IR.hi);
      // the needle cylinder, steel, its latches bright round the top
      L(c, `${Math.min(X(10), X(21))},20:${Math.max(X(10), X(21))},37`, ST.m);
      for (let x = 10; x <= 21; x += 2) L(c, `${X(x)},21-${X(x)},36`, ST.d);
      for (let x = 10; x <= 21; x++) c.set(X(x), 20, x % 2 ? ST.hi : ST.l);
      // the black cam ring with its gilt line, and the crank
      L(c, `${Math.min(X(6), X(25))},26:${Math.max(X(6), X(25))},33`, IR.m);
      L(c, `${Math.min(X(6), X(25))},26-${Math.max(X(6), X(25))},26`, IR.hi);
      L(c, `${Math.min(X(7), X(24))},29-${Math.max(X(7), X(24))},29`, GILT);
      const ck = used ? [[26, 32], [29, 36]] : [[26, 28], [29, 22]];
      c.line(X(25), 30, X(ck[1][0]), ck[1][1], ST.l);
      c.line(X(25), 31, X(ck[1][0]), ck[1][1] + 1, ST.d);
      L(c, `${Math.min(X(28), X(30))},${ck[1][1] - 3}:${Math.max(X(28), X(30))},${ck[1][1] + 1}`, KNOB);
      // the stand and its clamp
      L(c, `${Math.min(X(9), X(22))},38:${Math.max(X(9), X(22))},41`, IR.m);
      L(c, `${Math.min(X(9), X(22))},38-${Math.max(X(9), X(22))},38`, IR.hi);
      L(c, `${Math.min(X(7), X(10))},42:${Math.max(X(7), X(10))},53 ${Math.min(X(21), X(24))},42:${Math.max(X(21), X(24))},53`, IR.m);
      L(c, `${Math.min(X(5), X(26))},50:${Math.max(X(5), X(26))},53`, IR.l);
      if (used) L(c, `${Math.min(X(5), X(26))},50:${Math.max(X(5), X(26))},53`, IR.l);
    };
    add('sock-knitting-machine-crank', {
      res: 4,
      w: 32,
      h: 56,
      u: [32, 72],
      su: [32, 72],
      need: 'side used sideUsed',
      f: (c, used) => machine(c, used, false),
      s: (c, used) => machine(c, used, true),
    });
  }

  /* ---------- a rope-maker's crank ---------- */
  {
    const WD = P(hex('#8a6440'), { hi: hex('#c09464') }),
      IR = P(hex('#4a4c55'), { hi: hex('#8a8e9a') }),
      YARN = [hex('#c8b48a'), hex('#a8925e'), hex('#806a40')],
      GRIP = hex('#6a4a2e'),
      BELT = hex('#3a2a20');
    const HOOKS = [[32, 19], [33, 25], [32, 31]];
    /** The big wheel with its spokes, seen face on, its handle standing out from the rim. */
    const wheel = (c, cx, cy, r, turn, handle) => {
      for (let a = 0; a < 96; a++) {
        const t = (a / 96) * Math.PI * 2;
        for (let k = r - 2; k <= r; k++) c.set(Math.round(cx + Math.cos(t) * k), Math.round(cy + Math.sin(t) * k), k === r - 2 ? WD.d : k === r && t > Math.PI ? WD.l : WD.m);
      }
      for (let k = 0; k < 3; k++) {
        const t = (k / 3) * Math.PI + turn;
        c.line(Math.round(cx - Math.cos(t) * (r - 2)), Math.round(cy - Math.sin(t) * (r - 2)), Math.round(cx + Math.cos(t) * (r - 2)), Math.round(cy + Math.sin(t) * (r - 2)), WD.m); // spokes
      }
      L(c, `${cx - 2},${cy - 2}:${cx + 2},${cy + 2}`, IR.m);
      c.set(cx - 1, cy - 1, IR.hi);
      const hx = Math.round(cx + Math.cos(handle) * (r - 1)),
        hy = Math.round(cy + Math.sin(handle) * (r - 1));
      L(c, `${hx - 1},${hy - 1}:${hx + 1},${hy + 1}`, IR.m); // the handle's pin
      L(c, `${hx - 4},${hy - 2}:${hx - 2},${hy + 2}`, GRIP); // and the grip, standing out towards us
      c.set(hx - 4, hy - 2, lite(GRIP));
    };
    /** Three strands from the hooks: slack and lying on the floor, or drawn tight and twisting into one rope. */
    const strands = (c, used) => {
      HOOKS.forEach(([x, y], k) => {
        const pts = used ? curve([x + 3, y], [40, 25 + (k - 1) * 2], [45, 25], 16) : curve([x + 3, y], [44 + k * 2, y + 4], [47 + k * 3, 58 - k], 24);
        pts.forEach(([px, py], i) => c.set(Math.round(px), Math.round(py), YARN[(k + (used ? i >> 1 : 0)) % 3]));
        if (!used) L(c, `${47 + k * 3},${58 - k}-${43 + k * 3},${59 - k}`, YARN[k]); // the loose end lying on the floor
      });
      if (used) {
        for (let x = 41; x <= 47; x++) {
          const hw = 4 - ((x - 41) >> 1); // the top: a grooved cone, wide towards the hooks
          L(c, `${x},${25 - hw}-${x},${25 + hw}`, x === 41 ? WD.l : x > 45 ? WD.d : WD.m);
        }
        L(c, '41,23-44,23 41,27-44,27', WD.d); // its grooves
        L(c, '43,30:44,37', WD.m); // its handle
        L(c, '43,30-43,37', WD.l);
        for (let x = 48; x <= 51; x++) for (let k = 0; k < 3; k++) c.set(x, 24 + k, YARN[(x + k) % 3]); // the new rope, laid
        for (let y = 27; y <= 55; y++) for (let k = 0; k < 2; k++) c.set(50 + k, y, YARN[(y + k) % 3]); // hanging down
        for (let a = 0; a < 40; a++) {
          const t = (a / 40) * Math.PI * 2;
          for (const r of [1, 2.2]) c.set(Math.round(48 + Math.cos(t) * r * 2.2), Math.round(58 + Math.sin(t) * r), YARN[(a + (r > 2 ? 1 : 0)) % 3]); // and coiled on the floor
        }
      } else {
        L(c, '42,55:47,59', WD.m); // the top, put down
        L(c, '42,55-42,59', WD.l);
        L(c, '43,57-47,57', WD.d);
      }
    };
    add('rope-maker-crank', {
      res: 4,
      w: 56,
      h: 64,
      sw: 56,
      sh: 64,
      su: [68, 64],
      need: 'side used sideUsed',
      f(c, used) {
        L(c, '4,58:40,61', WD.d); // the feet
        L(c, '22,34:25,58 33,34:36,58', WD.m); // the board's legs
        L(c, '22,34-22,58 33,34-33,58', WD.l);
        L(c, '25,46:33,48', WD.d);
        L(c, '20,14:37,34', WD.m); // the board with its three hooks
        L(c, '20,14-37,14', WD.hi);
        L(c, '20,34-37,34', WD.d);
        L(c, '22,22-27,22 23,29-28,29', WD.d);
        L(c, '11,34:14,58', WD.m); // the wheel's post
        L(c, '11,34-11,58', WD.l);
        for (const [x, y] of HOOKS) {
          L(c, `${x - 2},${y - 2}:${x + 1},${y + 2}`, IR.m); // the whorl that turns each hook
          c.set(x - 2, y - 2, IR.hi);
          L(c, `${x + 2},${y}-${x + 3},${y} ${x + 3},${y - 1}`, IR.hi); // the hook
        }
        c.line(12, 13, 30, 17, BELT); // the belt from the wheel to the whorls
        c.line(12, 35, 30, 33, BELT);
        wheel(c, 12, 24, 11, used ? 0.5 : 0, used ? 1.2 : -2.0);
        strands(c, used);
      },
      s(c, used) {
        // from the end: the big wheel that turns the hooks, its handle, the rope coiled on the floor when used
        const cx = 26,
          cy = 26;
        L(c, '22,40:30,58 14,58:38,61', WD.m);
        L(c, '22,40-22,58', WD.l);
        wheel(c, cx, cy, 15, used ? 0.5 : 0.1, used ? 2.2 : -0.9);
        if (used) {
          for (let r = 2; r <= 8; r += 2) for (let a = 0; a < 30; a++) c.set(Math.round(56 + Math.cos(a / 4.8) * r * 1.4), Math.round(57 + Math.sin(a / 4.8) * r * 0.5), YARN[(r + a) % 3]); // a coil of new rope
        }
      },
      after(c, view) {
        if (view === 'side' || view === 'sideUsed') holes(c, 13, 13, 39, 39);
        if (view === 'front' || view === 'used') holes(c, 2, 14, 22, 34);
      },
    });
  }

  /* ---------- pigeons on a ledge ---------- */
  {
    const PG = P(hex('#7a8090'), { hi: hex('#b4b8c4'), l: hex('#9aa0ae') }),
      WING = P(hex('#a2a8b6'), { hi: hex('#ccd0da') }),
      BAR = hex('#2e2e38'),
      NECK = hex('#4a8a70'),
      NECK2 = hex('#8a5a8e'),
      EYEO = hex('#e0802a'),
      CERE = hex('#e8e6de'),
      BEAK = hex('#3a3a42'),
      FOOT = hex('#c8606a'),
      CON = P(hex('#9a968c'), { hi: hex('#cac6ba'), l: hex('#b4b0a4'), d: hex('#78746a') }),
      SPIKE = hex('#c8ccd4'),
      MUCK = hex('#ecebe4'),
      EGG = hex('#e8e2d4');
    /** A pigeon standing, facing left, on a 20 x 16 canvas; peck: its head down at the ledge. */
    const stand = (t, peck) => {
      t.poly([[13, 8], [19, 9], [19, 11], [13, 12]], PG.d); // the tail
      L(t, '18,9:19,11', BAR);
      ball(t, 4, 5, 16, 12, PG);
      t.poly([[7, 6], [14, 6], [17, 10], [9, 10]], WING.m); // the folded wing
      L(t, '7,6-13,6', WING.hi);
      t.line(10, 7, 11, 10, BAR); // two dark bars across it
      t.line(13, 7, 14, 10, BAR);
      L(t, '6,12-14,12', PG.d);
      if (peck) {
        t.poly([[2, 6], [7, 5], [8, 10], [4, 11]], NECK); // the neck bent down
        L(t, '5,9:7,10', NECK2);
        ball(t, 0, 9, 5, 14, PG, -0.3);
        t.set(2, 11, EYEO);
        L(t, '0,14-0,15', BEAK);
      } else {
        t.poly([[3, 3], [7, 2], [8, 7], [4, 8]], NECK); // the shining neck
        L(t, '4,6:7,8', NECK2);
        ball(t, 1, 0, 6, 5, PG, -0.3);
        t.set(3, 2, EYEO);
        L(t, '0,3-1,3', BEAK);
        t.set(1, 2, CERE);
      }
      L(t, '8,13:8,14 11,13:11,14', FOOT); // feet
      L(t, '7,15-9,15 10,15-12,15', FOOT);
    };
    /** A pigeon taking off, facing left, wings thrown up, on a 22 x 20 canvas. */
    const fly = (t) => {
      t.poly([[5, 12], [5, 4], [8, 0], [11, 1], [9, 12]], PG.d); // the far wing, behind
      L(t, '6,1:8,3', BAR);
      t.poly([[15, 13], [21, 11], [21, 15], [15, 16]], PG.d); // the tail, fanned
      L(t, '20,11:21,15', BAR);
      ball(t, 3, 11, 17, 17, PG);
      t.poly([[1, 11], [5, 10], [7, 14], [3, 15]], NECK);
      ball(t, 0, 8, 5, 13, PG, -0.3);
      t.set(2, 10, EYEO);
      t.set(0, 11, BEAK);
      t.poly([[8, 14], [10, 6], [13, 1], [17, 0], [20, 1], [15, 7], [13, 14]], WING.l); // the near wing, up
      L(t, '11,5-15,1', WING.hi);
      L(t, '16,0:20,1 17,2:18,3', BAR); // its dark tips
      t.line(10, 10, 14, 7, BAR); // and the two bars
      t.line(11, 12, 15, 9, BAR);
      L(t, '8,18:9,18 11,18', FOOT); // the feet tucked up
    };
    /** A pigeon facing us (14 x 16), or taking off towards us, wings up (18 x 18). */
    const faceOn = (t, up) => {
      const o = up ? 2 : 0;
      if (up) {
        t.poly([[6, 9], [0, 0], [3, 0], [7, 6]], WING.m); // wings up either side
        t.poly([[11, 9], [17, 0], [14, 0], [10, 6]], WING.m);
        L(t, '0,0:1,1 16,0:17,1', BAR);
        L(t, '2,3-4,6 15,3-13,6', BAR);
      }
      ball(t, 2 + o, 5, 12 + o, 14, PG);
      if (!up) L(t, '2,8:3,12 11,8:12,12', WING.m), L(t, '2,10-3,10 11,10-12,10', BAR);
      ball(t, 4 + o, 3, 10 + o, 9, NECK, 0);
      on(t, `${5 + o},8:${9 + o},9`, NECK2);
      ball(t, 4 + o, 0, 10 + o, 5, PG, -0.3);
      t.set(5 + o, 2, EYEO);
      t.set(9 + o, 2, EYEO);
      L(t, `${7 + o},3:${7 + o},4`, BEAK);
      t.set(7 + o, 2, CERE);
      if (!up) L(t, '5,15-6,15 8,15-9,15', FOOT);
    };
    const ledge = (c, x0, x1, spikes) => {
      L(c, `${x0},26:${x1},39`, CON.m);
      L(c, `${x0},26:${x1},28`, CON.l); // its top, weathered lighter
      L(c, `${x0},26-${x1},26`, CON.hi);
      L(c, `${x0},37-${x1},37`, CON.d); // the drip groove
      c.speckle(x0, 29, x1, 39, CON.d, 7, 3);
      c.speckle(x0, 26, x1, 28, CON.m, 9, 5);
      for (let x = x0 + 6; x < x1 - 2; x += 17) L(c, `${x},29-${x},${33 + (x % 4)}`, CON.d); // streaks
      if (spikes) L(c, `${spikes[0] - 1},24:${spikes[1] + 1},25`, BAR); // the strip the spikes stand in
    };
    const muck = (c, xs) => {
      for (const x of xs) {
        L(c, `${x},26:${x + 2},27`, MUCK); // droppings on the top
        L(c, `${x + 1},28-${x + 1},${30 + (x % 5)}`, MUCK); // and down the front
      }
    };
    add('pigeons-on-ledge', {
      res: 3,
      w: 90,
      h: 42,
      sw: 27,
      sh: 42,
      need: 'side used sideUsed',
      f(c, used) {
        ledge(c, 2, 87, [62, 84]);
        muck(c, [9, 30, 47, 70]);
        if (used) {
          put(c, 20, 16, stand, 5, 11, false); // one stays, unbothered
          put(c, 22, 20, fly, 22, 1, false); // two go up at once, off either way
          put(c, 22, 20, fly, 48, 3, true);
          L(c, '33,24:35,26', EGG); // an egg, left behind
          c.set(33, 24, kit.C.white);
          for (const [x, y] of [[20, 6], [36, 21], [58, 14], [66, 4], [28, 15]]) L(c, `${x},${y}-${x + 2},${y + 1}`, WING.hi); // feathers drifting
        } else {
          put(c, 20, 16, stand, 3, 11, false);
          put(c, 20, 16, stand, 21, 11, true);
          put(c, 20, 16, (t) => stand(t, true), 41, 11, true); // this one pecking at the muck
          L(c, '58,25-60,25', WING.hi); // a feather
        }
      },
      s(c, used) {
        ledge(c, 2, 24, null);
        muck(c, [4, 18]);
        if (used) {
          put(c, 18, 18, (t) => faceOn(t, true), 4, 1, false);
          L(c, '15,24:17,26', EGG);
        } else put(c, 14, 16, (t) => faceOn(t, false), 6, 11, false);
      },
      after(c, view) {
        // the spikes, fine steel, where someone bothered: thinner than any outline
        if (view === 'front' || view === 'used')
          for (let x = 63; x <= 84; x += 2) {
            const tx = x + ((x >> 1) % 2 ? 1 : -1),
              ty = 16 + ((x >> 1) % 3);
            c.line(x, 23, tx, ty, SPIKE);
            c.set(tx, ty, WING.hi);
          }
      },
    });
  }

  /* ---------- a peacock clipped out of a hedge ---------- */
  {
    const HG = P(hex('#3e6a32'), { hi: hex('#86b058'), l: hex('#5a8a40'), d: hex('#2c4e26'), dd: hex('#1c3418') }),
      TUB = P(hex('#d8d2c0'), { hi: hex('#f2eee2'), l: hex('#e6e0d0'), d: hex('#aca494') }),
      POST = P(hex('#4a5a52'), { hi: hex('#8a9a90') }),
      SOIL = hex('#3a2a20'),
      STEEL = P(hex('#9aa0aa'), { hi: hex('#dce0e6') }),
      HANDLE = hex('#7a4a2a');
    /** Leaves: break the flat bands of a clipped shape into little clumps of light and shade. */
    const leafy = (c, x0, y0, x1, y1, seed) => {
      const r = seq(seed),
        up = { [HG.dd]: HG.d, [HG.d]: HG.m, [HG.m]: HG.l, [HG.l]: HG.hi },
        dn = { [HG.hi]: HG.l, [HG.l]: HG.m, [HG.m]: HG.d, [HG.d]: HG.dd };
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const p = c.get(x, y);
          if (!p || !(p in up || p in dn)) continue;
          const v = r();
          if (v < 0.16 && dn[p]) L(c, `${x},${y}:${x + 1},${y}`, dn[p]);
          else if (v > 0.9 && up[p]) c.set(x, y, up[p]);
        }
    };
    const tub = (c, x0, x1, end) => {
      L(c, `${x0},86:${x1},110`, TUB.m); // the box
      L(c, `${x0 + 4},89:${x1 - 4},107`, TUB.l); // its panel
      L(c, `${x0 + 4},89-${x1 - 4},89`, TUB.d);
      L(c, `${x0 + 4},89-${x0 + 4},107`, TUB.d);
      if (!end) for (let x = x0 + 8; x < x1 - 6; x += 6) L(c, `${x},91-${x},105`, TUB.hi); // boards
      L(c, `${x0},86-${x1},86`, TUB.hi);
      for (const x of [x0, x1 - 3]) {
        L(c, `${x},84:${x + 3},111`, POST.m); // corner posts
        L(c, `${x},84-${x},111`, POST.hi);
        L(c, `${x - 1},80:${x + 4},83`, POST.m); // and their knobs
        L(c, `${x},80-${x + 2},80`, POST.hi);
      }
      L(c, `${x0 + 4},84:${x1 - 4},86`, SOIL);
    };
    const BAR0 = hex('#3a3a42');
    /** The tail spread in a fan: an upper part of an oval, grooves clipped from its root, round eyes along its edge. */
    const fan = (c, cx, cy, rx, ry, a0, a1) => {
      const inA = (x, y) => {
        const a = Math.atan2(y - cy, x - cx);
        return a >= a0 && a <= a1;
      };
      for (let y = cy - ry - 3; y <= cy; y++)
        for (let x = cx - rx - 3; x <= cx + rx + 3; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && inA(x, y)) c.set(x, y, HG.d);
      for (let a = a0 + 0.1; a < a1; a += 0.26) {
        c.line(cx, cy, Math.round(cx + Math.cos(a) * rx * 0.86), Math.round(cy + Math.sin(a) * ry * 0.86), HG.dd); // the grooves
        const ex = Math.round(cx + Math.cos(a + 0.13) * rx * 0.86),
          ey = Math.round(cy + Math.sin(a + 0.13) * ry * 0.86);
        if (a + 0.13 < a1) ball(c, ex - 2, ey - 2, ex + 2, ey + 2, HG, -0.4); // an eye of the tail, clipped round
      }
      for (let a = a0; a <= a1; a += 0.13) {
        const ex = Math.round(cx + Math.cos(a) * rx),
          ey = Math.round(cy + Math.sin(a) * ry);
        ball(c, ex - 2, ey - 2, ex + 2, ey + 2, HG, 0.1); // its scalloped edge
      }
    };
    const shears = (c) => {
      c.line(4, 104, 22, 96, STEEL.m); // the blades, open a little
      c.line(4, 105, 22, 97, STEEL.hi);
      c.line(5, 108, 22, 99, STEEL.m);
      c.line(5, 109, 22, 100, STEEL.d);
      L(c, '21,96:24,101', BAR0);
      c.line(24, 97, 36, 92, HANDLE); // long wooden handles
      c.line(24, 98, 36, 93, HANDLE);
      c.line(24, 100, 37, 101, HANDLE);
      c.line(24, 101, 37, 102, HANDLE);
    };
    const clippings = (c, xs, y) => {
      for (const x of xs) {
        L(c, `${x},${y}:${x + 2},${y + 1}`, HG.l);
        c.set(x + 3, y - 1, HG.m);
        c.set(x + 1, y + 1, HG.d);
      }
    };
    add('topiary-peacock', {
      res: 3,
      w: 66,
      h: 114,
      sw: 48,
      sh: 114,
      need: 'side used sideUsed',
      f(c, used) {
        tub(c, 12, 53, false);
        fan(c, 42, 68, 20, 50, -Math.PI * 0.62, 0.05); // the tail, spread behind it
        ball(c, 16, 66, 50, 88, HG, 0.1); // the clipped dome it stands on
        ball(c, 18, 42, 44, 70, HG, -0.1); // the body
        c.poly([[22, 46], [24, 24], [28, 18], [32, 20], [32, 30], [30, 48]], HG.m); // the neck
        on(c, '25,26-25,42 26,22-27,20', HG.l);
        on(c, '31,24-31,44', HG.d);
        ball(c, 20, 12, 32, 24, HG, -0.2); // the head
        c.poly([[20, 18], [13, 20], [20, 21]], HG.m); // the beak
        L(c, '23,16:24,17', HG.dd); // an eye clipped in
        for (const [x, y] of [[22, 4], [26, 2], [30, 5]]) {
          c.line(26, 12, x + 1, y + 3, HG.d); // the crest: three stalks with a tuft each
          ball(c, x, y, x + 3, y + 3, HG, -0.3);
        }
        on(c, '22,52-36,52 24,58-38,58 26,64-38,64', HG.d); // the wing, clipped in rows
        leafy(c, 2, 2, 63, 88, 7);
        if (used) {
          shears(c);
          clippings(c, [8, 40, 50, 56, 24], 111);
          clippings(c, [20, 34, 44], 85);
          L(c, '57,40:58,43', HG.hi); // a fresh cut, pale inside
        }
      },
      s(c, used) {
        tub(c, 8, 39, true);
        fan(c, 24, 66, 20, 48, -Math.PI, 0); // the tail fanned out behind, seen from in front
        ball(c, 10, 66, 37, 88, HG, 0.1);
        ball(c, 13, 40, 35, 70, HG, -0.1); // the breast
        c.poly([[19, 44], [20, 22], [28, 22], [29, 44]], HG.m); // the neck
        on(c, '21,24-21,42', HG.l);
        on(c, '28,24-28,42', HG.d);
        ball(c, 18, 12, 30, 24, HG, -0.2); // the head, looking at us
        L(c, '21,16:22,17 26,16:27,17', HG.dd);
        c.poly([[23, 19], [25, 19], [24, 23]], HG.l); // the beak
        for (const [x, y] of [[18, 4], [23, 2], [28, 4]]) {
          c.line(24, 12, x + 1, y + 3, HG.d);
          ball(c, x, y, x + 3, y + 3, HG, -0.3);
        }
        leafy(c, 2, 2, 45, 88, 11);
        if (used) {
          clippings(c, [4, 14, 30, 38], 111);
          clippings(c, [16, 28], 85);
        }
      },
    });
  }

  /* ---------- fish that are mostly eye (the dream) ---------- */
  {
    const EYE = P(hex('#e6e0c8'), { hi: hex('#fffbea'), d: hex('#b8b09a') }),
      SKIN = P(hex('#9a84b4'), { hi: hex('#c8b4dc'), l: hex('#b49ccc'), d: hex('#6a5684') }),
      IRIS = hex('#4a8a9a'),
      RED = hex('#b02a30'),
      VEIN = hex('#d06a6a'),
      PUP = hex('#101018'),
      SHADOW = hex('#1a1420');
    /** One fish, swimming left (or right), its eye looking where it goes or, roused, straight at us. */
    const fish = (c, x, y, right, roused, big) => {
      const s = big ? 1 : 0,
        X = (v) => (right ? x + 13 + s - v : x + v);
      // the forked tail and a fin on top and below
      c.poly([[X(9 + s), y + 4], [X(14 + s), y], [X(13 + s), y + 4 + s], [X(14 + s), y + 9 + s], [X(9 + s), y + 5 + s]], SKIN.m);
      L(c, `${X(13 + s)},${y}-${X(14 + s)},${y} ${X(13 + s)},${y + 9 + s}-${X(14 + s)},${y + 9 + s}`, SKIN.d);
      c.poly([[X(3), y + 1], [X(6), y - 2], [X(8), y + 1]], SKIN.l);
      c.poly([[X(4), y + 8 + s], [X(6), y + 11 + s], [X(7), y + 8 + s]], SKIN.d);
      L(c, `${Math.min(X(0), X(10 + s))},${y}~${Math.max(X(0), X(10 + s))},${y + 9 + s}`, SKIN.m); // the thin skin round the eye
      L(c, `${Math.min(X(1), X(9 + s))},${y + 1}~${Math.max(X(1), X(9 + s))},${y + 8 + s}`, EYE.m); // the eye, nearly all of it
      on(c, `${Math.min(X(6), X(9 + s))},${y + 5}:${Math.max(X(6), X(9 + s))},${y + 8 + s}`, EYE.d);
      if (roused) {
        // turned to stare at us: the iris full in the middle, red, the white gone bloodshot
        L(c, `${Math.min(X(3), X(7 + s))},${y + 3}:${Math.max(X(3), X(7 + s))},${y + 6 + s}`, RED);
        L(c, `${Math.min(X(4), X(6 + s))},${y + 3}:${Math.max(X(4), X(6 + s))},${y + 6 + s}`, PUP);
        on(c, `${X(1)},${y + 4}-${X(2)},${y + 5} ${X(9 + s)},${y + 3}-${X(8 + s)},${y + 4} ${X(5)},${y + 1}-${X(6)},${y + 2}`, VEIN);
      } else {
        L(c, `${Math.min(X(1), X(4))},${y + 3}:${Math.max(X(1), X(4))},${y + 6 + s}`, IRIS); // looking where it swims
        L(c, `${Math.min(X(1), X(2))},${y + 4}:${Math.max(X(1), X(2))},${y + 5 + s}`, PUP);
        c.set(X(3), y + 3, EYE.hi);
      }
      c.set(X(4), y + 2, EYE.hi);
    };
    add('dream-eye-fish', {
      res: 3,
      w: 54,
      h: 45,
      need: 'used',
      f(c, used) {
        const school = used
          ? [[4, 3, 0, 1], [22, 2, 1, 0], [38, 6, 1, 1], [6, 18, 0, 0], [24, 17, 0, 1], [38, 23, 1, 0]]
          : [[8, 6, 0, 1], [26, 3, 0, 0], [16, 19, 0, 0], [34, 15, 0, 1], [4, 26, 0, 0]];
        for (const [x, y, right, big] of school) fish(c, x, y, !!right, used, !!big);
      },
      after(c, view, used) {
        // their shadow on the ground, far below
        for (let x = 10; x <= 44; x++) if ((x + (used ? 1 : 0)) % 2 === 0) c.set(x, 42, SHADOW);
        for (let x = 14; x <= 40; x++) if (x % 2 === 1) c.set(x, 43, SHADOW);
      },
    });
  }

  /* ---------- the floating thing of the twenties: a polyp, half not there ---------- */
  {
    const BODY = P(hex('#8e8ca0'), { hi: hex('#d4d2e0'), l: hex('#b0aec0'), d: hex('#64627a'), dd: hex('#44425a') }),
      HOLE = hex('#1c1a26'),
      RIM = hex('#c4b8c8'),
      EYEG = hex('#c8d860'),
      RED = hex('#c03a3a'),
      TOOTH = hex('#e6e0cc'),
      WIND = hex('#d8dce8'),
      SHADOW = hex('#1a1820');
    const polyp = (c, ox, roused) => {
      // the feelers, hanging or reaching
      const feel = roused
        ? [[16, 64, -14, 96], [26, 68, -4, 100], [38, 70, 10, 104], [50, 68, 26, 102], [60, 62, 36, 92]]
        : [[18, 64, -4, 98], [28, 68, 2, 102], [40, 70, -2, 104], [52, 66, 4, 100], [60, 60, 2, 90]];
      feel.forEach(([x, y, dx, y1], k) => {
        const pts = curve([ox + x, y], [ox + x + dx * 0.2 + (k % 2 ? 6 : -6), (y + y1) / 2], [ox + x + dx, y1], 30);
        pts.forEach(([px, py], i) => {
          const w = i < 10 ? 4 : i < 20 ? 3 : 2;
          L(c, `${Math.round(px)},${Math.round(py)}:${Math.round(px) + w - 1},${Math.round(py)}`, BODY.d);
          c.set(Math.round(px), Math.round(py), BODY.m);
        });
      });
      // the mass, lumps of it
      for (const [x0, y0, x1, y1] of [[6, 22, 66, 70], [2, 34, 28, 62], [40, 10, 72, 46], [16, 4, 50, 36]]) ball(c, ox + x0, y0, ox + x1, y1, BODY);
      on(c, `${ox + 18},6-${ox + 34},5 ${ox + 42},12-${ox + 56},11`, BODY.hi);
      // the openings it whistles through
      for (const [x, y, s] of [[18, 26, 6], [36, 16, 5], [50, 28, 7], [32, 44, 8], [56, 50, 4], [10, 44, 4], [44, 58, 5]]) {
        L(c, `${ox + x - 1},${y - 1}~${ox + x + s + 1},${y + s + 1}`, RIM);
        L(c, `${ox + x},${y}~${ox + x + s},${y + s}`, HOLE);
        if (roused) for (let a = 0; a < 6; a++) c.set(ox + x + Math.round(s / 2 + Math.cos(a) * (s / 2)), y + Math.round(s / 2 + Math.sin(a) * (s / 2)), TOOTH);
      }
      // its eye
      L(c, `${ox + 24},${32}~${ox + 32},${38}`, roused ? RED : EYEG);
      L(c, `${ox + 28},32:${ox + 28},38`, HOLE);
      c.set(ox + 26, 33, BODY.hi);
    };
    /** Where it is not there at all: patches that thin away to the air, and the ends of its feelers. */
    const gone = (c, ox, roused) => {
      const r = seq(roused ? 5 : 3);
      for (let k = 0; k < (roused ? 14 : 8); k++) {
        const px = ox + 6 + Math.floor(r() * 62),
          py = 8 + Math.floor(r() * 60),
          rr = 4 + Math.floor(r() * 5);
        for (let y = py - rr; y <= py + rr; y++)
          for (let x = px - rr; x <= px + rr; x++) {
            const d = Math.sqrt((x - px) ** 2 + (y - py) ** 2) / rr;
            if (d <= 0.45 ? (x + y) % 2 === 0 || (x % 2 === 0 && y % 2 === 0) : d <= 1 && (x + y) % 2 === 0 && (x * 3 + y) % 4 === 0) c.clear(x, y);
          }
      }
      for (let y = 88; y < 106; y++) for (let x = 0; x < c.w; x++) if ((x + y) % 2 === 0 && (y > 96 || (x + y * 3) % 4 === 0)) c.clear(x, y);
    };
    add('twenties-flying-polyp', {
      res: 3,
      w: 75,
      h: 108,
      u: [96, 108],
      need: 'used',
      f(c, used) {
        polyp(c, used ? 12 : 0, used);
      },
      after(c, view, used) {
        const ox = used ? 12 : 0;
        gone(c, ox, used);
        for (let x = ox + 14; x <= ox + 58; x++) if (x % 2 === 0) c.set(x, 106, SHADOW);
        if (used) {
          // the wind it raises, whistling round it
          for (const [cx, cy, rx, ry, a0, a1] of [[48, 40, 46, 30, 3.4, 4.6], [48, 44, 44, 36, 0.2, 1.1], [48, 30, 40, 26, 5.0, 5.9], [48, 60, 46, 34, 2.0, 2.8]])
            for (let a = a0; a <= a1; a += 0.02) c.set(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), WIND);
        }
      },
    });
  }

  /* ---------- the heart-shaped pointer of a talking board ---------- */
  {
    const BOARD = P(hex('#4a3226'), { hi: hex('#7a5a42'), l: hex('#5e4232'), d: hex('#34221a') }),
      GOLD = hex('#c8a85a'),
      GOLDD = hex('#8a7040'),
      WOOD = P(hex('#c09060'), { hi: hex('#ecc898'), l: hex('#d8aa76'), d: hex('#94683e') }),
      GLASS = hex('#a8b8b0'),
      GLOW = P(hex('#9ae0b0'), { hi: hex('#e0fff0') }),
      FELT = hex('#2a1a18');
    /** Little marks that stand for letters: no word of any brand, just signs in a row along an arch. */
    const glyphs = (c, x0, x1, y, arch, seed) => {
      const r = seq(seed);
      for (let x = x0; x <= x1; x += 4) {
        const t = (x - x0) / (x1 - x0),
          yy = Math.round(y + arch * 4 * t * (1 - t) * -1),
          v = Math.floor(r() * 4);
        if (v === 0) L(c, `${x},${yy}-${x},${yy + 2} ${x + 1},${yy}`, GOLD);
        else if (v === 1) L(c, `${x},${yy}-${x + 1},${yy + 2} ${x},${yy + 2}`, GOLD);
        else if (v === 2) L(c, `${x},${yy}:${x + 1},${yy} ${x},${yy + 2}`, GOLD);
        else L(c, `${x + 1},${yy}-${x + 1},${yy + 2} ${x},${yy + 1}`, GOLD);
      }
    };
    /** The pointer: a heart, point forward, a round glass window in it, on felt feet; it may be turned. */
    const heart = (c, cx, cy, glow) => {
      L(c, `${cx - 11},${cy + 6}:${cx - 9},${cy + 7} ${cx + 9},${cy + 6}:${cx + 11},${cy + 7} ${cx - 1},${cy + 12}:${cx + 1},${cy + 13}`, FELT); // its feet
      L(c, `${cx - 13},${cy - 8}~${cx - 1},${cy + 2}`, WOOD.m); // two lobes
      L(c, `${cx + 1},${cy - 8}~${cx + 13},${cy + 2}`, WOOD.m);
      c.poly([[cx - 13, cy - 2], [cx + 13, cy - 2], [cx, cy + 12]], WOOD.m); // and the point
      on(c, `${cx - 11},${cy - 6}-${cx - 6},${cy - 8} ${cx + 3},${cy - 7}-${cx + 6},${cy - 8}`, WOOD.hi);
      on(c, `${cx - 12},${cy - 4}-${cx - 12},${cy} ${cx + 12},${cy - 3}-${cx + 4},${cy + 8}`, WOOD.d);
      on(c, `${cx - 4},${cy + 6}-${cx},${cy + 10}`, WOOD.l);
      L(c, `${cx - 5},${cy - 4}~${cx + 5},${cy + 5}`, GOLDD); // the brass ring of its window
      L(c, `${cx - 4},${cy - 3}~${cx + 4},${cy + 4}`, glow ? GLOW.m : GLASS);
      if (glow) {
        L(c, `${cx - 2},${cy - 1}:${cx + 2},${cy + 2}`, GLOW.hi);
        L(c, `${cx},${cy - 1}-${cx},${cy + 2} ${cx - 1},${cy}`, BOARD.d); // a sign seen through it
      } else L(c, `${cx - 2},${cy - 2}-${cx - 1},${cy - 3}`, GLOW.hi);
    };
    const board = (c) => {
      L(c, '2,6:69,33', BOARD.m);
      L(c, '2,6-69,6', BOARD.hi);
      L(c, '2,33-69,33', BOARD.d);
      L(c, '4,8-67,8 4,31-67,31 4,8-4,31 67,8-67,31', GOLDD); // a gilt border
      glyphs(c, 8, 62, 15, 6, 4); // the signs, in an arch
      glyphs(c, 14, 56, 22, 0, 9); // and a row of numbers under them
      L(c, '7,10:9,12', GOLD); // a sun and a moon in the top corners
      L(c, '62,10:64,12', GOLD);
      c.set(63, 11, BOARD.m);
      c.set(64, 10, BOARD.m);
      L(c, '30,27-41,27', GOLDD); // a farewell line at the foot
    };
    add('ouija-planchette', {
      res: 4,
      w: 72,
      h: 36,
      need: 'used',
      f(c, used) {
        board(c);
        if (used) heart(c, 20, 15, true);
        else heart(c, 36, 18, false);
      },
      after(c, view, used) {
        if (used) for (const [x, y] of [[20, 2], [14, 4], [26, 3], [31, 8], [8, 9]]) c.set(x, y, GLOW.hi); // a glimmer rising from it
      },
    });
  }

  return K0.done();
};
