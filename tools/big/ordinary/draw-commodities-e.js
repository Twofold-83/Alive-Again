/* Ordinary: commodities, part e — cartons and parcels, the butcher's hook, market goods, then heavy and netted
 * stock: ingots, scrap, firewood, mussels, turf, tyres, hides and soap. Boxes and stacks are shapes; sacks, bundles
 * and anything soft or hanging is pixel art in text. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art, dots, wisp } = H;

  /** A card or paper face lit from above: lighter top edge, darker bottom edge. */
  function card(c, x0, y0, x1, y1, col) {
    c.rect(x0, y0, x1, y1, col);
    c.row(y0, x0, x1, L(col));
    if (y1 > y0) c.row(y1, x0, x1, D(col));
  }
  /** Pixel art in text hanging from its top row and swung aside: the lower a row, the further it is pushed over. */
  function sway(c, x, y, lines, pal, amt) {
    lines.forEach((line, j) => art(c, x + Math.round((j / (lines.length - 1)) * amt), y + j, [line], pal));
  }

  const CARD = hex('#9a7a52'),
    TWINE = hex('#5e4a30'),
    STRING = hex('#c9b98a'),
    BLOOD = hex('#5a1f22');

  /* ---------- cartons and parcels ---------- */
  {
    const CG = [hex('#8a4a40'), hex('#55647a'), hex('#b5ab8e'), hex('#66735a')],
      TAPE = hex('#a58a5c'),
      pk = { w: hex('#d0cab6'), r: hex('#99504a'), b: hex('#62728a'), h: mix(CG[1], 0.35) };
    const at = (row, colm) => CG[(row * 3 + colm * 2) % 4];
    add('cigarette-cartons-stack', {
      f(c, used) {
        for (let row = 0; row < 4; row++)
          for (let colm = 0; colm < 2; colm++) {
            const x = 1 + colm * 3,
              y = 1 + row * 2,
              col = at(row, colm);
            c.rect(x, y, x + 2, y + 1, col);
            c.row(y, x, x + 2, L(col));
            c.set(x + 2, y + 1, D(col));
          }
        c.rect(3, used ? 3 : 1, 4, 8, TAPE); // the tape round the stack
        c.col(3, used ? 3 : 1, 8, L(TAPE));
        if (!used) return;
        /* the top right carton torn open, its packets tumbling to the floor */
        c.rect(4, 1, 6, 2, pk.h);
        art(c, 4, 1, ['.w.', '...'], pk);
        c.set(2, 0, TAPE); // the cut tape sticking up
        art(c, 8, 3, ['w...', 'r...', '....', '....', '.wr.', 'wrwb'], pk);
      },
      us: [13, 10],
      s(c, used) {
        for (let row = 0; row < 4; row++) {
          const y = 1 + row * 2,
            col = at(row, 1),
            x0 = row === 1 ? 2 : 1,
            x1 = row === 2 ? 11 : 12;
          c.rect(x0, y, x1, y + 1, col);
          c.row(y, x0, x1, L(col));
          c.set(x1, y + 1, D(col));
        }
        for (const x of [4, 9]) c.col(x, used ? 3 : 1, 8, TAPE);
        if (!used) return;
        c.rect(11, 1, 12, 2, pk.h); // the open end
        c.set(4, 0, TAPE);
        art(c, 14, 3, ['w...', 'r...', '....', '....', '.wr.', 'wrwb'], pk);
      },
      sw: 14,
      sus: [19, 10],
    });
  }
  {
    const BL = hex('#4f6480'),
      pal = {
        b: BL,
        B: L(BL),
        d: D(BL),
        o: hex('#b06a34'),
        y: hex('#c9a654'),
        Y: hex('#dcc27a'),
        w: hex('#cfc9b6'),
        g: hex('#8f8a7c'),
        h: hex('#a8a59a'),
        p: hex('#d6d2c4'),
        q: hex('#b4b0a2'),
        s: hex('#5c7090'),
        k: mix(BL, 0.4),
      };
    add('washing-powder-box-giant', {
      f(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            ['h..........', 'Bh.p.b.....', 'BkppkbP....', 'BoyoBbpp...', 'oyYyob.p...', 'wwwwwb.ps..', 'wgggwdpppq.', '.ddddpspppq'],
            { ...pal, P: pal.p },
          );
        art(c, 1, 1, ['.hhhh.', 'BBoBBb', 'BoyoBb', 'oyYyob', 'wwwwwb', 'wgggwb', 'bbbbbd', '.dddd.'], pal);
      },
      us: [13, 10],
      s(c, used) {
        if (used) return art(c, 1, 1, ['h.......', 'Bppb....', 'Bkpbp...', 'Boybpp..', 'oyYb.p..', 'wwwb.ps.', 'wggdpppq', '.ddpsppq'], pal);
        art(c, 1, 1, ['.hh.', 'BBBb', 'Boyb', 'oyYb', 'wwwb', 'wggb', 'bbbd', '.dd.'], pal);
      },
      sw: 6,
      sus: [10, 10],
    });
  }
  {
    const BX = hex('#a8875a'),
      pal = {
        r: hex('#8a3a34'),
        R: hex('#b05a50'),
        b: hex('#47566e'),
        B: hex('#6a7c96'),
        g: hex('#5d6b4c'),
        G: hex('#82926a'),
        s: hex('#b4b7ba'),
        c: hex('#c9a85a'),
        C: hex('#ddc27c'),
        k: mix(hex('#8a3a34'), 0.4),
      };
    const box = (c, x1) => {
      card(c, 1, 3, x1, 6, BX);
      c.col(1, 4, 5, L(BX));
    };
    add('crisp-packets-box', {
      f(c, used) {
        art(c, 1, 1, ['sR.sB.sGsR', 'rrbbbgggrr'], pal);
        box(c, 10);
        c.rect(3, 4, 7, 5, hex('#c8bea3')); // a blank label with two dull spots
        dots(c, pal.r, [4, 5]);
        dots(c, pal.b, [6, 4]);
        if (used) art(c, 11, 3, ['....C.', '.sRk..', 'rrrkcC', 'c.c.c.'].slice(0, 4), pal); // a packet torn open, crisps about
      },
      us: [18, 8],
      s(c, used) {
        art(c, 1, 1, ['sR.sBsG', 'rrbbbgg'], pal);
        box(c, 7);
        c.row(4, 3, 5, mix(BX, 0.4)); // the hand hole
        if (used) art(c, 8, 3, ['...C.', 'sRk..', 'rrkcC', '.c.c.'], pal);
      },
      sw: 9,
      sus: [14, 8],
    });
  }
  {
    const INK = mix(CARD, 0.45),
      PAN = hex('#cfc8b4'),
      CHIP = hex('#a8905e');
    add('flatpack-box-long', {
      f(c, used) {
        card(c, 1, 1, 24, 6, CARD);
        c.col(1, 2, 5, L(CARD));
        c.frame(4, 2, 8, 5, INK); // the little drawing of a cabinet
        c.col(6, 3, 4, INK);
        c.rect(15, 2, 20, 3, hex('#c8bea3')); // a blank label
        c.row(3, 16, 19, hex('#8f8978'));
        c.col(12, 1, 6, D(CARD)); // the straps
        c.col(22, 1, 6, D(CARD));
        if (!used) {
          /* a crushed corner */
          c.clear(24, 1);
          c.clear(23, 1);
          c.clear(24, 2);
          dots(c, D(CARD), [22, 2, 23, 3, 21, 1, 24, 4]);
          dots(c, L(CARD), [22, 1, 23, 2]);
          return;
        }
        c.row(1, 2, 23, mix(CARD, 0.4)); // opened along the top
        c.line(1, 0, 0, -2, L(CARD)); // a flap up
        c.line(13, 0, 15, -1, CARD);
        /* the panels sliding out of the end */
        for (let i = 0; i <= 9; i++) {
          const x = 19 + i,
            y = 1 + Math.round(i * 0.34);
          c.set(x, y, L(PAN));
          c.set(x, y + 1, PAN);
          c.set(x, y + 2, CHIP);
        }
        c.col(28, 4, 6, D(CHIP));
        /* the instructions on top, the bag of screws on the floor */
        c.rect(5, -1, 10, 0, hex('#d0cab6'));
        c.row(0, 6, 9, hex('#8f8978'));
        dots(c, hex('#8f8978'), [6, -1, 8, -1]);
        art(c, 30, 5, ['Gg', 'gs'], { G: hex('#c4ccc8'), g: hex('#a4aeac'), s: hex('#5a5a62') });
      },
      u: [0, 3, 7],
      s(c, used) {
        card(c, 1, 1, 3, 6, CARD);
        c.col(2, 1, 6, hex('#b59a6c')); // the taped seam
        if (!used) return c.clear(3, 1);
        c.row(1, 1, 3, mix(CARD, 0.4));
        c.set(0, 0, L(CARD)); // the flaps out
        c.set(4, 0, CARD);
        c.col(1, -2, 0, PAN); // panel ends standing out of it
        c.col(2, -3, 0, L(PAN));
        dots(c, CHIP, [1, -2, 2, -3]);
        art(c, 5, 5, ['Gg', 'gs'], { G: hex('#c4ccc8'), g: hex('#a4aeac'), s: hex('#5a5a62') });
      },
      sw: 5,
      su: [1, 4, 3],
    });
  }
  {
    const BP = hex('#8f6c46'),
      PN = hex('#c4a470'),
      pal = {
        p: BP,
        P: L(BP),
        d: D(BP),
        f: mix(BP, 0.8),
        t: STRING,
        r: hex('#8f2a24'),
        j: blend(BP, hex('#2b242a'), 0.55),
        S: hex('#c8bea3'),
        q: hex('#99504a'),
        w: PN,
        W: L(PN),
        n: D(PN),
        e: D(D(PN)),
      };
    add('parcel-brown-paper', {
      f(c, used) {
        if (used) return art(c, 1, 1, ['.Pf.........', 'PPpWWWWWW...', 'pjpfwewwew..', 'ptpnnnnnnPf.', 'pdfwwwwwwdPpt'], pal);
        art(c, 1, 1, ['...trt..', 'PPPPtPqS', 'pjjptpSS', 'ttttrttt', 'pjjpdddd'], pal);
      },
      us: [15, 7],
      s(c, used) {
        if (used) return art(c, 1, 1, ['.Pf......', 'PpWWWWW..', 'pfwewwePf', 'ptnnnnnpP', 'pdwwwwwdpt'], pal);
        art(c, 1, 1, ['..rt..', 'PPPtPP', 'fPPtPf', 'pfPtfp', 'ddftdd'], pal);
      },
      sw: 8,
      sus: [12, 7],
    });
  }
  {
    const WH = hex('#cdc9bb'),
      BODY = hex('#bcb8aa'),
      BLUE = hex('#8a9cb0'),
      SHEET = hex('#dedad0'),
      pal = { w: SHEET, s: hex('#b9b5a8'), b: BLUE, B: L(BLUE), d: D(BLUE) };
    const body = (c, x0, x1, y0, y1) => {
      c.rect(x0, y0, x1, y1, BODY);
      c.row(y1, x0, x1, D(BODY));
      c.col(x0, y0, y1 - 1, L(BODY));
    };
    add('printer-paper-reams-box', {
      f(c, used) {
        if (used) {
          art(c, 2, 2, ['B.BbBbB.', 'bwbdbwbd'], pal); // the reams standing in it
          body(c, 2, 9, 4, 7);
          c.rect(3, 5, 6, 6, BLUE);
          c.row(5, 3, 6, SHEET);
          c.set(8, 5, mix(BODY, 0.4));
          c.line(10, 4, 12, 7, WH); // the lid leaning on it
          c.line(11, 4, 13, 7, D(WH));
          art(c, 14, 4, ['..bB', '.sww', 'wwww.', 'swsws'].slice(0, 4), pal); // a ream torn open, sheets fanned
          return;
        }
        body(c, 2, 9, 3, 6);
        c.row(3, 2, 9, D(BODY)); // the lid's shadow
        c.rect(3, 4, 6, 5, BLUE);
        c.row(4, 3, 6, SHEET);
        c.set(8, 4, mix(BODY, 0.4)); // the hand hole
        c.rect(1, 1, 10, 2, WH);
        c.row(1, 1, 10, L(WH));
      },
      us: [20, 9],
      s(c, used) {
        if (used) {
          art(c, 2, 2, ['B.BbB', 'bwbdb'], pal);
          body(c, 2, 6, 4, 7);
          c.row(5, 3, 5, mix(BODY, 0.4));
          c.line(7, 4, 9, 7, WH);
          c.line(8, 4, 10, 7, D(WH));
          art(c, 11, 5, ['.bB', 'sww', 'wsw'], pal);
          return;
        }
        body(c, 2, 6, 3, 6);
        c.row(3, 2, 6, D(BODY));
        c.row(4, 3, 5, mix(BODY, 0.4));
        c.rect(1, 1, 7, 2, WH);
        c.row(1, 1, 7, L(WH));
      },
      sw: 9,
      sus: [15, 9],
    });
  }

  /* ---------- the butcher's hook ---------- */
  {
    const MU = hex('#b3a685'),
      pal = {
        i: hex('#5a5a66'),
        t: TWINE,
        m: MU,
        M: L(MU),
        d: D(MU),
        s: hex('#8f7a58'),
        h: hex('#4f2a24'),
        r: hex('#7d2c2c'),
        R: hex('#a04a42'),
        f: hex('#cdbf9c'),
        b: hex('#ddd4b8'),
      };
    add('ham-cured-muslin', {
      f(c, used) {
        art(
          c,
          1,
          1,
          used
            ? ['.ii..', '..i..', '..t..', '.Mm..', 'MMmmd', 'mMsdm', 'hhrRf', 'hrRf.', 'hrbf.', '.hhf.']
            : ['.ii..', '..i..', '..t..', '.Mm..', '.Mmm.', 'MMmmm', 'Mmsmm', 'Mmmsd', '.mmdd', '..dd.'],
          pal,
        );
      },
      s(c, used) {
        art(
          c,
          1,
          1,
          used
            ? ['.ii.', '.i..', '.b..', '.Mm.', 'MMmd', 'mMdm', 'hrRf', 'hRbf', 'hrf.', '.hf.']
            : ['.ii.', '.i..', '.b..', '.Mm.', '.Mm.', 'MMmm', 'Mmsm', 'Mmmd', '.mdd', '.dd.'],
          pal,
        );
      },
      sw: 6,
    });
  }
  {
    const pal = { i: hex('#8b8e98'), r: hex('#7a2a2a'), R: hex('#96403a'), d: BLOOD, f: hex('#cdbf9c'), b: hex('#ddd4b8') };
    const FRONT = [
        '...ii...',
        '....i...',
        '...ib...',
        '...fr...',
        '...rr...',
        '..fRrr..',
        '.fRRrrr.',
        '.fRrrrrd',
        'fRRrrrrd',
        'fRrrfrrd',
        '.fRrrfrd',
        '.fRrrrd.',
        '.fbRbRbd',
        '.bRbRbrd',
        'fRbRbRbd',
        'fbRbRbrd',
        'fRbRbRd.',
        '.fRrRrd.',
        '.fRrrd..',
        '..frd...',
      ],
      SIDE = [
        '..ii.',
        '...i.',
        '..ib.',
        '..fr.',
        '..rr.',
        '.fRr.',
        '.fRrd',
        'fRrrd',
        'fRrrd',
        'fRrrd',
        '.fRrd',
        '.fRd.',
        '.fRb.',
        '.fRrb',
        'fRrb.',
        'fRrrb',
        'fRrb.',
        '.fRrd',
        '.frd.',
        '..fd.',
      ];
    add('side-of-beef-hook', {
      f(c, used) {
        if (!used) return art(c, 1, 1, FRONT, pal);
        sway(c, 1, 1, FRONT, pal, 3);
        dots(c, BLOOD, [7, 21, 6, 22, 8, 22, 5, 22]);
      },
      us: [13, 24],
      s(c, used) {
        if (!used) return art(c, 1, 1, SIDE, pal);
        sway(c, 1, 1, SIDE, pal, 3);
        dots(c, BLOOD, [5, 21, 4, 22, 6, 22]);
      },
      sw: 7,
      sus: [10, 24],
    });
  }
};
