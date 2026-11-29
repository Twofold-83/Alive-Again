# Drawing the Ordinary things

A thousand everyday things are planned in `plan-<sub>.js` (11 subcategories, see `index.js`). They are not in the
game yet: a thing reaches the library only when it is drawn. This is the brief for drawing them.

## What to make

For each subcategory, drawing files next to the plan: `draw-<sub>.js`, or in parts — `draw-<sub>-a.js`,
`draw-<sub>-b.js`, … (about 20–30 things per file keeps them readable). Each file:

```js
/* Ordinary: tools, part a — hammers, saws, chisels. */
module.exports = (kit, add) => {
  const { C, K, hex, mix, blend, dark, lite } = kit; // tools/big/kit.js: the canvas, the palette, the helpers
  add('claw-hammer-ash', {
    f(c, used) { /* the main picture on a w x h canvas (the plan's size) */ },
    s(c, used) { /* turned a quarter */ },
    sw: 6, // the side picture's width, if it differs from the plan's w
  });
};
```

`add(slug, s)` takes only what is drawn; the name, size, category, solidity and which way the main picture looks
all come from the plan (see `tools/big/ordinary.js` for every option: extra room for a door swinging open,
a used picture of another size, shade/outline off).

## The four pictures

Every thing has them, as every object in the library does: **front** (the main picture, `f(c, false)`),
**side** (turned a quarter, `s(c, false)`), **used** (`f(c, true)`) and **used from the side** (`s(c, true)`).
The plan says what each shows. For an animal "used" is the animal roused — barking, rearing, pecking, startled.
A round thing (a ball, a bowl seen straight on) can leave `s` out: the front is drawn again.

## The look

- The scale is the paper dolls': a person is 16 x 33 doll pixels, a floor tile 16 x 16. The plan's w and h are
  the size to draw at. Draw at that size; do not scale.
- The library's eerie, muted, slightly worn palette (kit.js `C` and `K`), light from the upper left; `shade()`
  and `outline()` are run on every picture afterwards unless `o: { shade: false }` / `{ outline: false }`.
- Look at the existing modules (`env2-twenties.js` and its `_env2-twenties-*.js` parts, `env2-medieval.js`,
  `house.js`) for the level of detail and the way they are written, and keep to it.
- No text or logos that could be read as a real brand; no emoji.

## Checking

```bash
node tools/check-ordinary.js                                       # the plan is whole and valid
node tools/make-big.js --only=ordinary --out=/tmp/ord              # draws just these into /tmp/ord, touching nothing
node tools/make-big.js --dump=claw-hammer-ash                      # one picture as text
node tools/make-big.js                                             # for real: PNGs and index.json
```

Then look at the PNGs (all four of each). When a subcategory is drawn, put it where it is found in the game:
add an environment to `public/shared/environments.js` —

```js
{ id: 'ordinary', name: 'Ordinary', cats: ['ord-objects', 'ord-appliances', /* … every drawn ord-* */], beings: { 'ord-animals': true }, rooms: ['modern', 'kitchen'] },
```

— and run `npm test` (it checks that every sprite named in the index has its files).
