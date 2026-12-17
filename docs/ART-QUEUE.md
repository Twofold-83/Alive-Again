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

## 7. Small things, drawn again in fine detail (1369 things in 65 batches; 708 now sharp pictures)

The owner asked for every thing that is "significantly smaller in resolution and detail" to be drawn again at two
to four times the resolution. Those are the things drawn at true doll scale (a mug is 5 pixels wide) and the old
16 x 16 icons: everything 12 doll pixels or smaller. A drawing may now be finer than the stage's pixels: a def
`{ res: 3, w, h, draw }` is drawn on w x h file pixels and shown w / res doll pixels wide (`tools/make-big.js`,
`res` in `index.json`), so the thing keeps its size on the stage and gains a rim, a handle, a chip.

*Since 17 December* the stage shows every such drawing at even pixels (one file pixel per doll pixel, made by
`tools/big/_even.js` at build time) and keeps the fine drawing in `public/px/hq/` behind the **Fine picture** switch.
Draw at the finer `res` all the same: the even picture is made from it, and the fine one stays on offer.

One batch is one file `tools/big/hi/<batch>.js` (they override the old drawings; `tools/big/hi/_kit.js` is the
whole file format: read its top comment), and its list is `tools/big/hi/lists/<batch>.md`: per thing its slug, what
it is, its size now, the `res` and canvas to aim for, the pictures it must have and what each shows.

How to draw a batch:

- **Natural size (the owner, December).** Not everything is one tile: a thing stands as large as it is beside a
  person (16 x 33 doll pixels; a floor tile is 16 x 16). Small things stay ten doll pixels square (30 x 30 at res 3);
  a larger thing is either drawn on that canvas and named in `tools/big/hi/_sizes.js` (`m` 15, `l` 20, `xl` 30 doll
  pixels: a shield, a sword, a broom), or drawn afresh on a canvas of its own size (a car, a sign on its pole). The
  "now" size in the lists is the size the thing used to have, not the size to draw: `city-1` and `outdoors-1` were
  one tile or larger (vehicles 24 x 24), and the first two tech batches had shrunk from one tile until `_sizes.js`.
- The same thing, colours and pose — with real shape and detail. Every picture the old drawing had (`need: 'side used sideUsed'`), or `make-big` refuses the file.
- Pixel art: flat tones, 3–5 per material, light from the upper left, no gradients, no text, no emoji. The outline
  is added (2 pixels thick from res 3).
- Four or five things at a time, then look:
  `node tools/make-big.js --only=hi/<batch> --out=<dir>` and
  `NODE_PATH=$(npm root -g) node tools/big/hi/_sheet.js <dir> <sheet.png> '<regex of slugs>'` — old and new side by
  side, and the new one at stage size beside a doll.
- Never run prettier on these files. Then `node tools/make-big.js`, `npm test`, commit the file and `public/px/`.

Two workers at a time is what the usage limit bears (a batch takes one worker 20–25 minutes).

Where it stands (17 December): every batch on the list below is drawn. The last of them (`meals-3` to `outdoors-1`)
were drawn at the owner's request the way list 12 was (CLAUDE.md, "Art: who draws"), each thing at its natural size;
they may be gone over later to refine them.

**Sharp pictures came in (10 December).** The owner brought a pack of 708 small things painted at 8 pixels of the
file to one doll pixel; they are in `tools/big/sharp/` (see its `README.md`) and take the place of any drawing those
things had, finer or not. The 234 of them that were still waiting on the lists below are struck from them (each list
says how many), so the lists hold only what is left to draw: 649 things. A thing with a sharp picture is never
drawn again in `tools/big/hi/` — `make-big` would leave the drawing unused. `graveyard-1` and `env-school-1` had
nothing else on them.

- [x] `ord-objects-1` (1)
- [x] `ord-objects-2` (1)
- [x] `ord-objects-3` (1)
- [x] `ord-accessories-1` (1)
- [x] `ord-accessories-2` (1)
- [x] `ord-accessories-3` (1)
- [x] `clues-1` (1)
- [x] `clues-2` (1)
- [x] `ord-luxuries-1` (1)
- [x] `ord-luxuries-2` (1)
- [x] `ord-modern-1` (1)
- [x] `ord-modern-2` (1)
- [x] `ord-tools-1` (1)
- [x] `ord-tools-2` (1)
- [x] `ord-animals-1` (1)
- [x] `ord-animals-2` (1)
- [x] `ord-appliances-1` (1)
- [x] `ord-appliances-2` (1)
- [x] `home-1` (1)
- [x] `home-2` (1)
- [x] `ord-commodities-1` (1)
- [x] `ord-commodities-2` (1)
- [x] `ord-decorations-1` (1)
- [x] `ord-decorations-2` (1)
- [x] `ord-machines-1` (1)
- [x] `occult-1` (1)
- [x] `oldtech-1` (1)
- [x] `nature-1` (1)
- [x] `household-1` (1)
- [x] `furniture-1` (1)
- [x] `eerie-1` (1)
- [x] `madscience-1` (1)
- [x] `attic-1` (1)
- [x] `props-1` (1)
- [x] `ord-furniture-1` (1)
- [x] `yard-1` (1)
- [x] `arms-1` (1)
- [x] `meals-1` (1)
- [x] `meals-2` (1)
- [x] `meals-3` (1)
- [x] `play-1` (1)
- [x] `play-2` (1)
- [x] `play-3` (1)
- [x] `adventure-1` (1)
- [x] `adventure-2` (1)
- [x] `clothes-1` (1)
- [x] `clothes-2` (1)
- [x] `tools-1` (1)
- [x] `tools-2` (1)
- [x] `items-1` (1)
- [x] `items-2` (1)
- [x] `weapons-1` (1)
- [x] `food-1` (1)
- [x] `tech-1` (1)
- [x] `tech-2` (1)
- [x] `city-1` (1)
- [x] `outdoors-1` (1)
- [x] `graveyard-1` (1) — all of it has a sharp picture
- [x] `env-school-1` (1) — all of it has a sharp picture
- [x] `env-victorian-1` (1)
- [x] `env-toilet-1` (1)
- [x] `env-basement-1` (1)
- [x] `env-apothecary-1` (1)
- [x] `env-oldtime-1` (1)
- [x] `env-twenties-1` (1)

After these: the 447 things of 13–16 doll pixels (not listed yet: `it.w <= 16 || it.h <= 16` without `res`).

## 8. Backs drawn by hand

Every thing and being can be turned to look north (`view: 'back'`). `make-big` makes the back from the front
(`tools/big/_back.js`): people get a real back of the head (`tools/big/folk.js` draws it), other beings have their
eyes and teeth painted over, things with a face of their own (a television, a wardrobe, a painting) get a bare back
panel, and everything else is shown mirrored. That reads right at a glance and no more. A drawing may bring its own:
`views: { back: { w, h, draw }, backUsed: … }` beside `side` and `used` — worth doing for the beings a story
turns round most (the big creatures of each setting) and for furniture whose back is nothing like its front (a
piano, a throne, a car). Add slugs here as they are noticed.

- [ ] **The 500 creatures of the haunted settings** (`tools/big/beings/beings-1/`, 50 a setting). They came in as
      finished pictures with no back, and the back made from the front (eyes and teeth painted over) looked wrong
      on them — half a face, a pumpkin smeared — so for now they are shown mirrored (`back: false` in
      `tools/make-big.js`). To give one a back: save `<slug>.back.png` (and `<slug>.back.used.png`, roused) beside
      its other pictures, at three pixels to a doll pixel, standing on the bottom row, as wide as its front; then
      teach the beings block of `make-big.js` to take `.back` and `.backUsed` files like the others
      (`EXT`), run it and `npm test`. A roused back may be an animation like the roused front.

## 9. The haunted settings (2,000 things, drawn twice as fine)

All ten settings are drawn and in the game (`tools/big/haunts/`, see README "The haunted settings"). They are drawn
by engines from one line per thing, so a change is a change of parameters, not of pixels: look with
`node tools/sheet-haunts.js <setting> <kind> /tmp/x.png 2 420`, change the line in `plan-<setting>.js` (or the
engine, for a whole kind), then `node tools/make-big.js` and `npm test`. Keep every name and every picture different
from every other: a thing's name is its first words, and the game reads at most four of them.

- [ ] The small things that stand on tops (`PROPS` in `_kit.js`) are drawn at the stage's grain and doubled with the
      Scale2x rule; drawn afresh at the finer grain they would match the furniture under them.
- [ ] Legs, rails and spindles are still a whole doll pixel thick (2 picture pixels); turned legs and cabriole legs
      would gain from a profile drawn at the finer grain (`legs()` in `_kit.js`).

## 10. Side and used pictures still missing (1,615 things, 3,533 pictures)

The owner asked (December) that every thing and being have a front, a side, a back and a used or roused picture, and
that the session drawing the pictures draws the ones still missing. Backs are covered by list 8 (a thing without one
shows its front mirrored). The rest is in `docs/MISSING-PICTURES.md`: every thing of the library, by category, with
the pictures it lacks — mostly beings (the people of the first libraries have no side or roused picture, the
creatures of the settings no side), and some 280 props without a side. `node tools/missing-pictures.js` counts what
is left after a batch (`--list` one line a thing, `--md` writes the list again). The picture library browser shows a
thing's missing pictures dimmed, standing in with the nearest it has, so they are easy to spot there too.

- [ ] The people and creatures without a side picture (by category in the list)
- [ ] The people of Heroes, Townsfolk, Modern people and the Adventure cast without a roused picture
- [ ] The props without a side picture

## 11. Side pictures that only repeat the front (273 things)

**Done (December):** all 273 were looked at by eye. 34 sides were drawn anew, 199 things really are the same from
every side (kept), and 40 already had a side of their own that only matched the front by pixel count (kept). Each
line of `docs/SIDES-COPIED.md` says which. What follows is how it was done, for the next such scan.

A scan of every side picture (December) found 273 things whose side picture is the same as the front, the front
mirrored, or nearly so: `docs/SIDES-COPIED.md`, by the file that draws each one today (a finer drawing in
`tools/big/hi/` takes the place of the old one; grep the slug under `tools/big/` to be sure). For a thing that
looks the same from every side (a vase, a round table, a lamp, a bucket) the copy is right: tick it as it is. For
anything else, draw the side afresh in its `views.side` (and `sideUsed` where it has one), turned the way the house
style turns things — a bed from its head end, a tub from above, a sofa in profile, a cupboard as a narrow upright
— at the same `res` as its front. Tick each line when it is done, then `node tools/make-big.js`, `npm test`, and
commit the drawing file, `public/px/` and the list together.

Things taken out as colour copies (`tools/big/retired.json`) are not on the list and need no drawing. A side picture
that was wrong and could not simply be the front (`noSide` in the same file) is shown as the front until it is
drawn; take its line out of `noSide` when it has a right one.


## 12. Weak pictures found in the quality look-over (December)

Every live front of the library was looked at by eye on numbered sheets (December). The colour copies it found are
taken out (`copies` in `tools/big/retired.json`), seven titles were put right, and the question-mark block and the
four bright ore blocks went as `poor` (they copied the look of other games). What is left is drawing. **Look at a
thing's used picture before judging its front**: many fronts are a disguise on purpose (a wardrobe that opens on the
sea, a creature asleep), and the idea is in the used picture. Keep every slug, its size and its idea; a new drawing
in `tools/big/hi/` takes the place of the old one by slug. After a batch: `node tools/make-big.js`, `npm test`,
commit.

The haunted settings: change the engine (or the plan line), not pixels — see list 9.

Drawn in December: every line below is ticked but the seal. The weak fronts are in `tools/big/hi/scrub-1.js` to
`scrub-3.js`, the people in `tools/big/folk.js`, the ore walls and the coolant in `tools/big/tiles-ore.js`, the neon
wall in `env-tiles.js`. Along the way: the steel galley stool (outpost) now stands on one bolted post (`base: 'post'`),
so it is no longer the red bar stool in other colours; the wringer washers that were retired as copies of the old
mangle now point to `lakecamp-wringer-washer`, which stays, because the mangle is a mangle now; the bin of cattle prods
and the log of axe handles hold prods and handles (`holds: 'prods' | 'handles'`); the sea bed has a sail, a lantern
and its own bedding (`canopy: 'sail'`).

- [x] Stools (`case 'stool'` in `haunts/eng-chair.js`, 15 plan lines use `style: 'stool'`): the legs stop short of
      the floor and the foot ring floats in the air. Seen worst on lakecamp-tall-drafting-stool,
      ashtown-red-vinyl-bar-stool, ashtown-round-clinic-stool, culdesac-iron-boiler-stool, outpost-steel-galley-stool,
      fogharbour-pier-barrel-stool and outpost-lab-stool.
- [x] Paddles and bats in a pot drawn as one beige lump (it looks like a sitting cat): lakecamp-crock-of-paddles,
      lakecamp-hollow-log-of-bats, culdesac-garage-bucket-of-bats. Draw the blades and handles standing apart.
- [x] Shower glass drawn as a black-and-white one-pixel checkerboard (it looks like an image editor's empty grid):
      rowhouse-glass-cubicle-shower, outpost-frozen-glass-shower. Frosted glass is a pale even tint with a few
      streaks.
- [x] rowhouse-mangle reads as a small stove: give it the pair of rollers and the crank wheel.
- [x] fogharbour-four-poster-sea-bed has no mattress or bedding: it reads as a door frame.

Weak fronts elsewhere (draw anew, in `tools/big/hi/scrub-1.js` and on):

- [x] encyclopaedias-stack (reads as a rolled rug: separate books, page edges)
- [x] oldtime-cradle-wooden-rocker (a brown lump with a face: hood and rockers)
- [x] village-smithy-bellows (two boards and the leather between)
- [x] rural-ox-plough-large (the ox is a box on sticks: a real ox, a real plough)
- [x] surreal-pipe-on-easel (the painted pipe reads as a mallet: rounded bowl, curved stem)
- [x] surreal-stairs-that-return (reads as a house: the stairs must lead the eye round)
- [x] surreal-fur-teacup (cup, saucer and spoon under the fur)
- [x] surreal-hand-holding-egg (the hand does not read)
- [x] surreal-lips-sofa and surreal-biting-lips (a lip shape: the bow on top, the parting; the second with teeth)
- [x] hell-thorn-bush-blood (a dark noisy mass: branches and thorns)
- [x] medieval-grain-sacks-pile (sack necks, ties and sag)
- [x] nightmare-pile-of-teeth (reads as salt: tooth shapes)
- [x] mastiff-brindle-guard (does not read as a dog)
- [x] pine-marten (reads as a striped log: head, legs, tail)
- [x] brass-elephants-graduated (trunks, ears, legs)
- [x] paper-fan-wall-spread (a spread fan with pleats)
- [x] sock-knitting-machine-crank (the cylinder, needles and crank)
- [x] rope-maker-crank (the frame, hooks and crank)
- [x] manhole-cover-ladder (reads as a torpedo: the hole, the rim, the ladder going down)
- [x] pigeons-on-ledge (birds that stand apart from the ledge)
- [x] topiary-peacock (the tail fan, head and neck clipped in hedge)
- [ ] fogharbor-seal-with-hands (reads as a dog: a seal's body, and the hands; it is a finished picture of
      `tools/big/beings/beings-1`, so it needs a new picture file there, not a drawing in code)
- [x] dream-eye-fish (four loose blobs: one fish shape with its eyes)
- [x] alley-wall-neon (a soft blurred haze unlike every other tile: crisp neon tubes, no readable words)
- [x] ouija-planchette (shows a lettered board: the heart-shaped pointer its title says)
- [x] elf (the heroine with fair hair: pointed ears, something elvish)
- [x] scifi-coolant (bright green like grass: a cold glowing liquid in the house colours)
- [x] statue-broken (a mound with a pebble: a statue's pieces)
- [x] guitarist, acrobat, juggler (plain people: a guitar; a leotard and a pose; balls or clubs)
- [x] easter-bunny (a white hood: ears), mermaid (a skirt: a fish tail), genie (lamp, sash, smoke tail),
      werewolf (reads as a king: snout, ears, claws)
- [x] fire-tools (poker, shovel and tongs on a stand), towel-rail (a towel hanging on a rail), tool-rack (tools that
      can be told apart)
- [x] birdcage-bird (the bird is two pixels), chairs-stacked (reads as a ladder: chairs on chairs)
- [x] rune-floor-triangle (the triangle must show), idol-tentacle (tentacles), bones-circle (bones, not rings),
      jar-foetus-twin (two heads), straitjacket-hook (sleeves and straps), worms (worm shapes)
- [x] Not so pressing: cement-mixer-yard (the side reads better than the front), twenties-flying-polyp (no outline,
      reads as smoke)

- [x] Ore walls in the house style: dark rough stone like `cave-wall` with dull veins of coal, iron, gold and a pale
      crystal (`tile-ore-coal`, `tile-ore-iron`, `tile-ore-gold`, `tile-ore-diamond`, wall tiles 16 x 16, drawn in
      `tools/big/`). The old bright ones copied another game's look and are retired as `poor`; when the new ones are
      drawn, take their lines out of `poor` in `tools/big/retired.json`.

A question for the owner (asked December): the first generic sets (the platform-style tiles, outdoor, water, cliffs,
cave, wild, sci-fi and house sets, the coloured carpets) are bright and saturated, and the emotes are pixel copies of
the standard emoji faces. Recolour or redraw them in the house style? They are used by maps and by the emote bar, so
they are redrawn in place, never taken out. **The owner's answer (17 December): no, leave them as they are.**

## 13. Red crosses left in finished pictures (December)

A red cross is a protected emblem, and the owner wants no red plus shapes in the art (first aid is shown as a light
cross on green). Every one drawn in code is gone: the hospital and its wall sign, the medicine cabinet, the
quarantine ambulance, the sleigh's presents, the white van, the altar's spilt cup, the hell milestone, the crossing
signal, the walking traffic light and the gas pump (December). So is the cross print on the postcard tourist's shirt
(now round blossoms; its five pictures in `tools/big/beings/beings-1/px/` were retouched frame by frame).

The finely painted pictures that came in as packs were left for now, at the owner's word ("jump over these"); each
needs a retouch of its PNG (the moving ones are animated: every frame):

- [ ] Sharp things (`tools/big/sharp/`): `pill-box` and its used picture (red cross on its lid), `nurse-fob-watch`
      (red cross on the enamel), `led-face-mask.used`, `phone-tripod-selfie.used` and `hair-straighteners.used`
      (a lit dot or a spark drawn as a small plus)
- [ ] Creatures (`tools/big/beings/beings-1/px/`): the small eyes drawn as a red plus in a dark ring of
      `iceoutpost-frozen-hand-cluster` (used, side used) and `boilerdream-night-light-woman` (used, side used, first
      frame)

Left on purpose: rust specks and glowing cracks that happen to meet in a plus (the haunted settings' engines,
`ashtown-*`, `culdesac-*`), the tartan of the thermos and the lit bars at the top of the dead birdcage; none of them
reads as a cross.
