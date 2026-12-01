# Drawing the Ordinary things

A thousand everyday things are planned in `plan-<sub>.js` (11 subcategories, see `index.js`). A thing reaches the
game only when it is drawn. This is the brief for drawing them.

## What to make

Drawing files next to the plan: `draw-<sub>-<part>.js` (about 20–25 things per file keeps them readable). Each:

```js
/* Ordinary: tools, part a — hammers. */
module.exports = (kit, add, H) => {
  const { C, K, hex, mix, blend } = kit; // tools/big/kit.js: the canvas, the palette (C), colour helpers
  const { P, D, L, art } = H; // tools/big/ordinary/_kit.js: materials (P), darker/lighter, pixel art in text, …
  add('ball-peen-hammer', {
    f(c, used) { /* the main picture, on the plan's w x h canvas; used: true for the "used" picture */ },
    s(c, used) { /* turned a quarter; and used from the side */ },
    sw: 4, // the side picture's width (sh: its height) when it differs from the plan's
    us: [12, 10], // another canvas size for the used picture (sus: for used-from-the-side); or
    // u: [left, top, right]  extra room around the base picture, keeping its coordinates (a door swinging out)
  });
};
```

The name, size, category, solidity and which way the main picture looks all come from the plan; `add` takes only
the pictures (every option is listed at the top of `tools/big/ordinary.js`).

## The four pictures

Every thing has them, as every object in the library does: **front** (`f(c, false)`), **side** (`s(c, false)`,
turned a quarter), **used** (`f(c, true)`) and **used from the side** (`s(c, true)`). The plan says in words what
each shows — follow it. For an animal "used" is the animal roused. A thing that looks the same from every side
(a ball, a round pot) may leave `s` out: the front is drawn again.

## Two ways to draw, and when

**Pixel art in text** (`H.art(c, x, y, lines, pal)`) — for anything small, round, soft or alive, where every pixel
counts: animals, hats, tools, bottles, food. One letter is one pixel, `.` is empty, `pal` maps letters to colours:

```js
const pal = { f: P.FAWN, l: L(P.FAWN), d: D(P.FAWN), r: hex('#8a3a34'), k: K };
art(c, 1, 1, ['......lllll.....', '.....frrrrfff...', '....ffrrrrffff..', '.lffffrrrrffff..', 'fkffffrrrrf.fff.'], pal);
```

Write only the colours *inside* the thing. Afterwards every picture gets a dark outline round its silhouette and
its right-hand edge shaded (light comes from the upper left), so:

- leave **one free pixel all round**: on a w x h canvas, draw from 1 to w − 2 and from 1 to h − 2 (put art at 1, 1);
- a 1-pixel leg or handle comes out 3 pixels thick with its outline — that is the library's look, plan for it;
- think in silhouette first: the outline of the shape is what makes a 14-pixel dog a greyhound and not a blob.
  Then two or three tones per material: a light top-left, the base, a dark bottom-right.

**Shapes** (`c.rect`, `c.box`, `c.oval`, `c.poly`, `c.line`, and the helpers in `_kit.js`: `face`, `panel`,
`drawer`, `legs`, `hollow`, `pane`, `screen`, `led`, `ball`, `wisp`, `flame`, `sparks`, `spin`, …) — for boxy
things: furniture, appliances, machines, crates. Mix freely: a cabinet from shapes, the vase on it as art.

`draw-animals-a.js` (a greyhound, as art) and `draw-appliances-a.js` (a fridge with its door open, as shapes) are
the standard to keep to.

## The look

- The scale is the paper dolls': a person is 16 x 33 doll pixels, a floor tile 16 x 16. Draw at the plan's size.
- The library's eerie, muted, slightly worn palette: `kit.C` and `H.P`, or `hex('#…')` colours of the same
  restraint — nothing saturated, nothing pure white or pure black inside a thing (`K` is the outline's colour:
  use it inside only for an eye, a nostril, a keyhole).
- "Used" must read at a glance: lit, open, running, spilling, roused. Change the silhouette where you can
  (a lid up, a door out, legs flung), not just a pixel of colour.
- No readable text, no logos, no emoji.

## Looking at what you drew

```bash
node tools/sheet-ordinary.js 'draw-tools-a' /tmp/tools-a.png 6   # a contact sheet of the files the regex matches
node tools/check-ordinary.js                                      # the plan is whole and valid
ORDINARY_FILES='draw-tools' node tools/make-big.js --only=ordinary --out=/tmp/ord   # the PNGs, touching nothing
```

The sheet shows each thing's four pictures enlarged, next to a bar the height of a person; the terminal lists
them in order. Look at every sheet you make, and redraw what does not read.

## When a subcategory is drawn

`node tools/make-big.js` for real writes the PNGs and `public/px/index.json`. The things are found in the game
under the "Ordinary" setting (`public/shared/environments.js`) and by search. `npm test` checks that every sprite
named in the index has its files.
