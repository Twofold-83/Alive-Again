/* Creatures of hell: the pit, its keepers and what is kept there. fn(g, r): r = 1 is the creature roused. */
module.exports = ({ mk, C, K, hex, mix, blend, dark, lite, rnd, P, vd, curve }) => {
  const B = C.bone,
    ASH = hex('#8d8a84'),
    ASHD = hex('#5f5c5a'),
    CH = P.char,
    SOOT = hex('#3a3236'),
    EM = P.ember,
    EML = hex('#f0b450'),
    HR = P.hellR,
    HD = P.hellD,
    IMP = hex('#7a3a30'), // an imp's hide
    DEM = hex('#6e4a44'), // a demon's
    DAMN = hex('#a89a8c'), // the damned: ashen flesh
    SOUL = hex('#cfe0d8'),
    IR = C.iron,
    IRD = C.ironDark;
  /** A chain two pixels thick along a list of points. */
  const links = (g, pts) => {
    const c = curve(pts, 6);
    c.forEach(([x, y], i) => {
      g.set(x, y, i % 3 ? C.steel : IRD);
      g.set(x + 1, y, i % 3 ? IR : IRD);
    });
  };
  const frame = (g, x0, y0, x1, y1, col) => {
    g.row(y0, x0, x1, col);
    g.row(y1, x0, x1, col);
    g.col(x0, y0, y1, col);
    g.col(x1, y0, y1, col);
  };
  /** A block with a lighter top and left edge and a darker bottom and right one. */
  const box = (g, x0, y0, x1, y1, col) => {
    g.rect(x0, y0, x1, y1, col);
    g.row(y0, x0, x1, lite(col));
    g.col(x0, y0, y1, lite(col));
    g.row(y1, x0, x1, dark(col));
    g.col(x1, y0, y1, dark(col));
  };
  /** A hook hanging at x, y. */
  const hook = (g, x, y, d = 1) => {
    g.col(x, y, y + 3, C.steel);
    g.pts([[x + d, y + 4], [x + 2 * d, y + 4], [x + 3 * d, y + 3], [x + 3 * d, y + 2]], C.steel);
  };

  /* ---- the ferryman ---- */
  mk('ferryman-pole', 'ferryman of the dead large tall hooded boatman with his pole coins on his eyes skeleton hand asks his fee river of hell psychopomp', (g, r) => {
    const RB = hex('#4c463e'),
      W = C.woodDark;
    const a = g.man(8, 46, { top: RB, robe: RB, tl: 15, ll: 20, head: false });
    g.ragged(4, 13, 46, 3, 4);
    g.pts([[7, 20], [10, 25], [6, 33], [11, 38]], vd(RB));
    g.row(a.yL - 1, 6, 11, hex('#6a5a3a'));
    g.rect(11, a.yL, 12, a.yL + 3, hex('#6a5a3a')); // the purse
    g.ball(4, a.yH - 1, 13, a.yH + 10, RB);
    g.oval(6, a.yH + 1, 11, a.yH + 9, K);
    if (!r) {
      g.rect(-1, -8, 0, 46, W); // the pole
      g.col(-1, -8, 46, lite(W));
      g.limb([[5, a.yT + 2], [2, a.yT + 6]], 3, RB);
      g.rect(-2, a.yT + 6, 1, a.yT + 7, B);
      g.limb([[12, a.yT + 2], [13, a.yT + 10]], 3, RB);
      g.rect(13, a.yT + 11, 14, a.yT + 12, B);
      g.pts([[7, a.yH + 4], [10, a.yH + 4]], C.gold); // two coins in the dark of the hood
    } else {
      g.thick(-12, 4, 18, 40, 2, W); // the pole comes across
      g.limb([[12, a.yT + 2], [14, a.yT + 8], [11, a.yT + 12]], 3, RB);
      g.rect(10, a.yT + 12, 12, a.yT + 13, B);
      g.skull(5, a.yH + 1, B, K, 2);
      g.pts([[6, a.yH + 4], [10, a.yH + 4]], C.gold);
      g.limb([[5, a.yT + 2], [0, a.yT + 5], [-5, a.yT + 4]], 3, RB); // and the hand comes out for the fee
      g.rect(-9, a.yT + 4, -6, a.yT + 5, B);
      g.pts([[-10, a.yT + 3], [-11, a.yT + 2], [-10, a.yT + 5], [-11, a.yT + 6], [-9, a.yT + 6]], B);
      g.set(-8, a.yT + 3, C.gold);
    }
  });

  /* ---- an imp with a pitchfork ---- */
  mk('imp-pitchfork', 'imp with a pitchfork small red devil vermin horns tail big head grin little demon fork', (g, r) => {
    const fork = (x, y0, y1) => {
      g.col(x, y0, y1, C.woodDark);
      g.row(y0, x - 2, x + 2, IR);
      for (const d of [-2, 0, 2]) g.col(x + d, y0 - 3, y0, C.steel);
    };
    const y = r ? -4 : 0;
    g.worm([[8, 10 + y], [12, 11 + y], [13, 7 + y]], 1, 0.6, IMP); // tail
    g.pts([[13, 5 + y], [12, 6 + y], [14, 6 + y]], IMP);
    g.rect(4, 8 + y, 8, 11 + y, IMP);
    if (!r) {
      g.rect(4, 12, 5, 14, IMP);
      g.rect(7, 12, 8, 14, dark(IMP));
      g.row(14, 3, 5, IMP);
      g.row(14, 7, 9, dark(IMP));
      fork(1, 0, 14);
      g.rect(2, 9, 3, 10, IMP);
    } else {
      g.limb([[5, 12 + y], [3, 14 + y], [5, 17 + y]], 2, IMP); // it jumps
      g.limb([[8, 12 + y], [10, 15 + y], [8, 17 + y]], 2, dark(IMP));
      g.thick(-9, 9 + y, 7, 9 + y, 1, C.woodDark);
      g.row(10 + y, -6, 7, C.woodDark);
      g.col(-9, 7 + y, 12 + y, IR);
      for (const d of [-2, 0, 3]) g.row(9 + y + d, -13, -9, C.steel);
      g.rect(2, 9 + y, 3, 10 + y, IMP);
    }
    g.ball(2, 1 + y, 10, 8 + y, IMP); // all head
    g.pts([[2, 1 + y], [1, 0 + y], [1, -1 + y], [10, 1 + y], [11, 0 + y], [11, -1 + y]], B); // horns
    g.pts([[1, 4 + y], [11, 4 + y]], IMP);
    g.pts([[4, 4 + y], [8, 4 + y]], r ? EML : P.yel);
    if (!r) {
      g.row(6, 4, 8, K);
      g.pts([[5, 6], [7, 6]], B);
    } else g.maw(3, 5 + y, 9, 7 + y, { t: B });
  });

  /* ---- imps carrying off a light ---- */
  mk('imps-stolen-light', 'imps carrying off a small pale light swarm of tiny devils stealing a soul vermin three little demons thieves ghost light', (g, r) => {
    const imp = (x, y, run) => {
      g.rect(x + 1, y + 4, x + 3, y + 6, IMP);
      g.ball(x, y, x + 4, y + 4, IMP);
      g.pts([[x, y - 1], [x + 4, y - 1]], B);
      g.pts([[x + 1, y + 2], [x + 3, y + 2]], r ? EML : P.yel);
      g.col(x + 1, y + 7, y + 8, IMP);
      g.col(x + 3, y + 7, y + 8, dark(IMP));
      if (run) g.pts([[x, y + 8], [x + 4, y + 7]], IMP);
      g.pts([[x + 5, y + 5], [x + 6, y + 4]], IMP); // tail
      g.col(x, y - 3, y - 1, IMP); // arms up
      g.col(x + 4, y - 3, y - 1, dark(IMP));
    };
    const ly = r ? -9 : -5;
    g.oval(4, ly - 4, 14, ly + 3, hex('#9fb8b4'));
    g.oval(5, ly - 3, 13, ly + 2, SOUL);
    g.pts([[7, ly - 1], [11, ly - 1]], hex('#5a7078')); // it has a face, faintly
    if (!r) g.row(ly + 1, 8, 10, hex('#8aa0a0'));
    else {
      g.rect(8, ly, 10, ly + 2, hex('#5a7078'));
      g.pts([[7, ly - 2], [11, ly - 2]], hex('#5a7078'));
      g.pts([[2, ly - 6], [16, ly - 5], [9, ly - 7]], SOUL);
    }
    if (!r) {
      imp(1, 2);
      imp(7, 3);
      imp(13, 2);
    } else {
      imp(-1, -1, 1);
      imp(7, 0, 1);
      imp(14, -2, 1);
      g.pts([[5, ly + 3], [5, ly + 4]], B); // one has its teeth in it
    }
  });

  /* ---- the hound with three heads ---- */
  mk('hound-three-heads', 'hound with three heads large long watchdog of the gate black dog three necks snake tail broken chain ember eyes cerberus', (g, r) => {
    const F = hex('#3c3034'),
      FD = hex('#2a2226');
    const v = g.flip(0);
    const head = (hx, hy, open) => {
      g.worm([[16, 12], [(16 + hx + 4) / 2, (12 + hy) / 2 + 1], [hx + 4, hy + 3]], 3.2, 2.4, F, FD);
      v.doghead(-(hx + 4), hy, F, { len: 5, open, bare: !open, eye: r ? EML : EM, earc: FD });
      g.row(hy + 5, hx + 2, hx + 5, C.steel); // a collar
    };
    g.worm([[40, 12], [45, 8], [47, 2], [44, -2]], 1.6, 1, hex('#4a5a3a')); // the tail is a snake
    g.pts([[43, -3], [42, -2]], hex('#4a5a3a'));
    g.set(43, -2, P.yel);
    for (const [x, c] of [[20, FD], [37, FD], [15, F], [33, F]]) {
      g.limb([[x, 16], [x - 1, 22], [x, 27]], 3, c);
      g.row(28, x - 2, x + 1, c);
    }
    g.ball(12, 6, 30, 20, F);
    g.ball(24, 8, 41, 18, F);
    g.pts([[18, 9], [22, 8], [27, 10], [33, 10]], lite(F));
    if (!r) {
      head(2, -3, 0);
      head(0, 5, 0);
      head(3, 13, 0);
    } else {
      head(2, -8, 3);
      head(-4, 3, 3);
      head(1, 14, 2);
    }
    links(g, r ? [[14, 14], [18, 22], [26, 27]] : [[14, 14], [16, 22], [15, 27]]);
  });

  /* ---- the brimstone crawler ---- */
  mk('brimstone-crawler', 'brimstone crawler large long salamander of black crust cracked with glowing seams fire lizard lava newt ember mouth', (g, r) => {
    const CR = hex('#33292a'),
      CRL = hex('#4c3e3c');
    const path = r ? [[3, 1], [9, 6], [18, 9], [30, 8], [40, 9], [48, 6]] : [[3, 9], [12, 8], [22, 9], [32, 8], [41, 10], [48, 8]];
    for (const [i, d] of [[1, -1], [1, 1], [3, -1], [3, 1]]) {
      const [x, y] = path[i + (i === 1 ? 0 : 0)];
      const fx = x + d * 3 - 2;
      g.limb([[x, y], [fx, y + 2 - d], [fx - 2, 13]], 2, d < 0 ? CR : CRL);
      g.row(13, fx - 4, fx - 1, d < 0 ? CR : CRL);
    }
    g.worm(path.slice(1), 4, 1, CR, hex('#221a1c'));
    const c = curve(path.slice(1), 6);
    for (let i = 2; i < c.length - 3; i += 3) {
      const [x, y] = c[i];
      g.set(x, y - 1 + (i % 2), EM); // the seams
      if (i % 2) g.set(x + 1, y + 1, r ? EML : EM);
      if (r && i % 2 === 0) g.col(x, y - 6, y - 4, i % 4 ? EM : EML); // fire stands on its back
      if (i % 4 === 0) g.set(x - 1, y - 2, CRL);
    }
    const [hx, hy] = path[0];
    g.ball(hx - 4, hy - 3, hx + 6, hy + 3, CR); // a broad flat head
    g.pts([[hx - 1, hy - 3], [hx + 3, hy - 3]], CRL);
    g.pts([[hx - 1, hy - 2], [hx + 3, hy - 2]], r ? EML : EM);
    if (!r) g.row(hy + 2, hx - 4, hx + 3, EM);
    else {
      g.rect(hx - 4, hy + 1, hx + 4, hy + 4, EM);
      g.rect(hx - 3, hy + 2, hx + 2, hy + 3, EML);
      g.row(hy + 5, hx - 3, hx + 5, CR);
      g.pts([[hx - 4, hy + 1], [hx - 2, hy + 1], [hx, hy + 1], [hx + 2, hy + 1]], CR);
      g.pts([[hx - 7, hy + 3], [hx - 9, hy + 1]], EML);
    }
  });

  /* ---- the gaoler of links ---- */
  mk('gaoler-of-links', 'gaoler made of chains large tall iron jailer box helm arms are chains with hooks keys links wrapped body keeper of the damned', (g, r) => {
    const a = g.man(8, 46, { top: SOOT, legs: CH, tl: 15, ll: 19, head: false, shoe: IRD });
    for (let y = a.yT + 1; y < a.yL; y += 3) g.chain(5, y + 2, 12, y, C.steel, IR); // wound about with chain
    g.chain(7, a.yL, 6, a.yL + 9, C.steel, IR);
    g.rect(4, a.yH, 13, a.yH + 9, IR); // a box of iron for a head
    g.col(4, a.yH, a.yH + 9, C.steel);
    g.row(a.yH, 4, 13, C.steel);
    g.row(a.yH + 4, 5, 12, r ? EML : K);
    g.pts([[5, a.yH + 1], [12, a.yH + 1], [5, a.yH + 8], [12, a.yH + 8]], C.steel);
    for (const x of [6, 8, 10]) g.col(x, a.yH + 6, a.yH + 8, IRD);
    frame(g, 10, a.yL - 1, 13, a.yL + 2, C.brass); // the ring of keys
    g.col(11, a.yL + 3, a.yL + 6, C.brass);
    g.col(13, a.yL + 3, a.yL + 5, C.brass);
    g.rect(2, a.yT, 5, a.yT + 2, IR);
    g.rect(12, a.yT, 15, a.yT + 2, IR);
    if (!r) {
      links(g, [[3, a.yT + 3], [2, a.yT + 14], [3, a.yT + 26]]);
      hook(g, 3, a.yT + 27, -1);
      links(g, [[14, a.yT + 3], [15, a.yT + 12], [14, a.yT + 22]]);
      hook(g, 14, a.yT + 23, 1);
    } else {
      links(g, [[3, a.yT + 3], [-6, a.yT + 6], [-12, a.yT - 2], [-9, a.yT - 12]]);
      hook(g.flip(0), 9, a.yT - 17, 1);
      links(g, [[3, a.yT + 5], [-4, a.yT + 16], [-13, a.yT + 14]]);
      hook(g, -14, a.yT + 15, -1);
      links(g, [[14, a.yT + 3], [22, a.yT + 2], [25, a.yT - 8]]);
      hook(g, 25, a.yT - 13, 1);
    }
  });

  /* ---- the glutton ---- */
  mk('glutton-belly-mouth', 'glutton whose belly is a mouth fat damned soul sin of gluttony huge maw in the stomach small head teeth tongue', (g, r) => {
    const SK = hex('#b08f7c'),
      SD = hex('#8a6a5e');
    g.rect(6, 25, 10, 29, SD); // short legs
    g.rect(15, 25, 19, 29, SD);
    g.row(29, 4, 10, SD);
    g.row(29, 15, 21, SD);
    g.ball(0, 6, 25, 27, SK);
    g.face(9, 0, 7, 7, SK, r ? { eyes: 'wide', mouth: 'none' } : { eyes: 'shut', mouth: 'line' });
    g.pts([[4, 10], [20, 9], [3, 22], [22, 21]], SD);
    if (!r) {
      g.row(17, 3, 22, K); // the belly's mouth, shut
      for (let x = 4; x <= 21; x += 2) g.set(x, 16 + (x % 4 ? 0 : 2), B);
      g.pts([[2, 16], [23, 16]], SD);
      g.limb([[1, 11], [-1, 16], [2, 20]], 3, SK);
      g.limb([[24, 11], [26, 16], [23, 20]], 3, SD);
    } else {
      g.oval(2, 10, 23, 25, P.maw);
      for (let x = 4; x <= 21; x += 2) {
        const t = Math.abs(x - 12.5) / 9.5,
          d = Math.round(7 * Math.sqrt(1 - t * t));
        g.col(x, 17 - d, 18 - d, B);
        g.col(x + 1, 18 + d - 1, 18 + d, B);
      }
      g.worm([[13, 20], [10, 26], [3, 29], [-3, 27]], 2.6, 1.4, P.raw, P.rawD);
      g.limb([[1, 11], [-4, 9], [-7, 13]], 3, SK);
      g.hand(-8, 14, -1, 1, SK, 3, 2);
      g.limb([[24, 11], [29, 9], [31, 14]], 3, SD);
      g.hand(31, 15, 0, 1, SD, 3, 2);
    }
  });
  /** A bat wing from the shoulder x, y out to the side (dir 1 right, -1 left). */
  const wing = (g, x, y, span, h, bone, mem, dir = 1, lift = 0) => {
    const tip = [x + dir * span, y - lift];
    const mids = [0.35, 0.65, 1].map((t) => [x + dir * span * t, y + h * (1.05 - t * 0.55) - lift * t]);
    const elbow = [x + dir * span * 0.45, y - h * 0.35 - lift];
    g.poly([[x, y], elbow, tip, ...mids.slice().reverse(), [x, y + h * 0.6]], mem);
    let prev = [x, y + h * 0.6];
    for (const m of mids) {
      const mx = Math.round((prev[0] + m[0]) / 2),
        my = Math.round((prev[1] + m[1]) / 2);
      g.clear(mx, my);
      g.clear(mx, my + 1);
      g.clear(mx + dir, my + 1);
      prev = m;
    }
    g.path([[x, y], elbow, tip], bone);
    for (const m of mids) g.line(elbow[0], elbow[1], m[0], m[1], bone);
  };

  /* ---- wrath ---- */
  mk('wrath-burning-head', 'wrath with a burning head sin of anger broad red demon fists clenched skull in a fire head ember cracks rage', (g, r) => {
    const a = g.man(8, 34, { top: DEM, legs: CH, tl: 11, ll: 10, head: false, shoe: CH });
    g.rect(3, a.yT, 14, a.yT + 4, DEM); // great shoulders
    g.row(a.yT, 3, 14, lite(DEM));
    g.pts([[7, a.yT + 3], [8, a.yT + 5], [7, a.yT + 7], [10, a.yT + 4]], r ? EML : EM); // seams of fire in the breast
    g.row(a.yL - 1, 6, 11, IRD);
    if (!r) {
      g.limb([[3, a.yT + 2], [1, a.yT + 7], [2, a.yT + 11]], 4, DEM);
      g.limb([[14, a.yT + 2], [15, a.yT + 7], [14, a.yT + 11]], 4, dark(DEM));
      g.rect(1, a.yT + 12, 4, a.yT + 14, DEM);
      g.rect(13, a.yT + 12, 16, a.yT + 14, dark(DEM));
      g.flame(8.5, a.yH + 2, 5);
      g.skull(5, a.yH + 2, hex('#6a5a50'), K);
      g.pts([[6, a.yH + 4], [10, a.yH + 4]], EM);
    } else {
      g.limb([[3, a.yT + 2], [-1, a.yT - 2], [0, a.yT - 8]], 4, DEM);
      g.limb([[14, a.yT + 2], [17, a.yT - 2], [16, a.yT - 8]], 4, dark(DEM));
      g.rect(-1, a.yT - 12, 2, a.yT - 9, DEM);
      g.rect(15, a.yT - 12, 18, a.yT - 9, dark(DEM));
      g.flame(8.5, a.yH + 9, 18, EM, EML);
      g.flame(4, a.yH + 6, 8, EM, EML, -1);
      g.flame(13, a.yH + 6, 8, EM, EML, 1);
      g.skull(5, a.yH + 2, hex('#3a2a28'), EML, 2);
      g.pts([[5, a.yT + 8], [11, a.yT + 9], [6, a.yL + 3], [10, a.yL + 5]], EM);
    }
  });

  /* ---- envy ---- */
  mk('envy-all-eyes', 'envy thin and green with eyes all over sin of envy gaunt sick figure staring eyes on body and limbs long fingers', (g, r) => {
    const SK = hex('#7c8c5c'),
      SD = hex('#5a6a44');
    const a = g.man(8, 40, { skin: SK, top: SK, legs: SD, tl: 14, ll: 16, shoe: false, face: { eyes: r ? 'wide' : 'hollow', mouth: r ? 'open' : 'line', eye: P.yel } });
    g.col(8, a.yL, 40, K); // legs like sticks
    g.col(9, a.yL, 40, K);
    g.clearRect(8, a.yL + 2, 9, 38);
    g.row(40, 3, 6, SD);
    g.row(40, 11, 14, SD);
    for (let y = a.yT + 3; y < a.yL - 2; y += 3) g.row(y, 6, 7, SD); // ribs
    if (!r) {
      g.limb([[5, a.yT + 2], [2, a.yT + 9], [5, a.yT + 14]], 2, SK); // it hugs itself
      g.limb([[12, a.yT + 2], [14, a.yT + 9], [10, a.yT + 12]], 2, SD);
      g.hand(6, a.yT + 14, 1, 0, SK, 3, 3);
    } else {
      g.limb([[5, a.yT + 2], [-1, a.yT + 6], [-7, a.yT + 3]], 2, SK);
      g.hand(-8, a.yT + 3, -1, 0, SK, 3, 4);
      g.limb([[12, a.yT + 2], [6, a.yT + 10], [-3, a.yT + 11]], 2, SD);
      g.hand(-4, a.yT + 11, -1, 0, SD, 3, 4);
    }
    const eyes = [[6, a.yT + 2], [10, a.yT + 5], [7, a.yT + 8], [10, a.yT + 11], [6, a.yL + 3], [11, a.yL + 7], [6, a.yL + 11], [3, a.yT + 7]];
    eyes.forEach(([x, y], i) => {
      if (r || i % 3 === 0) {
        g.rect(x - 1, y, x + 1, y, P.eye);
        g.set(r ? x - 1 : x, y, K);
        g.row(y - 1, x - 1, x + 1, SD);
      } else g.row(y, x - 1, x + 1, vd(SK));
    });
  });

  /* ---- greed ---- */
  mk('greed-many-hands', 'greed with coins grown into it and many hands sin of avarice miser demon squatting on a heap of gold six arms clutching', (g, r) => {
    const SK = hex('#6f6a48'),
      SD = hex('#4c4830'),
      G = C.gold;
    g.poly([[-3, 27], [3, 22], [22, 22], [28, 27]], C.brass); // the heap
    g.speckle(-3, 22, 28, 27, lite(G), 3, 2);
    g.speckle(-3, 22, 28, 27, dark(C.brass), 5, 4);
    g.ball(4, 7, 21, 24, SK);
    g.speckle(4, 7, 21, 24, G, 6, 3);
    g.ball(8, 0, 17, 9, SK);
    g.pts([[10, 4], [15, 4]], G); // coins for eyes
    g.pts([[10, 5], [15, 5]], dark(G));
    g.pts([[9, 1], [16, 1], [12, 0]], G);
    const arms = r
      ? [[[5, 11], [-3, 6], [-8, 9]], [[5, 15], [-4, 15], [-9, 18]], [[6, 19], [-1, 23], [-7, 23]], [[20, 11], [28, 6], [33, 9]], [[20, 15], [29, 15], [34, 18]], [[19, 19], [26, 23], [32, 23]]]
      : [[[5, 11], [1, 15], [6, 19]], [[5, 15], [0, 20], [5, 23]], [[6, 12], [9, 15], [12, 14]], [[20, 11], [24, 15], [19, 19]], [[20, 15], [25, 20], [20, 23]], [[19, 12], [16, 16], [13, 17]]];
    arms.forEach((p, i) => {
      const c = i < 3 ? SK : SD;
      g.limb(p, 2, c);
      const [x, y] = p[2],
        d = r ? (i < 3 ? -1 : 1) : 0;
      if (r) g.hand(x + d, y, d, 0, c, 3, 3);
      else g.rect(x - 1, y - 1, x + 1, y + 1, c);
      if (!r || i % 2) g.set(x + d, y + (r ? 0 : 0), G);
    });
    if (!r) g.row(7, 11, 14, K);
    else {
      g.rect(10, 6, 15, 8, K);
      g.pts([[10, 7], [12, 7], [14, 7], [11, 8], [13, 8]], G); // its mouth is full
      g.pts([[12, 10], [13, 12], [11, 13]], G);
    }
  });

  /* ---- pride ---- */
  mk('pride-peacock', 'pride peacock demon large tall haughty figure with a tail of living eyes sin of vanity fan of feathers crest beak mirror', (g, r) => {
    const TL = hex('#2c4a4c'),
      TD = hex('#1e3436'),
      FE = hex('#4a7a5e'),
      SK = hex('#9a9aa6');
    if (r) {
      // the fan opens behind it
      for (let y = -4; y <= 26; y++) for (let x = -16; x <= 33; x++) if ((x - 8.5) ** 2 + (y - 24) ** 2 <= 23 * 23 && y < 25 + Math.abs(x - 8.5) * 0.25) g.set(x, y, TD);
      for (let i = 0; i < 9; i++) {
        const an = Math.PI * (1.04 + (i / 8) * 0.92),
          ex = 8.5 + Math.cos(an) * 20,
          ey = 24 + Math.sin(an) * 20;
        g.line(8.5, 24, ex, ey, FE);
        g.ball_eye(Math.round(ex), Math.round(ey), 2, { dx: -1, iris: K });
        const mx = 8.5 + Math.cos(an + 0.17) * 12,
          my = 24 + Math.sin(an + 0.17) * 12;
        if (i < 8) g.ball_eye(Math.round(mx), Math.round(my), 1, { iris: K });
      }
    } else {
      g.poly([[9, 16], [16, 20], [22, 44], [12, 44]], TD); // the train, folded
      g.line(13, 20, 18, 43, FE);
      g.line(11, 22, 14, 43, FE);
      for (const [x, y] of [[15, 28], [17, 36], [13, 34], [19, 41]]) {
        g.set(x, y, hex('#b99a3a'));
        g.set(x, y + 1, TL);
      }
    }
    const a = g.man(8, 44, { skin: SK, top: TL, robe: TL, tl: 14, ll: 18, head: false });
    g.rect(8, a.yT - 4, 9, a.yT, SK); // a long neck
    g.col(9, a.yT - 4, a.yT, dark(SK));
    g.pts([[7, a.yT + 2], [10, a.yT + 2], [8, a.yT + 5], [9, a.yT + 8]], hex('#b99a3a'));
    const hy = a.yT - 11;
    g.ball(5, hy, 11, hy + 7, SK);
    g.rect(1, hy + 3, 5, hy + 4, hex('#b99a3a')); // beak, held high
    g.row(hy + 5, 3, 5, dark(hex('#b99a3a')));
    g.set(7, hy + 2, r ? P.red : K);
    for (const [x, d] of [[7, -1], [9, 0], [11, 1]]) {
      g.line(x, hy - 1, x + d, hy - 4, FE); // crest
      g.set(x + d, hy - 5, hex('#b99a3a'));
    }
    if (!r) {
      g.limb([[5, a.yT + 2], [2, a.yT + 7], [5, a.yT + 10]], 3, TL);
      g.limb([[12, a.yT + 2], [14, a.yT + 8]], 3, TL);
      g.oval(2, a.yT + 5, 6, a.yT + 10, C.steel); // it carries a glass to look in
      g.oval(3, a.yT + 6, 5, a.yT + 9, C.glassLight);
    } else {
      g.limb([[5, a.yT + 2], [-1, a.yT + 5], [-5, a.yT + 1]], 3, TL);
      g.hand(-6, a.yT, -1, -1, SK, 3, 3);
      g.limb([[12, a.yT + 2], [18, a.yT + 5], [22, a.yT + 1]], 3, TL);
      g.hand(23, a.yT, 1, -1, SK, 3, 3);
    }
  });

  /* ---- sloth ---- */
  mk('sloth-grown-mound', 'sloth large long mound of grey flesh grown into the floor sin of idleness sleeping face dust cobwebs roots one eye opens', (g, r) => {
    const SK = hex('#8f8a80'),
      SD = hex('#6a655e');
    g.ball(0, 2, 46, 26, SK);
    g.clearRect(-2, 19, 48, 30);
    g.ball(26, -1, 42, 12, SK);
    for (const [x0, y0, x1, y1] of [[4, 10, 12, 16], [14, 5, 20, 17], [34, 8, 38, 17], [40, 9, 44, 15]]) g.line(x0, y0, x1, y1, SD); // folds
    for (const x of [1, 6, 13, 24, 33, 41, 45]) g.col(x, 16, 18, vd(SK)); // it has rooted
    g.row(18, 0, 46, SD);
    g.speckle(0, 0, 46, 8, hex('#b4b0a4'), 5, 3); // dust
    g.pts([[28, 0], [30, 2], [32, 1], [34, 3], [30, 4]], hex('#c8c4b8')); // a cobweb
    // the face, sagging
    g.rect(17, 7, 30, 15, lite(SK));
    g.row(16, 18, 29, lite(SK));
    g.col(24, 9, 12, SD);
    g.row(13, 23, 25, SD);
    if (!r) {
      g.row(9, 19, 22, SD);
      g.row(9, 26, 29, SD);
      g.row(15, 21, 27, vd(SK));
      g.limb([[6, 14], [-2, 16], [-8, 18]], 3, SK);
      g.pts([[-10, 18], [-11, 18]], SD);
    } else {
      g.ball_eye(21, 9, 2, { dx: -1, iris: K });
      g.row(10, 26, 29, SD);
      g.rect(20, 14, 28, 17, K); // a yawn
      g.pts([[21, 14], [24, 14], [27, 14]], B);
      g.row(18, 20, 28, lite(SK));
      g.limb([[6, 14], [-3, 12], [-9, 8]], 3, SK);
      g.hand(-10, 7, -1, -1, SK, 3, 3);
      g.pts([[2, 0], [10, -3], [40, -4]], hex('#b4b0a4'));
    }
  });

  /* ---- the wheel of limbs ---- */
  mk('limb-wheel', 'wheel of limbs that rolls face in the hub ring of arms and legs for spokes damned soul rolling demon five legs', (g, r) => {
    const n = 6,
      rot = r ? 0.5 : 0;
    for (let i = 0; i < n; i++) {
      const an = rot + (i / n) * 6.283,
        c = Math.cos(an),
        s = Math.sin(an),
        col = c > 0.3 ? dark(DAMN) : DAMN,
        bend = r ? 0.5 : 0.15,
        kx = 13 + Math.cos(an + bend) * 9,
        ky = 13 + Math.sin(an + bend) * 9,
        ex = 13 + c * 15,
        ey = 13 + s * 15;
      g.limb([[13 + c * 4, 13 + s * 4], [kx, ky], [ex, ey]], 3, col);
      if (i % 2) g.rect(ex - 1 - s * 2, ey - 1 + c * 2, ex + 1 - s * 2, ey + 1 + c * 2, col); // a foot
      else g.hand(ex, ey, c, s, col, 3, 2);
    }
    g.ball(7, 7, 20, 20, DAMN);
    g.face(9, 9, 9, 9, lite(DAMN), r ? { eyes: 'wide', mouth: 'scream' } : { eyes: 'shut', mouth: 'sewn' });
    if (r) g.pts([[30, 27], [33, 25], [32, 29]], ASHD);
  });

  /* ---- the pillar of the damned ---- */
  mk('pillar-of-damned', 'pillar of the damned large tall column of faces souls grown into a stone shaft capital and base arms reach out screaming', (g, r) => {
    const ST = hex('#4e4a4a'),
      F1 = hex('#b0a496'),
      F2 = hex('#978b7e');
    box(g, 0, 43, 15, 47, dark(ST));
    box(g, 0, 0, 15, 3, ST);
    g.rect(1, 4, 14, 5, dark(ST));
    g.rect(2, 6, 13, 42, ST);
    g.col(2, 6, 42, lite(ST));
    for (let i = 0; i < 5; i++) {
      const x = i % 2 ? 7 : 3,
        y = 7 + i * 7;
      g.face(x, y, 6, 6, i % 2 ? F2 : F1, r ? { eyes: 'hollow', mouth: 'scream', eye: i === 2 ? EM : null } : { eyes: i % 3 ? 'shut' : 'hollow', mouth: i % 2 ? 'line' : 'open' });
      g.pts([[i % 2 ? 4 : 11, y + 2], [i % 2 ? 5 : 10, y + 5]], dark(ST));
      if (r) {
        const d = i % 2 ? 1 : -1,
          sx = i % 2 ? 13 : 2;
        g.limb([[sx, y + 4], [sx + d * 5, y + 5 - (i % 3)], [sx + d * 9, y + 1 + (i % 3) * 2]], 2, i % 2 ? F2 : F1);
        g.hand(sx + d * 10, y + 1 + (i % 3) * 2, d, 0, i % 2 ? F2 : F1, 3, 2);
      }
    }
    g.pts([[4, 2], [8, 1], [12, 2], [3, 45], [10, 45]], lite(ST));
  });

  /* ---- the fury ---- */
  mk('fury-scourge', 'fury with bat wings avenging spirit woman with snakes for hair scourge whip grey skin wings spread erinys demoness', (g, r) => {
    const SK = hex('#8e96a0'),
      RB = hex('#4a2a34'),
      WB = hex('#5a5560'),
      WM = hex('#34303a'),
      SN = hex('#4f6a44');
    if (r) {
      wing(g, 11, 14, 19, 14, WB, WM, 1, 10);
      wing(g, 6, 14, 19, 14, WB, WM, -1, 10);
    } else {
      g.poly([[3, 12], [-1, 16], [0, 34], [4, 30]], WM); // wings folded like a cloak
      g.poly([[14, 12], [18, 16], [17, 34], [13, 30]], WM);
      g.line(3, 12, 0, 33, WB);
      g.line(14, 12, 17, 33, WB);
    }
    const a = g.man(8, 38, { skin: SK, top: RB, robe: RB, tl: 11, ll: 15, face: { eyes: r ? 'wide' : 'dot', mouth: r ? 'scream' : 'line', eye: r ? P.red : K } });
    g.ragged(4, 13, 38, 3, 6);
    const hy = a.yH;
    const snakes = r ? [[5, -5], [8, -7], [11, -6], [2, -2], [15, -2], [1, 3], [16, 3]] : [[4, 1], [6, -2], [10, -2], [13, 1], [3, 5], [14, 5]];
    for (const [x, dy] of snakes) {
      g.worm([[8.5 + (x - 8.5) * 0.4, hy + 1], [x, hy + dy + 2], [x + (x < 8 ? -1 : 1), hy + dy]], 1, 0.7, SN);
      g.set(x + (x < 8 ? -1 : 1), hy + dy, P.yel);
    }
    if (!r) {
      g.limb([[5, a.yT + 2], [4, a.yT + 9]], 3, SK);
      g.limb([[12, a.yT + 2], [13, a.yT + 9]], 3, dark(SK));
      for (const d of [0, 2, 4]) g.col(2 + d * 0.5, a.yT + 10, a.yT + 17 - d, hex('#3a2a22')); // the scourge hangs
    } else {
      g.limb([[5, a.yT + 2], [1, a.yT - 2], [-1, a.yT - 8]], 3, SK);
      g.limb([[12, a.yT + 2], [15, a.yT + 6], [18, a.yT + 4]], 3, dark(SK));
      g.hand(19, a.yT + 4, 1, 0, SK, 3, 2);
      for (const d of [0, 3, 6]) g.path(curve([[-1, a.yT - 9], [-6 - d, a.yT - 14 + d], [-12 - d * 0.5, a.yT - 6 + d]], 5), hex('#3a2a22'));
    }
  });

  /* ---- the prince ---- */
  mk('prince-horn-crown', 'prince of the pit large tall lord with a crown of horns and a cloak of smoke pale face sceptre ember eyes devil king', (g, r) => {
    const SM = hex('#4a444a'),
      SL = hex('#6a646a'),
      SK = hex('#b4aaa0'),
      RB = hex('#3a1e26');
    // the cloak of smoke
    const w = r ? 9 : 2;
    g.poly([[4, 13], [13, 13], [17 + w, 44], [8, 47], [0 - w, 44]], SM);
    if (r) {
      g.ball(-12, 20, 0, 34, SM);
      g.ball(16, 16, 30, 32, SM);
      g.ball(-8, 34, 4, 46, SM);
      g.ball(14, 32, 27, 46, SM);
      for (const [x, y] of [[-8, 25], [22, 22], [-3, 39], [20, 38]]) {
        g.pts([[x, y], [x + 3, y]], K); // there are faces in the smoke
        g.row(y + 3, x + 1, x + 2, K);
      }
    }
    g.dither(-14, 30, 32, 47, SL);
    g.ragged(-12, 30, 47, 5, 3);
    const a = g.man(8, 46, { skin: SK, top: RB, robe: RB, tl: 15, ll: 20, face: { eyes: 'hollow', mouth: r ? 'grin' : 'line', eye: r ? EML : EM } });
    g.col(8, a.yT + 1, a.yL + 12, hex('#b99a3a'));
    g.pts([[7, a.yT + 3], [10, a.yT + 3]], hex('#b99a3a'));
    {
      // a crown of horns, grown not worn: two great ones curling out, three short between
      const HN = hex('#3b2a24'),
        HL = hex('#6b4c3a'),
        up = r ? 2 : 0;
      g.limb([[5, a.yH], [2, a.yH - 3], [1, a.yH - 7 - up], [3, a.yH - 10 - up]], 2, HN);
      g.limb([[12, a.yH], [15, a.yH - 3], [16, a.yH - 7 - up], [14, a.yH - 10 - up]], 2, HN);
      g.pts([[2, a.yH - 4], [1, a.yH - 7 - up], [15, a.yH - 4]], HL);
      for (const [x, h] of [[7, 2], [8, 4], [10, 2]]) g.col(x, a.yH - h - up, a.yH, x === 8 ? HL : HN);
    }
    if (!r) {
      g.limb([[5, a.yT + 2], [3, a.yT + 10]], 3, RB);
      g.limb([[12, a.yT + 2], [14, a.yT + 10]], 3, RB);
      g.rect(2, a.yT + 11, 4, a.yT + 12, SK);
      g.rect(1, a.yT + 2, 2, a.yT + 24, IRD); // a sceptre
      g.rect(0, a.yT - 1, 3, a.yT + 1, EM);
    } else {
      g.limb([[5, a.yT + 2], [-1, a.yT + 1], [-5, a.yT - 5]], 3, RB);
      g.rect(-6, a.yT - 7, -4, a.yT - 6, SK);
      g.rect(-6, a.yT - 16, -5, a.yT + 2, IRD);
      g.flame(-5.5, a.yT - 17, 5, EM, EML);
      g.limb([[12, a.yT + 2], [18, a.yT + 4], [22, a.yT + 1]], 3, RB);
      g.hand(23, a.yT, 1, -1, SK, 3, 3);
    }
  });

  /* ---- the ash wraith ---- */
  mk('ash-wraith', 'ash wraith floating ghost of grey ash crumbling figure ember eyes blows away cinders burnt soul spirit', (g, r) => {
    const A1 = ASH,
      A2 = ASHD;
    g.poly([[4, 10], [13, 10], [15, 24], [10, 32], [6, 28], [2, 22]], A1);
    g.ball(4, 0, 13, 10, A1);
    g.dither(2, 18, 15, 32, A2);
    g.ragged(2, 15, 32, 6, 9);
    g.pts([[6, 13], [10, 16], [7, 19]], A2);
    if (!r) {
      g.limb([[4, 12], [2, 18], [3, 23]], 3, A1);
      g.limb([[13, 12], [15, 18], [14, 22]], 3, A2);
      g.pts([[6, 4], [10, 4]], EM);
      g.row(7, 7, 9, A2);
    } else {
      g.limb([[4, 12], [-3, 9], [-8, 12]], 3, A1);
      g.hand(-9, 12, -1, 0, A1, 3, 3);
      g.limb([[13, 12], [19, 8], [22, 2]], 3, A2);
      g.hand(22, 1, 0, -1, A2, 3, 3);
      g.rect(5, 3, 6, 4, K);
      g.rect(10, 3, 11, 4, K);
      g.pts([[6, 4], [11, 4]], EML);
      g.rect(6, 6, 10, 9, K);
      g.row(8, 7, 9, EM);
    }
    g.ink();
    const rr = rnd(5);
    for (let i = 0; i < (r ? 22 : 9); i++) g.set(Math.round(12 + rr() * (r ? 16 : 8)), Math.round(8 + rr() * 26), i % 4 ? A2 : A1); // it sheds itself
    g.shadow(8, 37, 5);
    return false;
  });

  /* ---- the lava leech ---- */
  mk('lava-leech', 'lava leech small vermin fat black leech with a glowing belly ring mouth of teeth fire worm bloodsucker', (g, r) => {
    const L = hex('#2e2426');
    if (!r) {
      g.worm([[1, 5], [5, 3], [10, 4], [14, 6]], 2.4, 1, L, EM);
      g.row(7, 2, 11, EM);
      g.pts([[4, 3], [7, 2], [10, 4]], hex('#4c3e3c'));
      g.set(0, 5, EML);
    } else {
      g.worm([[3, -4], [5, 2], [9, 5], [14, 6]], 2.4, 1, L, EM);
      g.row(7, 5, 12, EM);
      g.oval(0, -8, 6, -2, L);
      g.oval(1, -7, 5, -3, EM);
      g.rect(2, -6, 4, -4, EML);
      g.pts([[1, -5], [3, -7], [5, -5], [3, -3], [2, -6], [4, -4]], B);
      g.pts([[7, 0], [8, 3]], hex('#4c3e3c'));
    }
  });

  /* ---- the scribe ---- */
  mk('scribe-quill-fingers', 'scribe with a scroll of names large tall stooped clerk demon quills for fingers long parchment list spectacles ink recorder of the damned', (g, r) => {
    const RB = hex('#2c2a34'),
      SK = hex('#a8a090'),
      PA = C.parchment,
      Q = hex('#d8d4c4');
    const a = g.man(9, 46, { skin: SK, top: RB, robe: RB, tl: 15, ll: 20, head: false });
    g.ball(3, a.yH + 2, 11, a.yH + 11, SK); // the head hangs forward
    g.rect(4, a.yH + 5, 6, a.yH + 7, hex('#c8d0c8')); // spectacles
    g.rect(8, a.yH + 5, 10, a.yH + 7, hex('#c8d0c8'));
    g.pts([[5, a.yH + 6], [9, a.yH + 6]], K);
    g.set(7, a.yH + 6, IR);
    g.rect(2, a.yH + 7, 3, a.yH + 8, SK); // a long nose
    g.rect(6, a.yT - 1, 13, a.yT + 1, RB); // the hump
    g.rect(4, a.yH + 1, 11, a.yH + 2, RB); // a skull cap
    const quills = (x, y, dx, dy) => {
      for (const k of [-1, 0, 1]) {
        g.line(x, y + k, x + dx * 5 - Math.abs(k) * dx, y + k * 2 + dy * 5, Q);
        g.set(x + dx * 5 - Math.abs(k) * dx, y + k * 2 + dy * 5, K);
      }
    };
    if (!r) {
      g.row(a.yH + 9, 5, 7, vd(SK));
      g.limb([[6, a.yT + 3], [3, a.yT + 8], [0, a.yT + 9]], 3, RB);
      quills(-1, a.yT + 9, -1, 0.2);
      g.limb([[13, a.yT + 3], [14, a.yT + 9], [11, a.yT + 12]], 3, RB);
      g.rect(-3, a.yT + 12, 3, a.yT + 30, PA); // the scroll
      g.rect(-4, a.yT + 11, 4, a.yT + 12, dark(PA));
      g.rect(-4, a.yT + 30, 4, a.yT + 32, dark(PA));
      for (let y = a.yT + 14; y < a.yT + 30; y += 2) g.row(y, -2, 1 + (y % 3), vd(PA));
    } else {
      g.rect(5, a.yH + 9, 7, a.yH + 10, K);
      g.limb([[6, a.yT + 3], [0, a.yT + 2], [-5, a.yT - 1]], 3, RB);
      quills(-6, a.yT - 1, -1, -0.4); // it has found your name
      g.limb([[13, a.yT + 3], [15, a.yT + 8], [12, a.yT + 11]], 3, RB);
      g.path(curve([[10, a.yT + 12], [4, a.yT + 20], [0, a.yT + 30], [-8, a.yT + 33], [-18, a.yT + 32]], 6), PA);
      const c = curve([[10, a.yT + 12], [4, a.yT + 20], [0, a.yT + 30], [-8, a.yT + 33], [-18, a.yT + 32]], 6);
      c.forEach(([x, y], i) => {
        g.rect(x - 2, y, x + 2, y + 1, PA);
        if (i % 3 === 0) g.row(y, x - 1, x + 1, vd(PA));
      });
      g.rect(-20, a.yT + 31, -18, a.yT + 34, dark(PA));
    }
  });

  /* ---- flies with skulls for heads ---- */
  mk('skull-flies', 'flies with skulls for heads swarm of fat black flies small vermin tiny skull faces buzzing carrion insects', (g, r) => {
    const fly = (x, y, up) => {
      g.rect(x + 3, y, x + 6, y + 2, hex('#26222a'));
      g.set(x + 7, y + 1, hex('#26222a'));
      g.pts([[x + 4, y + 1], [x + 6, y]], hex('#3e4a40'));
      g.rect(x, y - 1, x + 2, y + 1, B);
      g.set(x + 1, y + 2, dark(B));
      g.pts([[x, y], [x + 2, y]], r ? P.red : K);
      if (up) {
        g.pts([[x + 3, y - 1], [x + 4, y - 2], [x + 5, y - 3], [x + 5, y - 1], [x + 6, y - 2], [x + 7, y - 3], [x + 4, y - 3], [x + 6, y - 3]], hex('#a8b0b4'));
      } else {
        g.row(y - 1, x + 4, x + 7, hex('#a8b0b4'));
        g.pts([[x + 3, y + 3], [x + 5, y + 3]], K);
      }
    };
    g.thick(2, 20, 16, 20, 2, dark(B)); // what they were at
    g.pts([[1, 19], [1, 22], [17, 19], [17, 22]], B);
    g.pts([[6, 19], [11, 19]], HD);
    if (!r) {
      fly(3, 15, 0);
      fly(10, 16, 0);
      fly(14, 8, 1);
    } else {
      fly(-2, 10, 1);
      fly(8, 13, 1);
      fly(16, 6, 1);
      fly(4, 2, 1);
      fly(-6, -1, 1);
      fly(12, -4, 1);
    }
  });

  /* ---- the stoker ---- */
  mk('stoker-boiler-belly', 'stoker with a shovel and a boiler for a belly furnace man iron stove body fire door chimney soot goggles feeds the fires', (g, r) => {
    const BO = hex('#4a4648'),
      SK = hex('#4a3a36');
    g.rect(5, 26, 9, 32, CH);
    g.rect(14, 26, 18, 32, CH);
    g.rect(4, 32, 9, 33, IRD);
    g.rect(14, 32, 19, 33, IRD);
    g.rect(17, 0, 20, 12, IRD); // a chimney out of the shoulder
    g.row(0, 16, 21, IR);
    g.ball(2, 9, 21, 28, BO);
    for (const [x, y] of [[4, 14], [4, 22], [19, 14], [19, 22], [11, 10], [11, 27]]) g.set(x, y, C.steel); // rivets
    g.row(13, 4, 19, dark(BO));
    g.ball(7, 2, 15, 10, SK);
    g.rect(8, 5, 10, 7, IRD); // goggles
    g.rect(12, 5, 14, 7, IRD);
    g.pts([[9, 6], [13, 6]], r ? EML : hex('#7a8a8a'));
    g.row(9, 9, 13, K);
    if (!r) {
      box(g, 8, 16, 15, 23, IR); // the fire door
      for (const x of [10, 12, 14]) g.col(x, 18, 21, EM);
      g.set(16, 19, C.steel);
      g.limb([[3, 13], [0, 19], [1, 24]], 3, SK);
      g.rect(0, 14, 1, 31, C.woodDark); // the shovel
      box(g, -2, 28, 3, 33, IR);
      g.limb([[20, 14], [23, 20], [22, 25]], 3, dark(SK));
      g.pts([[19, -2], [20, -4]], ASHD);
    } else {
      g.rect(8, 16, 15, 23, EM); // the door stands open
      g.rect(9, 17, 14, 22, EML);
      g.pts([[10, 18], [13, 18]], K);
      g.rect(10, 20, 13, 21, K);
      g.col(6, 15, 24, IR);
      g.col(7, 15, 24, C.steel);
      g.limb([[3, 13], [-2, 10], [-3, 4]], 3, SK);
      g.thick(-12, 0, 2, 6, 2, C.woodDark);
      box(g, -18, -5, -11, 1, IR);
      g.pts([[-16, -7], [-13, -8]], EM);
      g.limb([[20, 14], [24, 19], [22, 24]], 3, dark(SK));
      g.ball(16, -8, 23, -2, ASHD);
      g.ball(19, -13, 27, -7, ASHD);
    }
  });

  /* ---- the walking cage ---- */
  mk('cage-walker', 'walking cage large tall iron gibbet cage on thin legs with a pale light inside trapped soul stalking prison bars reach', (g, r) => {
    const BAR = C.iron;
    // legs
    const legs = r ? [[[3, 30], [-3, 37], [-1, 46]], [[10, 30], [16, 36], [15, 46]], [[5, 30], [4, 39], [7, 46]]] : [[[3, 30], [1, 38], [3, 46]], [[10, 30], [12, 38], [10, 46]]];
    for (const p of legs) {
      g.limb(p, 2, IRD);
      g.row(46, p[2][0] - 2, p[2][0] + 1, IRD);
    }
    g.rect(1, 6, 12, 29, P.night);
    g.oval(1, 1, 12, 10, P.night);
    g.rect(0, 28, 13, 30, BAR); // floor of the cage
    g.rect(0, 16, 13, 17, BAR); // hoop
    g.row(6, 1, 12, BAR);
    for (const x of [1, 4, 9, 12]) g.col(x, 5, 28, x < 5 ? C.steel : BAR);
    g.line(1, 5, 6, 0, C.steel);
    g.line(12, 5, 7, 0, BAR);
    g.rect(6, -3, 7, 0, BAR);
    frame(g, 5, -6, 8, -3, C.steel);
    const sy = r ? 9 : 20;
    g.oval(5, sy, 8, sy + 5, SOUL); // the light it keeps
    g.pts([[6, sy + 2], [8, sy + 2]], hex('#5a7078'));
    if (r) {
      g.set(7, sy + 4, hex('#5a7078'));
      g.clearRect(5, 18, 8, 27); // the bars part like a mouth
      g.rect(5, 18, 8, 27, K);
      g.pts([[5, 18], [7, 18], [6, 27], [8, 27]], C.steel);
      for (const [d, v] of [[-1, g], [1, g.flip(13)]]) {
        v.limb([[1, 14], [-6, 10], [-9, 16]], 2, BAR); // two bars bend out for arms
        v.pts([[-10, 17], [-8, 18], [-9, 19]], C.steel);
      }
    }
  });

  /* ---- the tongue puller ---- */
  mk('tongue-puller', 'tongue puller with tongs hunched demon with great iron pincers no mouth of its own string of tongues at its belt liars punisher', (g, r) => {
    const AP = hex('#5a4a3a');
    const a = g.man(8, 34, { skin: DEM, top: DEM, legs: CH, tl: 11, ll: 10, shoe: CH, face: { eyes: r ? 'wide' : 'dot', mouth: 'none', eye: r ? P.red : K, nose: false } });
    g.pts([[5, a.yH - 1], [4, a.yH - 2], [12, a.yH - 1], [13, a.yH - 2]], B); // stub horns
    g.rect(6, a.yT + 2, 11, a.yL + 5, AP); // apron
    g.row(a.yT + 2, 6, 11, lite(AP));
    g.row(a.yL - 1, 4, 13, hex('#3a2a22')); // the cord at its belt, hung with tongues
    for (const x of [5, 8, 11, 13]) {
      g.col(x, a.yL, a.yL + 2 + (x % 2), P.raw);
      g.set(x, a.yL + 3 + (x % 2), P.rawD);
    }
    g.row(a.yH + 6, 6, 9, dark(DEM)); // smooth skin where a mouth would be
    if (!r) {
      g.limb([[5, a.yT + 2], [2, a.yT + 8], [3, a.yT + 12]], 3, DEM);
      g.limb([[12, a.yT + 2], [14, a.yT + 8], [13, a.yT + 12]], 3, dark(DEM));
      g.thick(2, a.yT + 12, 0, a.yT + 22, 1, IR); // the tongs hang shut
      g.thick(4, a.yT + 12, 2, a.yT + 22, 1, C.steel);
      g.rect(0, a.yT + 22, 2, a.yT + 23, IRD);
    } else {
      g.limb([[5, a.yT + 2], [0, a.yT + 4], [-3, a.yT + 2]], 3, DEM);
      g.limb([[12, a.yT + 2], [8, a.yT + 8], [-1, a.yT + 7]], 3, dark(DEM));
      g.thick(-2, a.yT + 2, -13, a.yT - 2, 1, C.steel);
      g.thick(-2, a.yT + 7, -13, a.yT + 4, 1, IR);
      g.row(a.yT - 2, -16, -13, C.steel);
      g.row(a.yT - 1, -16, -13, C.steel);
      g.row(a.yT + 4, -16, -13, IR);
      g.row(a.yT + 3, -16, -13, IR);
      g.rect(-2, a.yT + 3, -1, a.yT + 6, IRD);
    }
  });

  /* ---- the mouth of hell ---- */
  mk('mouth-of-hell', 'mouth of hell large long great beast head on the ground whose jaw is a gate hellmouth fangs fire in the throat eye', (g, r) => {
    const H = hex('#5a3a34'),
      HDK = hex('#3e2826'),
      HL = hex('#7a5448');
    const up = r ? 15 : 0; // how far the snout lifts
    g.poly([[0, 25], [40, 23], [47, 31], [1, 31]], H); // the lower jaw lies on the floor
    g.row(31, 1, 47, HDK);
    if (r) {
      g.poly([[3, 23 - up], [42, 21], [3, 25]], P.maw); // the throat
      g.poly([[12, 22 - up * 0.6], [40, 21], [12, 24]], HD);
      g.flame(22, 24, 7, EM, EML);
      g.flame(30, 24, 5, EM, EML);
      g.flame(14, 24, 9, EM, EML);
      for (let x = 34; x <= 40; x += 2) g.row(24 - (40 - x) / 2, x, 40, ASHD); // steps going down
    } else g.row(24, 2, 40, EM); // a line of fire between the teeth
    g.poly([[0, 15 - up], [8, 10 - up], [28, 4 - up * 0.3], [44, 8], [47, 22], [40, 23], [2, 23 - up]], H); // the skull and snout
    g.line(8, 10 - up, 28, 4 - up * 0.3, HL);
    g.line(0, 15 - up, 8, 10 - up, HL);
    g.rect(1, 16 - up, 2, 17 - up, K); // nostril
    g.pts([[12, 12 - up * 0.8], [18, 10 - up * 0.7], [24, 9 - up * 0.5], [36, 9], [41, 13]], HDK); // warts
    g.limb([[36, 6], [40, 0], [44, -2]], 2, B); // horns
    g.limb([[30, 4 - up * 0.3], [32, -3 - up * 0.3], [36, -6 - up * 0.3]], 2, B);
    const ex = 29,
      ey = Math.round(11 - up * 0.3);
    g.oval(ex - 3, ey - 2, ex + 3, ey + 2, K);
    if (!r) g.row(ey + 1, ex - 2, ex + 1, P.yel);
    else {
      g.oval(ex - 2, ey - 2, ex + 2, ey + 2, P.yel);
      g.col(ex - 1, ey - 2, ey + 2, K);
    }
    for (let x = 3; x <= 38; x += 4) {
      const t = (x - 2) / 38,
        yu = Math.round(23 - up * (1 - t));
      g.col(x, yu, yu + 2 + (x % 8 ? 0 : 1), B); // upper fangs
      g.col(x + 2, 22 + (r ? 0 : 1), 24, dark(B)); // lower
      if (r) g.col(x + 2, 21, 24, B);
    }
  });

  /* ---- the one who pushes the boulder ---- */
  mk('boulder-grown-pusher', 'the one who pushes a boulder and has grown into it large long damned man fused to a great stone arms sunk in rock the stone has a face', (g, r) => {
    const SN = hex('#716c6a'),
      SD = hex('#524e4e'),
      SK = DAMN;
    const t = r ? -3 : 0;
    g.ball(0, 1, 27, 28, SN);
    g.pts([[6, 6], [9, 4], [20, 6], [5, 20], [22, 22], [14, 25]], SD);
    g.line(17, 2, 21, 9, SD);
    // the pusher
    g.limb([[34, 14 + t], [40, 21 + t], [44, 28]], 4, hex('#4a443e'));
    g.limb([[33, 15 + t], [35, 22], [38, 28]], 4, hex('#3a3632'));
    g.rect(37, 27, 41, 28, SK);
    g.rect(43, 27, 46, 28, dark(SK));
    g.thick(28, 10 + t, 35, 15 + t, 6, SK); // his back
    g.pts([[30, 9 + t], [32, 10 + t], [34, 12 + t]], dark(SK)); // the spine shows
    g.limb([[29, 12 + t], [24, 12 + t]], 3, blend(SK, SN, 0.5)); // arms gone grey, and in to the elbow
    g.limb([[30, 15 + t], [25, 17 + t]], 3, blend(SK, SN, 0.6));
    g.ball(24, 3 + t, 31, 10 + t, blend(SK, SN, 0.3)); // his head, cheek to the stone
    g.set(29, 6 + t, K);
    g.row(8 + t, 28, 30, vd(SK));
    g.pts([[25, 5 + t], [24, 8 + t], [26, 11 + t]], SN); // the stone is creeping over him
    // the boulder's face
    if (!r) {
      g.row(11, 7, 10, SD);
      g.row(11, 15, 18, SD);
      g.line(8, 18, 17, 19, SD);
    } else {
      g.rect(6, 9, 10, 12, K);
      g.rect(15, 9, 19, 12, K);
      g.pts([[7, 11], [16, 11]], EM);
      g.poly([[6, 17], [20, 17], [17, 23], [9, 23]], K);
      g.pts([[8, 17], [11, 17], [14, 17], [17, 17], [10, 23], [13, 23], [16, 23]], lite(SN));
      g.pts([[-2, 27], [-4, 25], [29, 27]], SD);
    }
  });

  /* ---- the worm with faces inside ---- */
  mk('worm-faces-inside', 'worm with faces inside it large long great red gut worm swallowed souls press against its skin blind ring mouth looping', (g, r) => {
    const W = hex('#8e5a58'),
      WD = hex('#643e42'),
      FC = hex('#b89088');
    const path = r ? [[4, -4], [9, 6], [18, 12], [27, 4], [36, 8], [46, 13]] : [[4, 12], [13, 11], [21, 3], [29, 2], [37, 11], [47, 13]];
    g.worm(path, 5.5, 2.5, W, WD);
    const c = curve(path, 6);
    for (let i = 6; i < c.length - 5; i += 6) {
      const [x, y] = c[i];
      g.oval(x - 2, y - 2, x + 2, y + 3, FC); // a face under the skin
      g.pts([[x - 1, y - 1], [x + 1, y - 1]], WD);
      if (r) g.rect(x - 1, y + 1, x + 1, y + 2, WD);
      else g.set(x, y + 1, WD);
    }
    for (let i = 3; i < c.length - 3; i += 6) g.set(c[i][0], c[i][1] - 3, lite(W));
    const [hx, hy] = path[0];
    if (!r) {
      g.ball(hx - 5, hy - 5, hx + 4, hy + 5, W);
      g.oval(hx - 5, hy - 2, hx - 2, hy + 3, P.maw);
      g.pts([[hx - 5, hy], [hx - 3, hy - 2], [hx - 3, hy + 3]], B);
    } else {
      for (const [dx, dy] of [[-6, -6], [-8, 2], [-2, 7], [3, -8]]) {
        g.limb([[hx, hy], [hx + dx, hy + dy]], 4, W); // the mouth opens in four
        g.set(hx + dx, hy + dy, B);
        g.set(hx + dx * 0.6, hy + dy * 0.6 + 1, B);
      }
      g.oval(hx - 4, hy - 4, hx + 3, hy + 4, P.maw);
      g.oval(hx - 2, hy - 2, hx + 1, hy + 2, FC); // someone looks out
      g.pts([[hx - 1, hy - 1], [hx + 1, hy - 1]], K);
      g.set(hx, hy + 1, K);
    }
  });

  /* ---- the spider of ribs ---- */
  mk('rib-spider', 'spider of ribs bone spider whose legs are rib bones skull body ember heart in a cage of ribs crawling skeleton thing', (g, r) => {
    const up = r ? -6 : 0;
    for (const [d, v] of [[-1, g], [1, g.flip(29)]]) {
      for (let i = 0; i < 3; i++) {
        const sx = 11 - i,
          sy = 12 + up + (i > 1 ? 1 : 0),
          kx = 6 - i * 4,
          ky = 3 + up * 0.5 + i * 3,
          fx = 4 - i * 6,
          col = d < 0 ? B : dark(B);
        const pts = curve([[sx, sy], [kx, ky], [fx, 21]], 6);
        v.limb(pts, 2, col); // each leg a rib
      }
    }
    g.ball(10, 8 + up, 19, 18 + up, hex('#3a2a2c')); // the dark it carries
    g.rect(13, 11 + up, 16, 15 + up, r ? EML : EM);
    g.set(14, 12 + up, r ? C.white : EML);
    for (let y = 9; y <= 17; y += 2) {
      g.row(y + up, 10, 13, B); // its own little ribs over the heart
      g.row(y + up, 16, 19, dark(B));
    }
    g.skull(11, 1 + up, B, K, r ? 2 : 0);
    if (r) g.pts([[12, 3 + up], [16, 3 + up]], EM);
  });

  /* ---- the judge ---- */
  mk('judge-of-scales', 'judge with scales tall robed judge of the dead ash wig stitched eyes balance weighing a small flame against a stone pointing finger verdict', (g, r) => {
    const RB = hex('#2a242c'),
      SK = hex('#b0a696'),
      WG = hex('#9a968e'),
      BR = C.brass;
    const a = g.man(8, 42, { skin: SK, top: RB, robe: RB, tl: 14, ll: 17, face: { eyes: 'shut', mouth: r ? 'scream' : 'line' } });
    g.rect(7, a.yT, 10, a.yT + 5, hex('#c8c4b4')); // bands
    g.col(8, a.yT + 2, a.yT + 5, RB);
    for (const [x0, x1] of [[2, 4], [13, 15]]) {
      g.rect(x0, a.yH, x1, a.yH + 12, WG); // a long wig of ash
      for (let y = a.yH + 1; y < a.yH + 12; y += 2) g.row(y, x0, x1, dark(WG));
    }
    g.rect(4, a.yH - 1, 13, a.yH + 1, WG);
    g.row(a.yH - 1, 5, 12, lite(WG));
    g.pts([[6, a.yH + 2], [8, a.yH + 4], [10, a.yH + 2], [11, a.yH + 4]], K); // the eyes are sewn
    // the balance
    const bx = r ? -6 : -3,
      by = a.yT + (r ? -4 : 3),
      tip = r ? 4 : 0;
    g.limb([[5, a.yT + 2], [1, a.yT + 4], [bx + 1, by + 2]], 3, RB);
    g.rect(bx, by, bx + 1, by + 2, SK);
    g.col(bx, by - 6, by, BR);
    g.line(bx - 6, by - 6 + tip, bx + 6, by - 6 - tip, BR);
    for (const [d, s] of [[-1, tip], [1, -tip]]) {
      const px = bx + d * 6,
        py = by - 6 + s;
      g.line(px, py, px - 2, py + 6, dark(BR));
      g.line(px, py, px + 2, py + 6, dark(BR));
      g.row(py + 7, px - 3, px + 3, BR);
      if (d < 0) g.rect(px - 1, py + 5, px + 1, py + 6, hex('#5a5654')); // a stone
      else {
        g.set(px, py + 6, EM); // a small flame
        g.set(px, py + 5, EML);
      }
    }
    if (!r) {
      g.limb([[12, a.yT + 2], [14, a.yT + 10]], 3, RB);
      g.rect(13, a.yT + 11, 15, a.yT + 12, SK);
    } else {
      g.limb([[12, a.yT + 2], [6, a.yT + 8], [-2, a.yT + 10]], 3, RB);
      g.rect(-5, a.yT + 10, -3, a.yT + 11, SK);
      g.row(a.yT + 10, -9, -6, SK); // the finger
    }
  });

  /* ---- the collector ---- */
  mk('collector-sack', 'collector with a sack hunched bag man faces pressing through the cloth of his sack souls in a bag hooked pole old thief of the dead', (g, r) => {
    const SA = hex('#7c6c50'),
      SD = hex('#5a4e3a'),
      CO = hex('#3a3430'),
      SK = hex('#9a8a78');
    g.ball(9, 2, 28, 24, SA); // the sack on his back
    g.pts([[12, 3], [10, 2], [11, 0], [13, 1]], SD); // tied at the neck
    for (const [x, y, k] of [[14, 6, 0], [21, 9, 1], [15, 14, 1], [22, 17, 0]]) {
      g.oval(x, y, x + 4, y + 5, lite(SA)); // faces push at the cloth
      g.pts([[x + 1, y + 2], [x + 3, y + 2]], SD);
      if (r || k) g.rect(x + 2, y + 4, x + 2, y + (r ? 5 : 4), SD);
      if (r) {
        g.rect(x + 1, y + 1, x + 1, y + 2, K);
        g.rect(x + 3, y + 1, x + 3, y + 2, K);
      }
    }
    if (r) {
      g.hand(27, 6, 1, -1, lite(SA), 3, 3); // and hands
      g.hand(18, 1, 0, -1, lite(SA), 3, 3);
    }
    g.limb([[10, 20], [9, 26], [11, 31]], 4, CO); // legs, bent under it
    g.limb([[16, 22], [18, 27], [16, 31]], 4, dark(CO));
    g.row(32, 8, 12, K);
    g.row(32, 14, 18, K);
    g.thick(5, 12, 12, 20, 6, CO); // a bent back
    g.ball(0, 9, 7, 16, SK);
    g.rect(0, 8, 8, 10, CO); // hat brim
    g.rect(2, 5, 7, 8, CO);
    g.set(2, 12, r ? P.yel : K);
    g.row(14, 1, 3, r ? K : vd(SK));
    g.limb([[8, 13], [12, 10], [14, 5]], 2, CO); // one hand holds the neck of the sack
    if (!r) {
      g.limb([[6, 15], [3, 21], [4, 24]], 3, CO);
      g.rect(3, 4, 4, 32, C.woodDark); // his pole
      g.pts([[2, 3], [1, 4], [1, 5]], C.steel);
      g.clearRect(3, 4, 4, 7);
      g.rect(3, 2, 4, 32, C.woodDark);
      g.ball(0, 9, 7, 16, SK);
      g.rect(0, 8, 8, 10, CO);
      g.set(2, 12, K);
      g.row(14, 1, 3, vd(SK));
    } else {
      g.limb([[6, 15], [0, 18], [-4, 16]], 3, CO);
      g.thick(-16, 10, 2, 18, 2, C.woodDark);
      g.pts([[-17, 9], [-18, 10], [-19, 11], [-19, 12], [-18, 13]], C.steel); // the hook
      g.pts([[-17, 10], [-18, 11]], C.steel);
    }
  });

  /* ---- the toad ---- */
  mk('toad-human-face', 'horned toad with a human face small vermin squat warty toad pale mans face horns long tongue familiar', (g, r) => {
    const T = hex('#5a5238'),
      TD = hex('#3e3a28'),
      SK = hex('#b8a890');
    g.ball(2, 3, 15, 11, T);
    g.rect(11, 9, 16, 11, TD); // haunch
    g.row(12, 10, 17, TD);
    g.rect(3, 10, 5, 12, T);
    g.row(12, 1, 5, T);
    g.pts([[8, 4], [11, 5], [13, 7], [9, 8]], hex('#7a7048')); // warts
    g.pts([[2, 2], [1, 1], [7, 2], [8, 1]], B); // horns
    g.rect(1, 4, 7, 9, SK); // the face
    g.row(3, 2, 6, SK);
    g.pts([[2, 5], [6, 5]], K);
    g.set(4, 6, dark(SK));
    if (!r) g.row(8, 2, 6, vd(SK));
    else {
      g.rect(0, 7, 8, 10, K); // it opens much too far
      g.pts([[1, 7], [3, 7], [5, 7], [7, 7]], B);
      g.row(11, 1, 8, SK);
      g.worm([[4, 9], [-2, 8], [-8, 4], [-11, 6]], 1.2, 0.8, P.raw, P.rawD);
      g.pts([[2, 5], [6, 5]], P.yel);
    }
  });

  /* ---- a cluster of ember eyes ---- */
  mk('ember-eyes', 'cluster of ember eyes floating knot of smoke with burning eyes small vermin many eyes watcher in the dark fire spirit', (g, r) => {
    const SM = hex('#342c30'),
      SL = hex('#4a4044');
    const s = r ? 1 : 0;
    g.ball(2 - s * 2, 2 - s, 15 + s * 2, 12 + s, SM);
    g.ball(0 - s * 3, 6, 8, 13 + s, SM);
    g.ball(9, 5, 18 + s * 3, 14 + s, SM);
    g.worm([[8, 12], [10, 17], [7, 21]], 2, 0.6, SM, SM);
    if (r) {
      g.worm([[1, 8], [-6, 5], [-9, 9]], 1.6, 0.6, SM, SM);
      g.worm([[16, 8], [23, 6], [25, 11]], 1.6, 0.6, SM, SM);
    }
    g.pts([[5, 3], [12, 2], [15, 7]], SL);
    const eyes = [[5, 6], [11, 5], [8, 10], [14, 10], [2, 10]].concat(r ? [[-1, 7], [18, 7], [8, 2]] : []);
    eyes.forEach(([x, y], i) => {
      if (r || i < 3) {
        g.rect(x - 1, y - (r ? 1 : 0), x + 1, y, EM);
        g.set(x, y, EML);
        if (r) g.set(x, y - 1, K);
      } else g.row(y, x - 1, x + 1, HD); // lidded
    });
    g.ink();
    g.shadow(8, 25, 4);
    return false;
  });

  /* -- next -- */
};
