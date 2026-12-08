/* Ordinary: objects, part c — boxes and tins, keys and things that hang, then the washstand, the sewing basket
 * and what is left on the mantelpiece. Pixel art in text, as parts a and b: a picture is a few rows of letters and
 * its canvas is as big as the rows need (a pixel free all round, plus room above for smoke or a fly). */
module.exports = (kit, add, H) => {
  const { C, hex, blend } = kit;
  const { P, D, L, art } = H;

  /* ---------- a thing from four small pictures ---------- */
  /**
   * thing(slug, pal, { f, s, u, su }): each picture is its rows of letters, or { a: rows, top, post(c, y, x) }:
   * top is how many free rows to keep above the art, post draws after the outline (smoke, flies, drops: things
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
    SMOKE = C.ash,
    FLY = hex('#1c1a22');
  /** A thread of smoke or vapour rising from x, y (drawn after the outline, so it stays a thread). */
  const steam = (c, x, y, n = 3, col = STEAM) => {
    for (let i = 0; i < n; i++) c.set(x + (i % 2), y - i, i === n - 1 ? blend(col, C.stoneDark, 0.4) : col);
  };
  /** A fly in the air at x, y: a dark speck and the blur of a wing. */
  const fly = (c, x, y) => (c.set(x, y, FLY), c.set(x + 1, y - 1, SMOKE));

  /* ---------- boxes and tins ---------- */
  {
    const g = hex('#8a8880'),
      pal = {
        g,
        G: hex('#77756e'),
        l: hex('#a3a198'),
        s: hex('#b4b2a8'),
        d: D(g),
        w: C.white,
        p: C.paper,
        P: hex('#a39a82'),
        b: hex('#5a5a64'),
        h: hex('#6a4426'),
        i: hex('#6a665e'),
      };
    thing('shoebox-tied-string', pal, {
      f: ['..w.w..', 'sllwlll', 'gGgwggg', 'ggGwggd'],
      s: ['.w.w.', 'slwll', 'gGwgg', 'ggwgd'],
      u: ['.p.Pb.....', 'pPhPbp...l', 'gGgiggg.ll', 'ggGggggll.', 'gggGggdl..'],
      su: ['.pP.b', 'pPhbp', 'gGggg', 'ggGgd'],
    });
  }
  {
    const b = hex('#2c2a32'),
      pal = {
        b,
        l: hex('#45434c'),
        L: hex('#35333b'),
        d: hex('#232128'),
        r: hex('#7a2e2a'),
        y: C.brass,
        s: hex('#8f9296'),
        S: hex('#b4b6b8'),
        c: hex('#a8603a'),
        C: hex('#c08050'),
        v: hex('#a9adb4'),
        n: hex('#8a9a7a'),
      };
    thing('cash-box-tin', pal, {
      f: ['.sSs.', 'lllll', 'bryrb', 'bbbbd'],
      s: ['.sS.', 'llll', 'brrb', 'bbbd'],
      u: ['lllll', 'LLLLL', 'LLLLL', 'cCvSn', 'bryrb', 'bbbbd'],
      su: ['...l', '...l', '...l', 'cvnl', 'brrb', 'bbbd'],
    });
  }
  {
    const r = hex('#8a4a3a'),
      pal = {
        r,
        R: hex('#9c5c48'),
        d: D(r),
        t: hex('#a89a5a'),
        T: hex('#c0b270'),
        b: hex('#7f9aa8'),
        g: hex('#6a8a5a'),
        G: hex('#8aa070'),
        e: hex('#8f3a30'),
        u: hex('#4a5f86'),
        p: hex('#b08a98'),
        P: hex('#c8a4ae'),
        n: hex('#b4b6b8'),
        w: C.white,
      };
    thing('sewing-tin-biscuit', pal, {
      f: ['.bGgb.', 'TttttT', 'rRrRrd'],
      u: ['.w..n.....', '.eupPp....', 'tttttt....', 'rRrRrr.bGg', 'rRrRrd.Ttt'],
    });
  }
  {
    const f = hex('#c2b8a0'),
      pal = {
        f,
        F: hex('#d2c9b2'),
        d: D(f),
        p: hex('#b87a80'),
        g: hex('#7a8a62'),
        w: P.BEECH,
        W: L(P.BEECH),
        s: hex('#8f9296'),
        k: hex('#3a3238'),
        e: hex('#b8956a'),
        E: hex('#98774e'),
      };
    thing('peg-bag-hanger', pal, {
      f: ['..s..', '..s..', 'wWWWw', 'Fpfgf', 'fkekf', 'pfFfp', '.fpf.'],
      s: ['.s.', '.s.', '.w.', 'Fpf', 'fgf', 'fpf', '.f.'],
      u: ['..s..', '..s..', 'wWWWw', 'Fpfgf', 'fkekf', 'pfefp', '.fEf.', '.....', '.e..E', '...e.'],
      su: ['..s.', '..s.', '..w.', '.Fpf', 'ekgf', '.fpf', 'E.f.', '....', '.e..'],
    });
  }
  {
    const l = hex('#a89ab0'),
      pal = { l, L: hex('#b8acc0'), p: hex('#8f7f9c'), d: D(l), w: C.white, W: hex('#c2beb4'), k: hex('#5a5262') };
    thing('tissue-box-pulled', pal, {
      f: ['...w..', '..wW..', 'LplLpl', 'lllpld'],
      s: ['.w.', '.W.', 'Lpl', 'lld'],
      u: ['..........w.', '.w.LkkkplWw.', 'wWwlllpldwWw'],
      su: ['.....w.', 'w.LklWw', 'Wwlldww'],
    });
  }
  {
    const c0 = hex('#a9aca6'),
      pal = {
        c: c0,
        h: hex('#c4c8c2'),
        d: D(c0),
        g: hex('#7a7870'),
        G: hex('#8a8880'),
        b: hex('#8fa8b8'),
        B: hex('#a9c0cc'),
        m: hex('#6f8a5c'),
        M: hex('#a4b890'),
      };
    thing('food-tub-leftovers', pal, {
      f: ['Bbbbbb', '.hgGc.', '.cggc.'],
      s: ['Bbbbb', '.hgc.', '.cgc.'],
      u: ['.M.m....', '.mMmM.b.', '.hgGcBb.', '.cggcb..'],
      su: ['.m.M.', '.Mmm.', '.hgc.', '.cgc.'],
    });
  }

  /* ---------- keys and things that hang ---------- */
  {
    const i = hex('#4f4f5a'),
      pal = { i, l: hex('#7c7c88'), r: hex('#7a4a30'), p: hex('#7a6434'), P: hex('#94803e'), n: hex('#4a3c20'), k: hex('#1c1a22') };
    thing('key-iron-castle-big', pal, {
      /* a key's three parts, each plain to see: the ring of the bow with its hole, the long shank, the toothed bit */
      f: ['.ll........', 'l..lllllrll', 'i..i...i.ii', '.ii....i.i.'],
      s: ['l', 'l', 'i', 'r'],
      u: ['.PpP.', 'PnpnP', 'plllp', 'plkip', 'plkip', 'piiip', 'pnpnp', '.ppp.'],
      su: ['....P', '....p', '.l..p', 'i.irp', '.i..p', '....p', '....p'],
    });
  }
  {
    const w = hex('#7a5232'),
      pal = { w, W: hex('#96683e'), d: D(w), n: hex('#3a2a1e'), s: hex('#9a9da4'), b: C.brass, B: hex('#b89a4a') };
    thing('hotel-key-wooden-fob', pal, {
      f: ['.W.', 'Wwd', 'wnd', 'wwd', '.s.', '.B.', '.bb'],
      s: ['W', 'w', 'w', 'd', 's', 'b', 'b'],
      u: {
        a: ['.W....', 'Wwd...', '.wnd..', '..wd..', '...s..', '....B.', '....bb'],
        post: (c, y, x) => (c.set(x + 1, y + 5, SMOKE), c.set(x + 2, y + 6, SMOKE), c.set(x, y + 4, STEAM)),
      },
      su: { a: ['W...', '.w..', '.w..', '..s.', '..b.', '...b'], post: (c, y, x) => (c.set(x, y + 4, SMOKE), c.set(x + 1, y + 5, SMOKE)) },
    });
  }
  {
    const a = hex('#b08a3a'),
      pal = { a, A: hex('#c8a44e'), d: hex('#8a6a2a'), t: hex('#a8553e'), T: hex('#c4bca2'), k: FLY };
    thing('flypaper-ribbon', pal, {
      f: ['tT', 'tT', 'A.', 'aA', '.k', 'Aa', 'a.', 'ka', '.A', 'ad'],
      s: ['tT', 'tT', '.A', 'Aa', 'a.', 'ak', '.A', 'Aa', 'k.', 'da'],
      u: {
        a: ['tT..', 'tT..', '.A..', 'Aa..', 'k...', 'aA..', '.a..', '.ak.', 'A...', 'ad..'],
        post: (c, y, x) => (c.set(x + 3, y + 6, SMOKE), c.set(x + 4, y + 7, STEAM), c.set(x + 4, y + 8, SMOKE)),
      },
      su: {
        a: ['tT..', 'tT..', 'A...', 'aA..', '.ak.', 'Aa..', 'a...', 'k...', '.A..', 'da..'],
        post: (c, y, x) => (c.set(x + 3, y + 3, SMOKE), c.set(x + 4, y + 4, STEAM), c.set(x + 4, y + 5, SMOKE)),
      },
    });
  }
  {
    const t = hex('#b89a6a'),
      pal = { t, T: hex('#c8ac7c'), d: D(t), s: hex('#c9c0a6'), O: hex('#7a5a3a'), i: hex('#8a7654'), k: hex('#3a3038') };
    thing('luggage-tag-brown', pal, { f: ['.s.TTt', 's.Otit', '.s.ttd'], s: ['sOtttt'], u: ['Ttk.s.', 'kktO.s', 'tkd.s.'], su: ['ttttOs'] });
  }
  {
    const l = hex('#6a4630'),
      r = hex('#8a3230'),
      pal = { l, L: hex('#86603e'), d: D(l), r, R: hex('#a44840'), y: C.brass, t: hex('#b4b6b8'), s: hex('#8f9296') };
    thing('dog-lead-leather', pal, {
      // the red collar an open ring with its buckle and tag, lying on the brown coil of the lead
      f: ['..rRRRr..', '.r.....y.', '.r.....r.', '..rrtrr..', '.lLLtLLl.', 'lLllllLLd', '.lLLLLld.'],
      s: ['..rRr..', '.r...y.', '..rtr..', '.lLLLl.', 'lLlllLd'],
      u: ['..........rRRr.', '.lL......r....y', 'l..l..LL.r....r', 'L...lL..lsrrtr.'],
      su: ['..L..', '...l.', '..l..', '..l..', '.rRr.', 'r...y', 'r...r', '.rtr.'],
    });
  }
  {
    const w = hex('#c9c6ba'),
      pal = {
        w,
        l: L(w),
        d: D(w),
        y: hex('#a8883a'),
        k: hex('#7a4a30'),
        h: hex('#a9a69a'),
        n: C.bone,
        B: hex('#4a4038'),
        t: hex('#b0a894'),
        f: C.white,
        F: hex('#c4c2ba'),
      };
    thing('shaving-mug-brush', pal, {
      f: ['ttt.', 'BBB.', '.n..', 'yyyh', 'lkwh', 'lwd.'],
      s: ['ttt', 'BBB', '.n.', 'yyy', 'lkw', 'lwd'],
      u: ['.fFf.', 'fFffF', '.Ffn.', 'fFfFh', 'lfwwh', 'lwwd.'],
      su: ['.fF.', 'fFfF', '.Fn.', 'fFfF', 'lfw.', 'lwd.'],
    });
  }
};
