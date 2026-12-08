# The art queue

What is waiting to be drawn or redrawn, and how to pick each job up. Drawing is done by sessions running the Fable
model (see `CLAUDE.md`); anyone may add to this list. Tick a line (`[x]`) when it is done and committed.

After ANY change to a drawing file: `node tools/make-big.js` (rebuilds `public/px/` and `index.json`, about a
minute), `npm test`, then commit the drawing file and `public/px/` together.

## 1. Ordinary things to redraw (weak reads)

All 1000 are drawn and in the game. These were flagged by the workers who drew them as not reading well. Each is
one `add(...)`/`thing(...)` in the file named; redraw it in place, keeping the slug. Look at it before and after
with `node tools/sheet-ordinary.js '<file regex>' /tmp/x.png 8`. The plan's words for each picture are in
`tools/big/ordinary/plan-<kind>.js`; the brief is `tools/big/ordinary/FABLE.md`.

- [x] `advent-wreath-candles` (draw-decorations-k.js) — the outline fills the gaps between the candles: space them
- [x] `may-garland-hoop` (draw-decorations-k.js) — heavy black inside the hoops: the hoops need open middles
- [x] `souvenir-spoons-rack` (draw-decorations-k.js) — spoons are 3-pixel columns; the missing one does not show
- [x] `paper-chains-christmas` (draw-decorations-k.js) — the side picture is lumpy
- [x] `jacks-and-ball` (draw-objects-k.js) — the jacks are single light pixels in dark crosses
- [x] `dummy-on-ribbon` (draw-objects-k.js) — too small to read
- [x] `treadle-fretsaw` (draw-machines-k.js) — front: the stand fills in dark under the table
- [x] `self-checkout-kiosk` (draw-modern-k.js) — side: the profile looks like a bottle
- [x] `delivery-drone-parcel` (draw-modern-k.js) — front: a flat craft with a box, the rotors too small
- [x] `console-table-gilt-marble` (draw-furniture-k.js) — the eagle is a gilt winged shape, not clearly an eagle
- [x] `engineers-swivel-vice` (draw-tools-k.js) — front: small and abstract
- [x] `cobblers-iron-last` (draw-tools-k.js) — front: small and abstract
- [x] `cantilever-toolbox-steel` (draw-tools-k.js) — used: busy

## 2. Ordinary things nobody has looked over yet

A reviewer has looked through the contact sheets of animals, appliances, tools, furniture and modern appliances.
Not yet looked over as a whole: **luxuries, commodities, decorations, accessories, household machines**.
**Objects** has been looked over (all six files): the great iron key, the tinderbox and the hip flask were redrawn.
Most objects are a hand's size, 5 to 8 pixels, and read as well as that allows; the weakest left are
`shoe-polish-tin-brush`, `wind-up-mouse-tin`, `dog-lead-leather` and `knitting-on-needles` (objects j and c).
To review a kind: `node tools/sheet-ordinary.js 'draw-<kind>-[ab]\.' /tmp/<kind>.png 4 520` (a few files at a
time), look at the sheet, and add whatever is a blob to list 1.

## 3. Creatures of the settings

The owner asked for 1000 creatures "for all the themes"; 682 are drawn and in the game (22 settings x 31, the
library categories `be-<setting>`). **Ten settings have none yet: childroom, attic, school, electronics,
graveyard, rural, gothic, apothecary, hell, nightmare** — 31 each makes 310.

- They are drawn in `tools/big/be-<group>.js`, each of which loads helper files `_be-<group>-<setting>.js` and a
  shared `_be-<group>-kit.js` (limbs, eyes, jaws, a figure in the paper doll's proportions). A creature is
  `be(slug, 'name and search words', (g, r) => { … })` with `r` 0 for the main picture and 1 for the roused one.
  Several helper files exist already but are empty (`_be-home-childroom.js`, `_be-country-rural.js`,
  `_be-castle-grv1.js`/`grv2.js` for the graveyard, `_be-castle-got1.js`/`got2.js` for gothic,
  `_be-care-basement.js`): fill those; add new ones for attic, school, electronics, apothecary, hell, nightmare
  and register them in the `be-<group>.js` that fits (or a new one).
- Sizes: up to 64 x 64 per picture (the build refuses larger); some creatures 2 x 3 or 3 x 2 tiles, as asked.
- The 279 creatures that came in with the last build have not been looked over by a reviewer either.

## 4. Small things

- [x] The travel card's footprints. *Done:* `.cardov.travel::after` in `public/css/stage.css` draws the library's
  own pixel footprints (`public/px/footprints.png`); no emoji is left there.
- [x] `tools/big/_env-city-street.js`. *Done:* it is no draft any more — `tools/big/env-city.js` loads it together
  with `_env-city-street2.js` (26 + 22 things, the 48 of "Street"), and no name is declared twice.

## 5. Asked for by the release polish

- [x] **Hand-held weapons at the house scale** (QA, director area, D15b). To put in a hand, tie to a hand or make a
  weapon, the library offers only knives, daggers, axes and hammers: searching "sword", "staff", "pistol" or "club"
  finds people carrying one, wall trophies and an electric drill. The old 16-px `weapons` icons (`p:sword`,
  `p:sword-gold`, `p:staff-blue`…) are legacy and no longer offered (`LEGACY` in `tools/make-big.js`): draw new ones
  in the house style, at the scale of `dagger-ritual` (9 × 9, `tools/big/_rest-eerie.js`) up to
  `sledgehammer-long-handle` (5 × 18), lying diagonally like the dagger so they sit in a hand, each with a `used`
  picture (bloodied, broken, smoking) where it reads. About ten: an iron sword, a rusty sword, a sabre, a wooden
  staff, a wand, a wooden club, a flintlock pistol, a revolver, a hunting rifle, a hand crossbow. Their search
  words must hold the word the battle rules guess the kind from (`KIND_LOOKS` in `public/shared/stats.js`: sword,
  staff, wand, club, pistol, revolver, rifle, crossbow), so each fights the right way when put in the hero's hand.
  *Done:* twelve in `tools/big/_rest-arms.js` (category `arms`, "Weapons"): the ten asked for, a hunting spear
  and a yew bow. They stand **upright with the grip at the foot**, not diagonally: the ways of holding
  (`HOLDS` in `public/shared/scene-model.js`) turn an upright thing — "forward" lays a sword or a gun ahead, so a
  gun stands on its breech with its grip to the right. Draw any further weapon the same way.
