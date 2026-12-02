/* Ordinary: objects, part a — things to drink from, bottles, kitchen things, fire and small lights.
 * All of them hand-sized, so all pixel art in text: one picture is a few rows of letters, its canvas is as big as
 * the rows need (a pixel free all round, plus room above for steam). */
module.exports = (kit, add, H) => {
  const { C, hex, blend } = kit;
  const { P, D, L, art } = H;

  /* ---------- a thing from four small pictures ---------- */
  /**
   * thing(slug, pal, { f, s, u, su }): each picture is its rows of letters, or { a: rows, top, post(c, y, x) }:
   * top is how many free rows to keep above the art, post draws after the outline (steam, smoke, sparks: things
   * that must stay soft) with y, x the canvas position of the art's first letter. Left-out s: the thing is round.
   */
  const thing = (slug, pal, v) => {
    const norm = (p) => (Array.isArray(p) ? { a: p } : p);
    const pics = { f: norm(v.f), u: norm(v.u), s: v.s && norm(v.s), su: v.su && norm(v.su) };
    for (const [k, p] of Object.entries(pics)) {
      if (!p) continue;
      if (p.a.some((r) => r.length !== p.a[0].length)) throw new Error(`${slug}.${k}: rows of different lengths`);
      p.w = p.a[0].length + 2;
      p.h = p.a.length + 2 + (p.top || 0);
    }
    if (!!pics.s !== !!pics.su) throw new Error(`${slug}: s and su go together`);
    const draw = (p, c) => {
      const y = 1 + (p.top || 0);
      art(c, 1, y, p.a, p.pal || pal);
      if (!p.post) return;
      c.shade();
      c.outline();
      p.post(c, y, 1);
      return false;
    };
    const { f, u, s, su } = pics;
    add(slug, {
      w: f.w,
      h: f.h,
      f: (c, used) => draw(used ? u : f, c),
      us: [u.w, u.h],
      ...(s ? { s: (c, used) => draw(used ? su : s, c), sw: s.w, sh: s.h, sus: [su.w, su.h] } : {}),
    });
  };
  const STEAM = blend(C.ash, C.white, 0.5),
    SMOKE = C.ash;
  /** A thread of steam or smoke rising from x, y (drawn after the outline, so it stays a thread). */
  const steam = (c, x, y, n = 3, col = STEAM) => {
    for (let i = 0; i < n; i++) c.set(x + (i % 2), y - i, i === n - 1 ? blend(col, C.stoneDark, 0.4) : col);
  };
  const FL = C.flameLight,
    FO = C.flame;

  /* ---------- to drink from ---------- */
  {
    const pal = { e: hex('#b9b8ae'), l: hex('#cfcdc2'), g: hex('#96958f'), b: hex('#4a5f86'), k: C.ironDark, t: hex('#4a2e1c'), T: hex('#6a4426') };
    thing('enamel-mug-chipped', pal, {
      f: ['bbk.', 'leeg', 'lekg', 'eeg.'],
      s: ['bbk', 'lee', 'lkg', 'eeg'],
      u: { a: ['bTt.', 'leeg', 'lekg', 'eeg.'], top: 3, post: (c, y, x) => steam(c, x + 1, y - 2) },
      su: { a: ['bTt', 'lee', 'lkg', 'eeg'], top: 3, post: (c, y, x) => steam(c, x + 1, y - 2) },
    });
  }
  {
    const p = P.PEWTER,
      pal = { p, l: L(p), d: D(p), s: hex('#3d3f46'), h: hex('#6a6d74'), t: L(L(p)), F: hex('#c9bf9c'), f: hex('#a59a78'), a: hex('#6a4426') };
    thing('tankard-pewter-lidded', pal, {
      f: ['.l..', 'lppt', 'dds.', 'lpdh', 'lpdh', 'ppd.'],
      s: ['.l.', 'lpd', 'dds', 'lpd', 'lpd', 'ppd'],
      u: ['...lp', '...ld', 'FfFt.', 'Fpdh.', 'lpdh.', 'ppd..'],
      su: ['.l.', 'lsd', 'FfF', 'lFd', 'lpd', 'ppd'],
    });
  }
  {
    const m = hex('#5c3d26'),
      pal = { m, l: L(m), d: D(m), D: hex('#2e1f16'), r: hex('#8d8a80'), g: hex('#8c8a78'), G: hex('#a4a28e'), h: C.bone };
    thing('mazer-bowl-wooden', pal, {
      f: ['rDDDDr', 'lmmmmd', '.mmmd.', '..dd..'],
      u: ['......h', '.....h.', 'rgGghr.', 'lmmmmd.', '.mmmd..', '..dd...'],
    });
  }
  {
    const b = hex('#6e4a2e'),
      pal = {
        b,
        l: L(b),
        d: D(b),
        B: hex('#4c3220'),
        t: hex('#3a2a20'),
        w: P.PINE,
        s: hex('#9a7a58'),
        n: hex('#58391f'),
        a: hex('#8fb0b8'),
        A: hex('#b9d0d2'),
      };
    thing('water-skin-leather', pal, {
      f: ['.t..', '.tw.', '.ld.', 'lbbd', 'lbBd', 'bbBd', '.dd.'],
      s: ['.t.', '.w.', '.l.', 'lbs', 'lbd', 'lBs', '.d.'],
      u: ['...lbb..', '..lbbbb.', '.lbbbBBd', 'nnbbBBd.', 'n..ddd..', 'A.......', 'a.......', 'A.......'],
      su: ['.bb.', 'lbBd', 'lbBd', 'lbBd', '.ld.', '.n..', '.A..', '.a..'],
    });
  }
  {
    const r = hex('#8c4038'),
      g = hex('#4d6a48'),
      c0 = hex('#8f9296'),
      pal = {
        r,
        g,
        G: hex('#2f4530'),
        c: c0,
        l: L(c0),
        d: D(c0),
        s: hex('#55585e'),
        n: hex('#b4b6b8'),
        w: C.white,
        o: hex('#a8683a'),
        O: hex('#c08a4a'),
      };
    const body = ['rgr', 'gGg', 'rgr', 'gGg', 'rgr', 'ddd'];
    thing('thermos-flask-tartan', pal, {
      f: ['lcd', 'lsd', 'sss', ...body],
      s: ['lcd', 'lsd', 'sss', 'rgw', 'gwg', 'wgr', 'gGg', 'rgr', 'ddd'],
      u: {
        a: ['.n.....', 'sss....', ...body.slice(0, 3).map((x) => x + '....'), 'gGg.oOo', 'rgr.lcd', 'ddd.lsd'],
        top: 2,
        post: (c, y, x) => steam(c, x + 5, y + 3),
      },
      su: { a: ['.n.', 'sss', ...body], top: 3, post: (c, y, x) => steam(c, x + 1, y - 2) },
    });
  }
  {
    const p = hex('#868990'),
      pal = { p, l: L(p), d: D(p), D: hex('#4f5158'), c: hex('#a9adb4'), a: hex('#b87a2a') };
    /* a flask's shape: square shoulders under a small cap, a streak of light down the pewter, the dent a dark
       hollow in its face; two pixels wider and taller than the first drawing */
    thing('hip-flask-dented', pal, {
      f: ['..cc.', 'lpppd', 'lcppd', 'lcDpd', 'lpDDd', '.ppd.'],
      s: ['.c', 'lp', 'l.', 'l.', 'lp', '.d'],
      u: ['..a..c', 'lpppdc', 'lcppd.', 'lcDpd.', 'lpDDd.', '.ppd..'],
      su: ['.ac', 'lp.', 'l..', 'l..', 'lp.', '.d.'],
    });
  }

  /* ---------- bottles ---------- */
  {
    const pal = {
      s: hex('#b4b6b8'),
      k: C.ironDark,
      c: hex('#d9d2b4'),
      W: hex('#dcd8c8'),
      w: hex('#cbc7b6'),
      g: hex('#93a694'),
      G: hex('#6f8674'),
      l: hex('#a9bcaa'),
    };
    thing('milk-bottle-foil-cap', pal, { f: ['.s.', '.c.', 'Wwg', 'Wwg', 'Wwg', 'wwg'], u: ['.l.', '.G.', 'lGg', 'lcg', 'Wwg', 'wwg'] });
  }
  {
    const cr = hex('#b9ad8c'),
      br = hex('#7a5232'),
      pal = { c: cr, l: L(cr), b: br, B: L(br), k: hex('#9a7a50'), K: hex('#7d6040'), f: C.white };
    thing('ginger-beer-stone-bottle', pal, {
      f: ['.k.', '.b.', 'Bbb', 'lcc', 'lcc', 'lc.'],
      u: {
        a: ['.f....', '.b....', 'Bbb...', 'lcc...', 'lcc...', 'lc..kK'],
        top: 2,
        post: (c, y, x) => (c.set(x + 1, y - 2, C.white), c.set(x + 2, y - 1, STEAM)),
      },
    });
  }
  {
    const b = hex('#2f4a86'),
      pal = { b, l: hex('#5f7fb8'), B: hex('#22365f'), k: hex('#9a7a50'), n: hex('#3d5a98'), p: hex('#8a7654'), d: hex('#2a2f24') };
    thing('poison-bottle-ribbed-blue', pal, {
      f: ['.k.', '.n.', 'blb', 'blb', 'ppb', 'blb'],
      s: ['.k', '.n', 'lb', 'bb', 'lb', 'bb'],
      u: ['....bbbb', '...nlpll', 'd.d.BBBB'],
      su: ['...lblb', 'd.nbBBB'],
    });
  }
  {
    const b = hex('#5e3a22'),
      pal = {
        b,
        l: hex('#86583a'),
        d: D(b),
        c: hex('#c9c6b8'),
        C: hex('#a9a69a'),
        p: C.paper,
        P: hex('#a39a82'),
        S: hex('#a9adb4'),
        s: hex('#7c7f86'),
        y: hex('#3a1a1a'),
        n: hex('#2e1c12'),
      };
    thing('cough-syrup-bottle-spoon', pal, {
      f: ['cCC....', '.b.....', 'lbb....', 'lpP....', 'lpP....', 'bbd.Sss'],
      s: ['cCC..', '.b...', 'lbb..', 'lpP..', 'lpP..', 'bbd.S'],
      u: ['.n.....', 'lbb....', 'lyP....', 'lyP....', 'bbd.yss'],
      su: ['.n...', 'lbb..', 'lyP..', 'lyP..', 'bbd.y'],
    });
  }

  /* ---------- bed and kitchen ---------- */
  {
    const m = hex('#a8853a'),
      pal = { m, M: hex('#c09c4c'), d: D(m), k: hex('#7a6a58'), r: hex('#8f3a30'), R: hex('#5a2420'), s: hex('#3a2a28') };
    thing('hot-water-bottle-knitted', pal, {
      f: ['..s..', '..r..', '.mMm.', 'mMmMd', 'MmMmd', 'mMkMd', '.mMd.'],
      s: ['.s.', '.r.', '.md', '.Md', '.md', '.Md', '.m.'],
      u: { a: ['...r...', '..mMm..', '.mMmMm.', 'mMmMmMd', 'MmMmMmd', 'mMmkmMd', '.mMmMd.'], top: 3, post: (c, y, x) => steam(c, x + 3, y - 2) },
      su: { a: ['.r.', 'mMd', 'Mmd', 'mMd', 'Mmd', '.m.'], top: 3, post: (c, y, x) => steam(c, x + 1, y - 2) },
    });
  }
  {
    const pal = {
      e: hex('#9a6a44'),
      E: hex('#b58258'),
      c: hex('#c4bca2'),
      C: hex('#a39b84'),
      b: hex('#6a7f9c'),
      w: hex('#d6d2c4'),
      y: hex('#c89a3a'),
      s: hex('#9a9da4'),
    };
    thing('egg-cup-boiled-egg', pal, { f: ['.E.', 'Eee', 'bbb', '.c.', 'ccC'], u: ['...s', '..s.', 'wyw.', 'bbb.', '.c..', 'ccC.'] });
  }
  {
    const w = hex('#c4c2b4'),
      b = hex('#52688c'),
      pal = { w, l: L(w), d: D(w), b, B: D(b), h: hex('#a9a79a'), k: hex('#5a584e'), m: hex('#dedacb'), M: C.white };
    thing('milk-jug-striped', pal, {
      f: ['lwww.', '.bbbh', '.wwkh', '.bbB.', '.wwd.'],
      s: ['wlw', 'blb', 'www', 'bbB', 'wwd'],
      u: ['..hh..', 'wbwbw.', 'wbwbw.', 'lbwbd.', 'M.....', 'm.....', 'M.....'],
      su: ['wMw', 'bMb', 'wmw', 'bbB', 'wwd'],
    });
  }
  {
    const w = hex('#c9c6ba'),
      cl = hex('#b0a78a'),
      pal = { w, l: L(w), d: D(w), c: cl, C: hex('#8f866a'), e: hex('#c2b99c'), t: hex('#6a5a40'), p: hex('#3d2418'), P: hex('#5a3826') };
    thing('pudding-basin-cloth-tied', pal, {
      f: ['.e.e.', '.cCc.', 'ctttC', 'lwwwd', '.lwd.'],
      u: { a: ['.pPp....', 'pPppp...', 'lwwwd...', '.lwd..cC'], top: 3, post: (c, y, x) => (steam(c, x + 1, y - 2), steam(c, x + 3, y - 2, 2)) },
    });
  }
  {
    const s = hex('#9a9da0'),
      pal = { s, l: L(s), d: D(s), b: hex('#55688a'), k: hex('#6e6a5c'), r: hex('#b4b6b8'), f: hex('#aab0b6'), F: hex('#7f8890'), o: hex('#a88a3a') };
    thing('sardine-tin-key-opened', pal, {
      f: ['.lllls', 'kbbbbs', '.ssssd'],
      s: ['.lls', 'kbbs', '.ssd'],
      u: ['rr....', 'rkfFfF', '.ooooo', '.ssssd'],
      su: ['.rr.', 'rkr.', 'lfFs', 'sssd'],
    });
  }

  /* ---------- fire and small lights ---------- */
  {
    const g = hex('#3a5a3e'),
      pal = {
        g,
        G: hex('#557a54'),
        d: D(g),
        c: hex('#d0cab4'),
        w: hex('#c4bea8'),
        r: hex('#8a3a34'),
        y: hex('#8d8a84'),
        W: C.white,
        F: FL,
        f: FO,
        k: C.ironDark,
      };
    const bottle = ['.w.', '.g.', 'wGr', 'wGg', 'gGr', 'yGg', 'ggd'];
    thing('candle-in-wine-bottle', pal, {
      f: ['.k.', '.c.', ...bottle],
      u: ['.F.', '.f.', '.c.', '.W.', ...bottle.slice(1, 2), 'WGr', ...bottle.slice(3)],
    });
  }
  {
    const pal = {
      b: hex('#4a4542'), // smoked tin, lifted enough to show against a dark floor
      B: hex('#322e2c'),
      l: hex('#625c58'),
      L: hex('#7e7872'),
      s: hex('#7c8088'),
      S: hex('#9a9ea6'),
      f: hex('#8a8880'),
      F: hex('#b0aea4'),
      o: hex('#c8642a'),
      O: hex('#e0a040'),
      r: hex('#8a2e1e'),
    };
    thing('tinderbox-flint-steel', pal, {
      /* a low drum with a paler lid; on it the steel, a bright C with its ends down, and the flint, a pale wedge */
      f: ['.SSS..f.', '.S.s.fFf', 'LlllllbB', 'lbbbbbbB', '.BbbbbB.'],
      s: ['SSs...', '..s...', '.LllbB', '.lbbbB', '..BbB.'],
      u: {
        a: ['.SSs....', '...s..Ff', '........', 'LoOOrobB', 'lbbbbbbB', '.BbbbbB.'],
        post: (c, y, x) => (c.set(x + 4, y + 1, FL), c.set(x + 5, y + 2, FO), c.set(x + 3, y + 2, FL), c.set(x + 5, y, C.white)),
      },
      su: { a: ['LOoorB', 'lbbbbB', '.BbbB.'], top: 2, post: (c, y, x) => (c.set(x + 2, y - 2, FO), c.set(x + 3, y - 3, FL)) },
    });
  }
  {
    const k = hex('#24222a'),
      pal = {
        k,
        g: hex('#a8883a'),
        G: hex('#c8a84a'),
        s: hex('#5a3a2e'),
        c: hex('#b4aa90'),
        C: hex('#958c74'),
        r: hex('#8f3a30'),
        p: hex('#c2b89c'),
        F: FL,
        f: FO,
      };
    thing('matchbook-club', pal, {
      f: ['kgk', 'gkg', 'kGk', 'sss'],
      s: ['k', 'k', 'k', 's'],
      u: ['cCc..', 'cCc.F', 'ccc.f', 'rrr.p', 'ppp.p', 'sss..'],
      su: ['c..', 'c.F', 'c.f', 'r.p', 'p.p', 's..'],
    });
  }
  {
    const b = hex('#a08238'),
      pal = { b, l: L(b), d: D(b), D: hex('#7a6228'), c: hex('#a8603a'), h: hex('#6a5424'), s: hex('#8f9296'), w: hex('#5a5c62'), F: FL, f: FO };
    thing('petrol-lighter-brass', pal, {
      f: ['lbc', 'DDD', 'lbb', 'cbd'],
      s: ['lb', 'Dh', 'lb', 'cd'],
      u: ['.F...', '.f...', '.f.lc', 'ws.lb', 'lbb..', 'cbd..'],
      su: ['F..', 'f..', 'f.b', 's.b', 'lb.', 'cd.'],
    });
  }
  {
    const g = hex('#8fa6a8'),
      pal = {
        g,
        l: hex('#b4c6c6'),
        S: hex('#5f6e70'),
        w: hex('#6e7078'),
        c: hex('#c9c2a8'),
        y: hex('#d9c070'),
        Y: hex('#ecd98a'),
        o: hex('#c8963a'),
        F: FL,
      };
    thing('jam-jar-lantern', pal, {
      f: ['.w.', 'w.w', 'www', 'lSg', 'lgg', 'gcg'],
      u: {
        a: ['...w...', '..w.w..', '..www..', '..yYo..', '..YFy..', '..ycy..'],
        post: (c, y) =>
          [
            [0, 4],
            [1, 3],
            [1, 5],
            [7, 3],
            [8, 4],
            [7, 5],
            [0, 2],
            [8, 2],
          ].forEach(([gx, gy]) => c.set(gx, y + gy, hex('#b89a4a'))),
      },
    });
  }
  {
    const p = hex('#a58a8a'),
      pal = { p, l: hex('#c2b0ae'), g: hex('#8a7676'), d: D(p), W: P.BEECH, w: D(P.BEECH), m: hex('#d2c0b8'), F: FL, f: FO };
    thing('scented-candle-jar', pal, { f: ['WWWw', 'lppg', 'lppg', 'lppd'], u: ['.F....', '.f....', 'lmmgW.', 'lppg.W', 'lppd.w'] });
  }
  {
    const b = hex('#5a4a2a'),
      pal = { c: hex('#3d3424'), C: hex('#544830'), h: b, r: hex('#7a6434'), R: hex('#9a8040') };
    thing('candle-snuffer-cone', pal, {
      f: ['.R.', 'r.r', '.r.', '.h.', '.h.', '.C.', 'Ccc'],
      s: ['R.', 'r.', 'r.', 'h.', 'h.', 'C.', 'Cc'],
      u: {
        a: ['.R......', 'r.r.....', '.rh.....', '...h....', '....C...', '...Ccc..'],
        top: 1,
        post: (c, y, x) => (
          c.set(x + 7, y + 4, SMOKE),
          c.set(x + 6, y + 3, STEAM),
          c.set(x + 7, y + 2, SMOKE),
          c.set(x + 6, y + 1, STEAM),
          c.set(x + 7, y, SMOKE)
        ),
      },
      su: {
        a: ['r....', 'r....', '.h...', '.C...', 'Ccc..'],
        top: 2,
        post: (c, y, x) => (c.set(x + 4, y + 3, SMOKE), c.set(x + 3, y + 2, STEAM), c.set(x + 4, y + 1, SMOKE), c.set(x + 4, y, STEAM)),
      },
    });
  }
  {
    const r = hex('#9a5236'),
      pal = { r, l: L(r), d: D(r), k: hex('#3a2218'), s: hex('#4a3028'), F: FL, f: FO };
    thing('clay-oil-lamp', pal, {
      f: ['.lkr..', 'rrrrrs', '.rrd..'],
      s: ['.l.', 'rsr', 'rrd'],
      u: ['.....F', '.....f', '.lkr..', 'rrrrrs', '.rrd..'],
      su: ['.F.', '.f.', '.l.', 'rsr', 'rrd'],
    });
  }
};
