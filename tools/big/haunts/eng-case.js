/*
 * Case furniture and boxy appliances: a carcass whose front is a grid of drawers, doors, glass, shelves and dials.
 * Wardrobes, dressers, chests of drawers, nightstands, sideboards, china cabinets, bookcases, media consoles,
 * TV stands, hall trees, filing cabinets, lockers, vanities, bathroom cabinets, shoe benches — and refrigerators,
 * ranges, dishwashers, washing machines, dryers and chest freezers.
 *
 *   rows       the front, top to bottom: 'dd' two drawers side by side, 'oo:14' two doors 14 rows high;
 *              d drawer · o door · g glass door · m mirror door · l louvred door · s open shelf · f file drawer ·
 *              b blank · c cubby (shoes) · t screen · h hi-fi · r speaker grille · k dials · w porthole · v oven door
 *              · F a fridge door · Z a freezer door · n a shelf of books · p a plain panel with a vent
 *   body       the carcass;  front: the doors and drawers if they differ;  top: the top
 *   feet       'plinth' | 'bun' | 'bracket' | 'legs' | 'caster' | 'claw' | 'none';  fh: their height
 *   crown      'flat' | 'cornice' | 'gallery' | 'pediment' | 'mirror' | 'splash' | 'burners' | 'console'
 *   holds      what open shelves and glass show: 'books' | 'plates' | 'jars' | 'bottles' | 'clothes' | 'tools' |
 *              'files' | 'cans' | 'linen' | 'shoes' | 'specimens' | 'records' | 'meat' | 'food' | 'toys'
 *   pull       'knob' | 'bar' | 'cup' | 'ring' | 'latch' | 'none';  knob: its colour
 *   used       'open' (the first drawer or door) | 'doors' (every door) | 'on' (lit, running) | 'broken' | 'blood'
 *   on         small things on the top
 */
module.exports = (kit, H) => {
  const { C, hex, mix, blend, rnd } = kit;
  const { D, L, fill, slab, asMat, pull } = H;
  const GLASS = hex('#4a6670'),
    GLASSL = hex('#9ebcc2'),
    DARK = hex('#1c1a20');
  const CONTENT = {
    books: ['#6b2332', '#2e4835', '#8a6a3a', '#3a3e5a', '#7a5a2a', '#4a3a2a'],
    plates: ['#d8d0b4', '#c8bea3', '#8aa0b0', '#d8d0b4'],
    jars: ['#7c9070', '#8a5a3a', '#a8904e', '#6a7a5a'],
    bottles: ['#3f5a3a', '#5a3a20', '#2e4835', '#7a5a30'],
    clothes: ['#5a4d42', '#3a4a5a', '#6a3a3a', '#7a7262', '#4a5a3a'],
    tools: ['#8b8e98', '#8a3a2e', '#6a4a30', '#4a4a55'],
    files: ['#c8bea3', '#b5a47c', '#a89e83', '#c8b48a'],
    cans: ['#8b8e98', '#a8642a', '#8a3a2e', '#7a8a5a'],
    linen: ['#c9c0a6', '#b8b0a0', '#a8a088', '#d0c8b0'],
    shoes: ['#3a2a1e', '#5a3a26', '#2a2830', '#6a4a30'],
    specimens: ['#9aa87a', '#c8b48a', '#7c9070', '#b8a07a'],
    records: ['#2a2830', '#3a3a40', '#c8bea3', '#2a2830'],
    meat: ['#8a3a3a', '#a85a4a', '#6a2a2a', '#c8a090'],
    food: ['#a8642a', '#c8bea3', '#7a8a5a', '#8a3a2e'],
    toys: ['#8a3a2e', '#3a5a7a', '#a8903a', '#4a6a4a'],
    vests: ['#b8602a', '#a8502a', '#c8702a', '#8a4a2a'],
    gear: ['#4d5238', '#6b6a48', '#3a3a40', '#8a6a42'],
  };
  for (const k of Object.keys(CONTENT)) CONTENT[k] = CONTENT[k].map(hex);

  /** What is kept on a shelf from x0 to x1 standing on yb, up to h rows tall. */
  function goods(c, x0, x1, yb, h, holds, seed) {
    const cols = CONTENT[holds] || CONTENT.books,
      r = rnd(seed);
    if (h < 1 || x1 < x0) return;
    let x = x0;
    while (x <= x1) {
      const k = cols[Math.floor(r() * cols.length)];
      if (holds === 'books' || holds === 'records' || holds === 'files') {
        const t = Math.max(1, h - Math.floor(r() * 2));
        c.col(x, yb - t + 1, yb, k);
        if (r() < 0.12 && x + 1 <= x1) {
          x++;
          continue;
        }
        x += 1;
      } else if (holds === 'plates') {
        c.col(x, yb - Math.min(h, 3) + 1, yb, k);
        c.set(x, yb - Math.min(h, 3) + 1, L(k));
        x += 2;
      } else if (holds === 'clothes' || holds === 'linen') {
        c.col(x, yb - h + 1, yb - (holds === 'clothes' ? Math.floor(r() * 3) : 0), k);
        x += 1;
      } else if (holds === 'shoes') {
        c.rect(x, yb - 1, x + 1, yb, k);
        c.set(x, yb - 1, L(k));
        x += 3;
      } else {
        const t = Math.min(h, 2 + Math.floor(r() * 2));
        c.rect(x, yb - t + 1, Math.min(x1, x + 1), yb, k);
        c.set(x, yb - t + 1, L(k));
        x += 3;
      }
    }
  }

  /** Parse 'dd', 'oo:14' into [{ cells, h }]. */
  function parse(rows, avail) {
    const out = rows.map((s) => {
      const [cells, n] = s.split(':');
      return { cells: cells.split(''), h: n ? Number(n) : 0 };
    });
    const fixed = out.reduce((n, r) => n + (r.h ? r.h + 1 : 0), 0),
      free = out.filter((r) => !r.h);
    let left = avail - fixed;
    free.forEach((r, i) => {
      r.h = Math.max(2, Math.round(left / (free.length - i)) - 1);
      left -= r.h + 1;
    });
    return out;
  }

  /** One cell of the front. Returns where it opens to: { kind, x0, y0, x1, y1 }. */
  function cell(c, p, kind, x0, y0, x1, y1, i, n, S) {
    const Fm = p.front,
      k = Fm.c,
      wdt = x1 - x0 + 1,
      mid = (x0 + x1) >> 1;
    const handle = (x, y, vertical) => {
      if (p.pull === 'none') return;
      if (vertical && (p.pull === 'bar' || p.pull === 'vbar')) pull(c, x, y, 'vbar', p.knob, 3);
      else pull(c, x, y, p.pull, p.knob, Math.min(5, wdt - 2));
    };
    const doorEdge = n === 1 ? x1 - 2 : i % 2 === 0 ? x1 - 1 : x0 + 1; // the handle side
    switch (kind) {
      case 'd':
      case 'f': {
        H.raised(c, x0, y0, x1, y1, Fm, S);
        if (kind === 'f') {
          c.rect(mid - 1, y0 + 1, mid + 1, y0 + 1, hex('#c8bea3'));
          handle(mid, Math.min(y1 - 1, y0 + 3));
        } else if (wdt > 12 && p.pull !== 'bar') {
          handle(x0 + 3, (y0 + y1) >> 1);
          handle(x1 - 3, (y0 + y1) >> 1);
        } else handle(mid, (y0 + y1) >> 1);
        break;
      }
      case 'o':
      case 'p': {
        H.raised(c, x0, y0, x1, y1, Fm, S);
        if (wdt > 4 && y1 - y0 > 5) H.sunk(c, x0 + 1 + (wdt > 7 ? 1 : 0), y0 + 2, x1 - 1 - (wdt > 7 ? 1 : 0), y1 - 2, Fm, S + 1);
        if (kind === 'p') for (let y = y1 - 3; y < y1 - 1; y++) c.row(y, x0 + 2, x1 - 2, mix(k, 0.5));
        handle(doorEdge, y0 + Math.min(Math.floor((y1 - y0) / 2), 6), true);
        break;
      }
      case 'g':
      case 'm': {
        c.rect(x0, y0, x1, y1, k);
        c.row(y0, x0, x1, L(k));
        c.col(x0, y0, y1, L(k));
        const gx0 = x0 + 1,
          gx1 = x1 - 1,
          gy0 = y0 + 1,
          gy1 = y1 - 1;
        if (kind === 'm') {
          c.rect(gx0, gy0, gx1, gy1, mix(GLASSL, 0.85));
          for (let d = 0; d < Math.min(gx1 - gx0, gy1 - gy0); d += 1) if (d % 4 < 2) c.set(gx0 + d, gy1 - d - 1, GLASSL);
          c.col(gx1, gy0, gy1, mix(GLASSL, 0.65));
        } else {
          c.rect(gx0, gy0, gx1, gy1, mix(GLASS, 0.75));
          const shelf = Math.max(3, p.shelfStep || 5);
          for (let y = gy1; y > gy0; y -= shelf) {
            goods(c, gx0, gx1, y - 1, shelf - 2, p.holds, S + y);
            c.row(y, gx0, gx1, mix(k, 0.6));
          }
          for (let d = 0; d < 3; d++) c.set(gx0 + d, gy0 + 2 - d + 1, blend(GLASSL, C.white, 0.3)); // a glint
        }
        handle(doorEdge, y0 + Math.min(Math.floor((y1 - y0) / 2), 6), true);
        break;
      }
      case 'l': {
        H.raised(c, x0, y0, x1, y1, Fm, S);
        for (let y = y0 + 2; y < y1 - 1; y += 2) c.row(y, x0 + 2, x1 - 2, D(k));
        handle(doorEdge, (y0 + y1) >> 1, true);
        break;
      }
      case 's':
      case 'n':
      case 'c': {
        H.hollow(c, x0, y0, x1, y1, k);
        const step = kind === 'c' ? y1 - y0 + 1 : Math.max(4, p.shelfStep || 6);
        for (let y = y1; y > y0 + 1; y -= step) {
          goods(c, x0 + 1, x1 - 1, y - (kind === 'c' ? 0 : 1), Math.min(step - 2, kind === 'n' ? 5 : 4), kind === 'c' ? 'shoes' : kind === 'n' ? 'books' : p.holds, S + y * 3);
          if (kind !== 'c') c.row(y, x0, x1, mix(k, 0.85));
        }
        break;
      }
      case 'b':
        H.raised(c, x0, y0, x1, y1, Fm, S);
        break;
      case 't': {
        H.raised(c, x0, y0, x1, y1, Fm, S);
        c.rect(x0 + 2, y0 + 1, x1 - 2, y1 - 1, hex('#1e2a30'));
        c.set(x0 + 2, y0 + 1, null);
        c.set(x1 - 2, y0 + 1, null);
        c.set(x0 + 3, y0 + 2, hex('#4a5a60'));
        break;
      }
      case 'h': {
        c.rect(x0, y0, x1, y1, hex('#2e2c30'));
        c.row(y0, x0, x1, hex('#5a5a60'));
        c.row((y0 + y1) >> 1, x0 + 2, x1 - 6, hex('#8a7a4a'));
        for (let x = x1 - 4; x <= x1 - 1; x += 2) H.dial(c, x, y0 + 1, C.steel);
        break;
      }
      case 'r':
        c.rect(x0, y0, x1, y1, mix(k, 0.8));
        for (let y = y0 + 1; y < y1; y++) for (let x = x0 + 1; x < x1; x++) if ((x + y) % 2) c.set(x, y, mix(k, 0.6));
        break;
      case 'k': {
        c.rect(x0, y0, x1, y1, mix(k, 0.9));
        c.row(y0, x0, x1, L(k));
        for (let x = x0 + 2; x < x1 - 1; x += 3) H.dial(c, x, y0 + Math.max(0, ((y1 - y0) >> 1) - 0), C.steel);
        break;
      }
      case 'w': {
        H.raised(c, x0, y0, x1, y1, Fm, S);
        const r2 = Math.min(wdt, y1 - y0 + 1) - 3;
        const cx = mid,
          cy = (y0 + y1) >> 1;
        c.oval(cx - (r2 >> 1) - 1, cy - (r2 >> 1) - 1, cx + (r2 >> 1) + 1, cy + (r2 >> 1) + 1, hex('#8b8e98'));
        c.oval(cx - (r2 >> 1), cy - (r2 >> 1), cx + (r2 >> 1), cy + (r2 >> 1), hex('#2a3038'));
        c.set(cx - (r2 >> 1) + 1, cy - (r2 >> 1) + 1, GLASSL);
        break;
      }
      case 'v': {
        H.raised(c, x0, y0, x1, y1, Fm, S);
        c.row(y0 + 1, x0 + 2, x1 - 2, hex('#a9adb4')); // the handle bar
        c.rect(x0 + 2, y0 + 3, x1 - 2, y1 - 2, hex('#2a2628'));
        c.set(x0 + 3, y0 + 4, hex('#5a4a40'));
        break;
      }
      case 'F':
      case 'Z': {
        H.raised(c, x0, y0, x1, y1, Fm, S);
        const hc = p.handle ? H.col(p.handle) : hex('#a9adb4'),
          hy0 = kind === 'F' ? y0 + 2 : Math.max(y0 + 1, y1 - 4),
          hy1 = kind === 'F' ? Math.min(y1 - 2, y0 + 9) : y1 - 1;
        c.col(x1 - 2, hy0, hy1, hc);
        c.set(x1 - 2, hy0, L(hc));
        c.col(x1 - 1, hy0 + 1, hy1, D(hc));
        if (kind === 'F' && y1 - y0 > 14) c.row(y1 - 3, x0 + 2, x1 - 4, D(k)); // the crisper's line
        break;
      }
      case 'q': {
        /* a dishwasher's door: a handle along the top, a plain front */
        H.raised(c, x0, y0, x1, y1, Fm, S);
        c.row(y0 + 1, x0 + 2, x1 - 2, hex('#a9adb4'));
        c.row(y0 + 2, x0 + 2, x1 - 2, D(k));
        break;
      }
      default:
        H.raised(c, x0, y0, x1, y1, Fm, S);
    }
    return { kind, x0, y0, x1, y1 };
  }

  /** What a cell looks like opened. */
  function openCell(c, p, o, S, how) {
    const k = p.front.c,
      body = p.body.c;
    if (o.kind === 'd' || o.kind === 'f') {
      /* pulled out: the front a row lower, the box and what is in it showing above */
      const { x0, y0, x1, y1 } = o;
      c.rect(x0, y0, x1, y1 + 1, mix(body, 0.4));
      H.raised(c, x0 - 1, y0 + 2, x1 + 1, y1 + 2, p.front, S);
      c.row(y1 + 2, x0 - 1, x1 + 1, D(k));
      goods(c, x0 + 1, x1 - 1, y0 + 1, 2, o.kind === 'f' ? 'files' : p.drawerHolds || 'clothes', S + 3);
      H.pull(c, (x0 + x1) >> 1, ((y0 + y1) >> 1) + 2, p.pull === 'none' ? 'knob' : p.pull, p.knob, 3);
      return;
    }
    if (o.kind === 'q') {
      const { x0, y0, x1, y1 } = o;
      c.rect(x0, y0, x1, y1, hex('#2a2a30'));
      for (const y of [y0 + 3, y1 - 2]) {
        c.row(y, x0 + 1, x1 - 1, hex('#8b8e98'));
        for (let x = x0 + 2; x < x1 - 1; x += 2) c.col(x, y - 2, y - 1, hex('#d8d0b4'));
      }
      c.rect(x0 - 1, y1 + 1, x1 + 1, y1 + 2, p.front.c); // the door let down
      c.row(y1 + 1, x0 - 1, x1 + 1, L(p.front.c));
      if (how === 'on' || p.steam) H.wisp(c, (x0 + x1) >> 1, y0 - 1, 3, hex('#b8b8b0'));
      return;
    }
    if ('ogmlpFZvw'.includes(o.kind)) {
      const { x0, y0, x1, y1 } = o;
      if (o.kind === 'v') {
        /* an oven door down: the dark inside, the door lying open below */
        c.rect(x0 + 1, y0, x1 - 1, y1, hex('#1a1416'));
        c.row(y1 - 2, x0 + 2, x1 - 2, hex('#6a6a70'));
        if (how === 'on' || p.ovenGlow) c.row(y1 - 1, x0 + 2, x1 - 2, C.flame);
        if (p.ovenHolds) H.prop(c, p.ovenHolds, x0 + 2, y1 - 3, true);
        return;
      }
      if (o.kind === 'w') {
        const cx = (x0 + x1) >> 1,
          cy = (y0 + y1) >> 1,
          r2 = Math.min(x1 - x0 + 1, y1 - y0 + 1) - 3;
        c.oval(cx - (r2 >> 1), cy - (r2 >> 1), cx + (r2 >> 1), cy + (r2 >> 1), how === 'on' ? hex('#8aa8b8') : hex('#3a4048'));
        if (how === 'on') {
          c.row(cy, cx - (r2 >> 1) + 1, cx + (r2 >> 1) - 1, hex('#c8d8d8'));
          c.set(cx - 1, cy + 1, hex('#6a3a3a'));
          c.set(cx + 1, cy - 1, hex('#3a4a6a'));
        } else {
          /* the door swung open to the left: its ring standing out from the front */
          c.oval(x0 - 4, cy - (r2 >> 1) - 1, x0 + 1, cy + (r2 >> 1) + 1, hex('#8b8e98'));
          c.oval(x0 - 3, cy - (r2 >> 1), x0, cy + (r2 >> 1), hex('#3a4048'));
          goods(c, cx - (r2 >> 1) + 1, cx + (r2 >> 1) - 1, cy + (r2 >> 1) - 1, 2, 'clothes', S);
        }
        return;
      }
      /* a door swung out: the hollow with its shelves, the door narrowed beside the opening */
      H.hollow(c, x0, y0, x1, y1, body);
      const step = Math.max(4, p.shelfStep || 6),
        inside = o.kind === 'F' || o.kind === 'Z' ? p.fridgeHolds || 'food' : p.holds || 'clothes';
      if (inside === 'clothes') {
        c.row(y0 + 2, x0 + 1, x1 - 1, hex('#6a6a70'));
        goods(c, x0 + 1, x1 - 1, y1 - 2, Math.max(2, y1 - y0 - 5), 'clothes', S);
      } else
        for (let y = y1 - 1; y > y0 + 1; y -= step) {
          if (o.kind === 'F' || o.kind === 'Z') c.row(y, x0 + 1, x1 - 1, hex('#c8c8c0'));
          else c.row(y, x0, x1, mix(body, 0.7));
          goods(c, x0 + 1, x1 - 1, y - 1, Math.min(step - 2, 4), inside, S + y);
        }
      if (o.kind === 'F' || o.kind === 'Z') c.row(y0, x0, x1, how === 'on' ? C.glow : hex('#e0dcc8')); // the light inside
      const dw = Math.max(2, Math.round((x1 - x0 + 1) * 0.45)),
        leftHinge = o.hinge === 'L';
      const dx0 = leftHinge ? x0 - dw : x1 + 1,
        dx1 = leftHinge ? x0 - 1 : x1 + dw;
      H.raised(c, dx0, y0 - 1, dx1, y1 + 1, p.front, S + 5);
      if (o.kind === 'm' || o.kind === 'g') c.rect(dx0 + 1, y0 + 1, dx1 - 1, y1 - 1, mix(GLASSL, 0.7));
      if (o.kind === 'F' || o.kind === 'Z') for (let y = y0 + 2; y < y1; y += 4) c.row(y, dx0 + 1, dx1 - 1, hex('#c8c8c0'));
    }
  }

  /** The whole front of a case, W wide; returns the cells. */
  function caseFront(c, p, used, W) {
    const fy = p.h - 2,
      fh = p.feet === 'none' ? 0 : p.fh,
      bot = fy - fh,
      top = p.topY,
      body = p.body,
      S = p.seed,
      cells = [];
    /* feet */
    const kf = (p.feetM || body).c;
    switch (p.feet) {
      case 'plinth':
        c.rect(1, bot + 1, W - 2, fy, D(kf));
        c.row(bot + 1, 1, W - 2, kf);
        break;
      case 'bun':
      case 'claw':
      case 'legs':
      case 'caster':
      case 'bracket':
        H.legs(c, [2, W - 4], bot + 1, fy, p.feet === 'bracket' ? 'block' : p.feet === 'legs' ? 'taper' : p.feet, asMat(p.feetM || body), 2);
        if (p.feet === 'bracket') {
          c.set(4, bot + 1, kf);
          c.set(W - 5, bot + 1, kf);
        }
        break;
      default:
    }
    /* the carcass */
    slab(c, 1, top, W - 2, bot, body, S);
    /* the crown */
    const crown = p.crown;
    if (crown === 'cornice' || crown === 'pediment') {
      c.rect(0, top - 1, W - 1, top, body.c);
      c.row(top - 1, 0, W - 1, L(body.c));
      c.row(top + 1, 1, W - 2, D(body.c));
      if (crown === 'pediment') {
        const m = W >> 1;
        c.poly([[2, top - 1], [m, top - 4], [W - 3, top - 1]], body.c);
        c.line(2, top - 1, m, top - 4, L(body.c));
      }
    } else if (crown === 'gallery') {
      c.row(top - 1, 1, W - 2, body.c);
      for (let x = 1; x < W - 1; x += 2) c.set(x, top - 2, body.c);
    } else if (crown === 'splash') {
      c.rect(1, top - 3, W - 2, top - 1, (p.splashM ? asMat(p.splashM) : body).c);
      c.row(top - 3, 1, W - 2, L((p.splashM ? asMat(p.splashM) : body).c));
      if (p.burners !== false) for (const x of [3, W - 6]) c.row(top, x, x + 2, hex('#3a3a42'));
    } else if (crown === 'console') {
      c.rect(1, top - 3, W - 2, top - 1, (p.consoleM ? asMat(p.consoleM) : body).c);
      c.row(top - 3, 1, W - 2, L((p.consoleM ? asMat(p.consoleM) : body).c));
      for (let x = 3; x < W - 4; x += 4) H.dial(c, x, top - 2, C.steel);
      c.row(top, 1, W - 2, L(body.c));
      if (!used || !p.toplid) c.row(top + 1, 3, W - 4, D(body.c)); // the lid's edge
    } else c.row(top, 1, W - 2, L(body.c));
    /* the fronts */
    const inner0 = 2,
      inner1 = W - 3,
      rows = parse(p.rows, bot - (top + 2) + 1);
    let y = top + 2;
    rows.forEach((r, ri) => {
      const n = r.cells.length,
        wEach = (inner1 - inner0 + 1 - (n - 1)) / n;
      r.cells.forEach((kind, i) => {
        const x0 = Math.round(inner0 + i * (wEach + 1)),
          x1 = Math.round(inner0 + i * (wEach + 1) + wEach) - 1;
        const o = cell(c, p, kind, x0, y, x1, Math.min(bot - 1, y + r.h - 1), i, n, S + ri * 7 + i);
        o.hinge = n === 1 ? 'L' : i % 2 === 0 ? 'L' : 'R';
        cells.push(o);
      });
      y += r.h + 1;
    });
    return cells;
  }

  /** A case from the side: its panel, the crown and feet; opened, the drawer or door sticks out to the right. */
  function caseSide(c, p, used, SW) {
    const fy = p.h - 2,
      fh = p.feet === 'none' ? 0 : p.fh,
      bot = fy - fh,
      top = p.topY,
      body = p.body,
      S = p.seed + 2;
    if (p.feet === 'plinth') {
      c.rect(1, bot + 1, SW - 2, fy, D(body.c));
      c.row(bot + 1, 1, SW - 2, body.c);
    } else if (p.feet !== 'none') H.legs(c, [2, SW - 4], bot + 1, fy, p.feet === 'bracket' ? 'block' : p.feet === 'legs' ? 'taper' : p.feet, asMat(p.feetM || body), 2);
    slab(c, 1, top, SW - 2, bot, body, S);
    if (SW > 8 && bot - top > 8 && p.sidePanel !== false) H.sunk(c, 3, top + 3, SW - 4, bot - 3, body, S + 1);
    if (p.crown === 'cornice' || p.crown === 'pediment') {
      c.rect(1, top - 1, SW - 1, top, body.c);
      c.row(top - 1, 1, SW - 1, L(body.c));
    } else if (p.crown === 'splash') c.rect(1, top - 3, 3, top - 1, (p.splashM ? asMat(p.splashM) : body).c);
    else if (p.crown === 'gallery') c.row(top - 1, 1, SW - 2, body.c);
    c.col(SW - 2, top, bot, D(D(body.c))); // the front edge
    if (used && (p.used === 'open' || p.used === 'doors')) {
      const first = p.rows.findIndex((r) => /[dfoglmpFZ]/.test(r));
      if (first >= 0) {
        const rowsP = parse(p.rows, bot - (top + 2) + 1);
        let y = top + 2;
        for (let i = 0; i < first; i++) y += rowsP[i].h + 1;
        const hr = rowsP[first].h,
          kind = rowsP[first].cells.find((x) => 'dfoglmpFZ'.includes(x));
        if (kind === 'd' || kind === 'f') {
          c.rect(SW - 2, y, SW + 3, y + hr - 1, p.front.c);
          c.row(y, SW - 2, SW + 3, L(p.front.c));
          c.col(SW + 3, y, y + hr - 1, D(p.front.c));
        } else {
          c.rect(SW - 1, y - 1, SW + 4, y, p.front.c);
          c.rect(SW + 3, y - 1, SW + 4, y + hr, p.front.c);
          c.col(SW + 4, y - 1, y + hr, D(p.front.c));
        }
      }
    }
  }

  /** A case: rows of fronts on a carcass, with its crown, feet and what stands on it. */
  function kase(p0) {
    const p = { w: 24, h: 30, sw: 13, rows: ['dd', 'dd', 'dd'], feet: 'bun', fh: 2, crown: 'flat', pull: 'knob', used: 'open', ...p0 };
    p.body = asMat(p.body || p.wood || C.wood);
    p.front = asMat(p.front || p.body);
    p.knob = p.knob || C.brass;
    const crownH = p.crown === 'pediment' ? 4 : p.crown === 'splash' || p.crown === 'console' ? 3 : p.crown === 'cornice' || p.crown === 'gallery' ? 2 : 0,
      mirrorH = p.crown === 'mirror' ? p.mirrorH || 12 : 0;
    p.topY = 1 + crownH + mirrorH;
    const H0 = p.h;
    const draw = (c, u, W, isSide) => {
      if (p.crown === 'mirror' && !isSide) {
        /* a mirror standing on the top, in its frame */
        const mx0 = 3,
          mx1 = W - 4,
          my0 = 1,
          my1 = p.topY - 1;
        c.rect(mx0, my0, mx1, my1, p.body.c);
        c.row(my0, mx0, mx1, L(p.body.c));
        c.rect(mx0 + 1, my0 + 1, mx1 - 1, my1 - 1, mix(GLASSL, 0.8));
        for (let d = 0; d < Math.min(mx1 - mx0, my1 - my0) - 2; d++) if (d % 3 < 2) c.set(mx0 + 2 + d, my1 - 2 - d, GLASSL);
        if (u && p.used === 'broken') {
          c.line(mx0 + 3, my0 + 2, mx1 - 3, my1 - 2, DARK);
          c.line(mx1 - 4, my0 + 2, mx0 + 4, my1 - 3, DARK);
        }
      } else if (p.crown === 'mirror' && isSide) {
        c.rect(3, 1, 4, p.topY - 1, p.body.c);
      }
      if (isSide) caseSide(c, p, u, W);
      else {
        const cells = caseFront(c, p, u, W);
        if (u && p.used === 'open') {
          const o = cells.find((x) => 'dfoglmpqFZvw'.includes(x.kind));
          if (o) openCell(c, p, o, p.seed + 9, p.used);
        } else if (u && p.used === 'doors') {
          for (const o of cells) if ('oglmpFZ'.includes(o.kind)) openCell(c, p, o, p.seed + 10, p.used);
        } else if (u && p.used === 'on') {
          for (const o of cells) onCell(c, p, o);
        } else if (u && p.used === 'blood') H.wear(c, ['blood3'], p.seed + 11, true);
        else if (u && p.used === 'spill') {
          const o = cells.find((x) => 'snc'.includes(x.kind));
          if (o) {
            H.hollow(c, o.x0, o.y0, o.x1, o.y1, p.body.c);
            goods(c, o.x0 + 1, o.x0 + 3, o.y1 - 1, 3, o.kind === 'n' ? 'books' : p.holds, p.seed + 12);
            goods(c, 1, W - 2, p.h - 2, 2, o.kind === 'n' ? 'books' : o.kind === 'c' ? 'shoes' : p.holds, p.seed + 13);
          }
        } else if (u && p.used === 'lid') {
          /* the top lid raised: the tub inside */
          const t = p.topY;
          c.rect(3, t, W - 4, t + 2, hex('#2a2a30'));
          c.row(t + 1, 4, W - 5, p.tubC ? H.col(p.tubC) : hex('#8aa8b8'));
          c.rect(3, t - 7, W - 4, t - 4, p.body.c);
          c.row(t - 7, 3, W - 4, L(p.body.c));
        } else if (u && p.used === 'broken') {
          for (const o of cells)
            if (o.kind === 'g' || o.kind === 't' || o.kind === 'm') {
              c.line(o.x0 + 1, o.y0 + 1, o.x1 - 1, o.y1 - 2, DARK);
              c.line(o.x1 - 1, o.y0 + 2, ((o.x0 + o.x1) >> 1) - 1, o.y1 - 1, DARK);
            }
        }
      }
      if (p.on && !(p.crown === 'mirror' && !isSide)) {
        const lit = u && (p.used === 'on' || p.litOn);
        H.props(c, isSide ? p.on.slice(0, 1) : p.on, 2, W - 3, p.topY - (p.crown === 'cornice' ? 2 : p.crown === 'gallery' ? 2 : 1), lit);
      }
      if (p.x) p.x(c, p, isSide ? 's' : 'f', u, { top: p.topY, fy: p.h - 2, W });
    };
    /* room beside the carcass for a door swung open: as wide as half the widest door */
    let doorW = 0;
    for (const r of p.rows) {
      const cells = r.split(':')[0];
      if (/[oglmpFZ]/.test(cells)) doorW = Math.max(doorW, Math.floor((p.w - 4 - (cells.length - 1)) / cells.length));
    }
    const pad = (p.used === 'open' || p.used === 'doors') && doorW ? Math.max(2, Math.round(doorW * 0.45)) + 1 : 0;
    return {
      w: p.w,
      h: H0,
      sw: p.sw,
      sh: H0,
      top: Math.max(0, H.propsH(p.on) - (p.crown === 'mirror' ? 99 : 0)),
      f: (c, u) => draw(c, u, p.w, false),
      s: (c, u) => draw(c, u, p.sw, true),
      u: pad ? [pad, 0, pad] : null,
      su: pad ? [0, 0, 5] : null,
      solid: p.solid,
    };
  }
  /** A cell switched on: a screen lit, dials glowing, a porthole full of suds. */
  function onCell(c, p, o) {
    if (o.kind === 't') {
      c.rect(o.x0 + 2, o.y0 + 1, o.x1 - 2, o.y1 - 1, p.screenOn ? H.col(p.screenOn) : hex('#9fb8bc'));
      for (let y = o.y0 + 2; y < o.y1 - 1; y += 2) c.row(y, o.x0 + 3, o.x1 - 3, p.screenOn ? L(H.col(p.screenOn)) : hex('#c8d4d4'));
    } else if (o.kind === 'h') c.row((o.y0 + o.y1) >> 1, o.x0 + 2, o.x1 - 6, C.glow);
    else if (o.kind === 'k') c.set(o.x1 - 1, o.y0, hex('#d2392c'));
    else if (o.kind === 'w' || o.kind === 'v') openCell(c, p, o, p.seed, 'on');
  }

  /* ---------- presets ---------- */
  const preset = (d) => (p) => kase({ ...d, ...p });

  /** A metal rack of open shelves: four posts and the boards, loaded. */
  function rack(p0) {
    const p = { w: 24, h: 34, sw: 12, shelves: 4, holds: 'cans', used: 'fallen', ...p0 };
    const m = asMat(p.frame || p.wood || H.M('#6a6a70'));
    const board = asMat(p.board || m);
    const draw = (c, u, W, isSide) => {
      const fy = p.h - 2,
        step = Math.floor((fy - 2) / p.shelves);
      c.col(1, 1, fy, m.c);
      c.col(W - 2, 1, fy, m.c);
      c.set(1, 1, L(m.c));
      if (!isSide && W > 18) c.col(W >> 1, 1, fy, D(m.c));
      for (let i = 0; i < p.shelves; i++) {
        const y = 2 + i * step + step - 1;
        c.rect(1, y, W - 2, y + (p.thick ? 1 : 0), board.c);
        c.row(y, 1, W - 2, L(board.c));
        const fallen = u && p.used === 'fallen' && i === 1;
        if (!isSide && !fallen) goods(c, 2, W - 3, y - 1, Math.min(step - 2, 5), p.holds, p.seed + i * 5);
        if (isSide) goods(c, 2, W - 3, y - 1, Math.min(step - 2, 3), p.holds, p.seed + i * 7);
      }
      if (u && p.used === 'fallen' && !isSide) goods(c, 2, W + 3, fy, 2, p.holds, p.seed + 99); // spilled on the floor
      if (p.x) p.x(c, p, isSide ? 's' : 'f', u, { fy, step });
    };
    return { w: p.w, h: p.h, sw: p.sw, sh: p.h, f: (c, u) => draw(c, u, p.w, false), s: (c, u) => draw(c, u, p.sw, true), u: p.used === 'fallen' ? [0, 0, 5] : null };
  }

  /** A chest freezer: a long low box with its lid; used, the lid up and what is frozen inside. */
  function freezer(p0) {
    const p = { w: 30, h: 18, sw: 15, holds: 'meat', used: 'open', ...p0 };
    const B = asMat(p.body || H.M('#d6d2c4'));
    const draw = (c, u, W, isSide) => {
      const fy = p.h - 2,
        top = fy - 11;
      slab(c, 1, top, W - 2, fy - 1, B, p.seed);
      c.row(fy, 2, W - 3, mix(B.c, 0.5));
      if (u) {
        if (!isSide) {
          /* the lid raised against the wall behind */
          c.rect(2, top - 9, W - 3, top - 1, mix(B.c, 0.92));
          c.row(top - 9, 2, W - 3, L(B.c));
          c.rect(4, top - 7, W - 5, top - 2, mix(B.c, 0.8));
          c.rect(2, top, W - 3, top + 2, hex('#b8c8cc')); // frost on the rim
          goods(c, 3, W - 4, top + 1, 2, p.holds, p.seed + 3);
          for (let x = 4; x < W - 4; x += 5) c.set(x, top, hex('#d8e4e6'));
        } else {
          c.rect(1, top - 9, 2, top - 1, B.c);
          c.row(top, 3, W - 2, hex('#b8c8cc'));
        }
      } else {
        c.row(top, 1, W - 2, L(B.c));
        c.row(top + 2, 2, W - 3, D(B.c)); // the lid's edge
        if (!isSide) {
          c.rect((W >> 1) - 2, top + 3, (W >> 1) + 1, top + 3, hex('#8b8e98')); // the latch
          if (p.lock) c.set(W >> 1, top + 4, hex('#9a7a34'));
        }
      }
      if (!isSide) {
        c.row(fy - 3, 3, 7, mix(B.c, 0.6)); // vent
        c.row(fy - 2, 3, 7, mix(B.c, 0.6));
        c.set(W - 5, top + 5, u ? hex('#5fb86a') : hex('#3a5a3a'));
      }
      if (p.on && !u) H.props(c, isSide ? p.on.slice(0, 1) : p.on, 3, W - 4, top - 1, false);
      if (p.x) p.x(c, p, isSide ? 's' : 'f', u, { top, fy });
    };
    return { w: p.w, h: p.h, sw: p.sw, sh: p.h, top: Math.max(9 - (p.h - 18), H.propsH(p.on)), f: (c, u) => draw(c, u, p.w, false), s: (c, u) => draw(c, u, p.sw, true) };
  }

  /** A TV set or monitor on a stand or a cart: the stand is a case (or legs), the set on top. */
  function tvstand(p0) {
    const p = { w: 26, h: 18, sw: 14, rows: ['ss'], feet: 'caster', fh: 2, holds: 'records', used: 'on', tv: { w: 18, h: 14 }, ...p0 };
    const tv = p.tv,
      inner = kase({ ...p, on: null, used: p.used === 'on' ? 'none' : p.used });
    const tvDraw = (c, x, yb, W, u) => {
      const T = asMat(tv.body || H.M('#5a4d42', 'grain')),
        y0 = yb - tv.h + 1;
      slab(c, x, y0, x + W - 1, yb, T, p.seed + 30);
      const sx1 = x + W - (tv.knobs === false ? 3 : 6);
      c.rect(x + 2, y0 + 2, sx1, yb - 2, hex('#1e2a30'));
      c.set(x + 2, y0 + 2, null);
      c.set(sx1, yb - 2, null);
      if (u) {
        const on = tv.on ? H.col(tv.on) : hex('#9fb8bc');
        c.rect(x + 3, y0 + 3, sx1 - 1, yb - 3, on);
        for (let yy = y0 + 4; yy < yb - 3; yy += 2) for (let xx = x + 3; xx < sx1; xx++) if ((xx * 7 + yy * 3) % 5 === 0) c.set(xx, yy, L(on));
      } else c.set(x + 3, y0 + 3, hex('#4a5a60'));
      if (tv.knobs !== false) {
        H.dial(c, x + W - 4, y0 + 3, C.steel);
        H.dial(c, x + W - 4, y0 + 6, C.steel);
        c.rect(x + W - 4, y0 + 9, x + W - 3, yb - 2, mix(T.c, 0.6));
      }
      if (tv.ears) {
        c.line(x + (W >> 1), y0 - 1, x + (W >> 1) - 3, y0 - 5, hex('#8b8e98'));
        c.line(x + (W >> 1), y0 - 1, x + (W >> 1) + 3, y0 - 5, hex('#8b8e98'));
      }
    };
    const extra = tv.h + (tv.ears ? 5 : 0);
    return {
      w: p.w,
      h: p.h + extra,
      sw: p.sw,
      sh: p.h + extra,
      f: (c, u) => {
        const t = H.blank(c, p.w, p.h);
        inner.f(t, u);
        c.stamp(t, 0, extra);
        tvDraw(c, (p.w - tv.w) >> 1, extra, tv.w, u && p.used === 'on');
        if (p.x) p.x(c, p, 'f', u, { top: extra });
      },
      s: (c, u) => {
        const t = H.blank(c, p.sw, p.h);
        inner.s(t, u);
        c.stamp(t, 0, extra);
        const dw = Math.min(p.sw - 2, tv.d || 12);
        const T = asMat(tv.body || H.M('#5a4d42', 'grain'));
        slab(c, (p.sw - dw) >> 1, extra - tv.h + 1, ((p.sw - dw) >> 1) + dw - 1, extra, T, p.seed + 31);
        c.rect(((p.sw - dw) >> 1) + dw - 3, extra - tv.h + 3, ((p.sw - dw) >> 1) + dw - 2, extra - 2, mix(T.c, 0.6));
        if (p.x) p.x(c, p, 's', u, { top: extra });
      },
    };
  }

  /** A hall tree: a tall back with hooks and a mirror over a bench box. */
  function halltree(p0) {
    const p = { w: 22, h: 42, sw: 12, used: 'coats', ...p0 };
    const B = asMat(p.body || p.wood || C.wood);
    const draw = (c, u, W, isSide) => {
      const fy = p.h - 2,
        seat = fy - 10;
      if (!isSide) {
        slab(c, 2, 1, W - 3, seat - 1, B, p.seed);
        c.rect(1, 1, W - 2, 2, B.c);
        c.row(1, 1, W - 2, L(B.c));
        if (p.mirror !== false) {
          c.rect(5, 5, W - 6, 16, mix(GLASSL, 0.8));
          for (let d = 0; d < 8; d++) if (d % 3 < 2) c.set(6 + d, 14 - d, GLASSL);
          c.frame(4, 4, W - 5, 17, D(B.c));
        }
        for (const x of [3, W - 4, 7, W - 8]) {
          c.set(x, 20, hex('#8b8e98'));
          c.set(x, 21, hex('#8b8e98'));
        }
        const bench = kase({ w: W, h: fy - seat + 3, sw: p.sw, rows: p.rows || ['dd'], feet: 'bun', fh: 1, body: B, front: p.front, used: 'none', seed: p.seed + 1, pull: p.pull || 'knob' });
        const t = H.blank(c, W, fy - seat + 3);
        bench.f(t, false);
        c.stamp(t, 0, seat - 1);
        if (u && p.used === 'coats') {
          const cols = [H.col(p.coat || '#4a4a3a'), H.col(p.coat2 || '#6a3a2a')];
          [3, W - 8].forEach((x, i) => {
            fill(c, x - 1, 21, x + 3, 31, asMat(cols[i]), p.seed + i);
            c.row(21, x, x + 2, L(cols[i]));
            c.col(x + 1, 23, 31, D(cols[i]));
          });
          H.prop(c, 'hat', W - 8, 19, false);
        } else if (u && p.used === 'open') {
          c.rect(4, seat + 1, W - 5, seat + 4, mix(B.c, 0.4));
          goods(c, 5, W - 6, seat + 3, 2, 'shoes', p.seed);
        }
      } else {
        c.rect(1, 1, 3, seat, B.c);
        c.col(1, 1, seat, L(B.c));
        slab(c, 1, seat, W - 2, fy - 1, B, p.seed + 2);
        c.row(seat, 1, W - 2, L(B.c));
        H.legs(c, [2, W - 4], fy, fy, 'bun', B, 2);
        c.set(4, 20, hex('#8b8e98'));
        c.set(5, 21, hex('#8b8e98'));
        if (u && p.used === 'coats') {
          fill(c, 3, 21, 6, 31, asMat(H.col(p.coat || '#4a4a3a')), p.seed);
        }
      }
      if (p.x) p.x(c, p, isSide ? 's' : 'f', u, { seat, fy });
    };
    return { w: p.w, h: p.h, sw: p.sw, sh: p.h, f: (c, u) => draw(c, u, p.w, false), s: (c, u) => draw(c, u, p.sw, true) };
  }

  /** A vanity: a cabinet with a basin let into its top, a tap, and a mirror cabinet above. */
  function vanity(p0) {
    const p = { w: 22, h: 22, sw: 13, rows: ['oo'], feet: 'plinth', fh: 1, used: 'on', mirror: true, mirrorH: 14, ...p0 };
    const B = asMat(p.body || p.wood || C.wood),
      top = asMat(p.top || H.M('#c8c4b4')),
      basin = H.col(p.basin || '#d6d2c4');
    const inner = kase({ ...p, crown: 'flat', on: null, used: p.used === 'on' ? 'none' : p.used, body: B });
    const MH = p.mirror ? p.mirrorH + 1 : 0;
    const draw = (c, u, isSide) => {
      const W = isSide ? p.sw : p.w,
        t = H.blank(c, W, p.h);
      (isSide ? inner.s : inner.f)(t, u);
      c.stamp(t, 0, MH);
      const ty = MH + 1;
      c.rect(0, ty - 1, W - 1, ty, top.c);
      c.row(ty - 1, 0, W - 1, L(top.c));
      if (!isSide) {
        c.rect((W >> 1) - 4, ty - 1, (W >> 1) + 3, ty - 1, mix(basin, 0.7));
        c.set(W >> 1, ty - 3, hex('#a9adb4'));
        c.set(W >> 1, ty - 2, hex('#a9adb4'));
        c.set((W >> 1) - 1, ty - 3, hex('#a9adb4'));
        if (u && p.used === 'on') {
          c.set(W >> 1, ty - 1, hex('#8ab0c0'));
          c.set((W >> 1) - 1, ty - 1, hex('#8ab0c0'));
          if (p.runs) c.col(W >> 1, ty - 1, ty - 1, H.col(p.runs));
        }
        if (p.mirror) {
          const mx0 = 3,
            mx1 = W - 4;
          c.rect(mx0, 1, mx1, p.mirrorH, B.c);
          c.row(1, mx0, mx1, L(B.c));
          c.rect(mx0 + 1, 2, mx1 - 1, p.mirrorH - 1, mix(GLASSL, 0.8));
          for (let d = 0; d < Math.min(mx1 - mx0, p.mirrorH) - 3; d++) if (d % 3 < 2) c.set(mx0 + 2 + d, p.mirrorH - 2 - d, GLASSL);
          if (u && p.used === 'broken') {
            c.line(mx0 + 2, 3, mx1 - 2, p.mirrorH - 2, DARK);
            c.line(mx1 - 3, 3, mx0 + 4, p.mirrorH - 3, DARK);
          }
          if (u && p.used === 'fog') for (let y = 3; y < p.mirrorH - 1; y++) for (let x = mx0 + 2; x < mx1 - 1; x++) if ((x + y) % 2) c.set(x, y, hex('#c8d0d0'));
          if (p.writing && u) for (let x = mx0 + 3; x < mx1 - 2; x += 2) c.set(x, (p.mirrorH >> 1) + (x % 3 ? 0 : 1), H.col(p.writing));
          if (p.lights) for (let x = mx0 + 1; x < mx1; x += 3) c.set(x, 0, u ? C.glow : hex('#c8bea3'));
        }
      } else {
        if (p.mirror) c.rect(1, 1, 3, p.mirrorH, B.c);
        c.set(2, ty - 2, hex('#a9adb4'));
      }
      if (p.on) H.props(c, isSide ? p.on.slice(0, 1) : p.on, isSide ? 3 : W - 9, isSide ? W - 3 : W - 3, ty - 2, u);
      if (p.x) p.x(c, p, isSide ? 's' : 'f', u, { ty });
    };
    return { w: p.w, h: p.h + MH, sw: p.sw, sh: p.h + MH, f: (c, u) => draw(c, u, false), s: (c, u) => draw(c, u, true), u: inner.u, su: inner.su };
  }

  return {
    kase,
    rack,
    freezer,
    tvstand,
    halltree,
    vanity,
    wardrobe: preset({ w: 24, h: 40, sw: 13, rows: ['oo'], crown: 'cornice', feet: 'bracket', fh: 2, holds: 'clothes', pull: 'knob' }),
    dresser: preset({ w: 26, h: 22, sw: 13, rows: ['dd', 'dd', 'dd'], feet: 'bun', fh: 2 }),
    chest: preset({ w: 18, h: 30, sw: 12, rows: ['d', 'd', 'd', 'd', 'd'], feet: 'bracket', fh: 2 }),
    nightstand: preset({ w: 13, h: 17, sw: 11, rows: ['d:3', 'o'], feet: 'legs', fh: 3, holds: 'books' }),
    sideboard: preset({ w: 36, h: 20, sw: 13, rows: ['ddd:3', 'ooo'], feet: 'legs', fh: 3, holds: 'plates', used: 'doors' }),
    china: preset({ w: 26, h: 42, sw: 12, rows: ['gg:22', 'dd:3', 'oo'], crown: 'cornice', feet: 'bun', fh: 2, holds: 'plates', shelfStep: 6, used: 'doors' }),
    bookcase: preset({ w: 24, h: 38, sw: 11, rows: ['n'], crown: 'cornice', feet: 'plinth', fh: 2, shelfStep: 7, used: 'broken' }),
    console2: preset({ w: 34, h: 16, sw: 14, rows: ['hr:4', 'ss'], feet: 'legs', fh: 3, holds: 'records', used: 'on' }),
    filing: preset({ w: 13, h: 30, sw: 17, rows: ['f', 'f', 'f', 'f'], feet: 'none', fh: 0, pull: 'cup', knob: '#a9adb4', drawerHolds: 'files' }),
    locker: preset({ w: 12, h: 38, sw: 12, rows: ['p'], feet: 'none', fh: 0, pull: 'latch', knob: '#a9adb4', holds: 'clothes' }),
    bathcab: preset({ w: 14, h: 32, sw: 11, rows: ['o:16', 'd', 'd'], feet: 'legs', fh: 2, holds: 'linen' }),
    shoebench: preset({ w: 28, h: 12, sw: 12, rows: ['ccc'], feet: 'none', fh: 0, used: 'open' }),
    fridge: preset({ w: 15, h: 30, sw: 13, rows: ['Z:8', 'F'], feet: 'none', fh: 0, pull: 'none', crown: 'flat', fridgeHolds: 'food', used: 'open' }),
    range: preset({ w: 17, h: 19, sw: 14, rows: ['k:2', 'v'], feet: 'none', fh: 0, pull: 'none', crown: 'splash', used: 'open' }),
    dishwasher: preset({ w: 15, h: 18, sw: 14, rows: ['k:2', 'q'], feet: 'plinth', fh: 1, pull: 'bar', knob: '#a9adb4', used: 'open' }),
    washer: preset({ w: 15, h: 18, sw: 15, rows: ['dk:2', 'w'], feet: 'plinth', fh: 1, pull: 'none', used: 'on' }),
    dryer: preset({ w: 15, h: 18, sw: 15, rows: ['k:2', 'w', 'r:2'], feet: 'plinth', fh: 1, pull: 'none', used: 'open' }),
    toploader: preset({ w: 15, h: 19, sw: 15, rows: ['b'], crown: 'console', feet: 'plinth', fh: 1, pull: 'none', used: 'lid', toplid: true }),
  };
};
