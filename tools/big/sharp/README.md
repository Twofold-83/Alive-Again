# Sharp pictures

The 708 smallest things of the library (100 doll pixels or fewer: a 6 x 6 mug, a 5 x 5 ring, a 10 x 10 lamp),
painted again at **8 pixels of the file to one doll pixel**. The owner brought them in as a pack; each file here is
named after the thing it pictures:

    <slug>.png             the thing as it stands (or as it lies)
    <slug>.side.png        turned a quarter         (where the thing has that picture)
    <slug>.used.png        used, opened, switched on (likewise)
    <slug>.side.used.png   both

`node tools/make-big.js` takes them as they are (never shaded or outlined again) in place of whatever drawing the
thing had — an old one, or a finer one of `tools/big/hi/` (those stay in their files, unused). It writes them to
`public/px/` with `res: 8` in `index.json`, so every part of the game that knows how fine a picture is (the stage,
close-ups, the sprite editor, Tinker together, saved games) shows the thing at the same size as before. The back
of a thing is made from its sharp front, as for every thing (`tools/big/_back.js`). On screen these pictures are
scaled smoothly (`img.sharp` in `public/css/base.css`), because they are mostly shown smaller than they are painted.

Each thing has every picture it had before, at the same size in doll pixels, standing on its bottom row. Matched by
name and pictures; 18 of them differ from the earlier drawing by a fraction of a doll pixel in width or height, and
the sharp size is the one kept.

One file of the pack was empty: `mourning-card-black-edged.side.png` (the card edge-on). It is the earlier picture of
that view, enlarged to the same size, until someone paints it.

To take a thing back to its earlier drawing, delete its files here and run `node tools/make-big.js`.
