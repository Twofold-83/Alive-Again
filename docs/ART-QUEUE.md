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

Found when the last five kinds were looked over (December; see list 2):

- [x] `vanity-set-silver` (draw-luxuries-a.js) — front: a jumble of white shapes; show a hand mirror, a brush, a comb
- [x] `silver-tea-service-tray` (draw-luxuries-c.js) — front: one silver mound; the pot, jug and bowl need gaps
- [x] `chess-set-ebony-ivory` (draw-luxuries-e.js) — the pieces run together; fewer, taller, apart
- [x] `drinking-horn-silver` (draw-luxuries-b.js) — front: a brown bar; it wants the horn's curve and its stand
- [x] `fur-earmuffs` (draw-accessories-a.js) — a grey tangle: a band and two round muffs
- [x] `fingerless-gloves-wool` (draw-accessories-c.js) — two grey lumps; cuff, palm, the stubs of the fingers
- [x] `spats-grey-pair` (draw-accessories-e.js) — lumps; the buttoned side and the strap under the foot
- [x] `spurs-pair` (draw-accessories-e.js) — a tangle; one clear U with its rowel, the other behind
- [x] `whistle-on-lanyard` (draw-accessories-b.js) — the whistle is lost in its cord
- [x] `stockfish-bundle` (draw-commodities-c.js) — reads as a pair of trousers; stiff split fish, tails up, tied
- [x] `sardine-tins-stack` (draw-commodities-c.js) — a tangle; flat tins, one with its lid rolled back on the key
- [x] `brass-elephants-graduated` (draw-decorations-a.js) — the row runs together; three elephants, big to small
- [x] `glass-swan-ornament` (draw-decorations-b.js) — the swan's neck does not show
- [x] `garden-whirligig-windmill` (draw-decorations-f.js) — a tangle on a stick; clear sails, a little figure
- [x] `apple-peeler-crank` (draw-machines-a.js) — a dark tangle; clamp, crank, the apple on its fork
- [x] `cherry-stoner-clamp` (draw-machines-a.js) — a dark tangle; clamp, hopper, plunger
- [x] `raisin-seeder-crank` (draw-machines-c.js) — a dark tangle
- [x] `sausage-stuffer-crank` (draw-machines-b.js) — dark and flat; the barrel, the nozzle, the crank
- [x] `shoe-polish-tin-brush` (draw-objects-j.js) — the weakest of the objects
- [x] `wind-up-mouse-tin` (draw-objects-j.js) — the weakest of the objects
- [x] `dog-lead-leather` (draw-objects-c.js) — the weakest of the objects
- [x] `knitting-on-needles` (draw-objects-j.js) — the weakest of the objects

## 2. Ordinary things: all looked over

Every kind has now been looked through as a whole, on contact sheets: animals, appliances, tools, furniture,
modern appliances and objects earlier; **luxuries, commodities, decorations, accessories and household machines**
in December. What did not read was added to list 1. Most small things are a hand's size, 5 to 8 pixels, and read
as well as that allows.

To look at a kind again: `node tools/sheet-ordinary.js 'draw-<kind>-[ab]\.' /tmp/<kind>.png 8 250` (a few files
at a time), or any dense sheet of `public/px/` with the names under the pictures.

## 3. Creatures of the settings

The owner asked for 1000 creatures "for all the themes": **992 are drawn and in the game** (32 settings x 31, the
library categories `be-<setting>`). The last ten settings (childroom, attic, school, electronics, graveyard,
rural, gothic, apothecary, hell, nightmare) were drawn in December. Nothing is waiting here.

- They are drawn in `tools/big/be-<group>.js`, each of which loads helper files `_be-<group>-<setting>.js` and a
  shared `_be-<group>-kit.js` (limbs, eyes, jaws, a figure in the paper doll's proportions). A creature is
  `be(slug, 'name and search words', (g, r) => { … })` with `r` 0 for the main picture and 1 for the roused one.
  Several helper files exist already but are empty (`_be-home-childroom.js`, `_be-country-rural.js`,
  `_be-castle-grv1.js`/`grv2.js` for the graveyard, `_be-castle-got1.js`/`got2.js` for gothic,
  `_be-care-basement.js`): fill those; add new ones for attic, school, electronics, apothecary, hell, nightmare
  and register them in the `be-<group>.js` that fits (or a new one).
- Sizes: up to 64 x 64 per picture (the build refuses larger); some creatures 2 x 3 or 3 x 2 tiles, as asked.
- [x] The 279 creatures that came in with the last build (basement, castle, urban, village, weird, suburban,
  twenties, apocalypse, horror) were looked over in December: they read well. Ten of them carried a name — two
  also a look — out of other people's games and books; they have their own now (the jelly is a mound, the
  floating eye is sewn into its lids), and `public/shared/scene-schema.js` (`RENAMED`) shows a story that still
  holds an old name the new picture. **A creature is our own or folklore's: no monster, name or look from a
  role-playing game, a film, a series or a living author's book.**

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

## 6. Old icons still blown up to double size (about 320)

The creatures and large things of the first 16 x 16 library that were never drawn at paper-doll scale are shown
doubled (32 x 32) and look blocky: `monsters` 66, `animals` 44, `creatures` 104, `buildings` 32, `city` 53 and a
few in `adventure`, `play`, `outdoors`, `tools`, `items`, `meals`, `tech`. They are no longer offered in the
library but the dungeon and old stories still show them. Redraw each under its own slug in a file
`tools/big/_lo-<name>.js` (picked up by `tools/big/lo.js`); `make-big` prints how many are still doubled.

- [x] monsters (`_lo-monsters.js`)
- [x] animals (`_lo-animals.js`)
- [x] creatures (`_lo-creatures-a.js`, `_lo-creatures-b.js`)
- [x] buildings (`_lo-buildings.js`)
- [x] city things and the few others (`_lo-city.js`)

After those, the 441 small things of the old library that are merely shown smaller (10 x 10) could follow.

## 7. The haunted settings (2,000 things, drawn twice as fine)

All ten settings are drawn and in the game (`tools/big/haunts/`, see README "The haunted settings"). They are drawn
by engines from one line per thing, so a change is a change of parameters, not of pixels: look with
`node tools/sheet-haunts.js <setting> <kind> /tmp/x.png 2 420`, change the line in `plan-<setting>.js` (or the
engine, for a whole kind), then `node tools/make-big.js` and `npm test`. Keep every name and every picture different
from every other: a thing's name is its first words, and the game reads at most four of them.

- [ ] The small things that stand on tops (`PROPS` in `_kit.js`) are drawn at the stage's grain and doubled with the
      Scale2x rule; drawn afresh at the finer grain they would match the furniture under them.
- [ ] Legs, rails and spindles are still a whole doll pixel thick (2 picture pixels); turned legs and cabriole legs
      would gain from a profile drawn at the finer grain (`legs()` in `_kit.js`).
