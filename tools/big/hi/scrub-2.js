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

  return K0.done();
};
