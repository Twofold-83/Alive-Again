# Teller & Told

A two-player, turn-based storytelling stage, for computers and phones. One person is the **Player**
(the hero). The other is the **Director**, who controls everything else: the cast,
the place, the music, what every other character says and what happens next.

The game used to be called Twofold. That name stays inside its files (`twofoldSave`, `twofoldCampaign`, endings like
`.twofold.json` and `.twofold-backup.json`, the browser database `twofold`, the `tf.` settings), so every save, backup and
library made before the rename still loads.

## Run it

```bash
node server.js
```

Open http://localhost:3000. The game itself has no dependencies and no build step
(Node 18+); `npm install` is only needed for the optional "Tell Claude" feature and for the tests.
To play over the internet, put it on any host that runs Node or Docker
(Render, Railway, Fly.io, a VPS…): the start command is `node server.js`, it listens
on `$PORT`, and stories are saved as JSON files in `$DATA_DIR` (default `./data`) —
mount a persistent disk there if stories should survive redeploys.

To play it as a program of its own on a computer (the Steam version, offline): `npm run desktop:install` once, then
`npm run desktop` — see "The desktop app" below.

## How a game goes

1. Start a story. With a partner: share the invite link or 5-letter code. On your own:
   **Solo Player / Solo Director** (an AI takes the other seat) or **Play both sides**
   (you take every turn yourself, handy for trying things out). **Start with** begins it from a campaign in your
   library; **Prepare a campaign** opens a stage with no turns, for building ahead of time; **Continue** goes back into
   a story still open, a game kept by itself, or a saved game (see "Rooms, the map and campaigns"). Whoever opens the
   link of a story with no side left to take — one person playing both, a computer partner, a campaign being
   prepared — watches it: the invite and the banner say so, and there is nothing to press that would be refused (a
   preparation offers no invite link at all).
2. The Director sets the stage with no time limit, picks a story type, and taps
   **Begin the story**.
3. Turns alternate, each on a clock (1 minute by default, changeable under Story settings; one person playing both
   sides starts with no clock). The Director's clock holds while they work on the campaign rather than the turn — a
   dialogue tree, a close-up, the Campaign Overview, Save / Load, the sprite editor or the character maker.
   Every finished turn is first played back to the other side as a short cut scene
   (things glide, recorded moves play, lines appear one by one), then they take over.
   - **Player:** walk, speak, act on things, strike a pose, answer what was asked, roll, fight.
   - **Director:** everything else — see below.
4. Ten seconds before the clock runs out a note says so; then the turn is sent as it stands.
5. LOG in the top bar replays the whole story and can download it as a file (← → turn its pages, Space plays and
   pauses, Escape closes it).
6. EXIT in the top bar, for everyone, goes back to the start screen: the story goes on, and Continue there brings you
   back (a turn not yet sent is kept). Someone who joins a story whose two seats are taken is asked first whether to
   watch it; a watcher's panel says who directs and who plays. A story started as the Player waits with "Waiting for
   your Director" until one joins.

### How a finished turn is shown

The other side watches a finished turn as a short film: black bars slide in with the
name of whose turn it was, things walk (bobbing, facing the way they go), newcomers
pop in, each line is typed out while its speaker bounces and the camera leans in a
little, earlier bubbles dim, narration appears as a subtitle, and at the end the bars
slide away with a "Your turn" cue. A click skips it. A Director's turn opens on the scene as it
was for a good two seconds — the room is still dark before the light comes on — and what the Player did is
typed out for the Director line by line, with what clickable things answered.

**Talk belongs to the film.** Once a turn has played, or was skipped with a click, no speech bubble, narration,
"what the Player did" line or battle message is left on the stage: during their own turn each side sees only what
they are writing themselves (the Player's line as they type it, the Director's lines of the step being made), and
whoever waits sees a quiet stage. What was said stays where it can be read again: the recap beside the stage, the
Director's "last turn" card, the story so far (`stage/talk.js`). A clickable thing's answer closes when it is
clicked, when the hero walks or does something else, or by itself once there was time to read it.

**Only a chosen move travels.** A thing is seen moving across the stage only when the Director chose a move for it
under Move or animate (put it somewhere, record a path, walk, cross, enter, jump, tremble), when it is the Player's
walk, or in a battle. Anything else — a thing simply dragged, nudged, sized, turned or mirrored, a new scene, the
turn passing to the other side — stands in its new place at once, at the start of the step in which it changed (the
first step of a Director's turn right when its opening look at the old scene ends). A chosen move starts from where
the thing stands at that moment.

Speech bubbles are always placed fully on the stage, clear of the narration and of
each other; long lines are set smaller and wider. `npm run sim` plays random turns
sped up and checks exactly that (bubbles on stage, no overlap, lines readable long
enough, playback ending on the real scene).

The story type (Free play or Adventure) is chosen once, on the start screen. The
Director can give the story a **title screen and instructions** in the Campaign Overview (Title):
the Player sees them while the stage is being set, the story opens on the title, and
the instructions stay in the Player's side panel. A long title is set in smaller letters and the
rest scrolls inside the stage; on a phone the stage shows the title and the instructions wait in
the panel right under it. The title holds 60 letters and the instructions 800 — a counter under
each field says how many are used.

### How the Director builds a turn

A turn is a list of **steps**. Everything done within one step plays at the same time
(a line of speech, an explosion and its sound, two characters moving); "＋ Next step"
starts what happens after that. There is no limit on steps. The step bar at the top
of the tool column shows them and offers **Preview turn**, **Undo** (Ctrl+Z, one
change at a time), **Reset step**, **Clear steps**, and clicking an earlier step goes
back to it.

Inside a step the Director answers one question at a time: "What happens?" → a broad
choice → narrower choices.

| Choice | What it does |
| --- | --- |
| Add something | **Browse everything**: the whole picture library on one screen (below). Or the library by **Environment** (hospital, school, attic, street …, ten haunted settings of 200 things each, and **Ordinary**, a thousand everyday things in eleven kinds), **Objects** and **Beings**, level pieces, effects, a search by name, your own drawings and uploads. The list stays open while you place things. |
| Someone speaks | A line for any character. |
| Move or animate | Pose a character (head, arms, legs, a feeling), glide, record a path (up to 10 seconds per step), walk to the hero, enter from outside the screen, jump, tremble. Different things move together; one thing's moves follow each other. |
| Narrate | One narration per step. |
| Moment and sound | Shake, flash, confetti; sound effects in five groups — click one to hear it. |
| Mood | Light and dark (four levels of darkness, 26 kinds of light that cut through it, each with its own strength), weather, music (57 tunes), a title card, **a letter** (a page written out over the stage letter by letter: a letter, a note, parchment, a telegram, a typewritten sheet, a diary page), an **ending** of the campaign (the story ends when the turn has played), a surprise scene, story ideas. |
| Draw on the stage | Freehand lines, or a line, rectangle, square, circle or oval dragged from corner to corner, edge only or filled; they draw themselves in playback; five pen widths, any colour, or pick a colour already on the stage. |
| Build this room | Walls and floor in one press (101 themes in four shapes), paint single tiles with brushes of 1–5 tiles, fill an area, draw lines, rectangles, squares, circles and ovals of tiles, or pick a tile from the floor to paint with. |
| Save / Load | Every save and every load: this stage and its variations, rooms, cast set-ups, places, campaigns, games, files — see below. |
| Campaign overview | The campaign as a whole: the map, title, hero, settings and locks, ways between scenes, endings, variables, close-ups — see below. |
| Prepare another stage | While a story is played: change a scene the Player is not in, on a workbench they never see — see below. |
| Variables | The values the story keeps count of now (when the campaign has variables); a change is part of the turn. |
| The Player's sheet | Items (any of them can be a **weapon** with its own damage, speed and aim), the six stats, points, a **level up**. |
| Close-ups | Pictures to investigate (adventures), see below. |
| Ask the Player | Choices, a skill check, a picture to show, a place to go, a target to pick, a thing to give up. |
| Camera | Zoom 1.5×, 2× or 3× onto a thing or a corner; the camera moves there when the step plays, and eases back to the whole stage when the turn has played. |
| Battle | Pick the enemies and one of six difficulties; the fight then belongs to the Player (see below). |
| Tell Claude | Describe the step in words; Claude stages it (needs `ANTHROPIC_API_KEY` and `npm install`; see `server/director-ai.js`). |
| Character maker, Sprite editor | Build people from parts (with mutations); draw or redraw things, all four pictures of them; tinker pictures together into new objects. |
| Story settings | Layers, how the Player plays, the line on top, the Player's controls (adventures), turn time, invite link, end the story (on one of the campaign's endings, if it has any). Locked settings show greyed. |

**A thing on the stage.** Clicking anything opens its tools; dragging moves it. A thing is found only where it is
drawn: between the chairs of a tower of chairs, under an arch or beside a lamp post a click finds what is behind it
(the floor, or the thing at the back), and a paper doll is found only on its parts (`public/stage/hit.js`: each
picture is cut to its pixels once; an empty element over it, turned and mirrored with it, takes the pointer). This
holds for the Director and the Player alike. Every thing has:

- a **name** — until the Director types one it has none, and everybody calls it "this";
- a **view**: as drawn, from the other side, and *used* (an open door, a lit lamp, a bed slept in) — four
  hand-drawn pictures per library sprite;
- a **base point**: the strip of floor it stands on. It decides what is drawn in front of what, and — if the
  thing is **solid** — where nobody can walk. It is as long as what is drawn of the picture the stage shows — as
  drawn, turned, used, from behind or fallen, each its own width, and what is empty at the picture's sides does not
  count. It can be moved and made deeper;
- a **light** it carries (the light follows the thing) and how strongly it shines, an effect, an emote, a layer;
- a **size**, from a tenth to ten times as big as drawn, in fifty steps that are finest near the normal size (5% at
  a time around 100%): − and + go one step, the slider between them runs through all of them while the stage
  follows, and the size is shown in percent. The keys `+` and `-`, the tie screen and the close-up's own size use the
  same steps (`SIZES` in `public/shared/limits.js`);
- **background**: only scenery. The Player sees it, but cannot click it, point at it, pick it or type its name —
  a click goes to whatever is behind it (the floor, or a thing further back), and its name never shows. The
  Director still picks it to change it; a background thing that is to be attacked in a fight, or that the Director
  asks the Player to pick, can be pointed at for that. The server refuses to let the Player reach for it or aim at
  it all the same (`bg` in `public/shared/scene-schema.js`; `server/player-turn.js`);
- **clickable**: the actions the Player is offered on it, and for each a **reaction** the Player sees at once
  ("If the Player looks at it, show this text", optionally switching the thing to its used picture) — and a
  **trap**: if the hero walks close, "Something happened!" and the turn goes straight to the Director;
- **tie** (a sword to a hand, a candle to a table), copy, turn into something else, give to the Player, remove.
  A thing in a paper doll's hand is drawn inside the hand, so it moves with it exactly — a pose and its swing, a
  walk, a blow in a battle, the camera, a mirrored figure. The tie screen offers ways of holding it (upright, forward
  like a sword, hanging down like a lantern, over the shoulder, two-handed), nudges, turns, size, mirror, in front or
  behind, and Reset; it can be dragged in the hand on the stage, and for anything that is not a paper doll a click
  on the carrier says where it holds it. A weapon taken in hand from the inventory is held as its kind wants
  (a blade forward, an axe over the shoulder, a staff upright);
- for paper-doll characters: **Act** — a feeling that shows on the face, and a pose.

The **shelf** under the stage is the Director's alone: the cast from the character maker and anything put
aside with "Keep for later" wait there, and come back exactly as they were prepared.

**Cut scenes.** A turn is a chain of steps, and a chain can be kept. *+ Cut scene* on the shelf keeps the steps of
the turn as they stand — a series of letters being written, a storm rolling in, two people arguing — under a name,
with every picture of its own it uses. It waits on the shelf as a reel: press it in any later turn, of this story or
another, and choose *Play, then back here* (its steps play, then the stage is as it was) or *Play and stay there*
(the stage stays as its last step left it). What was being made in the turn becomes a step before it. A cut scene
brings how the place looks, who is there and what happens; it never touches the hero's sheet, the map or what the
Player was asked, and its hero is the story's hero. To prepare one without playing it, make its steps, keep them,
and press *Clear steps*.

### Rooms, the map and campaigns

Everything is built on the stage itself; there is no separate building mode.

- **Build this room** lays walls and floor for a theme and shape, and **Paint walls and floor** changes
  single tiles of the 16 × 12 grid — with a brush, a **fill** (the tile runs over everything joined to the spot
  clicked that holds the same as it), or a **shape** of tiles dragged on the stage from one corner to the other: a
  line, a rectangle, a square, a circle or an oval, its edge only (as wide as the brush) or filled in. A shape follows
  the pointer until it is let go, and is one step for Undo. A tile is either floor (the hero can walk on it) or wall. A library tile
  altered in the sprite editor is offered in its place; picking it sends the drawing into the story first, so the
  other player sees the room as it was painted. Rooms kept on this device come back from **Preset rooms** on both
  screens, with their own drawings (as Save / Load's "Put on the stage" does).
- Every story has a **campaign**: its scenes (the **map**) and the ways between them, its title screen, **the hero** a
  story starts with (how they look, their stats and items), its rules and settings (with the ones it locks in), its
  endings, variables, close-ups and cast set-ups. The campaign of the story that is open is kept by the server, with
  the story; named campaigns, rooms, games and the rest are kept in **a library on this device** (see "Saving and
  loading" below), so a campaign works in any story — also after the story it was made in has expired.

#### The Director's three modes

The banner under the top bar always says which mode the Director is in.

**PREPARATION** — preparing a campaign ahead of time (**Prepare a campaign** on the start screen): the Director has the
stage and every tool, with no turns and no clock. The banner names the campaign and the scene on the stage. Nothing
waits for a Save: the stage *is* a scene of the campaign, and every change is saved by itself a moment after it is
made — into the story (so a reload, another tab or another device shows it as it was left) and then into the library
on this device. The chip in the banner says "✓ Saved", "Saving…", or what went wrong with **Try again**; **Save Scene
to Campaign** (or Ctrl+S) saves it all at once and says so. Opening another scene — from the map, the list of scenes
or an exit — shows it exactly as it was saved, with the campaign's hero. Lines, moves and moments put on a stage play
when the campaign is tested from there; a scene keeps its place and its things.

**The library never loses newer work.** "✓ Saved" means the library on this device has the campaign too: it is written
there right after every save, and a page closed in a hurry puts the last change aside for the next page to finish. The
device remembers which version of the library's copy each preparation last matched: a preparation opened again after
its campaign was changed elsewhere (another preparation of it, a game, a file) takes the library's newer campaign and
stays on its scene; when both had changed, the story's work is kept beside the other as a copy ("Ghost ship 2").
**Prepare** on a campaign whose preparation is still open goes back into that story. Two windows of one preparation
follow each other — a window that did nothing shows the other's newest stage — and a save made from an outdated stage
is refused with a word instead of written over the newer one. A campaign file opened under **Prepare** goes into the
library first (asked first, Replace or Keep both, when the library has it already).

**TEST CAMPAIGN** — **Test from here** plays what is on the stage for real (its prepared steps first, as many turns as
you like, as both sides), and **Test from the start** plays the campaign the way a Player meets it: its title, its
first scene, its hero, the starting values of its variables. Inside a test every change is kept while it lasts;
**End test** (or the PREPARATION side of the switch) puts back everything — the stages, the map, close-ups, the title
screen, settings, the campaign, the variables, and any picture added — and the library never sees the test.

**DIRECTING** — a story played with a Player (or a computer partner, or by one person on both sides). Next to the mode
the banner has the keep switch: **Stages: changes kept** (a place keeps what happened in it when the story leaves it:
a fridge left open is still open when the story comes back) or **Stages: changes undone when left** (the place is as
the campaign has it again). New stories keep changes unless the campaign says otherwise (or locks it in). What
happens in play stays in this game; the campaign in the library changes only on purpose: everything done in the
Campaign Overview (the map, the ways, the title, the hero, settings, endings, variables), **Save Scene to Campaign**
in Save / Load (the stage as it is now, into this game's scene and the library's — the other scenes changed in play
stay as they are there), the campaign's cast set-ups, a close-up's **Save to campaign**, and the workbench's **Save
to campaign**. A game whose campaign the library does not have yet asks once for a name to keep it under (Save Scene
to Campaign asks it in the same question as the name of a new scene; with its box unticked the change stays in this
game, and Save / Load → Campaigns has **Keep it in my library** for later). Ctrl+S never saves the web page: preparing,
it is Save Scene to Campaign; directing, it opens Save / Load; in a test it says that a test changes nothing.

**Preparing another stage while directing — the workbench.** While the Player takes their turn (or on the Director's
own), the Director can prepare another scene: the PREPARATION side of the banner's switch, "Prepare another stage" in
the menu or while waiting, or **Prepare it** on a scene of the map or in Save / Load's list of stages. That scene goes
on a workbench: a copy of it, with the building tools, saved by itself as it is changed — and the Player sees nothing
of it. The banner reads "Preparing “Cellar” — Sam is in “Hall”", with a small live picture of the real stage and the
Player's clock (a phone puts "Sam is in “Hall” · 0:52 left" on a line of its own); the scene the Player is in cannot
be opened there (it is changed on the live stage), and neither can any scene during a battle. When the Player ends
their turn — or the Director presses **◀ Back to Directing** — they are asked first what becomes of the changes:
**Save to campaign** (the scene in this game and the campaign in the library get them), **Keep for later** (nothing
changes now; the map marks the scene EDITED, Save / Load lists it under "Kept for later", and opening it again goes on
from there; when the story travels into it, the Director is asked whether to use the changes) or **Discard**. Only
then does the Player's turn play; the Director's clock waits meanwhile. A reload brings the workbench back as it was:
it still knows what was changed, and if the Player ended their turn meanwhile the question is back by itself. One
person playing both sides gets the workbench on the Director's turn, and can end that turn from it too (**End
Director's turn**: asked first what becomes of the changes); a computer playing the hero waits while it is open. The
turn the Director was making waits aside, Undo and all.

If the Player ends their turn while the Director is in the Campaign Overview (or Save / Load, or a maker), the turn
waits to be played until the Director is back on the stage: the Overview's head says "Sam has ended their turn —
◀ Watch it", and the Director's clock waits meanwhile.

#### The Campaign Overview

**CAMPAIGN** in the top bar (or "Campaign overview" in the Director's menu) holds everything about the campaign as a
whole, in tabs; its name is changed in the header.

- **Map** — the scenes and the ways between them. "Add the stage as a scene" keeps what is on stage (while preparing:
  "Copy the stage as a new scene"); scenes are arranged, renamed, duplicated, deleted and **connected** (a way in
  both directions, lockable); "Room next door" builds a connected room of a chosen kind; ready-made places (several
  furnished, connected rooms) can be dropped in. A START badge marks the scene a story begins in ("Start here"
  changes it). "Edit" or a double-click opens a scene (preparing) or moves the story there (directing: it travels
  there, see Travelling); "Save the stage into it" updates a scene; "Prepare it" puts it on the workbench. Renaming a
  scene renames the signs that lead to it. A ready-made place is dropped where the board is free (scenes in its way
  step aside). Deleting a scene asks first, in the game's own question card, and for a while after **↶ Undo** in the
  Overview's head brings it back with its ways — the same for removing a way, an ending or a variable. The scene the
  story is in (or that is on the stage) cannot be deleted: travel elsewhere first.
- **Title** — the title screen: a title, a few lines for the Player and a picture of your own.
- **Hero** — the hero a story starts with: their look ("Change look" opens the character maker), their stats and
  what they carry ("Starting stats and items" opens them right there in the tab); while playing, "Use the hero as they
  are now" makes the game's hero the campaign's.
- **Settings** — what a story started from the campaign takes (layers, how the Player plays, time per turn, the line
  on top, the Player's controls in an adventure, changes kept or undone), each of which can be **Locked in**: a story
  started from the campaign then cannot change it (it shows greyed, "Locked by the campaign"). Story settings keeps
  what belongs to the story itself and has a button to the Overview.
- **Ways between scenes**, **Endings**, **Variables** (below) and **Close-ups** (adventures; **＋ Close-up** makes one
  in the close-up maker).

**Ways between scenes.** A way between two scenes has two ends: an exit sign in each scene, kept together. Connecting
scenes on the map, "Room next door", or choosing where an exit **Leads to** makes both ends at once — with **Way back:
Both ways / One way** in the exit's screen (one way: the end it comes in by is hidden and locked, and nobody comes in
by this one, so it has no arrival point); **Remove exit** removes the way from both scenes. Whatever is saved or
undone on a stage, a way never ends up with only one end — Undo takes back an exit led to a scene together with its
far end — and a change made on the map shows on the stage at once, and Undo on the stage never takes it back (nor
after travelling in the step being made, nor once back from the workbench). A way out that leads to an ending is
signed "Way out" until the Director names it: the ending's name is theirs. Each end has its own **arrival point**:
where whoever comes in through it stands. It is beside the sign unless the Director drags its mark ("in from …")
somewhere else — in an exit's screen (**Arrival point: Beside the sign / Here**) or from the Ways tab, where every way
is one row with both its ends: sign shown or hidden, unlocked or locked, both ways or one way ("A → B"; the end nobody
comes in by says it has no arrival point), and "Show on stage" (while a story is played, a scene other than the one on
the stage opens on the workbench; where it cannot, the button says why). In Preparation and on the workbench the marks
are always on the stage; while directing only in an exit's screen, or with **Show arrival points** on. The Player
never sees them, nor a hidden sign. Scenes from older versions had one "starting point"; it became the arrival point
of every way in.

**Travelling.** When the Player walks to an exit and the Director agrees, a "Travelling to…" card plays and the story
continues in that scene (moving the story to a scene from the map while directing is travelling too: the same card,
the same arrival). The hero arrives **by the door they came through** — just inside it beside its sign (clear of the
sign), or at that way's arrival point — and what the hero carries comes along, and so does anything marked **Goes
along with the hero** (a switch on a thing's screen): it stands beside the hero when they arrive, and is never left
twice in a scene. Where a level exists the hero can only stand on floor tiles, and the base of a solid thing blocks
the way; the server enforces the same rule.

**Endings** are the ways a story can end, each a screen of its own: a name, a title, words, a picture, a tune and a
tint (good: warm, bad: cold, or plain), with **Preview** for the Director. A story ends on one in three ways: a step —
Mood → **Ending** ("the story ends when this turn has played"); a way out that **leads to** an ending instead of a
scene (when the Player heads for it and the Director agrees, the turn ends the story); or **End the story** in Story
settings, which then asks "End with…". Both sides watch the last turn, then the ending fills the screen — its
picture, its title, its words typed out, its tune — with **Read the story** and **Back to the start screen** ("Look at
the stage" closes it; the banner brings it back). The Player is told of an ending only once the story has ended on
it. A story that ends without one says "The End." as before.

**Variables** are what the story keeps count of: a number (gold), a yes / no (the lantern is lit) or a word or two (a
name), each with a starting value — a story started from the campaign, and a test, begin with those — and **Shown to
the Player** or not. Their values now are part of the Director's turn: changed in the Overview or with **Variables**
in the Director's menu, taken back with Undo, sent with the turn. The Player sees the shown ones just above their
controls ("Gold 12 · Lantern lit: yes"; on a phone at the top, above them) once the turn that changed them has played,
and is never told the others.

#### Saving and loading

**Save / Load** (SAVE in the top bar, or "Save / Load" in the Director's menu) is the one place for every save and
every load, in tabs:

- **This stage** — Save Scene to Campaign; **variations** of the scene ("Hall — after the fire") saved and put back on
  the stage; the stage copied as a new scene or kept as a room; the campaign's stages to open, go to or prepare; the
  stages **kept for later** on the workbench (open, save to the campaign, or discard).
- **Rooms** — the stage as a room for any campaign; a room put back on the stage (the hero stays who they are) or
  added to the map.
- **Cast** — the people and things on the stage, or only the selected one with what it holds, kept as a cast set-up
  with this campaign or in the library, and put back where they stood; the characters of the character maker and the
  shelf.
- **Places** — scenes together with the ways between them, added to any map still connected; the ready-made places.
- **Campaigns** — rename, Save, Save as (a copy the story works on from then on); for each one kept: Prepare, Play
  (two players, both sides or solo), Test, Load here, Add its scenes to the map, Export, Forget.
- **Games** — save the game on this device or as a file; **Keep this game on this device after every turn** (on unless
  switched off: the latest ten games are kept by themselves); continue any of them.
- **Files** — export this campaign, this game, the stage as a room or the map as a place, or **everything on this
  device** (a backup); import any of them, with their pictures, into the library.

Saving under a name that is taken asks **Replace “X”?** — Replace, or Keep both. During a test nothing is written to
the library. The library — campaigns, rooms, cast set-ups, places, games, the characters of the character maker, the
shelf and your own drawings — is the browser's own database, with room for hundreds of megabytes; every picture is
kept once, under its own id, and goes along with whatever uses it. Nothing is dropped to make room, and when the device
refuses to keep something it says so (and the hub says whether the browser promised to keep it safe — export a file to
be sure). What older versions kept on the device was brought into the library once.

#### The start screen

- **Start with** (above the Director's starts — as Director, Solo Director, both sides) picks a campaign from the
  library: the story begins in its first scene, with its hero, its title, settings, endings and variables.
- **Prepare a campaign** asks first: a new campaign, or one from the library to go on with (or one saved as a file).
- **Continue** lists the stories still open in this browser (with their titles), the games **kept by themselves** after
  every turn, the saved games, and "Load a save file…" — each continued as Director with a Player, or on one screen.
- **Back up / restore** keeps everything on this device in one file (`… .twofold-backup.json`): the whole library with
  every picture, your name and settings, and your seat in the stories still open. Clearing the browser's "cookies and
  site data" deletes the library; restoring the file brings it all back. A restore only adds what is missing — nothing
  on the device is deleted or replaced — and the seat in the stories comes back only on a browser that is in no story
  yet (one that was cleared). The box says how many things the device keeps and when the last backup was made.
  **A copy on the server** is the safer way still: "Keep a copy on the server" gives a recovery code
  (XXXX-XXXX-XXXX-XXXX), and from then on every change the device keeps is copied to the game's server a moment
  later (the lists as one piece, each picture once — `server/safe.js`, kept in `DATA_DIR/safe` under a hash of the
  code). On any browser, "Bring back with a code" restores everything, the seat in the open stories included, and
  goes on copying. An emptied browser never empties the copy; once a day the lists that are replaced are put aside
  (five days stay) and an earlier copy can be brought back; "Stop keeping a copy" deletes it from the server. The
  code is the only key — there are no accounts — so whoever has it has the library.

### How the Player plays

The Director chooses one of three modes under Story settings, and can change it at any time:

| Mode | The Player… |
| --- | --- |
| Narration | only writes what they want to do. Nothing on stage moves until the Director stages it. |
| Free will | walks, speaks, picks an emote, writes a **Free Action**, acts on things, strikes a pose. How the hero looks is the Director's to decide. |
| Limited will | must pick one of the options the Director offered, or do exactly what was asked; may also walk and speak. |

- **Point and click (adventures).** A turn holds **one walk and one action**. A click on the floor walks
  there. For the action, pick one of ten **Actions** (walk, look at, push, pull, open, use, pick up, give,
  talk to, attack) and click what it is about — a thing ("Open old chest") or a spot ("Push here") — or write
  a **Free Action** instead; whichever came last counts.
- **The Player's controls — ten styles.** Under Story settings, *The Player's controls* lets the Director choose how
  the actions look in an adventure, with a preview that plays like the real thing: **Minimal** (the Actions button,
  as it always was), **Folders** (Look, Take & use, Talk, Move, Fight), **Classic verbs** (verbs in three rows under
  the stage, a sentence line — "Use brass key on Old chest" — and the things carried beside them), **Classic
  wide** (many verbs across the width), **Verb coin** (press a thing: a ring of action pictures opens around it; hold,
  slide and let go, or tap), **Icon bar** (walk, look, hand, talk, the thing in hand, the bag; a right click turns to
  the next), **Single row**, **Side column**, **Context only** (no bar: click a thing for its actions; a right click
  or a long press looks) and **Typed commands** ("use key on chest", with the actions and the things in view as
  chips). The Director also picks which actions are offered and in what order (eighteen to choose from: close,
  read, turn on, unlock…), renames them for the Player ("Take" for "Pick up" — the action keeps its own word for the
  Director and for what clickable things answer to), where the bar sits (under, over or beside the stage, or with
  the tools), its size, whether the sentence line and the things carried show in it, and one of six colour themes.
  The classic styles take the underlined letter of a verb as a key, and I for the bag. Every style does the same
  actions the same way (one walk and one action a turn), on a phone too. It is part of the story's settings, so a
  saved game keeps it.
- **The Player's whole screen is the Director's to shape.** On the same page: **the letters** (eight typefaces,
  all bundled — the terminal one the game is written in, an arcade one, blocks, soft pixels, a typewriter, an old
  book, a machine, blackletter) and **their size** (five, from tiny to huge); **the stage** (full, or a smaller
  share of its room) and a **frame** around it (a thin line, a heavy one, gilt); the **tools on the left or the
  right**, narrow, normal or wide; the **shape of the bar's buttons** (keys, rounded, flat); **colours of the
  Director's own** — three of them, the rest is mixed from those — and a switch that puts the bar's colours **over
  the whole screen**: the tools, the sheet, the inventory. **The inventory** can be called something else
  ("Pockets"), hold fewer things, show bigger or smaller tiles, names under them, and leave out the hands, the
  stats, the large hero or its button with the tools. And **the actions**: every one can be given another picture,
  and the Director can add **actions of their own** — any word ("Sing to", "Climb") with a picture and a folder —
  which the Player aims like any other and which a clickable thing can answer to. All of it is the Player's alone:
  the Director's own screen stays as it is, and a story that never touches these looks as it always did.
- **Clickable things** show the actions the Director offers on them. The hero has to stand close (about a tile
  and a half; the Director can let a thing answer from anywhere) — otherwise "It's too far away." If the
  Director prepared a reaction, the Player sees it at once, as often as they like: it is not the turn's action.
- **Walking.** The hero finds its own way around walls and solid things; the same walk is replayed for the
  Director. One walk per turn (it can be taken back).
- **Items.** Select an inventory item, then click something on stage: "Use brass key on Old chest". Look at an item
  (Look at, then the item) to see what it is — that is not the turn's action.
- **The inventory screen** (Inventory button): the hero as they look, the two hands, the six stats, health,
  and everything carried in large slots. An item can be taken in the **left or right hand**: it is drawn in
  that hand and follows it (the Director can drag it to sit right). A weapon in hand counts in a battle.
- **Stats.** Strength (damage), Physique (defence) and Speed (who strikes first) work in battles by
  themselves; Intelligence and Charisma mean what the Director decides, and so does Luck — except that in a
  battle with Dramatic Battle Effects it also decides criticals (below). Each is 1–18; 10 is average and
  every two points above it add one (14 → +2). The Director sets them when preparing a campaign, changes them
  any time, and can make a **level up** of it: "Level up — Strength increased by 2", with a fanfare. Level up
  several stats in the same step and one banner shows them all, each line coming in after the one before.
- **Close-ups — investigating a picture.** The Director makes a picture to look into (what is inside the
  fridge), puts things on it and draws hot spots, names them, and chooses which actions are offered (look at,
  push, pull, use…). It is shown to the Player on black or over the stage — or opened by a clickable thing
  (Open the fridge). The Player clicks a named thing or a hot spot and picks an action; that one action ends
  their turn, and the Director's turn opens on the same close-up, ready to answer: change the picture, move
  things around, give what was taken (it goes into the inventory and is gone from the picture). Every change
  stays: leave with **Exit** and come back later, and the fridge is still without its ketchup.
- **Dialogue trees — talking to beings.** The Director prepares conversations for characters and creatures: a
  being's tools → **Dialogue**, or **Dialogue trees** in the menu for all of them. Each line it says is a card
  with the answers the Player may give, and where each answer leads — another line, or the end of the
  conversation; a line may also allow **own words**. Lines are added, removed and reordered, any of them can be
  the start, the Director's notes stay with the Director, and **▶ Test-read** shows the conversation exactly as
  the Player will see it. When the Player picks **Talk to** on the being (standing close, like any clickable
  thing), a dialogue box opens in the old adventure style — the being's name and face, its line typed out (and
  over its head as a speech bubble), then the answers, numbered (the number keys choose them). On a computer the box
  keeps one place at the foot of the stage, and the room tilts up so the two who talk stay in view above it. A
  pre-set answer is said at once and the being answers with the line it leads to, without the turn changing; the Director is
  told it all with the turn ("asks “Who are you?” — Old keeper: “I keep the lighthouse.”"). **Say something
  else…** lets the Player type their own answer: that is their one action, and the Director's turn opens on it —
  the conversation so far and their words. The Director leads them to any line (changing it first if they
  like), writes a new line on the spot (their words can be kept as a new answer to choose next time), or ends
  the conversation; when the turn ends, the box opens again on that line. **Leave** closes it at any time. The
  trees belong to the campaign: saved games and campaigns keep them, and the Player is sent only those of the
  beings they can meet. Where the campaign has **variables**, an answer can be offered only while one holds ("Only
  if Gold is at least 5") and can change one ("Then Gold changes by −5", "Then Met becomes yes"): what is on offer
  is decided as things stood when the turn began, the changes are made when the turn is sent, and the Player is
  never told the variables behind it (a variable they are shown, like Gold, changes in their panel as they answer).
- **A skill check.** The Director writes what the check is for, what number is needed and, if they like, a stat that adds to the roll. The Player's turn
  opens on the card: Roll or Back out. The die tumbles, the result stands for three seconds, and the turn
  goes back to the Director.
- **A battle** is a classic turn-based fight. The Director sets only the enemies and the difficulty (very easy
  to basically impossible); the difficulty decides every number, and an estimate says what to expect. From then
  on the Player is locked into the fight — Attack, Defend, Item, Escape — and each round is *played* on both
  screens, blow by blow: the attacker winds up and darts in, the blow lands with a burst, the number flies up and
  the health bar drains at that moment, the beaten fall (a creature drawn lying down drops onto the floor and lies
  there a moment before it fades), and only after the last blow comes "Victory!". Nothing
  is shown before it has happened on the stage. A thing in the fight is called the same on its health bar, in
  every list and in the lines — its own name as written, else what it looks like ("the ghoul") — and enemies that
  look alike are numbered from left to right as they stand ("Ghoul 1", "Ghoul 2"; the Battle screen shows each
  picture's number), keeping their numbers for the whole fight.
- **The Director's hand on a fight.** While it lasts the Director can pause it, give anyone a line (spoken at
  once, then taken down again), decide an enemy's next move (attack, heavy blow, guard, hold back, run away),
  change how hard it is, give each enemy its own Strength, Physique and Speed, step in with every tool, or call it off.
  The fastest acts first: an enemy quicker than the hero (Speed plus the weapon's speed) strikes before the hero's command.
- **Dramatic Battle Effects.** A switch for the Director — when starting a battle, while it is paused, or live
  from the watch panel — that shoots the fight like an old console battle: the stage swirls into black before
  the "Battle!" card, the camera swoops onto whoever acts and follows the blow in, the attacker charges up with
  a glow and darts in with speed lines, a hit lands with a white flash, a frozen moment and a shake (a critical
  gets its own banner and quake), damage numbers are big, the beaten blink white and break up, victory comes with
  a fanfare and confetti and defeat drains the colour away — each with its own sound. Rounds take a little longer
  to watch (`DRAMA_MS` in `shared/battle.js`), and the clock allows for that.
  - **The hero strikes the way the weapon wants.** Every weapon has a kind — guessed from its look, or chosen by
    the Director in its weapon stats: a **blade** is raised behind the head, then a dash and a slash that leaves
    its arc in the air; a **heavy** weapon (axe, hammer, club) leaps high and smashes down with a shock wave; a
    **polearm** lunges from far off with a long thrust; a **dagger** goes in close for three quick stabs; a **bow
    or gun** aims and shoots from where the hero stands (an arrow, or a bullet with a muzzle flash); a **staff or
    wand** raises a magic circle and sends a spell; **bare hands** throw a jab and an uppercut.
    The library has a weapon of each kind to put in a hand — **Weapons**, under Objects (and in the settings they
    belong to): an iron sword, a rusty sword, a sabre, a club, a spear, a staff, a wand, a flintlock pistol, a
    revolver, a rifle, a hand crossbow and a bow, each with a used picture (bloodied, snapped, glowing, smoking).
  - **Luck decides criticals.** 1% at Luck 1, rising evenly to 25% at Luck 18 (about 14% at 10), and a critical
    does 2.5 times the damage, with its banner and quake. (Without Dramatic Battle Effects a critical stays as it
    was: 8% of the blows that land, twice the damage.)

Speech bubbles belong to the step they were said in: a new step starts without them, and no line survives
into the other side's turn.

### Story types and layers

A story type is a preset of **layers**; the Director can also switch each layer on or off at any time.

| Layer | Adds |
| --- | --- |
| Inventory | The Player can reach for things on stage; the Director decides whether they get them. |
| Stats | Named counters (Health, Gold, anything) that the Director adjusts. |
| Dice | The Director can roll with a step and ask the Player for a skill check; the Player rolls only when asked. The server rolls. |
| Points | The Director awards points with a reason, shown as the step plays. |

Types: **Free play** and **Adventure** (see `public/shared/rules.js`). On a computer the stage sits on the
left and the tools on the right; Ctrl+Enter ends the turn, and with something selected the arrow keys move
it, `+`/`-` resize, `r` rotates, `f` flips and Delete removes. On a phone the stage is on top.

## The look

Teller & Told looks like a game on an old computer in a dark room: one pixel typeface (VT323,
bundled in `public/fonts`, SIL Open Font License), hard edges, bone-white on near-black with
amber for what matters, faint scan lines, and a stage whose edges fall into shadow. There
are no emoji anywhere: the stage uses the pixel-art library only, menus use sprites from it
as icons, and what the Player did is read out like the log of an old adventure game
(`SAYS`, `DOES`, `GOES`, `ROLLS`), with a `> command line` on the stage during the replay. A question the game
asks — go back a step, delete a dialogue tree, end the story, a new stat's name — comes in a small card of its own
(`core/ask.js`; Escape or No says no), not in the browser's grey box.

- **Rooms in one press.** "Build this room" has 101 themes — old-house rooms, institutions (asylum, morgue,
  hospital, school, prison, station, factory), modern homes and streets, and bleak outdoors (dead wood, marsh,
  moor, cemetery, catacomb, shipwreck, carnival …) — in four shapes; one press lays walls, floor and a few
  details. A new story opens in such a room.
- **Rooms of ordinary modern homes.** Under the Modern home setting, twenty more rooms of an everyday house:
  tiled kitchen, living room, blue bathroom, sage bedroom, hallway, striped nursery, teen room, home office,
  laundry room, garage, dining room, Scandinavian room, brick loft, shower room, playroom, sunroom, basement den,
  entrance hall, guest toilet and walk-in wardrobe. Each has a wall and a floor drawn to go together, and a lower
  piece of the wall (a skirting board, white panelling, a row of border tiles, a lit strip, half-height tiles) that
  a built room lays along the floor, with the plain wall above it (a theme's `low` in `shared/rooms.js`). The
  floors are hard floors — wood, tiles, stone, cork, concrete, terrazzo, foam mats — so rugs and carpets can go on
  them as things. All sixty tiles are in **Paint walls and floor** under "Rooms: modern homes"
  (`tools/big/home-tiles.js`). A long list of rooms scrolls.
- **One scale for everything.** One pixel of any picture is the same size on the stage: a person is
  16 x 33, a floor tile 16 x 16, a bed two tiles wide, a door taller than a person. `tools/make-big.js`
  draws the library at that scale from the modules in `tools/big/`: 1,242 things and people of the house
  and its horrors (furniture, doors, kitchen, bathroom, attic, yard, graveyard, the occult, mad science,
  old machines, small finds, apparitions, and 233 ready-made people in the look of the paper dolls).
  Older 16 x 16 icons that do not belong in a house are no longer offered; their files remain for old
  stories, the menus' own icons and the Dungeon mode. The ten haunted settings are drawn twice as fine — 2 x 2
  picture pixels to a doll pixel — and shown at the same size (a picture is sized by its `w` in `index.json`, not
  by its pixels; see "The haunted settings" below). Things keep their natural proportions: the small things drawn
  again finer (`tools/big/hi/`) stand ten doll pixels square — a coin or a pencil true to size would be a speck —
  and the larger of them are named in `tools/big/hi/_sizes.js` and stand 15, 20 or 30 doll pixels (a shield, a
  sword a tile and a half long, a broom nearly as tall as a person); a thing drawn afresh is drawn at its own size.
- **Everything is built on the stage.** There is no separate Build scene: "Build this room" lays walls and floor
  in one press, paints tiles by hand on the stage, and saves rooms for every story. Any thing can be made solid
  and has a base point (`baseOf` in `public/shared/scene-model.js`): a strip of floor that decides what it is
  drawn in front of and where it blocks. It is as long as what is drawn: `tools/make-big.js` writes into `index.json`
  what is empty at the sides of every picture of a library thing (`m`, and the third and fourth number of a view's
  size), and the server measures the story's own pictures (`server/picture-box.js`, kept as `box` with each), so the
  browser and the server agree where the hero may walk. The map — the Campaign Overview's first tab — connects the scenes.
- **Four pictures per thing.** Front and side, and each of them after someone used the thing (an open fridge,
  an unmade bed, a lit lamp) — all drawn by hand next to the sprite itself (`views` in `tools/big/*.js`, see
  `tools/make-big.js`; `--dump=<slug>` prints a sprite as text). A View row on each thing switches between them.
- **Plain names.** Every one of the 7,389 library things has a short, plain title — "Tall chair", "Red dining
  chair", "Treasure chest", "Round green fridge" — shown wherever a thing is named and found first by the search;
  the longer descriptions stay as search words only. The titles are `tools/titles/part-*.json` (`{ slug: title }`,
  at most four words and 26 letters; `node tools/titles/check.js` checks them, `veto.js` holds the everyday words
  that must not be paraphrased), built into `index.json` as `t` by `make-big`. Slugs never change, so saves keep
  working.
- **North and south.** Everything can also be turned to look north, away from us: **Back** in the same View row,
  for every thing, being and paper doll, used or roused too. People show the back of their head (hair down to the
  nape or the shoulders, a hood, a helmet, a cape over the back), other beings lose their eyes and teeth, a
  television or a wardrobe shows a bare back panel, and a thing that looks the same from behind is its front
  mirrored (`tools/big/_back.js`; a drawing may bring a hand-drawn `views.back`). A being that walks away up the
  stage shows its back on the way and faces us again when it arrives; walking down it shows its front even if it
  was left looking north (`walkTurn` in `public/core/geom.js`, `seen` in `public/stage/render.js`).
- **Finer than the stage.** Small things are drawn on two to four times as many pixels as they take up on the
  stage (`res` in `tools/make-big.js`; the batches are `tools/big/hi/*.js`), so a mug the size of a hand has a rim,
  a handle and a chip. The stage shows them at even pixels and keeps the fine drawing a switch away (see "Even
  pixels, fine pictures kept").
- **Sharp pictures.** The 708 smallest things (a mug, a ring, a pocket watch, a kettle, a teddy) are painted at eight
  pixels to one of a figure's, with every picture they had: turned, used, both, and a back made from the sharp front.
  They are shown at even pixels with the house outline round them, like everything else; the smallest of them (a ring,
  a key, a lighter), which would be specks of a few pixels, stand twice as large. With **Fine picture** the screen
  shows them as painted, scaled smoothly rather than pixel by pixel, since they are mostly shown smaller than painted. The sprite
  editor draws on a fine one at that fineness (with an 8 x 8 brush besides the usual ones), Tinker together lays them
  on a "sharp" table, and stories and saves keep them as sharp
  (`tools/big/sharp/`, see its README; `res: 8` in `index.json`; `FINE` in `public/shared/limits.js`).
- **Even pixels, fine pictures kept.** Everything on the stage has one grain: one picture pixel to one pixel of a
  figure, the grain of the tiles and the paper dolls. The 3,958 things drawn finer (the haunted settings at 2, the
  small things drawn again and the creatures at 3 or 4, the sharp things at 8) are brought down to that grain when
  the library is built — each square of fine pixels becomes the one colour it mostly shows, the outline stays one
  pixel wide, small marks that tell a thing apart (eyes, a drawer's line, a zip) are kept, and a roused creature's
  animation is brought down frame by frame (`tools/big/_even.js`, `tools/big/_apng.js`). So that it all looks of one
  piece, a thing that would come out under eight pixels at its largest is brought down by half as much and stands
  twice as large (136 of them), and the sharp pack, painted without an outline, gets the house outline with a pixel
  of room for it (`bringDown()` in `tools/make-big.js`; `test/rooms.mjs` checks both). The fine pictures are kept
  in `public/px/hq/` (`hq: <how fine>` in `index.json`): **Fine picture** on a thing on the stage shows it
  as drawn (the scene's `fine`), and **Fine pictures** in the picture browser shows the library fine and places
  things that way. Tinker together always lays the fine picture on its table, so a piece keeps its shape.
- **Creatures of the haunted settings.** Fifty creatures for each of the ten haunted settings (500: a drowned
  counselor, an ash walker, a pumpkin boy, a cryo sleeper woken …; 13 that were another setting's creature in other
  colours are taken out, so 487 are offered), drawn three pixels to one of a figure's. Each
  has five pictures: as it stands, turned, roused, roused and turned, and **fallen** (lying on the floor). Roused,
  a creature moves — its picture is a little animation (an animated PNG, so it plays wherever it is shown). They
  are found under their setting, first among its kinds ("Lakeside camp creatures"), under Beings, and by search.
  The Director lays one down with the "Fallen" view; beaten in a fight, it falls down instead of breaking up. The
  sprite editor has a "Fallen" tab for a thing that has that picture. They have no backs of their own yet: turned
  away they show their front mirrored (`docs/ART-QUEUE.md` §8). `tools/big/beings/`, see its README; `down` in
  `index.json`'s `v`.
- **Sprite editor.** Draws all four pictures of a thing, with brushes of 1–4 pixels, any colour and a colour picker,
  a fill (the colour runs over every pixel joined to the one clicked that is the same as it) and shapes dragged from
  one corner to the other — a line (as wide as the brush), a rectangle, a square, a circle, an oval — their edge only
  (as wide as the brush) or **Filled**; a shape follows the pointer until it is let go, and Ctrl+Z takes it back
  whole. The same shapes and fill serve every editor that paints (`public/shared/shapes.js`: the sprite editor, walls
  and floor, the castle of dungeon mode; the Director's drawing has them as lines). An edited library thing is saved as a campaign sprite
  with its views, or permanently alters the asset on this device; a new object (up to 3 x 2 tiles: a car, a wagon) goes into
  "My objects" or any category. Own objects are kept in the browser and sent into the story when used, so the
  other player sees them. The character maker has mutations: more heads, arms and legs. A finely drawn thing stays
  as fine in the editor: its copy has every pixel of it and stands as large on the stage as the original.
- **Tinker together.** A table to put pictures together into a new object ("Tinker together" under Sprite editor;
  "Tinker with it" on anything on the stage; "Tinker" beside each of My objects). Any thing of the library (found by a
  word), any object of your own and any picture of the story is a piece: drag it where it should lie, make it larger
  or smaller, stretch it wider or taller, turn it (freely, or by quarter turns), lean it, flip it either way, colour
  it (light and shade stay), make it lighter or darker, make it see-through, cut it away from any side, copy it, lay
  its mirrored twin on the other side (the second wing), put it over or under the others, take it off. Plain
  **shapes** — a square, a rectangle, a circle, an oval — are pieces too, to build with; and any piece can be **filled
  with the colour** chosen, all of it that shows that one colour. Every change
  can be taken back (Undo, Ctrl+Z); the arrow keys nudge the chosen piece. The table is six tiles each way; "Drawn
  coarse / fine / finer / finest / sharp" sets how many pixels the new object has to one pixel of a figure (1 to 4,
  or 8), so a
  shrunken or turned piece keeps its shape. Saved, the lot is one object under My objects — as large on the stage as
  it lay on the table, however fine — and the object remembers how it was put together: opened again, every piece
  lies where it was left. The sprite editor can draw on it afterwards (`public/build/tinker.js`; a picture of one's
  own says how fine it is with `res`, which the server, saves and campaigns carry).
- **Environments.** Things, beings and rooms are grouped by setting (`public/shared/environments.js`): Victorian,
  Modern home, Apartment complex, Child's room, Attic, Basement, Toilet, Cottage, Garden, School, Hospital,
  Electronics, Street, Urban, Horror, Graveyard, Dream world, Weird, Castle and dungeon, Wild places, Apocalypse,
  Suburban, Village, Rural, Medieval, Gothic, Apothecary, Old time, 1920's, Hell, Nightmare, Surreal, and the ten
  haunted settings (Lakeside camp, Ash town, Cul-de-sac dream, Fog rowhouse, Backroad farmhouse, October 31st,
  Arctic outpost, Backwoods cabin, Mining tug, Fog harbour). "Add something" offers Environment, Objects and
  Beings; every setting has rooms of its own (101 room themes).
- **Large things.** Each of the newer settings has things three tiles wide and two high — cars, trucks, wagons, a
  streetcar, a tank, a stagecoach, a pipe organ — with their four pictures like everything else. The sprite editor
  makes objects of that size too.
- **Mood.** Light and dark with light sources that glow (lamp, fluorescent, neon, fire, candle, moonlight, screen,
  alarm), weather and music. Any thing can be a light.
- **Adventure controls.** A click on the stage offers Walk here / Look at / Use; clickable things can answer by
  themselves and change to their used picture; a thing can be a trap; the Director can show a picture; a roll
  hands straight back to the Director. The Director's shelf under the stage holds the cast and prepared things.
- **Battles.** A round is worked out on the server and told as a list of events (`public/shared/battle.js`);
  `public/stage/fight.js` plays them on the stage one after the other, and the battle's panels
  (`public/story/battle-ui.js`) follow the stage, not the outcome the server already knows.
- **Invisible things.** Any thing — and any exit sign — can be made invisible to the Player: it is not drawn for
  them, not sent to them, not in their way and nothing to click; the Director sees it faintly.
- **Arrival points.** Each way into a scene has its own spot where travellers arrive (a foot-mark "in from …" on the
  Director's stage); the hero's panel points to them ("Where the hero arrives"). An older scene's single starting
  point became the arrival point of every way in.
- **Changes kept or undone** (the banner's keep switch while directing): every place of the map keeps what happened
  in it — a fridge left open is still open when the story comes back — or is as the campaign has it again.
- **Save the game** (Save / Load → Games): the Director saves a running game, on the device or as a file — and a game
  being played is kept on the device after every turn — and goes on with it another day from the start screen
  (**Continue**), as Director with a Player, or on one screen.
- **Pictures** the Director shows can lie on black or over the stage, with a narration typed out under them; the
  orange line of what the Player did can be switched off.
- **Title screens.** A campaign's title screen (a title, a few lines for the Player and a picture of your own) is
  set in the Campaign Overview (Title); it travels with the campaign, picture and all, into every story started from
  it or loaded with it.
- **Rooms.** Save / Load → Rooms keeps the stage as a room on the device; a saved room comes back on stage in any
  story, or onto the map.
- **Rolls at once.** When the Director asks for a roll (with the number to reach), the Player presses Roll,
  sees the die and is told at once whether it was enough; the Director gets the result in words.
- **Feelings.** A paper-doll character can feel happy, sad, scared, angry, uneasy, curious, doubtful,
  surprised, tired or hurt: a few pixels of brow, eye and mouth, drawn for every head. Director and
  Player choose it in the same Act panel as the ready-made poses; the Director is told what the hero feels.
- **Ready-made places come alive.** The things in a ready-made place are named and clickable from the start
  (Look at / Use / Take); rename them or change the actions under "Clickable".
- **Places with many rooms.** On the Map, "Room next door" adds a connected room in one
  press, and "Ready-made places" drops a furnished, connected set of rooms (the old house,
  the crypt, the lost mine) to play at once or change.
- **57 tunes**, most of them made to unsettle: Dread, Crypt, Broken music box, Whispers, Heartbeat,
  Church organ, Lament, Drone and their kin.

## Paper-doll characters

Besides the ready-drawn sprites there is a **Character maker** (in the Director's menu,
and for the Player as "Make my character"). A person is put together from a
head, a torso, arms and legs — 1,504 parts in a muted old-home-computer palette (570 heads
from tired faces to plague doctors and drowned girls, 417 torsos, 255 arms, 262 legs), made by
`tools/make-dolls.js`. The first 500 are combinations of a few shapes; the other 1,004 are drawn one by one in
`tools/dolls/*.js` for the settings of the game. Every head and torso also has its back (`doll/b-<id>.png`, made
from the front by `make-dolls`): a figure turned to look north shows them (`turnDoll` in `public/core/dolls.js`).

- **By setting.** Every one of the 32 settings has heads, torsos, arms and legs that belong together — a nurse,
  a knight, a flapper, a demon, a survivor in a gas mask. A drop-down in the character maker shows the parts of
  one setting, and "Surprise me" then makes someone who belongs there.
- **Bare skin.** A bare chest and bare legs in small white shorts, in all seven skin tones; the "Bare skin"
  button undresses a figure to them, in the skin of its head.
- **Posing.** Drag the head, an arm or a leg and it turns at the joint; or press a ready
  pose (Stand, Arms up, Wave, Point, Reach, Cower, Stride, Run, Kick, Shrug, Hang head,
  Sprawl). The Director poses anyone ("Pose" on a selected figure); the Player poses their
  own hero. Within a turn the figure swings from the old pose into the new one, and its
  legs and arms move when it walks.
- **My cast.** Characters you keep are stored in the browser and offered in every story (on the Director's shelf as
  soon as the maker closes). Closing the maker on a figure that was changed and not kept asks first, and a character
  leaves the cast only after a yes.
- On the stage a figure is an ordinary thing: `asset: 'd:h012.t033.a005.l010'` plus
  `pose: [head, left arm, right arm, left leg, right leg]` in degrees. See `public/core/dolls.js`.

## Screen filters

The **FX** button in the top bar (and the same button, with the same menu, in the start screen's corner beside the
sound) changes how the picture looks on
your own device: Old monitor, Clean, Green screen, Amber screen, Black and white, Old
photograph, Moonlight, Fever, Worn tape. It is remembered in the browser and changes
nothing for the other person. (`public/shell/display.js`, the looks are CSS.)

## Phone or computer

The start screen asks what you are playing on (it guesses the first time and remembers).
The PC button in the top bar (on a phone: MENU, Computer layout) switches at any time. In a narrow window the top
bar drops the story code and puts what does not fit on a second row rather than squeezing a name; on a phone it keeps
the names, LOG, the Director's SAVE and CAMP and the sound, and MENU holds the invite link, the screen filter, the
layout and Leave.

**Phone mode** is laid out for one thumb in portrait: the stage fills the width on top,
the tools scroll under it, and the button that ends your turn stays at the bottom. Touch
targets are at least 44 px, text fields do not make iOS zoom, the layout respects the
notch and the home bar, and while you type the stage shrinks to leave room for the
keyboard. Named things show their names without hovering. The Map and the makers
stack their picture above the tools. Dungeon mode gets a thumb pad and sword, potion and bomb
buttons (drawn with the pixel icons); sideways they sit either side of the castle. Held sideways, the stage sits on the left and the tools on the right.
On the Director's turn the menu scrolls on its own between the stage and the turn's button, its options two to a
row (one sideways), with the steps of the turn — Next step, Preview, Undo — in one row just above the button; the
shelf and the items share one row under the stage. With one person on both sides, the top bar names whose turn it is.
The banner still names the mode on a phone: DIRECTING (another stage is prepared from the panel), PREPARATION with the
campaign and its scene whole, on two lines if need be, and TEST CAMPAIGN with a short "Player's turn — nothing kept".
The Campaign Overview's map puts its actions on as many rows as they need, and each scene in its list shows its place.

## Dungeon mode

A third kind of story, chosen on the start screen: an action game for two. The
**Hero** walks a castle with a sword; the **Overlord** built that castle and fights back.

- **Building.** The Overlord lays out up to 20 rooms on a board, paints walls, water,
  pits, barrels, doors (open, locked, gates), spikes, arrow traps, pressure plates,
  chests, loot and monsters, and places the hero's start and the crown — with a brush, a fill, or a line, rectangle,
  square, circle or oval dragged across the room (edge only or filled; the rules still decide what may stand where). Each room can
  have a pressure-plate effect (ambush, doors slam shut, lights out, arrows, quake, open
  the gates) and a line the Overlord whispers when the hero walks in. "Random castle"
  builds a complete, winnable castle in one click.
- **Playing.** The hero moves with the arrow keys or WASD, swings the sword with Space,
  drinks potions (Q) and drops bombs (E). Hearts, keys, coins, levels, a golden sword and
  heart containers. Take the crown to win; run out of hearts and the Overlord wins.
- **The Overlord during play** earns *dread* and spends it: summon monsters anywhere away
  from the hero, drop spikes, put the lights out, fire the arrow traps, shake the ceiling
  down, mend monsters, slam the doors. Whispers and spooky noises are free.
- **Live or turn-based.** Live: everything moves at once. Turn-based: the hero takes five
  moves (the monsters answer each one), then the Overlord takes a turn.
- Works for two people, alone as the hero, alone as the Overlord (a computer hero
  explores), or one person on both sides.

The rules are in `public/shared/dungeon-rules.js` (no drawing, no network; `npm test` plays 300 whole
games computer-against-computer). The hero's browser runs the game so the controls have no
lag; the server keeps the castle, relays snapshots to the Overlord and the Overlord's
commands to the hero, and remembers the game across reloads. The screen is `public/dungeon/`: `screen.js` (the
loop and side panel) with `state.js`, `draw.js`, `effects.js`, `host.js`, `input.js`, `editor.js`, `board.js`,
`overlord.js` and `hud.js`.

## The desktop app (the Steam version)

The same game in a window of its own, played on one computer without the internet: what goes on Steam. It is being
built in steps (`docs/STEAM-PLAN.md`); this is the first, the app that plays offline.

```bash
npm run desktop:install    # once: the desktop app's own tools (Electron, about 400 MB) go into desktop/node_modules
npm run desktop            # opens the game from the files in this repository
npm run desktop:dist       # packs it: desktop/dist/linux-unpacked on Linux, win-unpacked on Windows
```

- **Nothing of the game is built for it.** The app (`desktop/main.js`) starts the game's own server inside itself, on
  this computer only (127.0.0.1, at any free port), and shows `public/` in its window. Whatever is added or changed in
  the game (a picture, a tool's output, a rule) is in the app too: `npm run desktop` shows it, and F5 reloads the page.
  The web version and the app are the same files; `desktop:dist` packs them as they are into one file
  (`resources/app.asar`), and that folder is what goes up to Steam (Steam does the installing and the updating).
- **Where a player's things are kept**: a folder of their own — `%APPDATA%\Teller and Told` on Windows,
  `~/.config/Teller and Told` on Linux and the Steam Deck, `~/Library/Application Support/Teller and Told` on a Mac
  (run from the repository: `Teller and Told (dev)`, so trying things out never touches a real game). In it:
  `stories/` (what the server keeps: every story, the safe), `mods/`, `logs/app.log` (what the app and the server
  said: the first place to look when something goes wrong) and the browser storage with the library. The page always
  lives at `app://game`, so the library is found again at every launch: neither that address nor the folder's name may
  ever change.
- **Mods.** A file put in the `mods` folder (the *Mods folder* button on the start screen opens it; a `READ ME.txt`
  there says how it works) takes the place of the game's own file of the same name, laid out as in `public/`:
  `mods/px/candle.png` replaces the candle (`mods/px/hq/candle.png` its fine drawing), `mods/css/home.css` the look of
  the start screen. F5 shows a change; taking the file out undoes it. The rules in `shared/` cannot be replaced from
  there, as the server keeps them too. **New things for the library**: their pictures go in `mods/px/`, and a
  `mods/px/index.json` lists them, laid out like the game's own list but with only the mod's things in it (a shelf,
  and for each thing its `slug`, `w` and `h`, and if wanted the words it is found by, `name`, and what it is called,
  `t`). The server adds them to the game's list (`server/sprites.js`): a shelf with the id of one of the game's gets
  the things added to it, and a thing with one of the game's slugs changes only what is listed for it. Whatever in
  the list cannot be used is left out, the start screen says what (all of it in `logs/app.log`), and the rest still
  works. Links in the mods folder that point outside it are not followed.
- **Safe on a home computer.** The server answers only the app's own window: every request carries a key the app
  makes up at each launch, so no web page in a browser on the same computer can reach it, and nothing on the network
  can. The window in turn is kept to the game: it cannot reach the internet (a link opens in the player's own
  browser), read what was copied in other programs, use a camera, a microphone or the player's whereabouts, or hold
  another page inside it; a mod's script can do no more than the game's. Stories are kept for good (the web server
  forgets a story nobody opened for two weeks). Quitting, and the computer shutting down, write down every story that
  changed, each one whole: it is written beside its file and then takes the file's place, so a quit cut short never
  leaves half a story. A turn's clock stands still while the computer sleeps (a laptop shut, a Steam Deck's power
  button) and while the game is closed. One copy of the app runs at a time; starting a second brings the first to
  the front. A save that Windows holds back for a moment (a virus scanner) is tried again. Should the server stop by
  itself, it is started again at once and the window finds it in a few seconds (stories are written down every 1.5
  seconds, so at most that much is lost); three stops in a minute end the app with a message.
- **On the start screen**: *Full screen* (or F11, Alt+Enter), *Mods folder*, *Quit*. The music plays without a
  click first. The app opens in the computer layout, on a Steam Deck too; the Phone / Computer switch still works.
  In a story, the top bar's *CODE* button (*LINK* in a browser) copies the story's code: there is no link to send.
- **Launch options** (Steam's *Launch options*, or after the program's name): `--devtools` lets F12 open the
  browser's tools in a packed build (run from the repository they are always there), `--no-gpu` draws without the
  graphics card, for one that misbehaves.
- **Tell Claude** works when the computer has an `ANTHROPIC_API_KEY` set; a place in the game for a player's own
  key comes with the Steam features.
- **Not yet**: playing with a friend on another computer. That comes through Steam — a friend joins from the Steam
  friends list — and is the next step of the plan. Until then the app plays solo, both sides, and prepares campaigns.

## Built to be stable

- The server is the single source of truth; clients only edit a local draft.
- Every server message is the complete state, so a reconnect always heals itself.
- The clock pauses whenever either person is offline (locked phone, tunnel, app switch).
- Drafts survive a page reload; submits are retried and are idempotent per turn.
- Stories persist on disk and survive a server restart.

## How the code is laid out

Plain JavaScript modules, no build step: what is in the repository is what runs.
Small files that each do one thing, named for what they do.

```
server.js                 start here: `node server.js`
server/                   the server (ES modules; no dependencies except the optional Claude SDK)
  index.js                HTTP, static files, event streams
  actions.js              everything a browser may ask for, by name — who may ask, whether a stale turn is refused,
                          and whether both sides are told — settled in one place for all of them
  rooms.js                stories: who is in them, saving to disk (one write at a time per story)
  redact.js               who may know what: the Director's full view, the Player's view without secrets
  clock.js                the turn clock and handing the turn over
  turns.js                the Director ending a turn (and the story, on an ending), dice, testing a campaign, settings
  campaign.js             the campaign of a story: started from one or loaded, pictures with their ids, changes of the
                          map, Preparation's autosave, the workbench and the copies kept for later
  player-turn.js          the Player ending a turn: answer, hero, action, reactions, traps
  dialogue.js             dialogue trees: kept with the campaign, what the Player may know, a conversation in a turn
  battle-server.js        live battle rounds, pausing, the Director's hand on a fight
  scene.js                the server's side of checking a scene (the rest is the shared schema)
  bots.js, bot-runner.js  computer partners for solo play, and when they move
  director.js, director-ai.js   Director-only requests; "Tell Claude"
  dungeon.js              Dungeon mode: relays between the two sides, remembers the game
  sprites.js, providers.js, config.js, util.js   the sprite index; making images; settings; helpers
  picture-box.js          how large the story's own pictures are, and what is empty at their sides (for base lines)
public/                   the browser
  main.js                 start-up: every part is switched on here, in order (importing a file does nothing)
  shared/                 used by browser AND server, so every rule exists once
    scene-schema.js       every field of a scene and of a thing, written once: default, how it is checked, how long it lasts
    scene-model.js        built on the schema: new scenes, names, base points, where the hero may stand
    clean.js, limits.js   the helpers every checker is built from; how much a story may hold
    shapes.js             the shapes and the fill of every editor that paints: line, rectangle, square, circle, oval
    save.js               what a story keeps and a saved game: one format for saving and loading
    campaign.js           the campaign of a story, written down once: its hero, the ways between its scenes (both ends,
                          where travellers arrive), endings, variables; a campaign as one object, older ones brought up to date
    cut-timing.js         how long each part of a played turn takes (playback and the server's clock agree)
    battle.js, stats.js   the battle rules; the six stats and weapons
    closeups.js           close-ups (pictures to investigate)
    dialogue.js           dialogue trees: what beings say, the answers, a conversation step by step
    rooms.js, environments.js, backdrops.js   rooms in one press; the library by setting; the built-in backdrops
    options.js, sounds.js, rules.js   effects, lights, weather, feelings; tunes and sounds; story types and layers
    actionui.js           the Player's controls in an adventure: the styles, the actions offered, their cleaner
    dungeon-rules.js      all rules of Dungeon mode (no drawing, no network)
  core/                   the foundations
    state.js              one `app` object (server's last word, my draft, declared UI state) and the mode helpers
    net.js                talking to the server: act/send, the event stream
    overlay.js            every pop-up screen (inventory, skill check, picture, close-up, menus): opened, closed on a
                          new turn or on leaving, Escape, and keys kept from the stage behind it
    dom.js, history.js    the h() helper, download, focus, pointer capture; undo
    geom.js               stage geometry: units, sprite sizes, camera, where heads and hands are
    picture.js            the element for any asset, and where its pictures are
    catalog.js            every asset id and its pictures (front, side, used)
    dolls.js              paper-doll characters: parts, mutations, poses, feelings
    audio.js, kept.js, legacy-sprites.js   tunes and sounds; what this device keeps; the first emoji library
  stage/                  drawing and playing
    render.js             draws a scene (patches what changed, keeps speech bubbles)
    hit.js                what the pointer finds: each picture cut to its pixels, a paper doll's parts each to theirs
    talk.js               what talk the stage shows outside a played turn (only what is being written now)
    timeline.js           one clock for every animation: playback, battles, effects; it follows the speed and skips cleanly
    playback.js, fight.js a turn played back; a battle round played blow by blow
    closeup.js, level.js  a close-up picture; tiles and finding a way
  story/                  a story on screen
    turn.js               receiving the next turn, sending this one
    draft.js, steps.js    my draft (saved, undo); the steps of a turn
    autosave.js           preparing a campaign: every change saved by itself, in the story and then in the library; the
                          workbench's copy saved the same way; a game being played kept on the device after every turn
    library.js            keeping things in the library on this device, with their pictures
    bench.js              the workbench: another stage prepared while the story is played, and what becomes of it
    ending.js             the ending screen, when a story ends on one of the campaign's endings
    redraw.js             one place deciding what to redraw: stage, panel, footer, sheet, top bar
    cuts.js               the queue of things played on the stage: one at a time, nothing lost
    view.js, sheet.js, player.js   the tool column; the sheet; the Player's controls
    actionbar*.js         the Player's action bar in the style the Director chose: the bar, its parts, the verb coin
                          and context menu, typed commands
    look.js               the Player's screen as the Director made it: letters, sizes, frame, colours (css/look.css)
    input.js, walk.js, tracks.js   mouse, touch and keys; walking and acting; recorded moves
    hold.js               how a tied thing sits on what carries it: dragged, clicked, ways of holding, nudges
    dice.js, battle-ui.js, inventory.js, closeup-ui.js   skill check, battle panels, inventory, close-ups
    dialogue-ui.js        the dialogue box over the stage (the Player's, and the Director's test-read)
    guided.js, director.js        the Director's menu and what it can do to the turn
    screens/              the Director's screens: ui.js (the shared controls), index.js (the registry),
                          thing/, scene/, player/, story/ (by what they are about), add.js, exit.js, closeup.js,
                          dialogue.js (dialogue trees, and where the Player's own words lead)
    prep.js, rules-ui.js, stage-opts.js, viewer.js   the shelf; story types; stage options; the story so far
  build/                  full-screen workbenches on one shell (overlay.js): saveload.js (Save / Load: every save and
                          load — this stage, rooms, cast, places, campaigns, games, files), overview.js (the Campaign Overview: title,
                          hero, settings and locks, ways between scenes, endings, variables, close-ups) with map.js as its Map tab (scenes,
                          campaigns, ready-made places in scenarios.js), dollmaker.js (characters), spriteed.js (all
                          four pictures of a thing), tinker.js (Tinker together: pictures put together into a new object)
  dungeon/                Dungeon mode: screen.js and its parts (see Dungeon mode)
  shell/                  home.js (start screen), chrome.js (top bar, clock), device.js, display.js (filters),
                          invite.js, modes.js (story or Dungeon mode), desktop.js (the desktop app's buttons)
  css/                    style sheets by area on shared tokens (colours, sizes, one z-index scale in base.css);
                          phone.css holds every phone rule
  px/, doll/, packs/      the pixel-art library, the doll parts, art that replaces built-in pictures
desktop/                  the desktop app (the Steam version), around the game and apart from it: main.js (the server
                          inside, the app://game window, the mods folder, the log), preload.js (window.desktop: what
                          the page may ask of the app), builder.config.js (packing), build/icon.png; its own
                          package.json, so the web server's `npm install` never fetches Electron
test/                     see Tests
tools/                    make-big.js + big/ (the library, drawn in code; big/sharp: 708 sharp pictures;
                          big/beings: 500 creatures, finished pictures), make-dolls.js, make-sprites.js
```

How the pieces fit:

- **One scene model.** `shared/scene-model.js` says what a scene contains and how long each part lives (the
  place, the cast, one step's effects, what the Player did). Server and browser both import it, so a new
  field is added in one place — and `normScene` brings older stories up to date when they are loaded.
- **One state object.** The browser keeps what it knows in `app` (`core/state.js`). Screens read it and
  redraw; nothing hides state in a corner.
- **Server decides, browsers draft.** A browser only edits its draft and sends it when the turn ends;
  `server/scene.js` checks every field. Two things are live on purpose: a dice roll and a battle round are
  carried out by the server the moment the Player asks, and shown to both. (Dungeon mode runs its rules in
  the hero's browser so the controls have no lag.)
- **One way to act.** Whatever the Player does to the stage is `point: { verb, id | x, y }` — from the click
  menu, the Actions list or a clickable thing alike. What they write is `action`.
- **One name, one base.** A thing's `name` is what everybody calls it; its base (`baseOf`) decides both
  drawing order and where it blocks the way.
- **One place for pictures.** `catalog.picturesOf` knows the four pictures of a library sprite, of a story's
  own drawing and of a drawing kept on the device.
- **One place for what the device keeps.** `core/kept.js`.
- **One undo.** `core/history.js` serves the Director's turn and the castle editor.
- **One schema, one cleaner.** `shared/scene-schema.js` describes each field once; new scenes, loading old
  stories, the server's checks and what the Player may be told are all derived from it.
- **One gate for actions.** `server/actions.js` says for every request who may make it and who is told;
  `server/redact.js` decides what the Player may know.
- **One clock and one queue on the stage.** `stage/timeline.js` runs every animation; `story/cuts.js` plays them
  one after the other, so nothing overlaps and nothing is dropped.
- **One redraw and one overlay manager.** `story/redraw.js` redraws only what changed; `core/overlay.js` opens and
  closes every pop-up screen the same way.
- **One set of controls.** The Director's screens are built from `story/screens/ui.js` (toggles, choices,
  steppers, fields, picture and thing grids), so every screen looks and behaves alike.
- **`npm run lint`** finds names that do not exist and code nobody uses; **`npm run format`** keeps the style even.

## Tests

```bash
npm test                 # protocol, the server's rules, dungeon games (300 computer games), rooms, types and titles, campaigns, battle maths,
                         # the server as the desktop app runs it (test/desktop.mjs)
npm run test:e2e         # all browser suites (needs playwright); --jobs 2 runs two at a time
node test/run-e2e.js steps sets      # some of them
npm run shots            # screenshots of key screens; --against <dir> compares them pixel by pixel
npm run sim              # many turns played back, checking playback timing
```

The browser suites are `test/e2e-*.js` (play, steps, adventure, rpg, rpg-api, phone, dolls, battle, drama, clickables,
prep, sets, closeup, ordinary, haunts, browse, stage, actionbar, library, campaign, overview, saveload, bench, endings, dialogue,
prepsync, backup, turn, look, cutscene, tinker, sharp, beings, roomtiles, hitbox, shapes, desktop) on shared
helpers in `test/lib.js`. Each runs its own server on its own port;
`E2E_PORT_SHIFT` moves them all, so several copies can run side by side. `desktop` drives the desktop app itself
(Playwright's Electron driver, under `xvfb-run` when there is no screen); without `npm run desktop:install` it says it
was skipped.

## Solo play

"Solo as Player" and "Solo as Director" on the start screen fill the other seat with
a built-in bot. The bots are scripted: the Director bot picks one of nine places — each
laid out as a room of the room builder (the moon has its own sky), everything standing
on the floor — and reacts to keywords in what the Player says and does. It calls things
by their names (the Director's own, else the library's: "the brown mushroom"), puts
what it brings in on free floor, answers a question whatever else the Player did, and
in a conversation answers the Player's own words with the line that fits them best (or
ends it politely). The Player bot answers what the Director asks — rolling the die only
when asked —, holds the conversations a being offers, tries clickable things, answers a
question by what it asks, walks up to things and pokes at them. They cost nothing and need
no network. To put a language model behind either seat, export `playerMove(ctx)`
and/or `directorMove(ctx)` from a module and start with `BOT_PROVIDER=./my-bot.js`
(the contract is documented at the top of `server/bots.js`).

## The Ordinary things

A thousand everyday things in eleven kinds — animals, objects, appliances, luxuries, commodities, decorations,
accessories, furniture, household machines, modern appliances and tools — each with the library's four pictures
(front, side, used, used from the side; an animal's "used" is the animal roused). They are found under the
**Ordinary** setting, one kind at a time, by search, and under every setting they fit (a mint fridge under
Suburban, a sheepdog among the beings of Rural).

They are made in two steps, both in `tools/big/ordinary/`: the **plan** (`plan-<kind>.js`: name, size, what each
picture shows, where it fits — checked by `node tools/check-ordinary.js`) and the **drawing** (`draw-<kind>-*.js`:
small and living things as pixel art written in text, boxy things from shapes; `FABLE.md` is the brief).
`node tools/sheet-ordinary.js <files> <out.png>` makes a contact sheet of work in progress, `node tools/make-big.js`
builds the PNGs, and `node tools/big/ordinary/fits.js` writes where each thing belongs.

## The picture library browser

"Add something" → **Browse everything** opens the whole library — about 9,000 things, beings, floors and effects —
on one screen (`public/story/browser.js`):

- **By type**: every thing is on one shelf of what it is — People, Creatures, Animals; Seating, Beds, Tables and
  desks, Cupboards and shelves; Kitchen, Bathroom, Lights and heaters, Decorations, Machines; Tools, Boxes and
  clutter, Books and papers, Food, Clothes, Toys, Science, Occult; Doors, Walls, Garden and street, Graves, Plants,
  Floors; Effects and Signs — in six groups, each with how many it holds (`public/shared/types.js` works it out from
  the thing's title, words and category, so a new drawing finds its shelf by itself).
- **By place**: the 43 settings, each with its things and creatures counted by type; "In: a setting" narrows a type
  to one setting (the seating of the Fog harbour).
- **Search** over every word of every thing; the shelves then count where the matches are.
- **Pictures**: switch all of them between front, side, back, used or roused, used from the side, and fallen; a
  picture a thing does not have is shown dimmed, standing in with the nearest it has. Four sizes, each picture
  filling its square or all of them at their true size to one another; sort by name or size; filter by size.
- **The chosen thing**: big, with all its pictures, what it is, its size, and the settings it is found in (each a
  link). Put it on the stage, or put it out and keep looking; ★ keeps it with the favourites. Favourites and the
  things put out lately are kept on this device.
- **Keyboard**: arrows move, Enter puts the thing on the stage (Shift+Enter: and stay), F favourite, / search,
  1–6 the pictures, + and − the size, Escape closes (or first clears the search).

Every thing has a title of its own (`tools/titles/part-*.json`: short, plain, at most four words, no two alike —
`test/types.mjs` checks it). `node tools/missing-pictures.js` lists the pictures still to be drawn.

**Colour copies are taken out.** A thing that is the same picture as another in other colours — the haunted
settings had 29 patio umbrellas, 25 window air conditioners and 18 coat stands that differed only so — is no
longer offered anywhere: not in the browser, the lists, the search, the sprite editor or what the Director's helper
picks from. One of each stays. `tools/big/retired.json` lists the 1,034 taken out (each with the thing that stays
in its place) and `make-big` marks them `gone` in `index.json`; their pictures are still made, so an old story that
has one still shows it, and deleting a line brings a thing back. Kept on purpose: things whose colour or small
change means something (faces, people, effects, a dead bird in the cage, an eyeless portrait, the glowing mushroom,
the golden idol), and floors and walls, which a room needs in many colours (only tiles that are the same picture as
another went; the rooms that had one now use the one that stays, which looks the same). A picture that was looked at
and found too poor to keep, or that copies another game's look, goes the same way with nothing in its place
(`poor` in the same file, each with the reason: the question-mark block and the bright ore blocks; a house-style
ore wall is queued in `docs/ART-QUEUE.md`).
The same file lists side pictures that were wrong (`noSide`: an open patio umbrella folded shut when turned); they
are not made, and the thing shows its front when turned. `docs/SIDES-COPIED.md` lists the side pictures that only
repeat the front, to be drawn afresh where the thing looks different from the side (`docs/ART-QUEUE.md` §11).

## The haunted settings

Ten settings in the mood of the horror films of the 1970s and 1980s — Lakeside camp, Ash town, Cul-de-sac dream,
Fog rowhouse, Backroad farmhouse, October 31st, Arctic outpost, Backwoods cabin, Mining tug and Fog harbour — each
with the same ten kinds (seating, bedroom, dining, storage, office, appliances, bathroom, entryway, lighting and
climate, patio) of twenty things: 2,000 things, each with the four pictures, and fifty creatures each (see
"Creatures of the haunted settings"). They are found under their setting,
one kind at a time (`plain` in `public/shared/environments.js`; their rooms are borrowed from the settings they
resemble), and by search. Every name is different from every other in the library. Many things were the same
picture in another setting's colours; of each such group one is offered (1,077 of the 2,000; see "Colour copies are
taken out" above).

They are drawn twice as fine as the rest of the library: 2 x 2 picture pixels to a doll pixel (`res: 2` in the
plans; `w`, `h` and `v` stay in doll pixels, so a thing takes the same room on the stage), the same as the small
things drawn again in fine detail. On the stage they are shown at even pixels like everything else, and as drawn with
**Fine picture** (see "Even pixels, fine pictures kept").

Nothing is drawn by hand: in `tools/big/haunts/` **engines** (`eng-*.js`: sofas, chairs, tables, cases and
cabinets, beds, baths, lamps and the rest) draw a thing from its parameters, and each setting's **plan**
(`plan-<setting>.js`) is one line per thing: kind, slug, engine, parameters, and its words (the first words are its
name, "orange vinyl lounge sofa", the rest are found by search). `_kit.js` has the materials and their patterns,
the wear that tells the settings apart (ash, frost, rust, salt, glowing fog …), story details (boards, chains,
icicles, a bloody hand) and the small things that stand on a top; `_hi.js` is the finer canvas — shapes land on
whole doll pixels, while patterns, seams, highlights, wear and small things are drawn in picture pixels, and the
stair-steps of the outline are rounded. To change a thing, change its line; to change a whole kind, its engine.

    node tools/sheet-haunts.js <settings regex> <kinds regex> /tmp/x.png [scale] [width]   # a contact sheet
    HAUNTS_RES=1 node tools/sheet-haunts.js …     # the same, at the stage's own grain, to compare
    node tools/make-big.js                         # build public/px/ and index.json

`docs/ART-QUEUE.md` lists the art still waiting to be drawn or redrawn; `CLAUDE.md` is the short guide for whoever
works on the code next.

## Art: placeholders now, real art later

Scenes only store asset **ids** (`p:knight`, `s:wizard-mage`, `b:forest`, `c:<id>`),
never pixels. The main library is over 7,000 pixel-art sprites in `public/px/` (including 412 level tiles
with joining edge and corner pieces) (ids `p:…`),
drawn by code in `tools/make-sprites.js`; behind it sits the older emoji library
(ids `s:…`), and every backdrop is a CSS gradient. Two hooks raise the quality without touching the game:

**1. One function for an image service.** The Director's "Create" box and the bulk
tool below both call it:

```js
// my-provider.js
exports.generate = async ({ kind, prompt }) => {
  // kind is 'sprite' (transparent background) or 'backdrop' (4:3)
  const png = await callYourImageService(prompt, kind);
  return { mime: 'image/png', data: png, name: prompt };   // or null to fall back
};
```

```bash
ASSET_PROVIDER=./my-provider.js node server.js
```

**2. Art packs for the built-in library.** Anything listed in
`public/packs/manifest.json` replaces the placeholder with that slug everywhere,
including in stories already told:

```bash
ASSET_PROVIDER=./my-provider.js node tools/upgrade-sprites.js --only=fantasy --limit=10 --style="pixel art, 64px"
```

`--only=px` (or `--only=px-heroes`, `--only=px-dungeon`, …) sends the pixel-art library
through the same service; results are listed under `pixel` in the manifest and replace
the built-in pixel sprites everywhere.

Run it without `--only`/`--limit` to redo the whole library (thousands of images, so check
the service's price first). You can also drop hand-made images into `public/packs/`
and list them in the manifest yourself.

Without a provider, a small built-in procedural generator answers the "Create" box,
so the pipeline works today. Music moods and sound effects follow the same idea in
`public/core/audio.js`.
