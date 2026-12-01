/* Ordinary: appliances, part e — a halogen uplighter, then sound and pictures (radios, record players, tape
 * machines, an organ, televisions, a video recorder, a home computer), the hall (a telephone, a door chime), a
 * slimming machine, and the garden (a hover mower, a hedge trimmer, a fly killer).
 * Cabinets are shapes; the small things are pixel art in text. "Used" is switched on: lit, playing, ringing.
 * Light and sound are soft pixels put on after the outline (see `pic`), so they do not turn into dark blobs. */
module.exports = (kit, add, H) => {
  const { C, hex, mix, blend } = kit;
  const { P, D, L, dots, art, face, panel } = H;
  const TEAK = hex('#8f5f38'),
    WALN = hex('#5b4130'),
    CREAM = hex('#cdc4a6'), // old enamel, cream plastic
    WHITEP = hex('#cfcabb'), // white plastic, yellowed
    BROWNP = hex('#5a4030'), // brown plastic
    SILVER = hex('#a4a6a8'),
    VINYL = hex('#26242c'),
    GLINT = hex('#5a5866'),
    AMBER = hex('#dba848'),
    PALE = hex('#f4f0d8'), // the hottest light
    SOUND = hex('#b8b4a8'), // a line of sound
    WARM = hex('#c8a898'), // warm air
    TVBLUE = hex('#8fb4c4');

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

  /* ---------- a lamp ---------- */
  {
    const M = hex('#2e2c36'),
      pal = (on) => ({
        k: M,
        K: hex('#4c4a58'),
        d: hex('#1f1d26'),
        s: P.CHROME,
        n: hex('#77757f'),
        r: on ? PALE : hex('#6a6872'),
        u: on ? hex('#8a8670') : hex('#4c4a58'),
      });
    const pole = [];
    for (let i = 0; i < 21; i++) pole.push(i === 9 ? '..ss.' : i === 10 ? '..sn.' : i === 11 ? '..ss.' : i % 7 === 2 ? '..K..' : '..k..');
    const lamp = (c, on) => art(c, 1, 1, ['rrrrr', 'ukkkd', '.Kkd.', ...pole, '.Kkk.', 'Kkkkd'], pal(on));
    const fan = (c) => {
      for (let dy = 1; dy <= 7; dy++) {
        const half = 2 + Math.ceil(dy * 0.7),
          col = dy <= 2 ? PALE : dy <= 4 ? C.glow : mix(C.glow, 0.72);
        for (let x = 3 - half; x <= 3 + half; x++) if (dy <= 1 || (x + dy) % 2 === 0) air(c, col, [x, -dy]);
      }
    };
    add('halogen-uplighter', { f: pic([4, 8], lamp, fan), us: [15, 36] });
  }

  /* ---------- radios ---------- */
  {
    const LEG = hex('#3a2c26'),
      CLOTH = hex('#8a7b56'),
      DECK = hex('#bdb394');
    add('radiogram-teak', {
      f: pic(
        [0, 6],
        (c, on) => {
          c.col(7, 10, 12, D(LEG)); // the far legs
          c.col(18, 10, 12, D(LEG));
          c.line(4, 10, 2, 12, LEG); // the near ones, splayed
          c.line(21, 10, 23, 12, LEG);
          dots(c, C.brass, [2, 12, 23, 12]);
          if (on) {
            face(c, 1, -5, 13, 0, D(TEAK)); // the lid up
            c.row(-5, 1, 13, TEAK);
            c.set(12, -1, P.CHROME); // its stay
            c.set(12, 0, P.CHROME);
          }
          face(c, 1, 1, 24, 9, TEAK);
          c.row(9, 1, 24, mix(TEAK, 0.55));
          dots(c, hex('#b58a5e'), [16, 1, 17, 1, 21, 1]); // water rings on the top
          if (on) {
            c.row(1, 2, 12, DECK); // the deck, a record turning on it
            c.row(0, 4, 9, VINYL);
            c.row(1, 3, 10, VINYL);
            dots(c, GLINT, [5, 0, 8, 1]);
            dots(c, hex('#a8553a'), [6, 1, 7, 1]);
            dots(c, P.CHROME, [10, 0, 11, 0]); // the arm
          } else c.row(3, 1, 13, D(TEAK)); // the lid's edge
          c.row(5, 3, 11, on ? AMBER : hex('#5a5340')); // the glass dial strip
          dots(c, on ? PALE : C.brass, [4, 5, 7, 5, 10, 5]);
          c.set(6, 5, hex('#a8423a'));
          dots(c, CREAM, [3, 7, 5, 7, 9, 7, 11, 7]); // knobs
          dots(c, D(TEAK), [3, 8, 5, 8, 9, 8, 11, 8]);
          panel(c, 15, 3, 23, 8, CLOTH); // the speaker cloth, gold-flecked
          c.speckle(16, 4, 22, 7, C.gold, 3, 5);
          c.speckle(16, 4, 22, 7, D(CLOTH), 6, 2);
        },
        (c) => snd(c, 27, 5, 1, 2),
      ),
      us: [32, 20],
      s: pic(
        [3, 6],
        (c, on) => {
          c.line(3, 10, 2, 12, LEG);
          c.line(9, 10, 10, 12, LEG);
          dots(c, C.brass, [2, 12, 10, 12]);
          if (on) {
            c.rect(10, -5, 11, 0, D(TEAK)); // the lid standing at the back
            c.col(10, -5, 0, TEAK);
          }
          face(c, 1, 1, 11, 9, TEAK);
          panel(c, 3, 3, 9, 7, TEAK);
          c.row(9, 1, 11, mix(TEAK, 0.55));
          c.set(1, 5, on ? AMBER : hex('#5a5340')); // the dial, at the front edge
          c.set(1, 7, CREAM);
          if (!on) return;
          c.row(1, 2, 9, DECK);
          c.row(0, 3, 8, VINYL);
          c.set(5, 0, GLINT);
        },
        (c) => air(c, AMBER, [-1, 5, -2, 4, -2, 6]),
      ),
      sw: 13,
      sus: [16, 20],
    });
  }
  {
    const RED = hex('#a8423a'),
      pal = (on) => ({
        c: CREAM,
        l: L(CREAM),
        r: RED,
        R: D(RED),
        s: P.CHROME,
        S: hex('#74767c'),
        g: C.gold,
        G: on ? hex('#f6e2a0') : L(C.gold),
        d: C.brass,
        h: P.LEATHER,
      });
    add('transistor-radio-1960s', {
      f: pic(
        [5, 6],
        (c, on) => {
          art(c, 1, 1, ['lccccc', 'sSsSgG', 'SsSsGd', 'rrrrrR'], pal(on));
          if (!on) return;
          c.line(6, 0, 8, -5, P.CHROME); // the aerial up
          c.set(8, -5, L(P.CHROME));
        },
        (c) => snd(c, -2, 3, -1, 2),
      ),
      us: [15, 12],
      s: pic(
        [3, 6],
        (c, on) => {
          art(c, 1, 1, ['lh', 'cg', 'cG', 'rR'], pal(on));
          if (!on) return;
          c.col(1, -5, 0, P.CHROME);
          c.set(1, -5, L(P.CHROME));
        },
        (c) => snd(c, -2, 3, -1, 1),
      ),
      sw: 4,
      sus: [7, 12],
    });
  }
  {
    const BK = hex('#4e342a'),
      pal = (on) => ({
        b: BK,
        B: hex('#6e4c3a'),
        d: hex('#33221e'),
        c: hex('#8f7f5c'), // the speaker cloth
        f: hex('#3f2a22'), // the fret over it
        a: on ? AMBER : hex('#6f6238'),
        A: on ? hex('#f6e2a0') : hex('#857646'),
        k: hex('#a08a62'),
        x: hex('#241614'), // the crack
        v: on ? hex('#c8742c') : hex('#2a1c18'),
      });
    add('valve-radio-bakelite', {
      f: pic(
        [5, 4],
        (c, on) =>
          art(c, 1, 1, ['..BBbbbb..', '.BfccccfBb'.slice(0, 9) + '.', 'bBcfccfcbb', 'bbccffccbd', 'bbaaAAaabd', 'bbkbbbbkxd', 'dbbbbbbbxd'], pal(on)),
        (c) => {
          snd(c, -2, 4, -1, 2);
          snd(c, 13, 4, 1, 2);
          air(c, WARM, [4, -1, 5, -2, 7, -1, 8, -3]); // warmth from the valves
        },
      ),
      us: [22, 13],
      s: pic(
        [3, 4],
        (c, on) => art(c, 1, 1, ['.BBbbb.', 'cBbbbbb', 'cbbbbvb', 'cbbbbbb', 'abbbbvb', 'kbbbbbd', 'bbbbbbd'], pal(on)),
        (c) => {
          snd(c, -2, 3, -1, 1);
          air(c, hex('#c8742c'), [9, 3, 9, 5]);
          air(c, WARM, [10, 2, 9, 0, 10, -1]);
        },
      ),
      sw: 9,
      sus: [15, 13],
    });
  }
  {
    const pal = (on) => ({
      w: WHITEP,
      W: L(WHITEP),
      b: BROWNP,
      B: D(BROWNP),
      c: on ? hex('#f0dc98') : hex('#b9ad92'), // the number cards
      d: hex('#3a3028'),
      F: on ? hex('#5a4a38') : hex('#b9ad92'), // a card half way over
      g: L(BROWNP),
      G: D(BROWNP),
    });
    add('clock-radio-flip-numbers', {
      f: pic(
        [0, 2],
        (c, on) => art(c, 1, 1, ['wWWWWww', 'bcdFFgG', 'bccdcGg'], pal(on)),
        (c) => {
          snd(c, 10, 2, 1, 1);
          air(c, SOUND, [6, -1, 8, -1]);
        },
      ),
      us: [13, 7],
      s: pic(
        [3, 2],
        (c, on) => art(c, 1, 1, ['.Www', 'cbbb', 'bbbB'], pal(on)),
        (c) => snd(c, -2, 2, -1, 1),
      ),
      sw: 6,
      sus: [9, 7],
    });
  }

  /* ---------- records ---------- */
  {
    const RED = hex('#8e3a34'),
      pal = {
        r: RED,
        R: hex('#a85046'),
        d: D(RED),
        u: hex('#b06a5c'), // a scuff
        s: P.CHROME,
        S: L(P.CHROME),
        h: hex('#bdb394'),
        H: hex('#d8d0b4'),
        g: hex('#5a4a3a'),
        G: hex('#7c6a50'),
        k: VINYL,
        K: GLINT,
        o: hex('#b8683a'),
        c: hex('#c4baa0'),
      };
    add('record-player-portable', {
      f: pic(
        [4, 0],
        (c, on) =>
          art(
            c,
            1,
            1,
            on
              ? ['...kkKkk...', '..kKkookkss', 'ccckkkkkccS', 'RRsRRRRRsRR', 'rrgGgGgGrrr', 'rrGgGgGgurd']
              : ['....hHh....', 'RRRRRRRRRRr', 'rrrrurrrrrr', 'ddsdddddsdd', 'rrgGgGgGrrr', 'rrGgGgGgurd'],
            pal,
          ),
        (c) => {
          snd(c, -2, 5, -1, 1);
          snd(c, 14, 5, 1, 1);
          air(c, SOUND, [-3, 3, 15, 3]);
        },
      ),
      us: [21, 8],
      s: pic(
        [3, 0],
        (c, on) =>
          art(
            c,
            1,
            1,
            on
              ? ['..kkk..', '.kkKkks', 'cckkkcc', 'RRRRRRR', 'rrrrrrr', 'rrrurrd']
              : ['...h...', 'RRRRRRr', 'rrrrrrr', 'dsddddd', 'rrrrrrr', 'rrrurrd'],
            pal,
          ),
        (c) => snd(c, -2, 5, -1, 1),
      ),
      sw: 9,
      sus: [12, 8],
    });
  }
  {
    const CLOTHD = hex('#3a3430'),
      SMOKE = hex('#5c5048');
    add('music-centre-1970s', {
      f: pic(
        [5, 2],
        (c, on) => {
          for (const x of [1, 16]) {
            face(c, x, 1, x + 4, 8, TEAK); // a boxy speaker
            c.row(8, x, x + 4, mix(TEAK, 0.55));
            c.rect(x + 1, 2, x + 3, 7, CLOTHD);
            c.set(x + 2, 3, hex('#625a54')); // the tweeter
            c.rect(x + 1, 5, x + 3, 6, hex('#4c4640')); // the woofer
            c.set(x + 2, 5, hex('#2a2624'));
          }
          if (on) {
            c.rect(7, -1, 14, 2, hex('#7a6e62')); // the smoked lid, up
            c.row(-1, 7, 14, hex('#9a8e80'));
            dots(c, hex('#9a8e80'), [9, 1, 10, 0, 11, 0]);
            c.row(3, 8, 12, VINYL); // the record
            dots(c, GLINT, [9, 3]);
            dots(c, hex('#b8683a'), [10, 3]);
            dots(c, P.CHROME, [13, 3, 14, 3]);
            c.row(4, 7, 14, L(SILVER));
          } else {
            c.rect(7, 3, 14, 4, SMOKE);
            c.row(3, 7, 14, L(SMOKE));
            dots(c, hex('#3a3230'), [9, 4, 10, 4, 11, 4]); // the record under it
          }
          c.rect(7, 5, 14, 7, SILVER);
          c.row(5, 8, 13, on ? hex('#7fc48a') : hex('#3a4038')); // the tuner strip
          c.set(11, 5, on ? PALE : hex('#8a4a3a'));
          c.row(6, 8, 10, hex('#2e2a2c')); // the cassette slot
          dots(c, hex('#55555e'), [12, 6, 13, 6]);
          for (let x = 8; x <= 13; x++) c.set(x, 7, x % 2 ? D(SILVER) : L(SILVER)); // buttons
          c.row(8, 7, 14, D(TEAK));
        },
        (c) => {
          snd(c, -2, 4, -1, 2);
          snd(c, 23, 4, 1, 2);
        },
      ),
      us: [32, 12],
      s: pic(
        [5, 3],
        (c, on) => {
          if (on) {
            c.line(6, 0, 8, -2, hex('#7a6e62')); // the lid, seen over the speaker
            c.line(7, 0, 8, -1, hex('#9a8e80'));
          }
          face(c, 1, 1, 8, 8, TEAK);
          c.row(8, 1, 8, mix(TEAK, 0.55));
          c.col(1, 2, 7, CLOTHD); // the cloth, at the front edge
          dots(c, D(TEAK), [4, 3, 6, 5, 3, 6]);
        },
        (c) => snd(c, -2, 4, -1, 2),
      ),
      sw: 10,
      sus: [15, 13],
    });
  }

  /* ---------- two-way radio ---------- */
  {
    const BOX = hex('#2a2830'),
      pal = (on) => ({
        k: BOX,
        K: hex('#4a4856'),
        s: SILVER,
        x: on ? CREAM : hex('#3a3028'), // the meter: its needle at rest...
        y: on ? P.LEDR : CREAM, // ...and kicking
        D: hex('#26242c'),
        d: hex('#55555e'),
        r: on ? P.LEDR : mix(P.LEDR, 0.45),
        m: hex('#4a4a55'),
        M: hex('#6c6c78'),
        o: hex('#55555e'),
      });
    add('cb-radio-set', {
      f: pic(
        [0, 4],
        (c, on) => {
          if (!on) return art(c, 1, 1, ['KkkkkkmM', 'sxysDsmm', 'ssrsdso.'], pal(false));
          art(c, 1, 1, ['Kkkkkk', 'sxysDs', 'ssrsds'], pal(true));
          art(c, 7, -2, ['mM', 'mm'], pal(true)); // the microphone held up
          dots(c, hex('#55555e'), [7, 3, 8, 2, 7, 1, 8, 0]); // its coiled cord
        },
        (c) => air(c, SOUND, [5, -2, 4, -3, 5, 0]),
      ),
      us: [10, 9],
      s: pic(
        [2, 0],
        (c, on) => art(c, 1, 1, ['Kkkkk..', 'skkkk..', 'rkkkdoo'], pal(on)),
        (c) => air(c, hex('#c8553f'), [-1, 3]),
      ),
      sw: 9,
      sus: [11, 5],
    });
  }
};
