/* Ordinary: commodities, part a — sacks and bags, then crates, boxes and trays. The sacks are pixel art in text
 * (their cloth shaded by `soft`), the boxes are shapes with their goods as a pixel or two each. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit;
  const { P, D, L, art, face, hollow, dots } = H;

  /**
   * Pixel art in text for soft things: 'x' is the thing's own material, shaded by itself (light where it meets
   * the air above or to the left, dark along its foot, a darker stitch now and then for the weave); every other
   * letter comes from pal.
   */
  function soft(c, x, y, lines, col, pal = {}, weave = 5) {
    const at = (i, j) => {
      const ch = (lines[j] || '')[i];
      return ch && ch !== '.' && ch !== ' ';
    };
    const mid = blend(col, D(col), 0.45);
    lines.forEach((line, j) => {
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '.' || ch === ' ') continue;
        let k = pal[ch];
        if (ch === 'x') {
          if (!at(i - 1, j) || !at(i, j - 1)) k = L(col);
          else if (!at(i, j + 1)) k = D(col);
          else if (weave && ((Math.imul(i + 3, 73) ^ Math.imul(j + 7, 151)) >>> 1) % weave === 0) k = mid;
          else k = col;
        }
        if (k) c.set(x + i, y + j, k);
      }
    });
  }

  const JUTE = hex('#a8946a'),
    HESSIAN = hex('#7d6a4c'),
    TWINE = hex('#5e4a30'),
    COAL = hex('#24222a'),
    COALH = hex('#4c4a56'),
    CORN = hex('#c9a03c');

  /* ---------- sacks ---------- */
  {
    const SK = hex('#5f5140'),
      pal = { s: hex('#3a322c'), d: D(SK), k: COAL, K: COALH, m: hex('#16141a') };
    add('sack-of-coal-coalman', {
      f(c, used) {
        if (used)
          return soft(
            c,
            1,
            1,
            [
              '..xxxxxxx........',
              '.xxsxxxxxxd......',
              'xxxxxkxxsxxdk....',
              'xsxxxxxxxxxmkk.k.',
              'xxxxsxxkxxxmkKkk.',
              '.xxkxxxxxxdkkKkkk',
              '..xxxxxxddkkKkkKk',
            ],
            SK,
            pal,
          );
        soft(
          c,
          1,
          1,
          [
            '...xxxd..',
            '..xxxxxd.',
            '..xddddx.',
            '.xxxxsxxx',
            '.xxsxxxxx',
            'xxxxkxxsx',
            'xxkxxxxxx',
            'xxxxsxKxx',
            'xxxsxxxxx',
            '.xsxkxxsx',
            'k.xxxxxkk',
          ],
          SK,
          pal,
        );
      },
      us: [19, 9],
      s(c, used) {
        if (used)
          return soft(
            c,
            1,
            1,
            ['..xxxxx..', '.xxxxxxx.', 'xxxdddxxx', 'xxdmmmdxx', 'xxdmkmdxx', 'xxxkKkxxx', '.xkkkKkx.', '.kkKkkkk.', 'kkkkkKkkk'],
            SK,
            pal,
          );
        soft(
          c,
          1,
          1,
          ['..xxd..', '.xxxxd.', '.xdddx.', '.xxxsxx', 'xxsxxxx', 'xxxkxsx', 'xKxxxxx', 'xxxsxkx', 'xxsxxxx', '.xxkxsx', 'kxxxxxk'],
          SK,
          pal,
        );
      },
      sw: 9,
      sus: [11, 11],
    });
  }
  {
    const pal = {
      t: TWINE,
      r: blend(JUTE, hex('#7a2f2a'), 0.6),
      s: blend(JUTE, hex('#3f4a66'), 0.55),
      e: D(JUTE),
      o: L(JUTE),
      O: blend(JUTE, D(JUTE), 0.4),
      b: hex('#4a3020'),
      B: hex('#6e4a30'),
      c: P.TIN,
      C: L(P.TIN),
    };
    add('sack-of-coffee-beans', {
      f(c, used) {
        if (used)
          return soft(
            c,
            1,
            1,
            [
              '.......cC.',
              '......cc..',
              '...bBbcc..',
              '..bbbBbbb.',
              '.bBbbbbBbb',
              'oooooooooo',
              'OoOoOoOoOo',
              'xxxxrxxxxx',
              'xssssssssx',
              'xxxxxxxxxx',
              'xssssssssx',
              'xxxxxxxxxx',
            ],
            JUTE,
            pal,
          );
        soft(
          c,
          1,
          1,
          [
            '..xx.xxx..',
            '...xxxx...',
            '...tttt...',
            '..xxxxxx..',
            '.xxxxxxxxx',
            'xxxxrxxxxx',
            'xxxrrrxxxx',
            'xxxxrxxxxx',
            'xssssssssx',
            'xxxxxxxxxx',
            'xssssssssx',
            'xxxxxxxxxx',
          ],
          JUTE,
          pal,
        );
      },
      s(c, used) {
        if (used)
          return soft(
            c,
            1,
            1,
            [
              '.....cC.',
              '....cc..',
              '..bBbc..',
              '.bbbBbb.',
              'bBbbbbBb',
              'oooooooo',
              'OoOoOoOo',
              'xxrxxxex',
              'xssssxsx',
              'xxxxxxex',
              'xssssxsx',
              'xxxxxxex',
            ],
            JUTE,
            pal,
          );
        soft(
          c,
          1,
          1,
          [
            '..xxxx..',
            '..xxxx..',
            '..tttt..',
            '.xxxxxx.',
            'xxxxxxex',
            'xxrxxxxx',
            'xrrrxxex',
            'xxrxxxxx',
            'xssssxsx',
            'xxxxxxex',
            'xssssxsx',
            'xxxxxxex',
          ],
          JUTE,
          pal,
        );
      },
      sw: 10,
    });
  }
  {
    const PP = hex('#b3bcc0'),
      RICE = hex('#e6e0cc'),
      pal = {
        f: L(PP),
        t: D(PP),
        g: hex('#5d8060'),
        r: hex('#a2544a'),
        R: hex('#b86a5e'),
        m: hex('#3a3f44'),
        i: RICE,
        I: hex('#c4bca2'),
        w: hex('#d6dcdc'),
      };
    add('rice-sack-woven', {
      f(c, used) {
        soft(
          c,
          1,
          1,
          used
            ? [
                '.f...ff.f....',
                'xxxxxxxxxx...',
                'xmmmiIiiix...',
                'xxxxxxxiiii..',
                'xggggggggxi..',
                'xwxxxxxxxxi..',
                'xwRrrrrrxx.i.',
                'xwrrrrrrxxi..',
                'xxrrrrrrxx.i.',
                'xxxxxxxxxxiI.',
                'xggggggggxiii',
                'xxxxxxxxxiIii',
              ]
            : [
                '.f...ff.f.',
                'xxxxxxxxxx',
                'xtxtxtxtxt',
                'xxxxxxxxxx',
                'xggggggggx',
                'xwxxxxxxxx',
                'xwRrrrrrxx',
                'xwrrrrrrxx',
                'xxrrrrrrxx',
                'xxxxxxxxxx',
                'xggggggggx',
                'xxxxxxxxxx',
              ],
          PP,
          pal,
          0,
        );
      },
      u: [0, 0, 3],
      s(c, used) {
        soft(
          c,
          1,
          1,
          used
            ? [
                '.f..f.....',
                'xxxxxx....',
                'xmiIix....',
                'xxxxiii...',
                'xggggxi...',
                'xwxxxx.i..',
                'xwrrrxi...',
                'xxrrrx.i..',
                'xxrrrxi...',
                'xxxxxxiI..',
                'xggggxiii.',
                'xxxxxiIii.',
              ]
            : ['.f..f.', 'xxxxxx', 'xtxtxt', 'xxxxxx', 'xggggx', 'xwxxxx', 'xwrrrx', 'xxrrrx', 'xxrrrx', 'xxxxxx', 'xggggx', 'xxxxxx'],
          PP,
          pal,
          0,
        );
      },
      sw: 8,
      su: [0, 0, 3],
    });
  }
  {
    const CEM = hex('#8e8c86'),
      pal = { r: hex('#8a4a40'), e: D(CEM), m: hex('#3c3a3c'), p: hex('#a6a49e'), P: hex('#bdbbb4'), c: hex('#b4b2ac'), C: hex('#cbc8c0') };
    add('cement-bag-paper', {
      f(c, used) {
        if (used)
          return soft(
            c,
            1,
            -2,
            ['....cc.cc...', '...cCCcCcc..', '....ccCcc...', '.xxxpPpxx...', 'xxxrmmpmxx..', 'xxxrrxpxxxp.', 'xxxrrxxxxxpp', '.xxxxxxxxpPp'],
            CEM,
            pal,
            7,
          );
        soft(c, 1, 1, ['.xxxxxxxx.', 'xxxrrxxxxx', 'xexrrxxxex', 'xxxrrxxxxp', '.xxxxxxxpp'], CEM, pal, 7);
      },
      u: [0, 3, 2],
      s(c, used) {
        if (used) return soft(c, 1, -2, ['..cc..', '.cCcc.', '..cC..', '.xpPx.', 'xxpmxx', 'xxeexx', 'xxxxxx', 'xxxxxx'], CEM, pal, 7);
        soft(c, 1, 1, ['.xxxx.', 'xxxxxx', 'xxeexx', 'xxxxxx', 'xxxxxx'], CEM, pal, 7);
      },
      sw: 8,
      su: [0, 3, 0],
    });
  }
  {
    const COT = hex('#c4baa0'),
      pal = { t: TWINE, b: hex('#6f86a0'), B: hex('#8fa2b6'), o: hex('#ddd4bc'), O: hex('#a89e86'), y: CORN, Y: L(CORN) };
    add('feed-sack-printed', {
      f(c, used) {
        soft(
          c,
          1,
          1,
          used
            ? [
                '...........',
                '...yYy.....',
                '..oyyYyo...',
                '.oOoyyoOo..',
                '.xOOOOOxx..',
                '.xxbxxxxx..',
                'xxxxxxbBx..',
                'xbBxxbxxx..',
                'xxxxxxxxb..',
                'xxxbBxxbx..',
                'xbxxxbxxx.y',
                'xxxxxxxxxy.',
              ].slice(1)
            : [
                '..xx.xx..',
                '...xxx...',
                '...ttt...',
                '..xxxxx..',
                '.xxbxxxx.',
                'xxxxxxbBx',
                'xbBxxbxxx',
                'xxxxxxxxb',
                'xxxbBxxbx',
                'xbxxxbxxx',
                'xxxxxxxxx',
              ],
          COT,
          pal,
          0,
        );
      },
      u: [0, 0, 2],
      s(c, used) {
        soft(
          c,
          1,
          1,
          used
            ? [
                '..yYy....',
                '.oyyYo...',
                'oOoyoOo..',
                'xOOOOOx..',
                'xxbxxxx..',
                'xxxxbBx..',
                'xbBxxxx..',
                'xxxxxbx..',
                'xxbBxxx..',
                'xbxxxbx.y',
                'xxxxxxxy.',
              ].map((r) => r)
            : ['.xx.xx.', '..xxx..', '..ttt..', '.xxxxx.', 'xxbxxxx', 'xxxxbBx', 'xbBxxxx', 'xxxxxbx', 'xxbBxxx', 'xbxxxbx', 'xxxxxxx'],
          COT,
          pal,
          0,
        );
      },
      sw: 9,
      su: [0, 0, 2],
    });
  }
  {
    const MESH = hex('#9c4238'),
      ON = hex('#b08040'),
      net = (c, x, y, lines) =>
        lines.forEach((line, j) => {
          for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (ch === '.') continue;
            const m = (i + j) % 4 === 0 || (i - j + 16) % 4 === 0;
            c.set(x + i, y + j, ch === 'r' ? MESH : ch === 'p' ? hex('#d8c49a') : m ? MESH : ch === 'N' ? L(ON) : ch === 'd' ? D(ON) : ON);
          }
        });
    add('onion-sack-mesh', {
      f(c, used) {
        if (used) {
          net(c, 1, 1, ['.......', '.......', '.r...r.', '.rdNdr.', 'nNnnNnn', 'nnnNnnn', 'nNnnnNn', 'nnndnnn', '.nnnnn.']);
          /* the onions that rolled out */
          art(c, 9, 6, ['.p..', 'NNn.', 'nnd.', '....'], { N: L(ON), n: ON, d: D(ON), p: hex('#d8c49a') });
          art(c, 11, 8, ['Nnp', 'nd.'], { N: L(ON), n: ON, d: D(ON), p: hex('#d8c49a') });
          return;
        }
        net(c, 1, 1, ['..rr...', '...r...', '..rrr..', '.nNnnn.', 'nNnnNnn', 'nnnNnnn', 'nNnnnNn', 'nnnpnnn', '.nnnnn.']);
      },
      u: [0, 0, 5],
    });
  }
  {
    const GP = hex('#4f6e4a'),
      pal = { w: hex('#c9c8b8'), W: hex('#b4b3a2'), u: hex('#5a4634'), h: hex('#7a9a70'), e: D(GP), k: hex('#2c241e'), K: hex('#4c3c2c') };
    add('compost-bag-plastic', {
      f(c, used) {
        if (used)
          return soft(
            c,
            1,
            0,
            ['..x.kKk..kx.', '.xkkKkkkKkx.', 'xexkkkKkkxex', 'xexwwwwwWxex', 'xexwwwwwWxex', 'uexxxxxxxxeu', '.uxxxxxxxxu.'],
            GP,
            pal,
            0,
          );
        soft(c, 1, 1, ['.xxxxxxxxxx.', 'xehhhhhxxxex', 'xexwwwwwWxex', 'xexwwwwwWxex', 'uexxxxxxxxeu', '.uxxxxxxxxu.'], GP, pal, 0);
      },
      u: [0, 1, 0],
      s(c, used) {
        if (used) return soft(c, 1, 0, ['.x.kK.x', '.xkKkkx.', 'xxkkKxx', 'xxeeexx', 'xxxxxxx', 'uxxxxxu', '.uxxxu.'], GP, pal, 0);
        soft(c, 1, 1, ['.xxxxx.', 'xhhhxxx', 'xxeeexx', 'xxxxxxx', 'uxxxxxu', '.uxxxu.'], GP, pal, 0);
      },
      sw: 9,
      su: [0, 1, 0],
    });
  }
  {
    const pal = { t: TWINE, w: hex('#b9b6a8'), W: hex('#d2cebe'), g: hex('#8e8c84') };
    add('woolsack-giant', {
      f(c, used) {
        if (used)
          return soft(
            c,
            1,
            -2,
            [
              '....wWww.w....',
              '..wWwwgwWww...',
              '.wwgwWwwwgwww.',
              'xxwWwwgwwWwwxx',
              'xxxxwwwgwwxxxx',
              'xxxxxxxxxxxxxx',
              'xxxxxxxxxxxxxx',
              'xxwWxxxxxxxxxx',
              'xxxxxxxxxWwxxx',
              'xxxxxxxxxxxxxx',
              'xxxxxxxxxxxxxx',
              'xxxxxwxxxxxxxx',
              'xxxxxxxxxxxxxx',
              'xxxxwWxxxxxwxx',
              'xxxxxxxxxxxxxx',
              '.xxxxxxxxxxxx.',
            ],
            HESSIAN,
            pal,
          );
        soft(
          c,
          1,
          1,
          [
            'xx..........xx',
            'xxxttxttxttxxx',
            '.xxxxxxxxxxxx.',
            'xxxxxxxxxxxxxx',
            'xxxxxxxxxxxxxx',
            'xxwWxxxxxxxxxx',
            'xxxxxxxxxWwxxx',
            'xxxxxxxxxxxxxx',
            'xxxxxxxxxxxxxx',
            'xxxxxwxxxxxxxx',
            'xxxxxxxxxxxxxx',
            'xxxxwWxxxxxwxx',
            'xxxxxxxxxxxxxx',
            '.xxxxxxxxxxxx.',
          ],
          HESSIAN,
          pal,
        );
      },
      u: [0, 3, 0],
      s(c, used) {
        if (used)
          return soft(
            c,
            1,
            -2,
            [
              '...wWww.w..',
              '.wWwwgwWww.',
              '.wgwWwwwgw.',
              'xxWwwgwwWxx',
              'xxxwwwgwxxx',
              'xxxxxxxxxxx',
              'xxxxxxxxxxx',
              'xxwWxxxxxxx',
              'xxxxxxxWwxx',
              'xxxxxxxxxxx',
              'xxxxxxxxxxx',
              'xxxxwxxxxxx',
              'xxxxxxxxxxx',
              'xxxwWxxxwxx',
              'xxxxxxxxxxx',
              '.xxxxxxxxx.',
            ],
            HESSIAN,
            pal,
          );
        soft(
          c,
          1,
          1,
          [
            'xx.......xx',
            'xxttxttxtxx',
            '.xxxxxxxxx.',
            'xxxxxxxxxxx',
            'xxxxxxxxxxx',
            'xxwWxxxxxxx',
            'xxxxxxxWwxx',
            'xxxxxxxxxxx',
            'xxxxxxxxxxx',
            'xxxxwxxxxxx',
            'xxxxxxxxxxx',
            'xxxwWxxxwxx',
            'xxxxxxxxxxx',
            '.xxxxxxxxx.',
          ],
          HESSIAN,
          pal,
        );
      },
      sw: 13,
      su: [0, 3, 0],
    });
  }
  {
    const YP = hex('#b9a45e'),
      pal = { c: hex('#4a5a78'), d: D(YP), g: hex('#85857c'), e: blend(YP, D(YP), 0.5), k: hex('#6e4a2c'), K: hex('#8a6238'), m: hex('#3a2c20') };
    add('pet-food-sack', {
      f(c, used) {
        soft(
          c,
          1,
          1,
          used
            ? [
                '.x..xx.x.....',
                'xxkKxxkxx....',
                'xxxxxxxmx....',
                'xxxxxxxmk....',
                'xgxgxgxmK....',
                'xxxxxxxxk....',
                'xxgggxxx.k...',
                'xxgggxxxk....',
                'xxxxxxxxK.k..',
                'eeeeeeee.kK..',
                'xxxxxxxxkKkk.',
              ]
            : ['.xxccxx.', 'xxxccxxx', 'dddddddd', 'xxxxxxxx', 'xgxgxgxx', 'xxxxxxxx', 'xxgggxxx', 'xxgggxxx', 'xxxxxxxx', 'eeeeeeee', 'xxxxxxxx'],
          YP,
          pal,
          0,
        );
      },
      u: [0, 0, 5],
      s(c, used) {
        soft(
          c,
          1,
          1,
          used
            ? [
                '.x.xx.....',
                'xkKex.....',
                'xxexm.....',
                'xxexmk....',
                'xxexmK....',
                'xxexxk....',
                'xxexx.k...',
                'xxexxk....',
                'xxexxK.k..',
                'eeeee.kK..',
                'xxxxxkKkk.',
              ]
            : ['.xcx.', 'xxcxx', 'ddddd', 'xxexx', 'xxexx', 'xxexx', 'xxexx', 'xxexx', 'xxexx', 'eeeee', 'xxxxx'],
          YP,
          pal,
          0,
        );
      },
      sw: 7,
      su: [0, 0, 5],
    });
  }
  {
    const HOP = hex('#a3a45c'),
      pal = {
        t: TWINE,
        s: blend(JUTE, hex('#3a3430'), 0.6),
        S: blend(JUTE, hex('#3a3430'), 0.3),
        h: HOP,
        H: hex('#c2be78'),
        g: hex('#7f8a4a'),
        m: hex('#4a3e2c'),
      };
    const body = [
      'xx....xx',
      'xxxxxxxx',
      'xtxttxtx',
      'xxxxxxxx',
      'xxxxxxxx',
      'xxxxxxxx',
      'xxssssxx',
      'xxsSSsxx',
      'xxsSSsxx',
      'xxxssxxx',
      'xxxxxxxx',
      'xxxxxxxx',
      'xxxxxxxx',
      'xxxxxxxx',
      'xxxxxxxx',
      'xxxxxxxx',
      'xxxxxxxx',
      'xxxxxxxx',
    ];
    add('hop-pocket', {
      f(c, used) {
        if (!used) return soft(c, 1, 1, body, JUTE, pal);
        soft(c, 1, 1, [...body.slice(0, 14), 'xxxxxxxmh...', 'xxxxxxmhH...', 'xxxxxmhhgh..', 'xxxxxhHhhHh.'], JUTE, pal);
      },
      u: [0, 0, 4],
    });
  }
  {
    const BP = hex('#8a6a48'),
      pal = { s: hex('#3c3028'), d: D(BP), f: hex('#a04a34'), F: hex('#b8683c'), k: COAL, K: COALH, m: hex('#1c1a20') };
    add('charcoal-sack-paper', {
      f(c, used) {
        if (used)
          return soft(
            c,
            -1,
            0,
            [
              '...x.....x.',
              '..xxkKkkkx.',
              '..xkkkKkKx.',
              '..xmmmmmmx.',
              '..xxxxsxxx.',
              '..xxxfxxxx.',
              '..xsffxxxx.',
              '..xxfFfsxx.',
              '..xxxffxxx.',
              'k.sxxxxxsx.k',
              '.kxxxxxxxxk.',
            ].map((r) => r.slice(0, 11)),
            BP,
            pal,
            0,
          );
        soft(c, 1, 1, ['.xxxxx.', 'xxxxxxx', 'ddddddd', 'xxxxsxx', 'xxxfxxx', 'xsffxxx', 'xxfFfsx', 'xxxffxx', 'sxxxxxs'], BP, pal, 0);
      },
      u: [2, 1, 2],
      s(c, used) {
        if (used)
          return soft(
            c,
            -1,
            0,
            [
              '...x...x.',
              '..xkKkkx.',
              '..xkkKkx.',
              '..xmmmmx.',
              '..xxxsxx.',
              '..xxfxxx.',
              '..xsfFxx.',
              '..xxffsx.',
              '..xxxxxx.',
              'k.sxxxxs.',
              '.kxxxxxxk',
            ],
            BP,
            pal,
            0,
          );
        soft(c, 1, 1, ['.xxx.', 'xxxxx', 'ddddd', 'xxxsx', 'xxfxx', 'xsfFx', 'xxffx', 'xxxxx', 'sxxxs'], BP, pal, 0);
      },
      sw: 7,
      su: [2, 1, 2],
    });
  }
  {
    const BAG = hex('#bdbcb2'),
      LOOP = hex('#6f7f92'),
      SAND = hex('#b89a52'),
      WET = hex('#96783c');
    const bag = (c, x0, x1, open) => {
      /* the sagging body: wider at the belly, grimy at the foot */
      c.rect(x0 + 1, 6, x1 - 1, 18, BAG);
      c.rect(x0, 9, x1, 17, BAG);
      c.col(x0, 9, 17, L(BAG));
      c.col(x0 + 1, 6, 8, L(BAG));
      for (let y = 7; y <= 17; y += 2) for (let x = x0 + 2 + (y % 4 === 1 ? 1 : 0); x < x1; x += 3) c.set(x, y, blend(BAG, D(BAG), 0.4)); // the weave
      c.col((x0 + x1) >> 1, 7, 18, blend(BAG, D(BAG), 0.5)); // a seam
      c.rect(x0, 15, x1, 17, blend(BAG, C.earth, 0.3));
      c.rect(x0 + 1, 18, x1 - 1, 18, blend(BAG, C.earth, 0.55));
      c.speckle(x0, 13, x1, 18, blend(BAG, C.earth, 0.6), 4, 3);
      /* the four lifting loops */
      for (const x of [x0 + 6, x1 - 8]) {
        c.col(x, 4, 6, D(LOOP)); // the two at the back, lower
        c.col(x + 2, 4, 6, D(LOOP));
        c.set(x + 1, 3, D(LOOP));
      }
      for (const x of [x0 + 1, x1 - 5]) {
        c.col(x, 2, 6, LOOP);
        c.col(x + 4, 2, 6, D(LOOP));
        c.row(1, x + 1, x + 3, LOOP);
        c.set(x + 1, 1, L(LOOP));
      }
      /* the sand, mounded in the mouth */
      c.row(6, x0 + 2, x1 - 2, WET);
      c.row(5, x0 + 5, x1 - 5, SAND);
      if (!open) c.row(4, x0 + 9, x1 - 9, L(SAND));
    };
    const flap = (c, x0, x1) => {
      /* the top skirt folded down over the rim */
      c.rect(x0, 7, x1, 8, L(BAG));
      for (let x = x0; x <= x1; x++) if ((x * 5) % 3 === 0) c.set(x, 9, L(BAG));
    };
    const spade = (c, x) => {
      c.col(x, -4, 3, P.BEECH); // the shaft
      c.row(-5, x - 1, x + 1, P.OAK); // its handle
      c.rect(x - 1, 2, x + 1, 5, C.iron);
      c.col(x - 1, 2, 5, C.steel);
    };
    const spill = (c, x0, x1) => {
      H.heap(c, x0, x1, 18, 4, SAND, 5);
      c.row(18, x0, x1, WET);
    };
    add('bulk-bag-builders-sand', {
      f(c, used) {
        bag(c, 1, 20, used);
        if (!used) return;
        flap(c, 2, 19);
        /* the flaps thrown open, a spade standing in the sand, a heap spilled at the foot */
        c.rect(5, 4, 16, 5, SAND);
        c.row(3, 7, 14, L(SAND));
        spade(c, 11);
        spill(c, 19, 24);
      },
      u: [0, 6, 5],
      s(c, used) {
        bag(c, 1, 18, used);
        if (!used) return;
        flap(c, 2, 17);
        c.rect(5, 4, 14, 5, SAND);
        c.row(3, 7, 12, L(SAND));
        spade(c, 8);
        spill(c, 17, 22);
      },
      sw: 20,
      su: [0, 6, 5],
    });
  }

  /* ---------- crates, boxes and trays ---------- */
  const fruit = (c, x, y, col) => {
    c.rect(x, y, x + 1, y + 1, col);
    c.set(x, y, L(col));
    c.set(x + 1, y + 1, D(col));
  };
  {
    const SL = hex('#b0946a'),
      DAMP = blend(SL, C.earth, 0.5),
      AR = hex('#a2403a'),
      AG = hex('#8c9a50');
    const glimpse = (c, x0, x1, y, k) => {
      for (let x = x0; x <= x1; x++) c.set(x, y, [AR, AG, D(AR), AR, mix(SL, 0.3)][(x * 3 + k) % 5]);
    };
    const heap = (c, x0, x1) => {
      for (let x = x0, i = 0; x + 1 <= x1; x += 2, i++) fruit(c, x, 0, i % 3 === 1 ? AG : AR);
      for (let x = x0 + 3, i = 0; x + 1 <= x1 - 3; x += 2, i++) fruit(c, x, -2, i % 2 ? AR : AG);
    };
    add('crate-of-apples-slatted', {
      f(c, used) {
        hollow(c, 1, 2, 14, 10, SL);
        glimpse(c, 3, 12, 4, 1);
        glimpse(c, 3, 12, 7, 0);
        for (const y of [2, 5, 8]) {
          c.rect(1, y, 14, y + 1, y === 8 ? blend(SL, DAMP, 0.5) : SL);
          c.row(y, 1, 14, y === 8 ? SL : L(SL));
        }
        c.row(10, 1, 14, DAMP);
        for (const x of [1, 13]) {
          c.rect(x, 2, x + 1, 10, D(SL)); // the corner posts
          c.col(x, 2, 10, blend(SL, D(SL), 0.5));
        }
        dots(c, blend(SL, K, 0.3), [7, 5, 8, 5, 7, 6, 8, 6]); // what is left of a stencilled fruit
        c.speckle(1, 7, 14, 10, DAMP, 4, 2);
        if (!used) {
          c.row(1, 1, 14, L(SL));
          dots(c, C.iron, [2, 1, 13, 1]);
          return;
        }
        heap(c, 1, 14);
        c.poly(
          [
            [16, 2],
            [17, 2],
            [19, 10],
            [18, 10],
          ],
          SL,
        ); // the lid, leaning
        c.line(16, 2, 18, 10, L(SL));
        fruit(c, 21, 9, AR); // one rolled away
        c.set(22, 8, C.woodDark);
      },
      u: [0, 3, 9],
      s(c, used) {
        face(c, 1, 2, 10, 10, SL);
        c.row(5, 1, 10, D(SL));
        c.row(8, 1, 10, D(SL));
        c.rect(1, 9, 10, 10, blend(SL, DAMP, 0.5));
        c.row(10, 1, 10, DAMP);
        c.row(3, 4, 7, mix(SL, 0.3)); // the hand-hole
        c.set(5, 3, D(AR));
        dots(c, C.iron, [2, 2, 9, 2, 2, 9, 9, 9]);
        if (!used) return c.row(1, 1, 10, L(SL));
        heap(c, 1, 10);
      },
      sw: 12,
      su: [0, 3, 0],
    });
  }
  {
    const BX = hex('#bfa678'),
      OR = hex('#c47a30'),
      TIS = hex('#d2c6ac');
    const rows = (c, x0, x1, pat) => {
      for (let x = x0, i = 0; x + 1 <= x1; x += 2, i++)
        if (pat[i % pat.length] === 'o') fruit(c, x, 0, OR);
        else {
          fruit(c, x, 0, TIS); // wrapped: a twist of tissue on top, a dab of its print
          c.set(x + (i % 2), -1, L(TIS));
          c.set(x + 1, 0, i % 2 ? hex('#a88a8a') : hex('#8a98a8'));
        }
    };
    add('orange-box-tissue', {
      f(c, used) {
        face(c, 1, 2, 13, 8, BX);
        c.row(5, 2, 12, D(BX)); // two thin boards
        c.col(1, 2, 8, D(BX)); // the thick end boards, end grain
        c.col(13, 2, 8, D(BX));
        c.rect(5, 3, 9, 6, C.paper); // a faded label: a fruit, a line
        fruit(c, 6, 4, blend(OR, C.paper, 0.35));
        c.set(8, 5, blend(C.paper, K, 0.4));
        dots(c, C.iron, [2, 3, 12, 3, 2, 7, 12, 7]);
        c.speckle(1, 6, 13, 8, blend(BX, C.earth, 0.4), 6, 5);
        if (!used) return c.row(1, 1, 13, L(BX));
        rows(c, 1, 12, 'ttotto');
      },
      u: [0, 2, 0],
      s(c, used) {
        face(c, 1, 2, 8, 8, blend(BX, D(BX), 0.3));
        c.line(5, 2, 4, 5, mix(BX, 0.35)); // the split
        c.line(4, 5, 5, 8, mix(BX, 0.35));
        c.set(6, 3, D(BX));
        dots(c, C.iron, [2, 3, 7, 3, 2, 7, 7, 7]);
        if (!used) return c.row(1, 1, 8, L(BX));
        rows(c, 1, 8, 'tott');
      },
      sw: 10,
      su: [0, 2, 0],
    });
  }
  {
    const CARD = hex('#9a7a50'),
      LINER = hex('#5f7f9c'),
      pal = { Y: hex('#cdbd5c'), y: hex('#b3a548'), g: hex('#8f9a4c'), t: hex('#5a4a2c'), k: hex('#3a3026'), K: hex('#5a4a34') };
    const base = (c, x0, x1) => {
      face(c, x0, 2, x1, 7, CARD);
      c.rect(x0, 1, x1, 2, LINER); // the plastic liner folded over the rim
      c.row(1, x0, x1, L(LINER));
      for (let x = x0 + 1; x < x1; x += 3) c.set(x, 3, LINER);
    };
    add('banana-box-cardboard', {
      f(c, used) {
        if (used) {
          base(c, 2, 12);
          c.row(5, 6, 8, mix(CARD, 0.4));
          return art(c, 1, -2, ['..gYyY...KkK.', '.gYyYyYyYkKkK', 'tgyYyYyYyKkKt'], pal);
        }
        face(c, 2, 5, 12, 7, CARD);
        face(c, 1, 1, 13, 4, L(CARD)); // the lid, a little wider
        c.row(4, 1, 13, D(CARD));
        c.row(3, 3, 5, mix(CARD, 0.4)); // a vent
        c.rect(8, 2, 10, 3, hex('#5a6f94')); // the blank sticker
        c.set(8, 2, hex('#7387a8'));
        c.speckle(1, 1, 13, 7, D(CARD), 9, 3);
      },
      u: [0, 3, 0],
      s(c, used) {
        if (used) {
          base(c, 2, 8);
          c.row(5, 4, 6, mix(CARD, 0.4));
          return art(c, 1, -2, ['..gYy.Kk.', '.gYyYyKkK', 'tgyYyYkKt'], pal);
        }
        face(c, 2, 5, 8, 7, CARD);
        face(c, 1, 1, 9, 4, L(CARD));
        c.row(4, 1, 9, D(CARD));
        c.row(3, 4, 6, mix(CARD, 0.4)); // the hand-hole
        c.speckle(1, 1, 9, 7, D(CARD), 9, 3);
      },
      sw: 11,
      su: [0, 3, 0],
    });
  }
  {
    const PULP = hex('#8c8a84'),
      pal = {
        E: hex('#bd9060'),
        e: hex('#9c7248'),
        g: PULP,
        G: L(PULP),
        d: D(PULP),
        f: hex('#d8d4c6'),
        s: hex('#cdb08a'),
        Y: hex('#d2a02e'),
        y: hex('#b8862a'),
      };
    add('egg-trays-stacked', {
      f(c, used) {
        if (used)
          return art(c, 1, 1, ['....EgEgEg..', '..gGgggggg..', 'eGeGeGe.....', 'ggggggg.....', '.eGeGeGe....', '.ggggggf.sYs', '.dggggd.yYyy'], pal);
        art(c, 1, 1, ['.EgEgEg.', '.ggggggg', 'eGeGeGe.', 'ggggggg.', '.eGeGeGe', '.ggggggf', '.dggggd.'], pal);
      },
      u: [0, 0, 4],
      s(c, used) {
        if (used) return art(c, 1, 1, ['..EgEgEg...', '.gGggggg...', '.eGeGeGe...', '.ggggggg...', 'eGeGeGe....', 'fgggggg..sY', '.dggggd.yYy'], pal);
        art(c, 1, 1, ['EgEgEgE.', 'ggggggg.', '.eGeGeGe', '.ggggggg', 'eGeGeGe.', 'fgggggg.', '.dggggd.'], pal);
      },
      sw: 10,
      su: [0, 0, 3],
    });
  }
  {
    const WD = hex('#4f3828'),
      GL = hex('#5c3a22'),
      STOP = hex('#cfc6aa');
    const necks = (c, xs, back) => {
      for (const x of back) c.set(x, 3, D(GL));
      for (const x of xs) {
        c.set(x, 1, STOP);
        c.set(x, 2, L(GL));
        c.set(x, 3, GL);
      }
    };
    const body = (c, x0, x1) => {
      face(c, x0, 4, x1, 7, WD);
      c.row(7, x0, x1, D(WD));
      const m = (x0 + x1) >> 1;
      c.row(5, m - 1, m + 2, mix(WD, 0.35)); // the hand-slot
      dots(c, C.iron, [x0 + 1, 5, x1 - 1, 5]);
    };
    add('beer-crate-wooden', {
      f(c, used) {
        body(c, 1, 12);
        if (!used) return necks(c, [2, 4, 6, 8, 10], [3, 5, 7, 9, 11]);
        necks(c, [2, 4, 8], [3, 9]);
        c.row(3, 5, 7, mix(WD, 0.4)); // gaps in the rows
        c.row(3, 10, 11, mix(WD, 0.4));
        c.rect(15, 6, 17, 7, GL); // one lying open, frothing
        c.row(6, 15, 17, L(GL));
        c.row(7, 18, 19, GL);
        dots(c, C.white, [20, 7, 21, 7, 20, 6]);
        c.set(21, 6, hex('#bfb89c'));
      },
      u: [0, 0, 10],
      s(c, used) {
        body(c, 1, 8);
        if (!used) return necks(c, [2, 4, 6], [3, 5, 7]);
        necks(c, [2, 6], [3]);
        c.row(3, 4, 5, mix(WD, 0.4));
        c.set(7, 3, mix(WD, 0.4));
      },
      sw: 10,
    });
  }
  {
    const TW = hex('#a88a5c'),
      pal = {
        r: hex('#9c3a36'),
        R: hex('#b8544a'),
        g: hex('#5f7a44'),
        p: hex('#4f7a5a'),
        P: hex('#6c9872'),
        w: TW,
        W: L(TW),
        d: D(TW),
        m: hex('#2c3a30'),
        M: hex('#a4aa9c'),
      };
    add('punnet-tray-strawberries', {
      f(c, used) {
        if (used) return art(c, 1, 1, ['.rRgrR..........', 'WpPpPpPmmw.pPr..', 'wwwwwwwwwd.ppRrM'], pal);
        art(c, 1, 1, ['.rRgrRrgR.', 'WpPpPpPpPw', 'wwwwwwwwwd'], pal);
      },
      u: [0, 0, 6],
      s(c, used) {
        if (used) return art(c, 1, 1, ['.rR........', 'WpPmmw.pr..', 'wwwwwd.pRrM'], pal);
        art(c, 1, 1, ['.rRgr.', 'WpPpPw', 'wwwwwd'], pal);
      },
      sw: 8,
      su: [0, 0, 5],
    });
  }
  {
    const TW = hex('#a58a5e'),
      TR = hex('#a63c30');
    const toms = (c, x0, x1, y) => {
      for (let x = x0; x <= x1; x++) c.set(x, y, (x - x0) % 2 ? TR : L(TR));
    };
    const tray = (c, x0, x1, y, deep = 2) => {
      /* tomatoes on row y between two corner posts, the tray's boards under them */
      toms(c, x0 + 1, x1 - 1, y);
      c.set(x0, y, TW);
      c.set(x1, y, D(TW));
      c.rect(x0, y + 1, x1, y + deep, TW);
      c.row(y + 1, x0, x1, L(TW));
      if (deep > 1) c.row(y + deep, x0, x1, D(TW));
    };
    const split = (c, x) => {
      fruit(c, x, 7, TR);
      c.set(x + 1, 7, hex('#d8b48a')); // the split, its seeds
      dots(c, D(TR), [x + 2, 8, x + 3, 8]);
      c.set(x + 2, 8, hex('#c26a4a'));
    };
    add('tomato-trays-stacked', {
      f(c, used) {
        tray(c, 1, 10, 6);
        tray(c, 1, 10, 3);
        if (!used) return tray(c, 1, 10, 1, 1);
        c.set(4, 2, hex('#5f7a44'));
        c.set(8, 2, hex('#5f7a44'));
        toms(c, 2, 9, 2);
        tray(c, 12, 21, 6); // the top tray, lifted aside
        c.set(12, 5, TW);
        c.set(21, 5, D(TW));
        split(c, 23);
      },
      us: [28, 10],
      s(c, used) {
        tray(c, 1, 7, 6);
        tray(c, 1, 7, 3);
        if (!used) return tray(c, 1, 7, 1, 1);
        toms(c, 2, 6, 2);
        tray(c, 9, 15, 6);
        c.set(9, 5, TW);
        c.set(15, 5, D(TW));
        split(c, 17);
      },
      sw: 9,
      sus: [22, 10],
    });
  }
  {
    const WK = hex('#98794a'),
      pal = {
        w: WK,
        W: hex('#b8985e'),
        L: hex('#c4a66c'),
        d: D(WK),
        s: hex('#8e9aa0'),
        S: hex('#c2cacc'),
        k: K,
        t: hex('#66727a'),
        m: hex('#2e2a28'),
      };
    add('creel-of-herring', {
      f(c, used) {
        if (used)
          return art(
            c,
            1,
            1,
            [
              '..wWwWwL.........',
              '.wWwWwWL.........',
              'wWwWwWwLm........',
              'WwWwWwWLmsSk.....',
              'wWwWwWwLtsSSk....',
              '.wWwWwWLSSktsSSk.',
              '..wWwWwLtsSSktSSk',
            ],
            pal,
          );
        art(c, 1, 1, ['..t.S..t..', 'sSkSsSsSkS', 'LLLLLLLLLL', 'wWwWwWwWwW', 'WwWwWwWwWw', '.WwWwWwWw.', '.wdwdwdwd.'], pal);
      },
      us: [19, 9],
    });
  }
  {
    const BUFF = hex('#ac9868'),
      STRAP = hex('#5a5e40'),
      INK = blend(BUFF, K, 0.5);
    const stack = (c, x0, x1, straps, open) => {
      c.rect(x0, 1, x1, 8, BUFF);
      for (const y of [1, 4, 7]) c.row(y, x0, x1, L(BUFF));
      for (const y of [3, 6]) c.row(y, x0, x1, D(BUFF));
      c.row(8, x0, x1, blend(BUFF, D(BUFF), 0.5));
      const m = (x0 + x1) >> 1;
      for (const y of [2, 5, 8]) dots(c, INK, [m, y, m + 1, y]); // a stencilled number, rubbed blank
      for (const x of straps) {
        c.col(x, open ? 4 : 1, 8, STRAP);
        if (open) c.set(x + 1, 4, STRAP); // the cut strap hangs
      }
    };
    const pal = {
      f: L(BUFF),
      F: BUFF,
      T: P.CHROME,
      t: P.TIN,
      c: hex('#4a2f24'),
      s: hex('#b4b6b8'),
      p: C.paper,
      P: hex('#a8826a'),
      m: mix(BUFF, 0.4),
    };
    add('ration-boxes-wartime', {
      f(c, used) {
        stack(c, 1, 10, [3, 8], used);
        if (used) art(c, 1, -2, ['f........F', 'f.Tt..pp.F', 'fTTtcsPPpF', 'FmttccPPmF'], pal);
      },
      u: [0, 3, 0],
      s(c, used) {
        stack(c, 1, 7, [4], used);
        if (used) art(c, 1, -2, ['f.....F', 'f.Tt.pF', 'fTTtcPF', 'FmttcPF'], pal);
      },
      sw: 9,
      su: [0, 3, 0],
    });
  }
  {
    const PN = hex('#b39262'),
      WAX = hex('#dccfa4');
    add('candle-box-wooden', {
      f(c, used) {
        face(c, 1, 2, 10, 4, PN);
        c.row(2, 1, 10, D(PN)); // the groove the lid runs in
        c.row(4, 1, 10, blend(PN, D(PN), 0.5));
        dots(c, D(PN), [1, 3, 10, 3]);
        dots(c, WAX, [9, 2, 10, 2, 9, 3]); // a smear of wax
        if (!used) {
          c.row(1, 1, 10, L(PN));
          return c.set(2, 1, D(PN)); // the thumb notch
        }
        c.row(1, 6, 15, L(PN)); // the lid, slid half out
        c.set(7, 1, D(PN));
        c.row(1, 1, 5, WAX); // the candles in their rows
        c.set(1, 1, L(WAX));
        dots(c, D(WAX), [3, 1, 5, 1]);
        c.row(0, 8, 12, WAX); // one taken out, lying on the lid
        c.set(8, 0, L(WAX));
        c.set(13, 0, C.black);
      },
      u: [0, 1, 5],
      s(c, used) {
        face(c, 1, 2, 4, 4, PN);
        c.row(2, 1, 4, D(PN));
        if (!used) return c.row(1, 1, 4, L(PN));
        c.row(1, 1, 4, WAX); // the round ends of the candles
        dots(c, D(WAX), [2, 1, 4, 1]);
        dots(c, C.black, [1, 0, 3, 0]);
      },
      sw: 6,
      su: [0, 1, 0],
    });
  }
  {
    const CS = hex('#c0a474'),
      BURN = hex('#6e4c30'),
      ROPE = hex('#9c8a60'),
      pal = { s: C.straw, S: L(C.straw), G: hex('#2c3c32'), g: hex('#48604e'), r: C.wine };
    add('wine-case-wooden', {
      f(c, used) {
        face(c, 2, 1, 11, 5, CS);
        c.row(5, 2, 11, D(CS));
        dots(c, ROPE, [1, 3, 12, 3]); // the rope handles at the ends
        c.rect(5, 2, 8, 4, BURN); // a brand burned in, too charred to read
        c.rect(6, 3, 7, 3, CS);
        dots(c, BURN, [3, 3, 10, 3]);
        if (!used) {
          c.row(1, 2, 11, L(CS));
          c.row(2, 2, 4, D(CS));
          c.row(2, 9, 11, D(CS));
          return dots(c, C.iron, [3, 1, 10, 1]);
        }
        art(c, 2, -1, ['..s...S..s', 's.Ss.sSs.S', 'sGGGgrSGGg'], pal); // bottles lying in straw
        c.poly(
          [
            [14, 0],
            [15, 0],
            [17, 5],
            [16, 5],
          ],
          CS,
        ); // the lid, prised off and leaning
        c.line(14, 0, 16, 5, L(CS));
        c.set(15, 2, C.iron);
      },
      u: [0, 2, 6],
      s(c, used) {
        face(c, 1, 1, 7, 5, CS);
        c.row(5, 1, 7, D(CS));
        dots(c, mix(CS, 0.4), [2, 3, 6, 3]);
        dots(c, ROPE, [2, 4, 3, 4, 4, 4, 5, 4, 6, 4]);
        c.set(4, 4, D(ROPE));
        if (!used) return c.row(1, 1, 7, L(CS));
        art(c, 1, -1, ['.s..S.s', 'sSs.sSs', 'GgsGgsG'], pal);
      },
      sw: 9,
      su: [0, 2, 0],
    });
  }
};
