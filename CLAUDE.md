# Teller & Told — notes for whoever works on it next

Teller & Told is an original two-player online storytelling game: a **Director** stages the world, a **Player** plays
the hero. Zero-dependency Node server, plain ES modules in the browser, no build step. `README.md` describes
every feature and has the code map ("How the code is laid out", "How the pieces fit") — read those two sections
before changing structure.

It was called Twofold until December 2026 (another Steam game has that name). The old name stays inside the file
formats and keys (`twofoldSave`, `twofoldCampaign`, `.twofold.json` endings, the IndexedDB database `twofold`, `tf.`
settings): never rename those, or old saves stop loading.

## Rules the owner has set

- **Never remove a feature.** Rework freely, but everything that works must keep working.
- The look is eerie, retro, Amiga-like pixel art (VT323 font, muted palette). **No emoji as graphics.**
- It is an original game: never use the name, art or levels of the game that inspired it.
- The owner's e-mail address and name are private: never put them in code, commits or requests.
- Reply to the owner in plain language; they are not a programmer.

## Commands

```bash
node server.js                         # run it (http://localhost:3000)
npx eslint .                           # 0 errors, 0 warnings expected
npx prettier --write <files>           # the style
npm test                               # protocol, rules, dungeon games, rooms, battle maths, every sprite has its files
NODE_PATH=$(npm root -g) node test/run-e2e.js            # all browser suites (about 6 minutes)
NODE_PATH=$(npm root -g) node test/e2e-battle.js         # one suite; E2E_PORT_SHIFT=700 moves the ports
npm run shots                          # screenshots of key screens; --against <dir> compares pixel by pixel
npm run desktop:install                # once: the desktop app's own tools (Electron) into desktop/node_modules
npm run desktop                        # the desktop (Steam) app, run from these files (F5 reloads; as root add -- --no-sandbox)
npm run desktop:dist                   # packs it into desktop/dist/ (add -- --win for the Windows build)
NODE_PATH=$(npm root -g) node test/e2e-desktop.js        # the desktop app's suite (runs itself under xvfb-run)
```

A new feature gets a browser test (extend a suite in `test/`, or add `test/e2e-<name>.js` and its name to `ALL` in
`test/run-e2e.js`) and a paragraph in `README.md`. Keep every id, class and text the tests select by.

## Git

- Work on `main`, push to `origin main` (the remote prints "repository moved" — pushes work all the same).
- A stop hook insists that everything is committed and pushed before a turn ends.
- Commit as `git -c user.name="Twofold" -c user.email="noreply@anthropic.com" commit`, ending the message with the
  attribution lines the session gives you. No model names anywhere else.
- If the shell's safety check refuses a heredoc script, write the script to a file and run that.

## Where things are (the short version)

- `desktop/` — the desktop (Steam) app around the game, apart from it: `main.js` runs the game's own server inside
  (127.0.0.1, a key per launch) and shows the page at `app://game`; the player's folder ("Teller and Told") holds
  `stories/`, `mods/` and `logs/`. **Never change `app://game` or that folder's name**: libraries and stories are kept
  under them. The game never depends on the app: `public/shell/desktop.js` does its few things only when
  `window.desktop` exists. `docs/STEAM-PLAN.md` is the road to Steam (steps, estimate, decisions); step 1 is done.

- `server/actions.js` — every request by name: who may ask, stale turns, who is told. `server/redact.js` — what the
  Player may know. `public/shared/scene-schema.js` — every field of a scene, written once.
- `public/story/redraw.js` (what to redraw), `core/overlay.js` (every pop-up screen), `story/cuts.js` +
  `stage/timeline.js` (everything played on the stage, one at a time, on one clock).
- `public/story/screens/` — the Director's menu, built from `screens/ui.js`; `screens/index.js` is the registry.
- `public/shared/battle.js`, `stats.js` — battle rules, stats, weapon kinds, criticals.
- `tools/big/` — the pixel art, drawn in code; `node tools/make-big.js` builds `public/px/` and its `index.json`.
- `public/story/browser.js` — the picture library browser ("Browse everything" under Add something): by type and by
  place, search, the pictures of a thing, favourites. `public/shared/types.js` says what each thing is (its shelf);
  `tools/titles/` gives every thing its title (unique, checked by `test/types.mjs`); `tools/missing-pictures.js`
  lists the pictures still to draw (`docs/MISSING-PICTURES.md`).
- `tools/big/haunts/` — the ten haunted settings (2,000 things): engines draw each thing from one line of its
  setting's plan, twice as fine as a doll pixel (`res: 2`); `node tools/sheet-haunts.js` shows them.
- `tools/big/retired.json` — things taken out of the library: colour copies of another thing (marked `gone`, still
  drawn for old stories, offered nowhere), pictures too poor to keep or copying another game's look (`poor`, the same
  way with nothing in their place) and wrong side pictures (`noSide`). The owner asked for every colour copy to go: a
  new thing that is only another thing in other colours does not go in.
- `tools/big/beings/` — creatures that came in as finished pictures (500 for the haunted settings, `res: 3`):
  roused they move (animated PNG), and each has a fallen picture (`down`). `tools/big/sharp/` — 708 small things at
  `res: 8`. Neither is drawn in code; `make-big` copies them.
- **Even pixels.** The owner wants one grain everywhere: one picture pixel per doll pixel, like the tiles. Whatever is
  drawn finer (`res` > 1) is kept as drawn in `public/px/hq/` and brought down to that grain in `public/px/` by
  `tools/big/_even.js` (animations frame by frame with `_apng.js`); `index.json` marks such a thing `hq: <res>` and
  has no `res` any more. A thing on the stage with `fine` (the **Fine picture** switch), and the browser's **Fine
  pictures**, show the `hq` files. Draw new things at any `res`; they come out even on their own. A thing that would
  come out under 8 pixels is brought down by half its res and stands twice as large, and the sharp pack gets the house
  outline (`bringDown()` in `make-big.js`).

## Art: who draws

The pixel art is drawn in code by sessions running the **Fable** model, in batches, because it uses a great deal
of the usage limit. **If you are not Fable, do not draw**: write plans and metadata instead (as
`tools/big/ordinary/plan-*.js` do), and leave the drawing queued in `docs/ART-QUEUE.md`. That file says what is
waiting to be drawn or redrawn and exactly how to pick it up. Code changes never need to wait for art: a thing
that is planned but not drawn simply is not in the game yet.

In December the owner asked a session that was not Fable to draw list 12 of the queue (the weak pictures, the
haunted engine fixes, the ore walls); it did, and a Fable session may go over those pictures later to refine them.
The owner also had it draw the twenty rooms of ordinary modern homes (`tools/big/home-tiles.js`: a wall, its lower
part and a floor each). The owner draws carpets and rugs as things, so those rooms have no carpet tiles.

When drawing with parallel workers: they exhaust a 5-hour usage window in about an hour. Give each worker its own
files, have it save after every few things (a file must always load), and commit what is finished whenever a
round ends — nothing is lost when the limit cuts them off.
