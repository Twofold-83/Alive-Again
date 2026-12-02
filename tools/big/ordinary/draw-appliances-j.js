/* Ordinary: appliances, part j — tape machines (a portable cassette recorder, a personal player, a reel-to-reel),
 * a home organ, two televisions, a video recorder, a home computer, the hall (a slim telephone, a door chime), a
 * slimming machine, and the garden (a hover mower, a hedge trimmer, a fly killer).
 * Cabinets are shapes; the small things are pixel art in text. "Used" is switched on: lit, playing, ringing.
 * Light and sound are soft pixels put on after the outline (see `pic`), so they do not turn into dark blobs. */
module.exports = (kit, add, H) => {
  const { C, hex, mix, blend } = kit;
  const { P, D, L, dots, art, face, panel } = H;
  const WALN = hex('#5b4130'),
    CREAM = hex('#cdc4a6'), // old enamel, cream plastic
    SILVER = hex('#a4a6a8'),
    SILVERL = hex('#c0c2c2'),
    GREY = hex('#7c7d82'),
    DGREY = hex('#55565c'),
    BLACKP = hex('#26242c'),
    BLACKL = hex('#4a4856'), // black plastic catching the light
    GLASS = hex('#2c3238'), // a little window, a screen switched off
    RED = hex('#a8423a'),
    PALE = hex('#f4f0d8'), // the hottest light
    SOUND = hex('#b8b4a8'), // a line of sound
    TVBLUE = hex('#8fb4c4'),
    COLD = hex('#6f8c9c'); // the light a television throws

  /* ---------- how a picture is put together ---------- */
  /** Draw with every coordinate moved by dx, dy (room to the left of and above the base picture). */
  const at = (c, dx, dy, fn) => {
    if (!dx && !dy) return fn();
    const { set, get, clear } = c;
    c.set = (x, y, col) => set(Math.round(x) + dx, Math.round(y) + dy, col);
    c.get = (x, y) => get(Math.round(x) + dx, Math.round(y) + dy);
    c.clear = (x, y) => clear(Math.round(x) + dx, Math.round(y) + dy);
    try {
      return fn();
    } finally {
      Object.assign(c, { set, get, clear });
    }
  };
  /**
   * One picture and its used state: body(c, on) draws the thing in the base picture's coordinates; when used, the
   * canvas has room [left, top] around it (us / sus say how large it is), the thing is shaded and outlined, and
   * soft(c) then adds light and sound on the empty pixels only.
   */
  const pic =
    ([l, t], body, soft) =>
    (c, used) => {
      if (!used) return body(c, false);
      at(c, l, t, () => body(c, true));
      c.shade();
      c.outline();
      if (soft) at(c, l, t, () => soft(c));
      return false;
    };
  /** Specks of light, haze or sound on the empty pixels among x, y, x, y, … */
  const air = (c, col, pts) => {
    for (let i = 0; i < pts.length; i += 2) if (!c.get(pts[i], pts[i + 1])) c.set(pts[i], pts[i + 1], col);
  };
  /** Sound coming out to the left (dir -1) or right (dir 1) of x, y: one small arc, or two (n = 2). */
  const snd = (c, x, y, dir = 1, n = 1, col = SOUND) => {
    air(c, col, [x, y - 1, x + dir, y, x, y + 1]);
    if (n > 1) air(c, mix(col, 0.8), [x + 2 * dir, y - 2, x + 3 * dir, y - 1, x + 3 * dir, y, x + 3 * dir, y + 1, x + 2 * dir, y + 2]);
  };
  /** Light thrown round the box x0..x1, y0..y1: a half-tone r pixels deep, thinning at its edge. */
  const halo = (c, x0, y0, x1, y1, r, col, only = () => true) => {
    for (let y = y0 - r; y <= y1 + r; y++)
      for (let x = x0 - r; x <= x1 + r; x++) {
        const d = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(y0 - y, 0, y - y1));
        if (d < 1.5 || d > r + 0.3 || c.get(x, y) || !only(x, y)) continue;
        if (d <= r - 1 ? (x + y) % 2 === 0 : (x + y) % 4 === 0) c.set(x, y, d <= r - 1 ? col : mix(col, 0.8));
      }
  };

  /* ---------- tape machines ---------- */
  {
    const pal = (on) => ({
      k: hex('#33313b'),
      K: hex('#5a5865'),
      d: hex('#232129'),
      w: hex('#4a5258'), // the cassette window
      H: on ? PALE : hex('#b8b29c'), // a reel's hub
      h: hex('#8a8478'),
      g: hex('#807e88'), // the speaker grille
      G: hex('#3d3b45'),
      s: SILVERL, // piano keys
      S: hex('#8e9094'),
      R: on ? hex('#5e2420') : RED, // the red key: down when recording
      l: on ? P.LEDR : mix(P.LEDR, 0.4),
      o: hex('#4c4a58'), // the microphone's cord
      m: hex('#6c6c78'),
      M: SILVER,
    });
    add('cassette-recorder-portable', {
      w: 14,
      f: (c, on) =>
        art(
          c,
          1,
          1,
          on ? ['KKKKKKKKK', 'whwHwkgGg', 'kkkkkklkk..M', 'sSsSsRkkkoom'] : ['KKKKKKKKK', 'wHwHwkgGg', 'kkkkkklkk', 'sSsSsRkkkomM'],
          pal(on),
        ),
      s: pic([2, 0], (c, on) => {
        art(c, 1, 1, ['...KKK', '.KKkkk', 'Klkkkk', on ? 'Rkkkkd' : 'skkkkd'], pal(on));
        if (on) art(c, -1, 3, ['M.', 'mo'], pal(on)); // the microphone stood up in front
      }),
      sw: 8,
      sus: [10, 6],
    });
  }
  {
    const pal = (on) => ({
      s: SILVER,
      S: SILVERL,
      w: GLASS,
      W: on ? PALE : hex('#6a6860'), // a reel in the window
      l: on ? P.LEDR : SILVER,
      b: hex('#4a6690'), // blue plastic
      B: hex('#39507a'),
      d: hex('#2c3e60'),
      k: hex('#3a3840'), // buttons along the edge
      n: hex('#77757f'), // the headband
      N: hex('#9a98a0'),
      c: hex('#4c4a58'), // the wire
      f: hex('#b07a48'), // orange foam
      F: hex('#8f6038'),
    });
    add('cassette-walkman', {
      w: 7,
      h: 7,
      f: pic(
        [0, 0],
        (c, on) =>
          on
            ? art(c, 1, 2, ['sSs......', 'Wwl..nNNn', 'bbB..n..n', 'bbdccf..f'], pal(on))
            : art(c, 1, 1, ['nNNNn', 'nsSsn', 'fWwsf', 'fbbBf', '.bbd.'], pal(on)),
        (c) => {
          snd(c, 11, 4, 1, 1); // a tinny leak of music from the foam
          air(c, SOUND, [5, 0, 7, 1, 10, 0]);
        },
      ),
      us: [14, 7],
      s: pic(
        [0, 0],
        (c, on) => (on ? art(c, 1, 2, ['Ss...', 'ls.n.', 'kb.n.', 'bBcf.'], pal(on)) : art(c, 1, 1, ['nN', 'Ss', 'fF', 'kb', 'bB'], pal(on))),
        (c) => {
          snd(c, 6, 4, 1, 1);
          air(c, SOUND, [5, 0]);
        },
      ),
      sw: 4,
      sus: [9, 7],
    });
  }
  {
    const pal = (on) => ({
      t: hex('#70452c'), // brown tape
      T: hex('#8f6040'),
      s: hex('#b4b6b8'), // a spool's spokes
      h: hex('#4a4a55'),
      e: hex('#9ea0a4'), // the take-up spool, nearly empty
      c: CREAM,
      g: on ? hex('#86d090') : hex('#3a5a40'), // the magic eye
      v: on ? hex('#a8b890') : CREAM, // its light on the deck
      G: GREY,
      D: DGREY,
      w: hex('#d8d0b4'), // piano keys
      W: hex('#a9a28a'),
      p: on ? hex('#8a846e') : hex('#d8d0b4'), // the play key, down
      r: RED,
      H: hex('#3a3840'), // the heads
      d: hex('#3a3840'),
      b: C.brass,
    });
    add('reel-to-reel-recorder', {
      f: pic(
        [5, 0],
        (c, on) =>
          art(
            c,
            1,
            1,
            on
              ? ['.ttt...eee.', 'tststgetete', 'tthttveehee', 'tststcetete', 'ctttTHTeeec', 'GwpwWwrWGdG', 'DGGGGbGGGGD']
              : ['.ttt...eee.', 'ttsttgeetee', 'tshstcethte', 'ttsttceetee', 'ctttHHHeeec', 'GwWwWwrWGdG', 'DGGGGbGGGGD'],
            pal(on),
          ),
        (c) => {
          snd(c, -2, 5, -1, 2);
          snd(c, 14, 5, 1, 2);
        },
      ),
      us: [23, 9],
      s: pic(
        [4, 0],
        (c, on) =>
          art(
            c,
            1,
            1,
            on
              ? ['..tTt..', 'GTtTtTG', 'GtThTtG', 'GTtTtTG', 'gctTtcG', 'wGGGGGG', 'DGGGGGD']
              : ['..ttt..', 'GttsttG', 'GtshstG', 'GttsttG', 'gctttcG', 'wGGGGGG', 'DGGGGGD'],
            pal(on),
          ),
        (c) => snd(c, -2, 4, -1, 2),
      ),
      sw: 9,
      sus: [13, 9],
    });
  }

  /* ---------- an organ ---------- */
  {
    const IVORY = hex('#d2caa8'),
      JET = hex('#2a2228'),
      CLOTH = hex('#6e6248'),
      STICK = hex('#a8855c'),
      TABS = [RED, CREAM, hex('#c8a848'), CREAM, hex('#5f8a5a'), hex('#4a6690'), CREAM, RED];
    add('electric-organ-home', {
      f: pic(
        [5, 3],
        (c, on) => {
          /* the music rest and its strip lamp */
          c.rect(7, 2, 14, 3, D(WALN));
          c.rect(8, 2, 13, 3, on ? hex('#f0e6c0') : C.paper);
          dots(c, on ? hex('#8a8068') : hex('#7c7462'), [9, 2, 11, 2, 12, 2, 9, 3, 10, 3, 12, 3]);
          c.row(1, 7, 14, C.brass);
          if (on) c.row(1, 8, 13, PALE);
          /* the cabinet: tabs, two keyboards, the knee panel, the pedals */
          face(c, 1, 4, 20, 16, WALN);
          c.row(4, 1, 20, L(WALN));
          c.row(5, 3, 18, D(D(WALN)));
          TABS.forEach((t, i) => c.set(4 + i * 2, 5, on ? blend(t, PALE, 0.45) : t));
          for (const y of [7, 10]) {
            c.rect(3, y, 18, y + 1, IVORY);
            for (let x = 3; x <= 18; x++) if ([1, 3, 6, 8, 10].includes((x - 3 + (y === 10 ? 5 : 0)) % 12)) c.set(x, y, JET);
            c.row(y + 1, 3, 18, D(IVORY));
          }
          c.row(9, 3, 18, JET);
          c.row(12, 3, 18, L(WALN));
          c.rect(3, 13, 18, 14, CLOTH);
          c.speckle(3, 13, 18, 14, L(CLOTH), 4, 3);
          c.rect(12, 13, 14, 14, hex('#2e2a30')); // the swell pedal
          c.row(13, 12, 14, hex('#55505a'));
          c.rect(3, 15, 18, 16, hex('#33261f'));
          for (let x = 4; x <= 17; x += 2) {
            c.set(x, 15, L(STICK));
            c.set(x, 16, STICK);
          }
          if (on) dots(c, hex('#b0a480'), [5, 13, 4, 14, 8, 13, 7, 14, 10, 13, 9, 14, 16, 13, 17, 14]); // sound in the cloth
        },
        (c) => {
          air(c, PALE, [8, -1, 10, -1, 12, -1, 5, 2, 16, 2]);
          air(c, C.glow, [9, -2, 11, -2, 13, -2, 7, -1, 14, -1]);
          snd(c, -2, 13, -1, 2);
          snd(c, 23, 13, 1, 2);
        },
      ),
      us: [32, 21],
      s: pic(
        [5, 3],
        (c, on) => {
          c.rect(5, 4, 11, 5, WALN); // the cheek: tall at the back, the keyboards a ledge, the pedal board at the floor
          c.rect(3, 6, 11, 8, WALN);
          c.rect(1, 9, 11, 11, WALN);
          c.rect(3, 12, 11, 14, WALN);
          c.rect(1, 15, 11, 16, WALN);
          c.row(4, 5, 11, L(WALN));
          c.col(11, 4, 16, D(WALN));
          panel(c, 6, 6, 9, 13, WALN);
          c.row(6, 3, 4, IVORY); // the keys, end on
          c.row(9, 1, 2, IVORY);
          c.set(1, 10, D(IVORY));
          c.set(5, 5, on ? blend(RED, PALE, 0.4) : RED); // a tab
          c.row(15, 1, 3, STICK); // the pedals
          c.row(16, 1, 3, hex('#33261f'));
          dots(c, D(WALN), [8, 3, 9, 2, 10, 1]); // the music rest, leaning back
          dots(c, on ? hex('#f0e6c0') : C.paper, [7, 3, 8, 2, 9, 1]);
          c.set(8, 1, on ? PALE : C.brass);
        },
        (c) => {
          air(c, PALE, [6, 1, 7, -1]);
          air(c, C.glow, [5, 0, 6, -1, 9, -1]);
          snd(c, -2, 13, -1, 2);
        },
      ),
      sw: 13,
      sus: [18, 21],
    });
  }

  /* ---------- televisions ---------- */
  {
    const LEG = hex('#3a2c26'),
      DARK = hex('#2a2228'),
      TUBE = hex('#3c4648'),
      FLOOR = mix(TVBLUE, 0.7);
    const floorLight = (c, x0, x1) => {
      for (let x = x0; x <= x1; x++) for (const y of [16, 17]) if ((x + y) % 2 === 0) air(c, FLOOR, [x, y]);
    };
    add('tv-rental-cabinet-doors', {
      f: pic(
        [2, 0],
        (c, on) => {
          c.col(6, 13, 15, D(LEG)); // the far legs
          c.col(11, 13, 15, D(LEG));
          c.line(4, 13, 3, 16, LEG); // the near ones, splayed
          c.line(13, 13, 14, 16, LEG);
          dots(c, C.brass, [3, 16, 14, 16]);
          for (const x of [1, 15]) {
            c.col(x, 2, 12, L(WALN)); // a door folded back, edge on: two leaves
            c.col(x + 1, 2, 12, D(WALN));
          }
          dots(c, C.brass, [1, 7, 16, 7]);
          face(c, 3, 1, 14, 12, WALN);
          c.row(12, 3, 14, mix(WALN, 0.6));
          c.rect(4, 2, 13, 11, DARK);
          c.rect(4, 3, 10, 9, on ? TVBLUE : TUBE); // the tube, its corners rounded
          if (on) {
            c.speckle(4, 3, 10, 9, blend(TVBLUE, PALE, 0.6), 4, 2);
            c.speckle(4, 3, 10, 9, mix(TVBLUE, 0.8), 5, 7);
            c.oval(6, 4, 8, 6, mix(TVBLUE, 0.5)); // a head and shoulders, nearly
            c.rect(5, 8, 9, 9, mix(TVBLUE, 0.55));
            c.row(7, 6, 8, mix(TVBLUE, 0.55));
            dots(c, blend(TVBLUE, PALE, 0.7), [4, 5, 5, 5, 9, 5, 10, 5]); // a bar of interference
          } else {
            c.row(3, 5, 9, L(TUBE));
            dots(c, hex('#6a7678'), [5, 4, 6, 4, 5, 5]);
          }
          dots(c, DARK, [4, 3, 10, 3, 4, 9, 10, 9]);
          c.rect(11, 2, 13, 11, hex('#4a3a30')); // the controls
          for (const y of [3, 5, 7]) {
            c.set(12, y, CREAM); // chunky buttons
            c.set(13, y, D(CREAM));
          }
          if (on) c.set(12, 5, PALE);
          dots(c, hex('#8a7b56'), [11, 9, 13, 9, 12, 10, 11, 11, 13, 11]);
        },
        (c) => floorLight(c, -2, 19),
      ),
      us: [22, 18],
      s: pic(
        [4, 0],
        (c, on) => {
          c.line(4, 13, 3, 16, LEG);
          c.line(10, 13, 11, 16, LEG);
          dots(c, C.brass, [3, 16, 11, 16]);
          face(c, 3, 1, 11, 12, WALN);
          panel(c, 5, 3, 9, 10, WALN);
          c.row(12, 3, 11, mix(WALN, 0.6));
          c.col(1, 2, 12, L(WALN)); // the door, a flap at the front
          c.col(2, 2, 12, on ? mix(TVBLUE, 0.85) : D(WALN));
          c.set(1, 7, C.brass);
          c.rect(12, 4, 13, 7, P.PEWTER); // the coin box on the back
          c.row(4, 12, 13, L(P.PEWTER));
          c.set(12, 5, DARK);
          c.set(13, 7, C.brass);
        },
        (c) => {
          for (let y = 2; y <= 12; y++)
            for (let x = -4; x <= -1; x++)
              if ((x + y) % 2 === 0 && Math.abs(y - 6.5) <= 2.5 - x * 0.9) air(c, x < -2 ? mix(COLD, 0.85) : TVBLUE, [x, y]);
          floorLight(c, -4, 1);
        },
      ),
      sw: 15,
      sus: [19, 18],
    });

    const BACK = hex('#85878c'),
      BEZEL = hex('#3a3a42'),
      SNOW = [PALE, hex('#9aa4a8'), hex('#5a6266'), TVBLUE, hex('#c4ccc8')];
    add('tv-silver-crt-1990s', {
      f: pic(
        [4, 4],
        (c, on) => {
          face(c, 1, 1, 14, 10, SILVER);
          c.row(10, 1, 14, D(SILVER));
          c.row(11, 3, 12, DGREY); // the foot
          for (const x of [1, 13]) for (let y = 2; y <= 8; y++) c.set(x + (y % 2), y, D(SILVER)); // the speakers
          c.rect(3, 1, 12, 8, BEZEL);
          c.row(1, 3, 12, SILVERL);
          c.rect(4, 2, 11, 7, on ? TVBLUE : hex('#2c3436'));
          if (on) {
            const r = kit.rnd(7);
            for (let y = 2; y <= 7; y++) for (let x = 4; x <= 11; x++) c.set(x, y, SNOW[Math.floor(r() * SNOW.length)]);
            c.row(4, 4, 11, PALE); // a bar rolling up the screen
            dots(c, hex('#c4ccc8'), [5, 5, 8, 5, 10, 5]);
          } else dots(c, hex('#56646a'), [5, 3, 6, 3, 5, 4]);
          dots(c, BEZEL, [4, 2, 11, 2, 4, 7, 11, 7]); // the curved corners
          c.row(9, 6, 10, D(SILVER)); // the flap over the buttons
          c.set(12, 9, on ? P.LEDG : mix(P.LEDR, 0.6));
          dots(c, hex('#c2bc9c'), [13, 1, 14, 1, 14, 2]); // where a sticker was
          c.set(13, 2, hex('#8a8a80'));
        },
        (c) => halo(c, 1, 1, 14, 10, 3, COLD),
      ),
      us: [24, 17],
      s: pic(
        [4, 2],
        (c, on) => {
          c.poly(
            [
              [4, 2],
              [10, 3],
              [13, 5],
              [13, 8],
              [10, 9],
              [4, 10],
            ],
            BACK,
          );
          c.line(4, 2, 10, 3, L(BACK));
          dots(c, D(BACK), [6, 4, 8, 4, 10, 5, 6, 6, 8, 6, 10, 7, 12, 7]); // vents
          c.rect(2, 1, 4, 10, SILVER);
          c.row(1, 2, 4, SILVERL);
          c.row(10, 2, 4, D(SILVER));
          c.col(1, 2, 8, on ? PALE : BEZEL); // the glass, bulging a little
          c.set(1, 1, SILVER);
          c.set(1, 9, SILVER);
          c.row(11, 3, 9, DGREY);
        },
        (c) => halo(c, 1, 2, 1, 8, 4, COLD, (x) => x < 0),
      ),
      sw: 15,
      sus: [19, 15],
    });
  }
  {
    const pal = (on) => ({
      s: SILVER,
      S: SILVERL,
      d: hex('#8a8c90'), // the tray's lid, let into the top
      k: BLACKP,
      K: BLACKL,
      l: C.paper, // a tape's label
      g: hex('#1e2a24'), // the clock window
      G: on ? hex('#86d090') : hex('#3a5a40'),
      w: hex('#d8d0b4'), // piano keys
      o: hex('#6c6c78'),
      v: hex('#74767c'),
    });
    add('vcr-top-loader', {
      f: pic([0, 3], (c, on) => {
        art(c, 1, 1, [on ? 'SkkkkkSSSSSS' : 'SdddddSSSSSS', 'sssssssgGgGs', 'wkwkwkwssoos'], pal(on));
        if (on) art(c, 2, -1, ['SSSSS', 'kKlKk'], pal(on)); // the tray up, a tape in it
      }),
      us: [14, 8],
      s: pic([0, 3], (c, on) => {
        art(c, 1, 1, [on ? 'SkkkkSS' : 'SddddSS', 'ssvsvss', 'wssssss'], pal(on));
        if (on) art(c, 2, -1, ['SSSS', 'kKkk'], pal(on));
      }),
      sw: 9,
      sus: [9, 8],
    });
  }
  {
    const YEL = hex('#c8b85a'),
      BLU = hex('#5a6aa8'),
      pal = (on) => ({
        k: hex('#2e2c36'),
        K: hex('#565461'),
        d: hex('#201e26'),
        g: hex('#8a8c90'), // grey rubber keys
        l: on ? P.LEDR : mix(P.LEDR, 0.4),
        p: hex('#45434d'), // the tape recorder
        w: on ? PALE : GLASS,
        s: SILVERL,
        S: hex('#8e9094'),
        c: hex('#5c5a66'), // a lead
      });
    /** The stripes a loading tape throws on the screen, as light in the air: rows y0.., from x0, each n wide. */
    const stripes = (c, x0, y0, ws) => ws.forEach((n, j) => { for (let i = 0; i < n; i++) air(c, (j + (i >> 2)) % 2 ? BLU : YEL, [x0 + i + (j % 2), y0 + j]); }); // prettier-ignore
    add('home-computer-8bit', {
      f: pic(
        [0, 5],
        (c, on) => art(c, 1, 1, ['KKKKKKKK', 'kgkgkgkl.ppp', 'kkgkgkgk.pwp', 'ddddddddcsSs'], pal(on)),
        (c) => stripes(c, 2, -5, [7, 8, 8, 7]),
      ),
      us: [14, 11],
      s: pic(
        [4, 4],
        (c, on) => art(c, 1, 1, ['.....K', '...gKk', '.gklkk', 'kkkkkd'], pal(on)),
        (c) => stripes(c, -3, -3, [4, 5, 5, 4]),
      ),
      sw: 8,
      sus: [12, 10],
    });
  }

  /* ---------- the hall ---------- */
  {
    const pal = (on) => ({
      g: hex('#a6a8a4'), // two greys
      G: hex('#8a8c8a'),
      h: hex('#5e6066'),
      H: hex('#7c7e86'),
      d: on ? hex('#7fb48c') : hex('#454850'), // the dial ring
      o: on ? hex('#c4e0c0') : hex('#c8c4b0'),
      c: hex('#5e6066'), // the curly cord
    });
    add('telephone-trimphone', {
      w: 9,
      h: 6,
      f: pic(
        [4, 3],
        (c, on) => {
          art(c, 1, 2, ['.gdddg.', 'ggdodgg', 'gGdddGg'], pal(on));
          if (on)
            art(c, 1, 0, ['....Hh.', '.hHH...'], pal(on)); // the handset jumping in its cradle
          else art(c, 1, 1, ['.hHHHh.'], pal(on));
        },
        (c) => {
          snd(c, -2, 1, -1, 2);
          snd(c, 10, 1, 1, 2);
          air(c, SOUND, [3, -2, 5, -3, 7, -2]);
        },
      ),
      us: [17, 9],
      s: pic(
        [4, 3],
        (c, on) => {
          art(c, 1, 2, ['....ggg', 'dgggggg', 'gggggGGc'], pal(on));
          art(c, 1, on ? 0 : 1, ['....hHh', '.hHh...'], pal(on));
        },
        (c) => {
          snd(c, -2, 2, -1, 2);
          air(c, SOUND, [3, -2, 6, -2, 10, 0]);
        },
      ),
      sw: 10,
      sus: [14, 9],
    });
  }
  {
    const pal = {
      C: L(CREAM),
      c: CREAM,
      D: D(CREAM),
      g: hex('#8a846e'), // the slots the sound comes out of
      B: hex('#c8a85a'),
      b: C.brass,
      d: D(C.brass),
    };
    add('doorbell-chime-box', {
      h: 10,
      f: pic(
        [4, 0],
        (c, on) =>
          art(
            c,
            1,
            1,
            on
              ? ['CCCCCC', 'cgcgcc', 'cccccD', '.B..B.', '.b..b.', 'b....b', 'b....b', 'd.....']
              : ['CCCCCC', 'cgcgcc', 'cccccD', '.B..B.', '.b..b.', '.b..b.', '.b..d.', '.d....'],
            pal,
          ),
        (c) => {
          snd(c, -2, 6, -1, 2);
          snd(c, 9, 5, 1, 2);
        },
      ),
      us: [16, 10],
      s: pic(
        [4, 0],
        (c, on) =>
          art(c, 1, 1, on ? ['CCc', 'ccc', 'ccD', '.B.', '.b.', 'b..', 'b..', 'd..'] : ['CCc', 'ccc', 'ccD', '.B.', '.b.', '.b.', '.b.', '.d.'], pal),
        (c) => snd(c, -2, 6, -1, 2),
      ),
      sw: 5,
      sus: [9, 10],
    });
  }

  /* ---------- a slimming machine ---------- */
  {
    const PLATE = hex('#5c5e64'),
      MAT = hex('#34323a'),
      BELT = hex('#9a9072'),
      GHOST = hex('#8f8a7c');
    add('vibrating-belt-machine', {
      f: pic(
        [3, 0],
        (c, on) => {
          c.rect(1, 21, 10, 22, PLATE); // the footplate, a ribbed mat on it
          c.row(21, 1, 10, L(PLATE));
          c.row(21, 2, 9, MAT);
          dots(c, hex('#55535d'), [3, 21, 5, 21, 7, 21]);
          c.rect(4, 5, 7, 20, CREAM); // the pillar
          c.col(4, 5, 20, L(CREAM));
          c.col(7, 5, 20, D(CREAM));
          c.row(20, 3, 8, D(CREAM));
          dots(c, hex('#8a7a5c'), [6, 8, 5, 18]); // chipped enamel
          c.set(5, 19, C.rust);
          c.rect(3, 2, 8, 4, CREAM); // the motor in its head
          c.row(1, 4, 7, L(CREAM));
          c.row(2, 3, 7, L(CREAM));
          c.col(8, 2, 4, D(CREAM));
          dots(c, hex('#6e6852'), [4, 3, 5, 3, 6, 3, 7, 3]);
          c.row(3, 1, 2, P.CHROME); // the arms
          c.row(3, 9, 10, P.CHROME);
          c.rect(4, 14, 7, 16, P.CHROME); // the switch box
          c.row(14, 4, 7, L(P.CHROME));
          c.row(16, 4, 7, D(P.CHROME));
          c.set(5, 15, on ? P.LEDR : mix(P.LEDR, 0.5));
          c.set(6, 15, DGREY);
          if (!on) {
            c.rect(1, 4, 2, 9, BELT); // the belt hanging in a loop
            c.rect(9, 4, 10, 9, BELT);
            c.rect(1, 10, 10, 11, BELT);
            c.col(1, 4, 11, L(BELT));
            c.row(11, 2, 10, D(BELT));
            dots(c, D(BELT), [3, 10, 5, 10, 7, 10, 9, 10]); // stitching
            dots(c, L(BELT), [1, 12, 3, 12, 8, 12]); // frayed
            return;
          }
          for (let y = 4; y <= 9; y++) {
            const o = y % 2;
            c.row(y, 1 - o, 2 - o, y % 2 ? L(BELT) : BELT); // the straps shaken out of line
            c.row(y, 9 + o, 10 + o, y % 2 ? BELT : D(BELT));
          }
          for (let x = 0; x <= 11; x++) {
            const o = (x >> 1) % 2;
            c.set(x, 10 - o, o ? L(BELT) : BELT);
            c.set(x, 11 - o, o ? BELT : D(BELT));
          }
          dots(c, L(BELT), [1, 12, 4, 12, 8, 12]);
        },
        (c) => {
          for (let y = 4; y <= 11; y += 2) air(c, GHOST, [-2, y, 13, y + 1]); // a blur either side
          for (let x = 0; x <= 11; x += 2) air(c, GHOST, [x, 14]);
          air(c, mix(GHOST, 0.8), [-3, 7, 14, 6, 2, 16, 9, 16]);
          air(c, SOUND, [1, 0, 0, 1, 10, 0, 11, 1, 2, 18, 9, 18]); // the pillar shaking
        },
      ),
      us: [18, 24],
      s: pic(
        [3, 0],
        (c, on) => {
          c.rect(1, 21, 12, 22, PLATE);
          c.row(21, 1, 12, L(PLATE));
          c.row(21, 2, 10, MAT);
          dots(c, hex('#55535d'), [3, 21, 5, 21, 7, 21, 9, 21]);
          c.rect(8, 5, 11, 20, CREAM);
          c.col(8, 5, 20, L(CREAM));
          c.col(11, 5, 20, D(CREAM));
          c.row(20, 7, 12, D(CREAM));
          dots(c, hex('#8a7a5c'), [10, 9, 9, 18]);
          c.rect(6, 2, 12, 4, CREAM);
          c.row(1, 7, 11, L(CREAM));
          c.row(2, 6, 11, L(CREAM));
          c.col(12, 2, 4, D(CREAM));
          dots(c, hex('#6e6852'), [9, 3, 10, 3, 11, 3]);
          c.row(3, 2, 5, P.CHROME); // the arm, sticking out
          c.set(2, 3, L(P.CHROME));
          c.rect(6, 14, 7, 16, P.CHROME);
          c.row(14, 6, 7, L(P.CHROME));
          c.set(6, 15, on ? P.LEDR : mix(P.LEDR, 0.5));
          for (let y = 4; y <= 11; y++) {
            const o = on ? y % 2 : 0;
            c.set(2 - o, y, L(BELT)); // the belt hanging from it
            c.set(3 - o, y, o ? BELT : D(BELT));
          }
          c.set(on ? 1 : 2, 12, L(BELT));
        },
        (c) => {
          for (let y = 4; y <= 11; y += 2) air(c, GHOST, [-1, y + 1, 5, y + 1]);
          air(c, mix(GHOST, 0.8), [-2, 8, 2, 14, 3, 15]);
          air(c, SOUND, [4, 0, 3, 1, 14, 1, 14, 6]);
        },
      ),
      sw: 14,
      sus: [18, 24],
    });
  }

  /* ---------- the garden ---------- */
  {
    const OR = hex('#c4682c'),
      ORL = hex('#d98a50'),
      ORD = hex('#96481f'),
      TUBE = hex('#8a8c90'),
      CABLE = hex('#3c3a44'),
      GRASS = hex('#7a9a52');
    const dome = (c, x0, cap) => {
      if (cap) c.row(4, x0 + 3, x0 + 5, DGREY);
      c.row(5, x0 + 2, x0 + 6, ORL);
      c.row(6, x0 + 1, x0 + 7, OR);
      c.row(6, x0 + 1, x0 + 3, ORL);
      c.row(7, x0, x0 + 8, OR);
      c.set(x0, 7, ORL);
      c.row(8, x0, x0 + 8, ORD);
      dots(c, ORD, [x0 + 4, 6, x0 + 6, 6]); // air slots
      dots(c, C.moss, [x0 + 1, 8, x0 + 4, 8, x0 + 7, 8]); // old grass, crusted on
    };
    const cuttings = (c, x0, x1) => {
      for (let x = x0; x <= x1; x += 2) air(c, SOUND, [x, 10]); // the air it rides on
      air(c, GRASS, [x0 - 2, 9, x0 - 3, 7, x0 - 1, 10, x1 + 2, 9, x1 + 3, 7, x0 - 4, 9]);
      air(c, C.leafLight, [x0 - 2, 6, x0 - 4, 5, x1 + 2, 6, x1 + 1, 10, x0 - 3, 10]);
    };
    add('hover-mower-orange', {
      f: pic(
        [4, 1],
        (c, on) => {
          dome(c, 1, true);
          c.line(9, 6, 14, 1, TUBE); // the handle
          dots(c, hex('#2e2c36'), [13, 2, 14, 1]);
          if (on)
            dots(c, CABLE, [12, 4, 12, 5, 13, 6, 13, 7, 14, 8, 15, 9, 16, 9, 17, 9]); // the cable trailing
          else dots(c, CABLE, [13, 3, 12, 4, 13, 4, 12, 5, 13, 5]); // ...or looped on the handle
        },
        (c) => cuttings(c, 1, 9),
      ),
      us: [23, 12],
      s: pic(
        [4, 1],
        (c, on) => {
          c.col(2, 1, 5, TUBE); // the handle, a hoop seen head on
          c.col(8, 1, 5, TUBE);
          c.row(1, 2, 8, TUBE);
          dots(c, hex('#2e2c36'), [3, 1, 4, 1, 6, 1, 7, 1]);
          dome(c, 1, false);
          if (on) dots(c, CABLE, [9, 3, 10, 4, 10, 5, 11, 6, 11, 7, 11, 8, 12, 9]);
          else dots(c, CABLE, [9, 2, 9, 3]);
        },
        (c) => cuttings(c, 1, 9),
      ),
      sw: 12,
      sus: [19, 12],
    });
  }
  {
    const GRN = hex('#4f7a4a'),
      pal = (on) => ({
        s: hex('#8b8e98'), // the blade and its teeth
        S: hex('#b4b6b8'),
        t: on ? hex('#b4b6b8') : null,
        T: on ? hex('#74767c') : null,
        g: GRN,
        G: hex('#6e9866'),
        d: D(GRN),
        k: hex('#2e2c36'),
        K: hex('#4a4856'),
        o: hex('#c4682c'), // the orange cable
      });
    const LEAF = hex('#6f8f4a'),
      TWIG = hex('#7a5a36');
    add('hedge-trimmer-electric', {
      h: 6,
      f: pic(
        [2, 4],
        (c, on) =>
          art(
            c,
            1,
            1,
            on ? ['.......K..Kk', 'TtTtTtTgGgGk', 'SSSSSSSgggdo', 'tTtTtTt....o'] : ['.......K..Kk', 's.s.s.sgGgGk', 'SSSSSSSgggdo', '.s.s.s.....o'],
            pal(on),
          ),
        (c) => {
          air(c, SOUND, [0, -1, 2, -1, 4, -1, 6, -1]); // the teeth, a blur
          air(c, LEAF, [1, -2, 5, -3, 3, -4, -1, 0, 7, -2]);
          air(c, C.leafLight, [2, -3, 6, -4, -2, 2]);
          air(c, TWIG, [4, -2, 0, -3, -1, 4]);
        },
      ),
      us: [16, 10],
      s: pic(
        [3, 4],
        (c, on) => art(c, 1, 1, on ? ['.KKk.', '.k.k.', '.gGd.', 'TgSgt'] : ['.KKk.', '.k.k.', '.gGd.', 'sgSgs'], pal(on)),
        (c) => {
          air(c, SOUND, [-1, 4, 7, 4]);
          air(c, LEAF, [-1, 2, 7, 1, 0, -2, 5, -3]);
          air(c, C.leafLight, [-2, 0, 8, 3, 3, -2]);
          air(c, TWIG, [7, -1, -2, 3]);
        },
      ),
      sw: 7,
      sus: [13, 10],
    });
  }
  {
    const VIOLET = hex('#8f8ad8'),
      pal = (on) => ({
        k: hex('#3c3a44'),
        K: hex('#5c5a66'),
        w: hex('#9a9ca0'), // grey wire
        W: hex('#74767c'),
        b: on ? VIOLET : hex('#4e5670'), // the tube
        B: on ? hex('#cfccf2') : hex('#646c88'),
        z: PALE, // a fly, going
        t: hex('#6c6c78'), // the tray
        x: hex('#2a2428'), // and what is in it
      });
    add('bug-zapper-blue', {
      f: pic(
        [4, 3],
        (c, on) =>
          art(
            c,
            1,
            1,
            on ? ['kKKKk', 'wBwBw', 'wBwBz', 'WWWWW', 'wBwBw', 'kkkkk', 'txtxt'] : ['kKKKk', 'wbwBw', 'wbwbw', 'WWWWW', 'wbwbw', 'kkkkk', 'txtxt'],
            pal(on),
          ),
        (c) => {
          halo(c, 1, 2, 5, 5, 3, VIOLET);
          air(c, PALE, [7, 2, 8, 1, 8, 4, 9, 3]); // the spark
        },
      ),
      us: [15, 12],
      s: pic(
        [4, 3],
        (c, on) => art(c, 1, 1, on ? ['kKk', 'wBw', 'zBw', 'WWW', 'wBw', 'kkk', 'txt'] : ['kKk', 'wbw', 'wBw', 'WWW', 'wbw', 'kkk', 'txt'], pal(on)),
        (c) => {
          halo(c, 1, 2, 3, 5, 3, VIOLET);
          air(c, PALE, [-1, 2, -2, 1, -2, 4, -3, 3]);
        },
      ),
      sw: 5,
      sus: [12, 12],
    });
  }
};
