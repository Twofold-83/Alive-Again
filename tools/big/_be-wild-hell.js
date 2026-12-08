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
  /* -- next -- */
};
