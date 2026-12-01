/* Ordinary: objects, part e — the bathroom shelf and the sickroom, then the household odds: mending, smoking and
 * praying. Pixel art in text, as parts a to c: a picture is a few rows of letters and its canvas is as big as the
 * rows need (a pixel free all round, plus room above for vapour, bubbles or a fly). */
module.exports = (kit, add, H) => {
  const { C, hex, blend } = kit;
  const { P, D, L, art } = H;

  /* ---------- a thing from four small pictures ---------- */
  /**
   * thing(slug, pal, { f, s, u, su }): each picture is its rows of letters, or { a: rows, top, post(c, y, x) }:
   * top is how many free rows to keep above the art, post draws after the outline (smoke, drops, threads: things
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
    FLY = hex('#1c1a22'),
    DROP = hex('#8fb0c0');
  /** A thread of smoke or vapour rising from x, y (drawn after the outline, so it stays a thread). */
  const steam = (c, x, y, n = 3, col = STEAM) => {
    for (let i = 0; i < n; i++) c.set(x + (i % 2), y - i, i === n - 1 ? blend(col, C.stoneDark, 0.4) : col);
  };
  /** A fly in the air at x, y: a dark speck and the blur of a wing. */
  const fly = (c, x, y) => (c.set(x, y, FLY), c.set(x + 1, y - 1, SMOKE));
  /** Single soft pixels (drops, bubbles, a glint): dots(c, col, [x, y], [x, y], …). */
  const dots = (c, col, ...pts) => pts.forEach(([x, y]) => c.set(x, y, col));

  /* ---------- bathroom and sickroom ---------- */
  {
    const w = hex('#5a3626'),
      pal = { w, W: hex('#7c4e34'), d: hex('#452a1e'), g: hex('#9a988e'), G: hex('#b4b2a6'), h: hex('#38282c'), H: hex('#4c3836') };
    thing('hairbrush-wooden-back', pal, {
      f: ['.W.', 'Www', 'Wwd', 'wwd', '.w.', '.w.', '.d.'],
      s: ['wg', 'wG', 'wg', 'wG', 'w.', 'w.', 'd.'],
      u: ['.hG..', 'hGhH.', 'GhHgh', 'hgHh.', '.wh.h', '.w..H', '.d...'],
      su: ['wgh.', 'wGHh', 'wgh.', 'wGhH', 'w..h', 'w..H', 'd...'],
    });
  }
  {
    const p = hex('#c08a94'),
      pal = {
        p,
        P: hex('#d4a4aa'),
        d: hex('#a06e7c'),
        g: hex('#8fa6ac'),
        G: hex('#b8cacc'),
        c: hex('#4a5560'),
        f: hex('#b8b096'),
        F: hex('#c8c0a8'),
        e: hex('#2e2630'),
        m: hex('#7a4a48'),
        w: C.white,
      };
    thing('hand-mirror-pink-plastic', pal, {
      f: ['.PPp.', 'PGgcp', 'pgcgp', 'pcggd', '.ppd.', '..p..', '..P..', '..p..', '..d..'],
      s: ['P', 'p', 'p', 'p', 'd', 'p', 'P', 'p', 'd'],
      u: ['.PPp.', 'PFfcp', 'pefep', 'pcmfd', '.ppd.', '..p..', '..P..', '..p..', '..d..'],
      su: {
        a: ['..P', '.Gp', '.wp', '.Gp', '..d', '..p', '..P', '..p', '..d'],
        post: (c, y, x) => dots(c, C.white, [x, y + 2], [x - 1, y + 1], [x - 1, y + 3]),
      },
    });
  }
  {
    const pal = {
      G: hex('#c2d2d0'),
      w: hex('#9db4b6'),
      W: hex('#aec2c2'),
      g: hex('#7f9aa0'),
      b: hex('#d0dcd8'),
      p: hex('#c07a80'),
      P: hex('#a8626c'),
      t: C.bone,
      T: C.white,
      F: C.white,
      f: hex('#cdd6d0'),
    };
    const fizz = (c, y, x) => dots(c, STEAM, [x + 1, y - 1], [x + 3, y - 2], [x + 2, y - 3]);
    thing('dentures-in-glass', pal, {
      f: ['GWWg', 'GwbW', 'GppP', 'GtTt', 'gPpP'],
      s: ['GWWg', 'GbwW', 'GwpP', 'GwtT', 'gwpP'],
      u: { a: ['GFfF', 'GfFf', 'GFbf', 'GppP', 'GtTt', 'gPpP'], top: 3, post: fizz },
      su: { a: ['GfFf', 'GFfF', 'GfbF', 'GFpP', 'GftT', 'gFpP'], top: 3, post: fizz },
    });
  }
  {
    const pal = {
      w: hex('#cfcbc0'),
      W: C.white,
      h: hex('#c4d2d0'),
      g: hex('#a3b6b6'),
      l: hex('#8c8c90'),
      L: hex('#a2a2a4'),
      c: hex('#8fb8ae'),
      C: hex('#a8ccc0'),
      k: hex('#5a5a62'),
    };
    thing('hand-sanitiser-pump', pal, {
      f: ['Ww..', '.w..', '.WwW', '.hgg', '.LLl', '.CCc', '.Ccc'],
      s: ['.W.', '.k.', 'WwW', 'hgg', 'LLl', 'CCc', 'Ccc'],
      u: ['....', 'Ww..', 'CWwW', 'Chgg', '.LLl', '.CCc', '.Ccc'],
      su: ['...', '.W.', 'WkW', 'hCg', 'LCl', 'CCc', 'Ccc'],
    });
  }
  {
    const w = hex('#c9c6ba'),
      pal = { w, l: hex('#dad7ca'), d: hex('#a9a69a'), b: hex('#4a5f86'), B: hex('#6078a0'), r: C.rust, k: hex('#3c3222'), K: hex('#52452c') };
    thing('chamber-pot-enamel', pal, {
      f: ['..lB....', '.lwwwd..', 'BbbbbbdD', 'lwrwwd.d', '.lwwd.d.'],
      s: ['..lB..', '.lwwd.', 'Bbbbbb', 'lwrwwd', '.lwwd.'],
      u: { a: ['BkKkkb..', 'BbbbbbdD', 'lwrwwd.d', '.lwwd.d.'], top: 4, post: (c, y, x) => fly(c, x + 4, y - 3) },
      su: { a: ['BkKkkb', 'Bbbbbb', 'lwrwwd', '.lwwd.'], top: 4, post: (c, y, x) => fly(c, x + 1, y - 2) },
      pal2: 0,
    });
  }
  {
    const l = hex('#5a3a2a'),
      pal = {
        l,
        L: hex('#74503a'),
        d: hex('#432a20'),
        y: C.brass,
        v: hex('#6a4a7a'),
        V: hex('#84629a'),
        u: hex('#553a64'),
        w: C.white,
        W: hex('#c4c8c8'),
        b: hex('#5a86b0'),
        k: hex('#1c1a22'),
      };
    thing('glass-eye-in-case', pal, {
      f: ['.LLl.', 'LLlll', 'ddydd', 'llldd'],
      s: ['.Ll.', 'LLll', 'dddd', 'lldd'],
      u: ['.LLl.', 'LVvvl', 'LvVul', 'vwbwu', 'llldd'],
      su: ['L...', 'LV..', 'Lv..', 'LbwW', 'lldd'],
    });
  }
  {
    const g = hex('#4f7a5c'),
      pal = { g, G: hex('#6f9a78'), d: hex('#3a5c46'), w: hex('#d0d4c4'), s: hex('#8a8a86'), S: hex('#a6a6a0'), k: hex('#2c4034') };
    thing('smelling-salts-bottle', pal, {
      f: ['.S.', '.s.', 'GGg', 'Gwd', 'gwd'],
      u: { a: ['.k...', 'GGg..', 'Gwd..', 'gwd.S'], top: 4, post: (c, y, x) => (steam(c, x + 1, y - 1, 3), c.set(x, y - 3, STEAM)) },
    });
  }
  {
    const pal = {
      G: hex('#c2d2d0'),
      g: hex('#9db4b6'),
      c: hex('#aabcbc'),
      p: hex('#c090a0'),
      P: hex('#d0a4b0'),
      q: hex('#d8bcc4'),
      t: hex('#dcdcd0'),
      T: C.white,
      s: hex('#a9adb4'),
      r: hex('#c0392c'),
    };
    thing('thermometer-in-glass', pal, {
      f: ['...T', '..t.', 'Gctg', 'PPqp', 'Ppqp', 'gPpp'],
      u: ['strrrT', '......', '.Gccg.', '.PPpp.', '.Pppp.', '.gPpp.'],
      su: ['.s..', '....', 'Gccg', 'PPpp', 'Pppp', 'gPpp'],
      s: ['...T', '..t.', 'Gctg', 'PPqp', 'Ppqp', 'gPpp'],
    });
  }
  {
    const m = hex('#9db89a'),
      pal = {
        m,
        M: hex('#b4ccb0'),
        d: hex('#7f9a7e'),
        w: hex('#d4d0c0'),
        W: hex('#b8b4a4'),
        a: hex('#bcd0d4'),
        r: hex('#a8504a'),
        u: hex('#5a78a0'),
      };
    thing('tooth-mug-two-brushes', pal, {
      f: ['w..W', 'r..u', '.ru.', 'MMmd', 'Mmmd', 'Mmmd'],
      s: ['.wW.', '.ru.', '.ru.', 'MMmd', 'Mmmd', 'Mmmd'],
      u: { a: ['a...', 'r...', '.r..', 'MMmd', 'Mmmd', 'Mmmd'], post: (c, y, x) => dots(c, DROP, [x - 1, y + 2]) },
      su: { a: ['.a..', '.r..', '.r..', 'MMmd', 'Mmmd', 'Mmmd'], post: (c, y, x) => dots(c, DROP, [x, y + 2]) },
    });
  }
};
