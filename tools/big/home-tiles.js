/*
 * Rooms of ordinary modern homes: twenty rooms, each a wall and a floor drawn to go together, and a lower wall piece
 * (the same wall where it meets the floor: a skirting board, panelling or a row of border tiles) that a built room
 * puts along the bottom of its back wall. Every tile is 16 x 16, fills its square, has no outline and no automatic
 * shading, and repeats without a seam. The dark wall top is the modern home's own (modern-top, env-tiles.js).
 *
 *   node tools/make-big.js --only=home-tiles --out=<dir>
 */
module.exports = ({ hex, blend, rnd }) => {
  const out = {};
  const tile = (slug, kind, name, draw) =>
    (out[slug] = { cat: 'home-tiles', catLabel: 'Rooms: modern homes', group: 'tile', kind, name, w: 16, h: 16, shade: false, outline: false, draw });

  /* ---------- helpers ---------- */
  const fill = (c, col) => c.rect(0, 0, 15, 15, col);
  /** Every pixel: f(x, y) gives its colour (or nothing, to leave it). */
  const each = (c, f) => {
    for (let y = 0; y < 16; y++)
      for (let x = 0; x < 16; x++) {
        const v = f(x, y);
        if (v) c.set(x, y, v);
      }
  };
  /** n pixels of a colour, scattered the same way every time (inside x0..x1, y0..y1). */
  const speck = (c, col, n, seed, x0 = 0, y0 = 0, x1 = 15, y1 = 15) => {
    const r = rnd(seed);
    for (let i = 0; i < n; i++) c.set(x0 + Math.floor(r() * (x1 - x0 + 1)), y0 + Math.floor(r() * (y1 - y0 + 1)), col);
  };
  /** Single pixels, wrapped round the tile's edges. */
  const dots = (c, col, list) => {
    for (const [x, y] of list) c.set(x & 15, y & 15, col);
  };
  /** A soft cloud of the tile's own period (so it never shows a seam): -1 .. 1. */
  const cloud = (x, y, s = 0) => {
    const t = (v) => (2 * Math.PI * v) / 16;
    return (Math.sin(t(x) + s) + Math.sin(t(y) * 2 + s * 1.7) + Math.sin(t(x + y) + s * 0.6) + Math.sin(t(x * 2 - y) + s * 2.3)) / 4;
  };
  /** A colour from a list of shades by a value 0 .. 1. */
  const pick = (list, v) => list[Math.max(0, Math.min(list.length - 1, Math.floor(v * list.length)))];

  /**
   * One room: the wall, its lower piece and the floor.
   *   o.wall(c), o.low(c) — drawn over the wall —, o.floor(c); words say what each is, for the search.
   */
  const room = (id, words, o) => {
    tile(`home-${id}-wall`, 'wall', `${words} wall ${o.wallWords}`, o.wall);
    tile(`home-${id}-wall-low`, 'wall', `${words} wall lower part where it meets the floor ${o.lowWords}`, (c) => {
      o.wall(c);
      o.low(c);
    });
    tile(`home-${id}-floor`, 'floor', `${words} floor ${o.floorWords}`, o.floor);
  };

  /* ================= 1. kitchen: white tiles stacked upright, grey stone-look floor ================= */
  {
    const grout = hex('#86847c'),
      t = [hex('#aeaba0'), hex('#b2afa4'), hex('#aaa79c')],
      lit = hex('#bdbaaf'),
      gloss = hex('#c9c6bb'),
      shade = hex('#a19e93');
    room('kitchen', 'modern home kitchen', {
      wallWords: 'white glazed metro tiles bevelled brick bond backsplash',
      wall: (c) => {
        const r = rnd(4);
        fill(c, grout);
        for (let k = 0; k < 4; k++)
          for (let b = 0; b < 2; b++) {
            const base = t[Math.floor(r() * 3)],
              x0 = (k % 2) * 4 + b * 8,
              y0 = k * 4,
              at = (i, j, col) => c.set((x0 + i) & 15, y0 + j, col);
            for (let i = 0; i < 7; i++) {
              at(i, 0, lit);
              at(i, 1, base);
              at(i, 2, shade);
            }
            at(0, 1, lit);
            at(6, 1, shade);
            at(1, 0, gloss);
            at(2, 0, gloss);
            at(1, 1, gloss);
          }
      },
      lowWords: 'grey kickboard plinth',
      low: (c) => {
        c.rect(0, 12, 15, 15, hex('#55544f'));
        c.row(12, 0, 15, hex('#6e6d67'));
        c.row(15, 0, 15, hex('#44433f'));
        dots(c, hex('#5d5c56'), [
          [3, 13],
          [11, 14],
        ]);
      },
      floorWords: 'large grey stone look porcelain tiles',
      floor: (c) => {
        const g = hex('#4d4c48'),
          tones = [hex('#6f6e69'), hex('#757370'), hex('#6a6965'), hex('#72706a')];
        fill(c, g);
        [0, 1, 2, 3].forEach((i) => {
          const x0 = (i % 2) * 8,
            y0 = (i >> 1) * 8,
            b = tones[i];
          c.rect(x0, y0, x0 + 6, y0 + 6, b);
          c.row(y0, x0, x0 + 6, blend(b, hex('#8a8983'), 0.35));
          c.col(x0, y0 + 1, y0 + 6, blend(b, hex('#8a8983'), 0.2));
          speck(c, blend(b, hex('#8e8c86'), 0.3), 3, 11 + i, x0 + 1, y0 + 1, x0 + 5, y0 + 5);
          speck(c, blend(b, hex('#4f4e4a'), 0.3), 3, 23 + i, x0 + 1, y0 + 1, x0 + 6, y0 + 6);
        });
        /* a faint vein across two of the tiles */
        dots(c, hex('#7c7a75'), [
          [1, 4],
          [2, 4],
          [3, 5],
          [4, 5],
          [5, 6],
          [9, 10],
          [10, 11],
          [11, 11],
          [12, 12],
        ]);
      },
    });
  }

  /* ================= 2. living room: warm grey paint, oak planks ================= */
  {
    const paint = hex('#7a736a');
    room('living', 'modern home living room lounge', {
      wallWords: 'warm grey painted smooth plaster',
      wall: (c) => {
        each(c, (x, y) => (cloud(x, y, 1) > 0.55 ? hex('#7e776e') : cloud(x, y, 1) < -0.6 ? hex('#766f66') : paint));
        speck(c, hex('#827b72'), 5, 7);
        speck(c, hex('#716a61'), 5, 8);
      },
      lowWords: 'tall white moulded skirting board',
      low: (c) => {
        c.row(10, 0, 15, hex('#6e675e'));
        c.row(11, 0, 15, hex('#bdb9ae'));
        c.row(12, 0, 15, hex('#9c988d'));
        c.rect(0, 13, 15, 14, hex('#aca89d'));
        c.row(15, 0, 15, hex('#8c887f'));
      },
      floorWords: 'oak planks long narrow boards honey wood',
      floor: (c) => {
        const tones = [hex('#8a6a47'), hex('#7f6042'), hex('#8f6e4a'), hex('#836444')],
          joint = [5, 13, 9, 1],
          r = rnd(9);
        for (let row = 0; row < 4; row++) {
          const y0 = row * 4,
            a = tones[row],
            j = joint[row];
          c.rect(0, y0, 15, y0 + 2, a);
          c.row(y0 + 3, 0, 15, blend(a, hex('#3a2a1c'), 0.42));
          /* grain: long thin runs of darker and lighter wood */
          for (let k = 0; k < 3; k++) {
            const gy = y0 + (k % 3),
              gx = Math.floor(r() * 16),
              len = 4 + Math.floor(r() * 6);
            for (let i = 0; i < len; i++) {
              const x = (gx + i) & 15;
              c.set(x, gy, blend(c.get(x, gy), k === 1 ? hex('#a4845c') : hex('#5f452d'), 0.22));
            }
          }
          /* where one board ends and the next begins */
          c.col(j, y0, y0 + 2, blend(a, hex('#3a2a1c'), 0.45));
          c.col((j + 15) & 15, y0 + 1, y0 + 2, blend(a, hex('#3a2a1c'), 0.2));
          c.col((j + 1) & 15, y0, y0 + 2, blend(a, hex('#a88a62'), 0.2));
        }
      },
    });
  }

  /* ================= 3. bathroom: pale blue square tiles, small white hexagons ================= */
  {
    const grout = hex('#a4aba8'),
      blues = [hex('#6d8994'), hex('#718d98'), hex('#6a8590')];
    const square = (c, x0, y0, b) => {
      c.rect(x0, y0, x0 + 6, y0 + 6, b);
      c.row(y0, x0, x0 + 6, blend(b, hex('#a9bfc6'), 0.3));
      c.col(x0, y0, y0 + 6, blend(b, hex('#a9bfc6'), 0.2));
      c.row(y0 + 6, x0 + 1, x0 + 6, blend(b, hex('#3f5660'), 0.25));
      c.col(x0 + 6, y0 + 1, y0 + 6, blend(b, hex('#3f5660'), 0.25));
      c.set(x0 + 1, y0 + 1, hex('#b4c6cb'));
      c.set(x0 + 2, y0 + 1, hex('#97aeb6'));
      c.set(x0 + 1, y0 + 2, hex('#97aeb6'));
    };
    room('bathroom', 'modern home bathroom', {
      wallWords: 'pale blue square glazed tiles white grout',
      wall: (c) => {
        fill(c, grout);
        [0, 1, 2, 3].forEach((i) => square(c, (i % 2) * 8, (i >> 1) * 8, blues[[0, 1, 2, 0][i]]));
      },
      lowWords: 'darker blue border tiles along the floor',
      low: (c) => {
        c.rect(0, 7, 15, 15, hex('#8f9895'));
        square(c, 0, 8, hex('#4d6874'));
        square(c, 8, 8, hex('#4a6470'));
        c.row(15, 0, 15, hex('#6f7875'));
      },
      floorWords: 'white hexagon tiles',
      floor: (c) => {
        /* centres on a hexagonal lattice that repeats every 16 pixels; a pixel belongs to the nearest one */
        const cs = [
          [3.5, 3.5, 0],
          [11.5, 3.5, 1],
          [-0.5, 11.5, 2],
          [7.5, 11.5, 3],
        ];
        const near = (x, y) => {
          let best = 0,
            bd = 1e9;
          cs.forEach(([cx, cy], k) => {
            for (const ox of [-16, 0, 16])
              for (const oy of [-16, 0, 16]) {
                const dx = x - cx - ox,
                  dy = y - cy - oy,
                  d = dx * dx + dy * dy * 0.8;
                if (d < bd) {
                  bd = d;
                  best = k;
                }
              }
          });
          return best;
        };
        const tones = [hex('#a9a79f'), hex('#b0aea6'), hex('#a3a199'), hex('#adaba2')],
          g = hex('#77766f');
        each(c, (x, y) => {
          const k = near(x, y);
          if (near((x + 1) & 15, y) !== k || near(x, (y + 1) & 15) !== k) return g;
          const up = near(x, (y + 15) & 15) !== k,
            left = near((x + 15) & 15, y) !== k;
          return up || left ? blend(tones[cs[k][2]], hex('#c4c2ba'), 0.4) : tones[cs[k][2]];
        });
      },
    });
  }

  /* ================= 4. bedroom: sage green limewash, beige loop carpet ================= */
  {
    const sage = [hex('#646e5c'), hex('#69735f'), hex('#6e7864'), hex('#747e69')];
    room('bedroom', 'modern home bedroom', {
      wallWords: 'sage green limewash cloudy paint',
      wall: (c) => {
        each(c, (x, y) => pick(sage, (cloud(x, y, 2.1) + 1) / 2));
        speck(c, hex('#7a836e'), 4, 31);
        speck(c, hex('#606a58'), 4, 32);
      },
      lowWords: 'thin oak skirting board',
      low: (c) => {
        c.row(12, 0, 15, hex('#5c6553'));
        c.row(13, 0, 15, hex('#9a7a54'));
        c.row(14, 0, 15, hex('#86683f'));
        c.row(15, 0, 15, hex('#6a5034'));
      },
      floorWords: 'pale bamboo boards straw coloured with nodes',
      floor: (c) => {
        const tones = [hex('#9b8a62'), hex('#a08f66'), hex('#96855e'), hex('#9e8c63')],
          joint = [10, 2, 14, 6],
          r = rnd(51);
        for (let row = 0; row < 4; row++) {
          const y0 = row * 4,
            a = tones[row],
            j = joint[row];
          c.rect(0, y0, 15, y0 + 2, a);
          c.row(y0 + 1, 0, 15, blend(a, hex('#b4a37a'), 0.18));
          c.row(y0 + 3, 0, 15, blend(a, hex('#4a3e28'), 0.4));
          /* the knuckles of the cane: a short dark tick with a light one beside it, here and there */
          for (let k = 0; k < 2; k++) {
            const nx = (j + 4 + k * 6 + Math.floor(r() * 2)) & 15,
              ny = y0 + (k % 2 ? 2 : 0);
            c.set(nx, ny, blend(a, hex('#5e4f32'), 0.5));
            c.set(nx, ny + 1, blend(a, hex('#5e4f32'), 0.3));
            c.set((nx + 1) & 15, ny, blend(a, hex('#c2b38a'), 0.35));
          }
          c.col(j, y0, y0 + 2, blend(a, hex('#4a3e28'), 0.45));
        }
      },
    });
  }

  /* ================= 5. hallway: greige paint over white panelling, herringbone oak ================= */
  {
    room('hallway', 'modern home hallway hall', {
      wallWords: 'greige painted plaster',
      wall: (c) => {
        each(c, (x, y) => (cloud(x, y, 3.3) > 0.5 ? hex('#8d867b') : cloud(x, y, 3.3) < -0.55 ? hex('#857e73') : hex('#898277')));
        speck(c, hex('#918a7f'), 5, 61);
        speck(c, hex('#817a6f'), 5, 62);
      },
      lowWords: 'white board and batten panelling with a rail',
      low: (c) => {
        c.row(3, 0, 15, hex('#c4c0b5'));
        c.row(4, 0, 15, hex('#aeaa9f'));
        c.row(5, 0, 15, hex('#8e8a81'));
        c.rect(0, 6, 15, 12, hex('#b0aca1'));
        c.row(6, 0, 15, hex('#9d998e'));
        for (const bx of [0, 8]) {
          c.col(bx, 6, 12, hex('#c0bcb1'));
          c.col(bx + 1, 6, 12, hex('#a8a499'));
          c.col(bx + 2, 7, 12, hex('#a29e93'));
        }
        c.row(13, 0, 15, hex('#c0bcb1'));
        c.row(14, 0, 15, hex('#b4b0a5'));
        c.row(15, 0, 15, hex('#8f8b82'));
      },
      floorWords: 'herringbone parquet honey oak blocks',
      floor: (c) => {
        const tones = [hex('#8f7048'), hex('#86683f'), hex('#957650'), hex('#7f6240')],
          joint = hex('#4f3b25');
        /* a block lying across (4 x 2) and one standing (2 x 4), repeated along (2, 2) and (4, -4): together they cover the floor once */
        for (let i = -8; i <= 8; i++)
          for (let j = -8; j <= 8; j++) {
            const ox = 2 * i + 4 * j,
              oy = 2 * i - 4 * j,
              t = tones[((ox & 15) * 3 + (oy & 15) * 5) % 4];
            for (let x = 0; x < 4; x++)
              for (let y = 0; y < 2; y++)
                c.set((ox + x) & 15, (oy + y) & 15, x === 3 ? blend(t, joint, 0.55) : y === 0 ? blend(t, hex('#a98a60'), 0.25) : t);
            const vx = ox - 4,
              vy = oy - 2,
              u = tones[((vx & 15) * 5 + (vy & 15) * 3 + 1) % 4];
            for (let x = 0; x < 2; x++)
              for (let y = 0; y < 4; y++)
                c.set((vx + x) & 15, (vy + y) & 15, y === 3 ? blend(u, joint, 0.55) : x === 0 ? blend(u, hex('#a98a60'), 0.2) : blend(u, joint, 0.1));
          }
      },
    });
  }

  /* ================= 6. nursery: pastel striped paper, cork ================= */
  {
    room('nursery', 'modern home nursery baby room', {
      wallWords: 'pastel striped wallpaper dusty pink and cream dotted pinstripe',
      wall: (c) => {
        each(c, (x, y) => {
          const u = x % 8;
          if (u < 4) return (x * 7 + y * 3) % 11 === 0 ? hex('#a68e8a') : hex('#a08884');
          if (u === 5) return y % 3 === 0 ? hex('#7f8c76') : hex('#aaa391');
          return (x * 5 + y * 7) % 13 === 0 ? hex('#b2ab99') : hex('#aaa391');
        });
      },
      lowWords: 'plain white skirting board',
      low: (c) => {
        c.row(12, 0, 15, hex('#bab6ab'));
        c.rect(0, 13, 15, 14, hex('#aaa69b'));
        c.row(15, 0, 15, hex('#8b877e'));
      },
      floorWords: 'cork warm brown granules soft',
      floor: (c) => {
        const r = rnd(66),
          g = [hex('#8b7150'), hex('#957b56'), hex('#826848'), hex('#9c8460'), hex('#8f7553')];
        each(c, () => g[Math.floor(r() * g.length)]);
        speck(c, hex('#6e5638'), 14, 67);
        speck(c, hex('#a88f68'), 8, 68);
        /* the faint join of two cork tiles */
        each(c, (x, y) => (x === 15 || y === 15 ? blend(c.get(x, y), hex('#5e4a30'), 0.3) : null));
      },
    });
  }

  /* ================= 7. teen room: dark blue paint, a lit strip above the skirting, dark terrazzo ================= */
  {
    const navy = [hex('#2c374e'), hex('#303b53'), hex('#343f58')];
    room('teen', 'modern home teen room teenager bedroom', {
      wallWords: 'dark navy blue painted',
      wall: (c) => {
        each(c, (x, y) => pick(navy, (cloud(x, y, 4.4) + 1) / 2));
        speck(c, hex('#384460'), 5, 71);
        speck(c, hex('#28324a'), 5, 72);
      },
      lowWords: 'black skirting with a glowing light strip on top',
      low: (c) => {
        for (let x = 0; x < 16; x++) {
          c.set(x, 9, blend(c.get(x, 9), hex('#6a6aa0'), 0.15));
          c.set(x, 10, blend(c.get(x, 10), hex('#6a6aa0'), 0.3));
          c.set(x, 11, blend(c.get(x, 11), hex('#7a78b4'), 0.5));
        }
        c.row(12, 0, 15, hex('#8e8ac2'));
        dots(c, hex('#a6a2d4'), [
          [2, 12],
          [6, 12],
          [10, 12],
          [14, 12],
        ]);
        c.row(13, 0, 15, hex('#2a2a32'));
        c.row(14, 0, 15, hex('#1c1c22'));
        c.row(15, 0, 15, hex('#141418'));
      },
      floorWords: 'dark terrazzo charcoal with stone chips',
      floor: (c) => {
        const r = rnd(73),
          chips = [hex('#56565a'), hex('#5e5e61'), hex('#6e6e6e'), hex('#4b6463'), hex('#7a7a76'), hex('#2e2e31')];
        each(c, (x, y) => (cloud(x, y, 5.1) > 0.4 ? hex('#3d3d41') : hex('#3a3a3e')));
        /* one chip in every 4 x 4 square, somewhere inside it, so they lie evenly */
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 4; i++) {
            const x = i * 4 + Math.floor(r() * 3),
              y = j * 4 + Math.floor(r() * 3),
              col = chips[Math.floor(r() * chips.length)];
            dots(
              c,
              col,
              r() < 0.5
                ? [
                    [x, y],
                    [x + 1, y],
                  ]
                : [
                    [x, y],
                    [x, y + 1],
                  ],
            );
            if (r() < 0.5) dots(c, chips[(i + j) % 3], [[x + 2, y + 2]]);
          }
      },
    });
  }

  /* ================= 8. home office: oak slats on black felt, dark grey vinyl planks laid on the slant ================= */
  {
    const slat = [hex('#9a8160'), hex('#957c5c'), hex('#9e8563'), hex('#92795a')];
    room('office', 'modern home office study', {
      wallWords: 'light oak wooden slat panelling on black felt',
      wall: (c) => {
        const r = rnd(81);
        each(c, (x, y) => {
          const u = x % 4,
            t = slat[x >> 2];
          return u === 3 ? hex('#1e1d1c') : u === 0 ? blend(t, hex('#b49c78'), 0.35) : u === 2 ? blend(t, hex('#5a4630'), 0.25) : t;
        });
        for (let k = 0; k < 6; k++) {
          const x = Math.floor(r() * 4) * 4 + 1,
            y = Math.floor(r() * 16),
            len = 2 + Math.floor(r() * 4);
          for (let i = 0; i < len; i++) c.set(x, (y + i) & 15, blend(c.get(x, (y + i) & 15), hex('#6e573c'), 0.3));
        }
      },
      lowWords: 'dark recessed plinth under the slats',
      low: (c) => {
        c.row(12, 0, 15, hex('#3a3835'));
        c.rect(0, 13, 15, 15, hex('#222120'));
        dots(c, hex('#2c2b29'), [
          [4, 14],
          [12, 14],
        ]);
      },
      floorWords: 'dark grey vinyl planks laid diagonally',
      floor: (c) => {
        const tones = [hex('#4c4d51'), hex('#45464a'), hex('#515256'), hex('#48494d')],
          joints = [3, 11, 7, 15],
          r = rnd(83);
        each(c, (x, y) => {
          const d = (x + y) & 15,
            p = d >> 2,
            along = (x - y + 32) & 15;
          if (d % 4 === 3) return hex('#2f3033');
          if (along === joints[p] || along === (joints[p] + 1) % 16) return hex('#333437');
          return d % 4 === 0 ? blend(tones[p], hex('#66676b'), 0.4) : tones[p];
        });
        for (let k = 0; k < 8; k++) {
          const x = Math.floor(r() * 16),
            y = Math.floor(r() * 16);
          if (((x + y) & 15) % 4 === 1)
            dots(c, hex('#525357'), [
              [x, y],
              [x + 1, y - 1],
            ]);
        }
      },
    });
  }

  /* ================= 9. laundry room: pegboard over white paint, black and white vinyl on the diagonal ================= */
  {
    room('laundry', 'modern home laundry utility room', {
      wallWords: 'pegboard brown hardboard with holes',
      wall: (c) => {
        each(c, (x, y) => (x % 4 === 1 && y % 4 === 1 ? hex('#3c3228') : x % 4 === 2 && y % 4 === 2 ? hex('#867259') : hex('#7d6a52')));
        speck(c, hex('#76634c'), 8, 91);
      },
      lowWords: 'white paint below a batten and grey vinyl skirting',
      low: (c) => {
        c.row(2, 0, 15, hex('#8e7a5c'));
        c.row(3, 0, 15, hex('#5c4c38'));
        c.rect(0, 4, 15, 12, hex('#aeaba3'));
        speck(c, hex('#b6b3ab'), 5, 92, 0, 4, 15, 12);
        speck(c, hex('#a6a39b'), 5, 93, 0, 5, 15, 12);
        c.row(4, 0, 15, hex('#97948c'));
        c.row(13, 0, 15, hex('#82837f'));
        c.row(14, 0, 15, hex('#6f706c'));
        c.row(15, 0, 15, hex('#5a5b58'));
      },
      floorWords: 'black and white vinyl laid on the diagonal diamonds',
      floor: (c) => {
        each(c, (x, y) => {
          const u = (x + y + 1) & 31,
            v = (x - y + 32) & 31,
            dark = ((u >> 4) + (v >> 4)) % 2;
          return dark ? hex('#2e2e31') : hex('#a7a59d');
        });
        speck(c, hex('#38383b'), 5, 94);
        speck(c, hex('#b0aea6'), 4, 95);
        speck(c, hex('#9d9b93'), 5, 96);
      },
    });
  }

  /* ================= 10. garage: painted concrete blocks, bare concrete ================= */
  {
    const blocks = (c, face, joint, seed) => {
      fill(c, face);
      c.row(7, 0, 15, joint);
      c.row(15, 0, 15, joint);
      c.col(15, 0, 6, joint);
      c.col(7, 8, 14, joint);
      c.row(0, 0, 14, blend(face, hex('#c0c0ba'), 0.2));
      c.row(8, 0, 15, blend(face, hex('#c0c0ba'), 0.2));
      c.set(7, 8, joint);
      speck(c, blend(face, hex('#000000'), 0.1), 12, seed);
      speck(c, blend(face, hex('#ffffff'), 0.08), 8, seed + 1);
    };
    room('garage', 'modern home garage workshop', {
      wallWords: 'painted concrete blocks pale grey',
      wall: (c) => blocks(c, hex('#9a9a94'), hex('#7a7a75'), 101),
      lowWords: 'lower part painted dark grey green',
      low: (c) => {
        blocks(c, hex('#5d625c'), hex('#474b46'), 103);
        c.rect(0, 0, 14, 2, hex('#9a9a94'));
        c.row(0, 0, 14, blend(hex('#9a9a94'), hex('#c0c0ba'), 0.2));
        c.col(15, 0, 2, hex('#7a7a75'));
        c.row(3, 0, 14, hex('#535852'));
        dots(c, hex('#6b706a'), [
          [4, 14],
          [11, 13],
          [2, 12],
        ]);
      },
      floorWords: 'rough bare concrete slab grey',
      floor: (c) => {
        each(c, (x, y) => {
          const v = cloud(x, y, 6.2);
          return v > 0.45 ? hex('#6f6e69') : v < -0.45 ? hex('#64635e') : hex('#6a6964');
        });
        speck(c, hex('#56554f'), 16, 104);
        speck(c, hex('#7a7974'), 10, 105);
        /* a hairline crack */
        dots(c, hex('#4e4d48'), [
          [3, 9],
          [4, 9],
          [5, 10],
          [6, 10],
          [7, 11],
        ]);
      },
    });
  }

  /* ================= 11. dining room: dark trellis paper, dark walnut boards of mixed widths ================= */
  {
    room('dining', 'modern home dining room', {
      wallWords: 'dark teal wallpaper fine gold trellis lattice with a dot in each diamond',
      wall: (c) => {
        each(c, (x, y) => {
          const a = (x + y) & 7,
            b = (x - y + 32) & 7;
          if (a === 0 && b === 0) return hex('#968652');
          if (a === 0 || b === 0) return hex('#76683f');
          if (a === 4 && b === 4) return hex('#8a7a4c');
          return (x * 3 + y * 5) % 9 === 0 ? hex('#29403f') : hex('#24383a');
        });
      },
      lowWords: 'tall dark walnut skirting',
      low: (c) => {
        c.row(11, 0, 15, hex('#6a4c36'));
        c.row(12, 0, 15, hex('#4e3828'));
        c.rect(0, 13, 15, 14, hex('#3e2c1f'));
        c.row(15, 0, 15, hex('#2c1f16'));
      },
      floorWords: 'dark walnut boards of mixed widths with knots',
      floor: (c) => {
        const boards = [
            [0, 1, hex('#4e3626'), 6],
            [3, 6, hex('#553b29'), 13],
            [8, 10, hex('#4a3324'), 2],
            [12, 14, hex('#5a3f2c'), 9],
          ],
          gap = hex('#2a1d14'),
          r = rnd(111);
        fill(c, gap);
        for (const [y0, y1, t, j] of boards) {
          c.rect(0, y0, 15, y1, t);
          c.row(y0, 0, 15, blend(t, hex('#7a5a40'), 0.2));
          for (let k = 0; k < 3; k++) {
            const gy = y0 + Math.floor(r() * (y1 - y0 + 1)),
              gx = Math.floor(r() * 16),
              len = 4 + Math.floor(r() * 7);
            for (let i = 0; i < len; i++) c.set((gx + i) & 15, gy, blend(t, k === 2 ? hex('#7a5a40') : hex('#2e2018'), 0.3));
          }
          c.col(j, y0, y1, blend(t, gap, 0.6));
        }
        /* a knot in the widest board */
        dots(c, hex('#33241a'), [
          [9, 4],
          [10, 4],
          [9, 5],
        ]);
        dots(c, hex('#6a4c36'), [
          [8, 4],
          [11, 5],
        ]);
      },
    });
  }

  /* ================= 12. scandinavian: white-painted brick, whitewashed pine ================= */
  {
    room('scandi', 'modern home scandinavian nordic room', {
      wallWords: 'white painted long bricks rough matte',
      wall: (c) => {
        const r = rnd(121),
          mortar = hex('#8b887f');
        fill(c, mortar);
        for (let k = 0; k < 4; k++) {
          const x0 = (k % 2) * 8,
            y0 = k * 4,
            t = [hex('#b1aea5'), hex('#adaaa1'), hex('#b4b1a8'), hex('#afaca3')][k];
          for (let i = 0; i < 15; i++) for (let j = 0; j < 3; j++) c.set((x0 + i) & 15, y0 + j, j === 2 ? blend(t, mortar, 0.3) : t);
          /* where the paint is thin the brick shows through */
          for (let n = 0; n < 3; n++) c.set((x0 + 1 + Math.floor(r() * 13)) & 15, y0 + Math.floor(r() * 2), hex('#a29d94'));
          c.set((x0 + 2 + Math.floor(r() * 10)) & 15, y0, hex('#bcb9b0'));
        }
      },
      lowWords: 'white skirting board on painted brick',
      low: (c) => {
        c.row(12, 0, 15, hex('#c1beb5'));
        c.rect(0, 13, 15, 14, hex('#b2afa6'));
        c.row(15, 0, 15, hex('#8e8b84'));
      },
      floorWords: 'whitewashed pine wide boards knots',
      floor: (c) => {
        const r = rnd(123),
          boards = [
            [0, hex('#a59a86'), 11, [4, 3]],
            [8, hex('#a0957f'), 3, [12, 11]],
          ];
        fill(c, hex('#7d7362'));
        for (const [y0, t, j, [kx, ky]] of boards) {
          c.rect(0, y0, 15, y0 + 6, t);
          c.row(y0, 0, 15, blend(t, hex('#bcb3a0'), 0.3));
          for (let k = 0; k < 4; k++) {
            const gy = y0 + 1 + Math.floor(r() * 5),
              gx = Math.floor(r() * 16),
              len = 5 + Math.floor(r() * 8);
            for (let i = 0; i < len; i++) c.set((gx + i) & 15, gy, blend(t, hex('#83785f'), 0.28));
          }
          c.col(j, y0, y0 + 6, hex('#857a66'));
          dots(c, hex('#7a6c55'), [
            [kx, y0 + ky - 1],
            [kx + 1, y0 + ky - 1],
          ]);
          dots(c, hex('#8e826d'), [
            [kx - 1, y0 + ky - 1],
            [kx + 2, y0 + ky - 1],
            [kx, y0 + ky],
            [kx + 1, y0 + ky],
          ]);
        }
      },
    });
  }

  /* ================= 13. loft: bare red brick, polished concrete ================= */
  {
    room('loft', 'modern home loft industrial flat', {
      wallWords: 'bare red brick of many shades',
      wall: (c) => {
        const r = rnd(131),
          mortar = hex('#6d625a'),
          reds = [hex('#7a3e2e'), hex('#8a4a34'), hex('#6c3628'), hex('#94573c'), hex('#5a2e24'), hex('#80432f')];
        fill(c, mortar);
        for (let k = 0; k < 4; k++)
          for (let b = 0; b < 2; b++) {
            const x0 = (k % 2) * 4 + b * 8,
              y0 = k * 4,
              t = reds[Math.floor(r() * reds.length)];
            for (let i = 0; i < 7; i++)
              for (let j = 0; j < 3; j++)
                c.set((x0 + i) & 15, y0 + j, j === 0 ? blend(t, hex('#b07a5a'), 0.2) : j === 2 ? blend(t, hex('#2e1a14'), 0.2) : t);
            for (let n = 0; n < 3; n++)
              c.set((x0 + Math.floor(r() * 7)) & 15, y0 + Math.floor(r() * 3), blend(t, n ? hex('#2e1a14') : hex('#c49070'), 0.3));
          }
        dots(c, hex('#7e746b'), [
          [3, 3],
          [12, 11],
          [9, 7],
        ]);
      },
      lowWords: 'brick down to a black steel edge',
      low: (c) => {
        c.row(13, 0, 15, hex('#4a4a4e'));
        c.row(14, 0, 15, hex('#2e2e31'));
        c.row(15, 0, 15, hex('#222224'));
        dots(c, hex('#5e5e62'), [
          [5, 13],
          [13, 13],
        ]);
      },
      floorWords: 'polished concrete pale smooth sheen',
      floor: (c) => {
        each(c, (x, y) => {
          const v = cloud(x, y, 7.7);
          return v > 0.5 ? hex('#8d8a83') : v < -0.5 ? hex('#837f78') : hex('#88857e');
        });
        /* soft light lying on the polish */
        each(c, (x, y) => (cloud(y, x, 2.9) > 0.62 ? blend(c.get(x, y), hex('#a4a199'), 0.35) : null));
        speck(c, hex('#7a766f'), 7, 133);
        speck(c, hex('#96938b'), 6, 134);
      },
    });
  }

  /* ================= 14. shower room: dark grey large tiles, slate ================= */
  {
    room('shower', 'modern home shower room wet room', {
      wallWords: 'dark grey large format porcelain tiles',
      wall: (c) => {
        const grout = hex('#2c2d2f');
        [
          [0, hex('#45474a'), 15],
          [8, hex('#4a4c4f'), 7],
        ].forEach(([y0, t, jx]) => {
          c.rect(0, y0, 15, y0 + 6, t);
          c.row(y0 + 7, 0, 15, grout);
          c.col(jx, y0, y0 + 6, grout);
          c.row(y0, 0, 15, blend(t, hex('#6a6c70'), 0.3));
          for (let x = 0; x < 16; x++) if ((x * 5 + y0) % 7 === 0) c.col(x, y0 + 1, y0 + 4, blend(t, hex('#55575b'), 0.5));
        });
        dots(c, hex('#5c5e62'), [
          [2, 1],
          [3, 1],
          [10, 9],
          [11, 9],
        ]);
      },
      lowWords: 'steel trim along the floor',
      low: (c) => {
        c.row(13, 0, 15, hex('#9a9da0'));
        c.row(14, 0, 15, hex('#6e7174'));
        c.row(15, 0, 15, hex('#38393c'));
      },
      floorWords: 'slate tiles blue grey of mixed sizes riven',
      floor: (c) => {
        const r = rnd(141),
          grout = hex('#2f3236');
        fill(c, grout);
        [
          [0, 0, 6, 6, hex('#4b5157')],
          [8, 0, 14, 2, hex('#565249')],
          [8, 4, 14, 6, hex('#474d4f')],
          [0, 8, 2, 14, hex('#52565a')],
          [4, 8, 14, 14, hex('#4e5452')],
        ].forEach(([x0, y0, x1, y1, t]) => {
          c.rect(x0, y0, x1, y1, t);
          for (let y = y0; y <= y1; y++)
            for (let k = 0; k < 2; k++) {
              const gx = x0 + Math.floor(r() * (x1 - x0 + 1)),
                len = 2 + Math.floor(r() * 3);
              for (let i = 0; i < len && gx + i <= x1; i++) c.set(gx + i, y, blend(t, k ? hex('#6a7076') : hex('#383c40'), 0.35));
            }
        });
        dots(c, hex('#6a5a48'), [
          [3, 2],
          [11, 12],
          [9, 5],
        ]);
      },
    });
  }

  /* ================= 15. playroom: mint paint with a coloured band, foam play mats ================= */
  {
    const mint = hex('#7f9a8e');
    room('playroom', 'modern home playroom kids', {
      wallWords: 'mint green painted',
      wall: (c) => {
        each(c, (x, y) => (cloud(x, y, 8.3) > 0.5 ? hex('#839e92') : cloud(x, y, 8.3) < -0.5 ? hex('#7b968a') : mint));
        speck(c, hex('#88a397'), 4, 151);
      },
      lowWords: 'band of coral mustard and teal stripes and a white skirting',
      low: (c) => {
        c.rect(0, 3, 15, 4, hex('#a0675a'));
        c.rect(0, 5, 15, 6, hex('#a68f4a'));
        c.rect(0, 7, 15, 8, hex('#4f7f80'));
        c.row(13, 0, 15, hex('#bab6ab'));
        c.row(14, 0, 15, hex('#aaa69b'));
        c.row(15, 0, 15, hex('#8b877e'));
      },
      floorWords: 'soft foam play mats interlocking blue sage mustard',
      floor: (c) => {
        const mats = [hex('#55708a'), hex('#6f8a6a'), hex('#a08a4c'), hex('#5b7690')];
        /* which mat a pixel lies on: its square, with the seams stepping two pixels in and out along their length */
        const mat = (x, y) => {
          x &= 15;
          y &= 15;
          const tooth = (n) => ((n >> 1) % 2 ? 1 : 0);
          const i = ((x + tooth(y)) >> 3) & 1,
            j = ((y + tooth(x)) >> 3) & 1;
          return j * 2 + i;
        };
        each(c, (x, y) => {
          const m = mat(x, y),
            t = mats[m];
          if (mat(x + 1, y) !== m || mat(x, y + 1) !== m) return blend(t, hex('#20242a'), 0.35);
          return (x + y) % 2 ? blend(t, hex('#ffffff'), 0.04) : t;
        });
      },
    });
  }

  /* ================= 16. sunroom: white shiplap boards, terracotta octagons with small dark tiles ================= */
  {
    room('sunroom', 'modern home sunroom conservatory garden room', {
      wallWords: 'white painted shiplap wooden cladding horizontal boards',
      wall: (c) => {
        const joint = [3, 11, 7, 15];
        for (let row = 0; row < 4; row++) {
          const y0 = row * 4;
          c.row(y0, 0, 15, hex('#bab7ae'));
          c.rect(0, y0 + 1, 15, y0 + 2, hex('#afaca3'));
          c.row(y0 + 3, 0, 15, hex('#7f7c75'));
          c.col(joint[row], y0, y0 + 2, hex('#97948c'));
        }
        speck(c, hex('#b5b2a9'), 6, 161);
      },
      lowWords: 'white skirting at the foot of the boards',
      low: (c) => {
        c.row(12, 0, 15, hex('#8a877f'));
        c.row(13, 0, 15, hex('#c3c0b7'));
        c.row(14, 0, 15, hex('#b2afa6'));
        c.row(15, 0, 15, hex('#8e8b84'));
      },
      floorWords: 'terracotta octagon tiles with small dark diamond insets',
      floor: (c) => {
        const tones = [hex('#8e5a3e'), hex('#966040'), hex('#87543a'), hex('#9a6646')],
          grout = hex('#5e4a3c'),
          inset = hex('#3c4648');
        each(c, (x, y) => {
          /* how far (counted along the rows and columns) from the nearest corner where four tiles meet */
          const cx = ((x + 4) & 7) - 3.5,
            cy = ((y + 4) & 7) - 3.5,
            d = Math.abs(cx) + Math.abs(cy);
          if (d <= 2) return d < 1.5 ? blend(inset, hex('#6a7476'), 0.25) : inset;
          if (d <= 3) return grout;
          if ((x & 7) === 7 || (y & 7) === 7) return grout;
          const t = tones[((x >> 3) + (y >> 3) * 2) % 4];
          return (x * 7 + y * 13) % 17 === 0 ? blend(t, hex('#5a3424'), 0.3) : (x & 7) + (y & 7) < 5 ? blend(t, hex('#b07a58'), 0.18) : t;
        });
      },
    });
  }

  /* ================= 17. basement den: seventies wood panelling, seventies mosaic vinyl ================= */
  {
    room('den', 'modern home basement den rec room seventies', {
      wallWords: 'seventies dark wood panelling with grooves',
      wall: (c) => {
        const r = rnd(171),
          grooves = [0, 5, 9, 14];
        each(c, (x) => [hex('#5c4430'), hex('#58412d'), hex('#604733')][(x * 7) % 3]);
        for (let k = 0; k < 10; k++) {
          const x = Math.floor(r() * 16),
            y = Math.floor(r() * 16),
            len = 3 + Math.floor(r() * 6);
          for (let i = 0; i < len; i++) c.set(x, (y + i) & 15, k % 3 ? hex('#4e3826') : hex('#6a4f38'));
        }
        for (const g of grooves) {
          c.col(g, 0, 15, hex('#2e2218'));
          c.col((g + 1) & 15, 0, 15, hex('#6d5038'));
        }
        dots(c, hex('#7a5c42'), [
          [3, 4],
          [3, 5],
          [11, 11],
          [11, 12],
        ]);
      },
      lowWords: 'dark brown skirting',
      low: (c) => {
        c.row(13, 0, 15, hex('#4e3a2a'));
        c.row(14, 0, 15, hex('#3a2a1e'));
        c.row(15, 0, 15, hex('#2a1e15'));
      },
      floorWords: 'seventies vinyl small mosaic squares gold orange olive brown',
      floor: (c) => {
        const r = rnd(173),
          cols = [hex('#a08440'), hex('#9a5e34'), hex('#6a6a3a'), hex('#5e4430'), hex('#a09a80'), hex('#8a7038')];
        fill(c, hex('#3e3a30'));
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 4; i++) {
            const t = cols[Math.floor(r() * cols.length)];
            c.rect(i * 4, j * 4, i * 4 + 2, j * 4 + 2, t);
            c.set(i * 4, j * 4, blend(t, hex('#ffffff'), 0.15));
            c.set(i * 4 + 2, j * 4 + 2, blend(t, hex('#000000'), 0.15));
          }
      },
    });
  }

  /* ================= 18. entrance: narrow painted boards, flagstones ================= */
  {
    room('entrance', 'modern home entrance porch boot room', {
      wallWords: 'narrow tongue and groove boards painted deep green',
      wall: (c) => {
        each(c, (x, y) => {
          const u = x % 4;
          const t = u === 0 ? hex('#2a3a32') : u === 1 ? hex('#4f6858') : u === 2 ? hex('#475f50') : hex('#42594a');
          return (x * 5 + y * 11) % 23 === 0 && u ? blend(t, hex('#5a7464'), 0.4) : t;
        });
      },
      lowWords: 'green painted skirting',
      low: (c) => {
        c.row(12, 0, 15, hex('#5a7464'));
        c.rect(0, 13, 15, 14, hex('#3f5446'));
        c.row(15, 0, 15, hex('#2c3a31'));
      },
      floorWords: 'irregular stone flagstones grey brown',
      floor: (c) => {
        const pts = [
            [2, 3, hex('#6a665c')],
            [10, 2, hex('#5f5c54')],
            [6, 9, hex('#72695a')],
            [14, 10, hex('#66645e')],
            [1, 13, hex('#5a5850')],
            [10, 15, hex('#6e6a60')],
          ],
          near = (x, y) => {
            let best = 0,
              bd = 1e9;
            pts.forEach(([px, py], k) => {
              for (const ox of [-16, 0, 16])
                for (const oy of [-16, 0, 16]) {
                  const d = (x - px - ox) ** 2 + (y - py - oy) ** 2;
                  if (d < bd) {
                    bd = d;
                    best = k;
                  }
                }
            });
            return best;
          };
        each(c, (x, y) => {
          const k = near(x, y);
          if (near((x + 1) & 15, y) !== k || near(x, (y + 1) & 15) !== k) return hex('#3c3a35');
          const t = pts[k][2];
          return near(x, (y + 15) & 15) !== k ? blend(t, hex('#8a867c'), 0.3) : (x * 3 + y * 7) % 11 === 0 ? blend(t, hex('#3c3a35'), 0.3) : t;
        });
      },
    });
  }

  /* ================= 19. guest toilet: plaster over green tiles, patterned cement tiles ================= */
  {
    room('wc', 'modern home guest toilet cloakroom wc', {
      wallWords: 'warm pale plaster',
      wall: (c) => {
        each(c, (x, y) => (cloud(x, y, 9.4) > 0.5 ? hex('#a49886') : hex('#a09482')));
        speck(c, hex('#aa9e8c'), 5, 191);
        speck(c, hex('#978b7a'), 5, 192);
      },
      lowWords: 'half height green glazed tiles with a rounded top edge',
      low: (c) => {
        const r = rnd(193),
          greens = [hex('#3f6e55'), hex('#457a5e'), hex('#3a664f'), hex('#4a7f63'), hex('#36604a')];
        c.row(2, 0, 15, hex('#5a8a6e'));
        c.row(3, 0, 15, hex('#2e5040'));
        c.rect(0, 4, 15, 15, hex('#8a9188'));
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 4; i++) {
            const t = greens[Math.floor(r() * greens.length)];
            c.rect(i * 4, 4 + j * 4, i * 4 + 2, 6 + j * 4, t);
            c.set(i * 4, 4 + j * 4, blend(t, hex('#b8d4c0'), 0.4));
            c.set(i * 4 + 2, 6 + j * 4, blend(t, hex('#1a3024'), 0.3));
          }
      },
      floorWords: 'patterned cement tiles blue and terracotta diamonds on cream',
      floor: (c) => {
        each(c, (x, y) => {
          const u = (x & 7) - 3.5,
            v = (y & 7) - 3.5,
            d = Math.abs(u) + Math.abs(v);
          if (d <= 3) return hex('#3e5260');
          if (d >= 5.5) return hex('#8e5e42');
          return hex('#a8a290');
        });
      },
    });
  }

  /* ================= 20. walk-in wardrobe: grasscloth paper, pale grey boards running into the room ================= */
  {
    room('wardrobe', 'modern home walk in wardrobe dressing room closet', {
      wallWords: 'grasscloth wallpaper woven fibres taupe',
      wall: (c) => {
        const r = rnd(201),
          tones = [hex('#8e8572'), hex('#958c78'), hex('#898069'), hex('#9a917d')];
        for (let y = 0; y < 16; y++) {
          let x = Math.floor(r() * 16);
          for (let n = 0; n < 16;) {
            const len = 2 + Math.floor(r() * 6),
              t = tones[Math.floor(r() * tones.length)];
            for (let i = 0; i < len && n < 16; i++, n++) c.set((x + i) & 15, y, t);
            x += len;
          }
        }
      },
      lowWords: 'pale skirting board',
      low: (c) => {
        c.row(12, 0, 15, hex('#b5b1a6'));
        c.rect(0, 13, 15, 14, hex('#a5a196'));
        c.row(15, 0, 15, hex('#86827a'));
      },
      floorWords: 'pale grey wooden boards running into the room',
      floor: (c) => {
        const tones = [hex('#9a9893'), hex('#a09e99'), hex('#96948f'), hex('#9d9b96')],
          joint = [2, 10, 6, 14],
          r = rnd(203);
        for (let b = 0; b < 4; b++) {
          const x0 = b * 4,
            t = tones[b];
          c.rect(x0, 0, x0 + 2, 15, t);
          c.col(x0, 0, 15, blend(t, hex('#b4b2ad'), 0.3));
          c.col(x0 + 3, 0, 15, hex('#73726e'));
          c.row(joint[b], x0, x0 + 2, hex('#7d7c78'));
          for (let k = 0; k < 2; k++) {
            const gx = x0 + 1 + Math.floor(r() * 2),
              gy = Math.floor(r() * 16),
              len = 4 + Math.floor(r() * 6);
            for (let i = 0; i < len; i++) if (((gy + i) & 15) !== joint[b]) c.set(gx, (gy + i) & 15, blend(t, hex('#7f7d78'), 0.25));
          }
        }
      },
    });
  }

  return out;
};
