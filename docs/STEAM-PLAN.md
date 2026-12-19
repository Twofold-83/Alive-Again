# Teller & Told on Steam, with friend-to-friend play: the plan and the estimate

Written on 2026-12-19. Four research passes looked at the network, the desktop app, the game's readiness and the
store; one combined them into an estimate, and two independent passes checked it (their corrections are taken in
below). Step 1 began the same day. Whoever works on the Steam version starts here.

## Where it stands

| Step | | State |
| --- | --- | --- |
| 1 | The desktop app that plays offline | **Mostly done** (2026-12-19), see below |
| 2 | Proof that Steam can carry the game (two computers, Valve's free test app) | waits for the owner's two computers |
| 3 | Host on your own computer; a friend joins through Steam | not started |
| 4 | Steam features: friends-list invites, overlay, cloud saves, own key for Tell Claude | needs the App ID |
| 5 | Ready for strangers: help, sample stories, settings, credits, Steam Deck | not started |
| 6 | Store page | can start any time; needs the decisions below |
| 7 | Release candidate, Valve's build review, launch and first fixes | last |

**Step 1, done:** the desktop app (`desktop/`, README "The desktop app"): the game in a window of its own with its own
server inside (on the computer only, answering only its own window), the library and stories kept across launches in
the player's own folder, a mods folder whose files take the place of the game's, full screen, Quit (everything is
written down first), one copy at a time, a turn's clock that stands still while the computer sleeps or the game is
closed, saves retried when Windows holds a file, a log file, packing for Windows and Linux (both built and the Linux
one played in the cloud), a manual "Desktop builds" button on GitHub (Actions) that makes both as downloads, and
tests (`test/desktop.mjs`, `test/e2e-desktop.js`). The game's own files are used as they are: nothing is built or
copied by hand, so adding and changing things works as before.

An independent review of the app (its desktop side and its security) found these, mended the same day, with tests:
a broken `px/index.json` in the mods folder stopped the server until the app gave up (now a mod's list holds only
its own things, is checked and added to the game's, and the start screen names what was left out); the page could
read the clipboard and was granted every permission (now only copying, full screen and keeping the library);
Chromium still fetched spelling dictionaries; another page put inside the window could have used the key; links in
the mods folder, a null byte and Windows' special names (`CON`, a trailing dot) reached files they should not; and
quitting wrote every story straight over its file with 5 seconds to do it (now only the stories that changed, each
beside its file and then put in its place, 15 seconds, also when the computer shuts down). Two small ones besides: a
server stopped from outside was started again instead of ending the app, and the three-crashes message was not
written in the log. The page now cannot reach the internet at all. One finding stays open (every story loaded at
start, under "Still to change").

**Step 1, still open:** the owner tries the Windows build on a real PC (Actions, "Desktop builds", "Run workflow");
the Steam Deck check moves to step 5 with the rest of "Deck Playable".

Step 1 took about 10 work units (about 140 model calls to build it and about 230 for the review and its fixes,
roughly $25-40 at API list prices), against 49 estimated for the whole step: the estimate is cautious for work that
can be done and tested in the cloud. The caution is meant for what cannot be: Steam's own connection, rounds on real
computers, and teaching strangers.

## In short

- **What buyers get.** Each copy carries the whole game, its server included. Whoever starts a story hosts it on
  their own computer. A friend who owns the game joins from the Steam friends list ("Join Game"), or is invited from
  inside the game. Steam's own relay carries the connection, so there are no ports, no router settings and no server
  for the owner to run or pay for. Solo play and Play both sides work offline.
- **The web version stays** as it is, with every feature, as the house rule requires. Steam players and browser
  players cannot meet: a browser has no Steam connection.
- **How big.** About **400 work units**, most likely (8 chances in 10 between 300 and 500; up to about 780 if
  everything goes wrong at once). A work unit is about 37 model calls, roughly a quarter of an hour of one agent
  working steadily; the first pass called it an "agent-hour", which made it sound four times longer than it is.
  About 15,000 model calls in all. At API list prices that is about **$1,500** for code work done the way it is done
  now ($1,100-2,000), or about $2,300 if all of it ran on the dearer model used for drawing. $100 of API credit buys
  about 27 units, some 7% of the job.
- **How long.** About 4 months is realistic, 6 if usage limits allow only 25 units a week; about 3 at the very best.
  Valve's own waits run alongside the work: 15-30 days of paperwork, 30 days between paying and releasing, at least
  2 weeks of "Coming Soon", two reviews of 3-5 working days each (up to 12 were reported in November 2026).
- **The owner's own time**: about 30-60 hours over those months (decisions, Steamworks forms, test rounds).

## Decisions only the owner can make

1. **The store name** — decided: **Teller & Told** (December 2026; "Twofold" is another Steam game). A free search in
   the trademark registers (EUIPO's TMview, WIPO, USPTO) is still advised before money is spent on the store page.
2. **A public developer name** for the store page, so the owner's own name stays private.
3. **Where two picture packs came from**: the 708 small "sharp" things (`tools/big/sharp/`) and the 500 creatures
   (`tools/big/beings/`). They came in as finished pictures, and no source or licence is recorded for either. Before
   selling, their licence must allow it. If it does not, the sharp pack can fall back to its older drawings; the
   creatures have no fallback and would have to come out or be redrawn. That cost is not in the estimate. **This is
   the biggest legal risk of the whole plan.**
4. **Tell Claude on Steam**: each buyer pastes their own Anthropic key (recommended: no cost and no server for the
   owner, and the feature is kept), or it stays hidden in the Steam version for now. Steam then needs a
   "live-generated AI" disclosure with a short guardrails statement.
5. **Platforms at launch**: Windows plus Linux/Steam Deck is recommended; Mac later (an Apple developer account,
   $99 a year, and a Mac to test on).
6. **Must the friend buy the game too**, or join free with a "Friend's Pass" (a free companion app that can only
   join)? A two-player game where both must buy loses sales; the pass is optional and costed separately.
7. **Price, release date, Early Access or full release, and the audience** (adults only, or teens too). Horror,
   blood and players' own text and pictures must be declared in Steam's content survey either way.
8. **The repository is public** on GitHub: anyone can download and play the whole game from it for free. Before the
   game is sold, consider making it private (builds then use the 2,000 free minutes a month of a private
   repository; the Steam build itself does not change).

Steam also requires an **AI disclosure** whatever is decided about Tell Claude: the library's art was drawn by AI
sessions in code, which counts as "pre-generated" AI content.

## What only the owner can do, and what it costs

- **Sign up to Steamworks** early: identity check (a photo holding an ID), tax interview, bank details in the same
  name, and the **$100 fee** per game, paid back once the game has earned $1,000. The 30-day wait before release
  starts at payment. Steam keeps **30%** of each sale. US sales may have 0-30% US tax withheld, depending on the
  owner's country's tax treaty and tax number.
- **Click through Steamworks** with steps a session writes out: the app, its builds, launch options, cloud folders,
  the beta branch, an upload-only builder account (its login file goes into GitHub's secrets by the owner, never into
  chat), the store page, the content survey and the AI disclosure, "Post as Coming Soon", the build review (the game
  must first be played through Steam for 5 minutes), and Release.
- **Test rounds on real computers**: 4-6 sessions of 1.5-3 hours with a friend, or with a second computer and a
  second Steam account (free), ideally on two networks (home Wi-Fi and a phone hotspot). The cloud cannot run Steam,
  so invites, the relay, the overlay and cloud saves can only be checked this way. The first round uses Valve's free
  test app and can happen before paying anything.
- **Approvals**: new wording, tutorials, sample stories, capsule pictures, screenshots and trailer.
- **Money besides the $100**: nothing is required. Steam's relay costs nothing extra as far as could be checked
  (Valve's own pages could not be opened from the cloud). A buyer who wants Tell Claude buys their own Anthropic
  credit (at least $5). Optional: a Mac version ($99 a year), Windows code signing (about $10 a month; without it
  Windows asks once about an "unknown publisher"), a Steam Deck to test on, a trademark for the name (about $350 per
  class in the US), a human artist for the main store picture or the trailer, a lawyer's look at the privacy notice.

## The work, step by step

Work units are low / likely / high. The two checks added about 50 likely units that the first pass missed, spread over
the steps: a beta with outside testers, launch-week patches and support, home-computer behaviour (files held by
virus scanners, every story loaded at start, antivirus false alarms, the firewall prompt, a fallback without the
graphics card, processes left after quitting), Steam Cloud with two computers overwriting each other's copy, the size
of a Director's map when the Director is the guest, and the turn clock running while a computer sleeps. Step 1 has
already dealt with the ones that belong to it.

| Step | Goal | Units | The owner's part |
| --- | --- | --- | --- |
| 1. Desktop app, offline | A program on Windows and Linux that opens the game in its own window with its own server. Solo and both-sides play work with no internet; library and stories survive restarts. | 26 / 49 / 91 (mostly done in about 4) | Try the Windows build; start the Steamworks sign-up (the 30-day clock starts at payment). |
| 2. Proof that Steam carries it | A throwaway test on two computers with two Steam accounts proves Steam's relay carries the game's traffic, a 24 MB campaign included, before anything is paid (Valve's test app 480). | 5 / 10 / 17 | Two computers, two Steam accounts, the Steamworks SDK zip from the partner site, 1-2 sessions of 1-2 hours. |
| 3. Host and join through Steam | A story started on one computer is joined by a friend's copy through Steam, from the same house or across the internet, with no ports, links or codes: the hidden pipe, the safety locks on the host's computer, host and join screens, getting back in after a drop. | 40 / 74 / 130 | Two test sessions: a whole game, then quitting, sleeping the laptop and Wi-Fi off mid-turn. |
| 4. Steam features | Friends-list invites and "Join Game", the overlay where it works, stories and library following you to another PC (Steam Cloud), Tell Claude with the buyer's own key, uploads to a private beta branch. | 22 / 44 / 85 | Create the app (App ID), click through the settings written out for you (1-2 hours), the upload-only account, one test session. |
| 5. Ready for strangers | "How to play", a guided first story for each role, 2-3 ready-to-play campaigns, one Settings screen, credits and licences, error logs a player can send, version checks, Steam Deck "Playable". | 45 / 87 / 170 | Try the guided stories and a sample campaign (better still: someone new to the game); approve credits and wording. |
| 6. Store page | The Coming Soon page: description, tags, capsule pictures, screenshots, a 60-90 second trailer, content survey, AI disclosure, privacy notice, price. Start early: wishlists grow while it is up. | 26 / 51 / 94 | Pick capsules, screenshots and trailer; fill in the forms; publish the privacy notice (a free GitHub page is enough). |
| 7. Release | A release candidate played with a friend on real machines, Valve's build review, release, one round of fixes in the first two weeks (while refunds are possible). | 15 / 32 / 68 | An evening's play with a friend; the build review request; Release; reading the forums the first two weeks. |

Not in the totals (optional, can come after launch, about 110 units together): a Mac version, Steam achievements,
Windows code signing, key art drawn for the store, the store page in more languages, a Friend's Pass, a Steam
Playtest, a launch kit, the rest of the art queue, full controller support (needed for the Steam Deck "Verified"
badge; "Playable" is the aim). After release, about 12 units a year of upkeep (new Electron versions every 8 weeks,
Steam changes).

## Biggest risks

- **Steam inside the desktop app is unproven.** The chosen Node binding has no setting to lift Steam's default
  256 KB/s send rate, and calls its overlay support for desktop apps experimental. If relayed connections fail, the
  fallbacks cost 1-20 units more, and a hand-built native add-on 25-45. Step 2 settles this first, before any fee.
- **Only real machines can test Steam.** Every Steam behaviour needs the owner, a second account and a second
  computer. Slow or missed rounds stretch the calendar.
- **The two picture packs without a recorded origin** (decision 3).
- **Valve's clock**: paperwork, the 30-day wait, Coming Soon, two reviews; a failed review joins the queue again.
- **Steam Deck**: Electron under Steam's Linux runtime needs `--no-sandbox`, and the on-screen keyboard has open bugs
  in the Steam bindings. The fallback is running the Windows build through Proton (unverified).
- **Teaching strangers a very large toolset** (46 screens; the Director's step menu has up to 23 options): tutorials
  and sample stories may need more rounds than planned.
- **A server on buyers' computers**: a mistake in the tunnel's allow-list or in the address checks would let a guest,
  or a website, reach a host's other stories. Step 3 has a security review of its own for this.
- **Usage overruns**: parallel workers, sessions cut short by limits, or code work on the dearer drawing model push
  toward the high end.

## Ways to make it cheaper

- Windows only at launch, Linux/Steam Deck and Mac later: saves about 15 units (Deck owners may run the Windows build
  through Proton, unverified).
- New Steam screens for the computer layout only, not the phone layout: saves about 5-10.
- Tell Claude left out of the first Steam version (it hides itself without a key; the web version keeps it): saves
  about 8 and the live-AI disclosure. It goes against "never remove a feature" for the Steam version: the owner's call.
- No Steam overlay (Shift+Tab) inside the game; invites through the in-game friend list and Steam's "Join Game":
  saves about 5.
- Lean first-time help: one "How to play" page, a guided first story for the Player only, one sample campaign:
  saves about 18.
- A trailer from the owner's own screen recording of a real game, cut by a session: saves about 8-10.
- Fewer test rounds (4 instead of 5-6): saves about 3, with more risk of a failed review.
- Work style: one session at a time, sessions of 3-4 hours, and no parallel workers for code.
- All of these together: about 70 units less.
- **Not** cheaper: a relay server of one's own. Its networking costs about as much as Steam's, plus a monthly bill and
  upkeep, and every online game stops when it is down.

## Technical notes for whoever builds it

### The shape (step 1, built)

- **Electron** (45.x), pinned in `desktop/package.json`, with its own `node_modules` so the web server's
  `npm install` never fetches it. The game's own server runs unchanged in Electron's utilityProcess
  (`desktop/main.js`), on 127.0.0.1 at a free port, with a key made up at each launch that every request must carry
  (`x-desktop-key`, checked in `server/index.js`).
- The page always loads from **`app://game`** (a privileged scheme proxied to the server through a session of its
  own, `to-the-server`; only accept, content-type, last-event-id and range are passed on — with the page's Origin,
  fonts and scripts failed). The library (IndexedDB, `public/core/kept.js`) and the seat token
  (`public/core/state.js`) belong to that address: it must never change, nor the data folder's name ("Teller and
  Told").
- The page's own session is locked down (`lockDown` in `desktop/main.js`): permissions only for
  `clipboard-sanitized-write`, `fullscreen` and `persistent-storage` (checks also answer `media`, which only asks
  whether sound may play), every http(s)/ws(s) request cancelled (the first 20 logged), no spell-checker, and no
  frame other than `app://game` (`will-frame-navigate`). Step 3's tunnel must not open any of this up again: it
  belongs behind the local server, as planned.
- The server learns it is on a desktop from `DESKTOP=1`: it listens on 127.0.0.1 only, keeps stories for good, serves
  `MODS_DIR`'s files before the game's own (never `shared/`; real paths only, so links out of the folder are not
  followed; no Windows device names or names ending in a dot or space), adds the mods folder's `px/index.json` to the
  game's list after checking each thing (`server/sprites.js`; what was left out is at `/api/mods`, shown as a toast
  on the start screen), and hears `quit`, `sleep` and `wake` from its parent (Electron's `process.parentPort`, or
  `process.send` under plain Node, which `test/desktop.mjs` uses) and tells it `{type: 'ready', port}`.
- Quitting (`saveAllAndExit` in `server/index.js`, `saveAllNow` in `server/rooms.js`) writes only the stories that
  changed, each to `CODE.json.last` and then renamed over `CODE.json`; leftovers of a cut write are removed at the
  next start. The app gives the server 15 seconds before ending it. A running turn clock that stops (sleep) marks its
  story changed, so the paused time is written down too.
- Packing: electron-builder `dir` targets (Steam needs no installer), `asar` (one 76 MB file instead of 58,000),
  Windows and Linux both built from Linux; install size about 350 MB (Linux) and 430 MB (Windows).

### Friend-to-friend (step 3)

- **Steam Networking Sockets over Steam's relay (SDR).** The host's app listens on a Steam P2P socket. The guest's
  own server keeps a table "story code → host SteamID" and forwards only that story's requests (`join`, `events`,
  `act`, `summary`, `history`, `assets/ID`) through one multiplexed tunnel; the host replays them against its own
  127.0.0.1 server (with the launch key). Static files and pictures always come from the guest's own install. The
  page code hardly changes: EventSource and the picture URLs keep working, which is why the tunnel sits behind the
  local server and not in the page.
- **Invites**: one friends-only Steam lobby per hosted story (code, host SteamID, build id), rich presence with
  `connect` so "Join Game" shows in the friends list, `GameLobbyJoinRequested` while running and `+connect_lobby`
  when Steam starts the game. The overlay inside Electron is fragile, so an in-game friend picker and the 5-letter
  code back it up. Nothing may depend on the overlay alone.
- **Binding**: first choice steamworks-ffi-node (0.12.0, MIT, Koffi FFI; Networking Sockets, lobbies, rich presence,
  friends, overlay dialogs, cloud). It has no networking-config setter (needed to lift the 256 KB/s default send
  rate): declare `SteamAPI_ISteamNetworkingUtils_SetGlobalConfigValueInt32` through its Koffi handle. Second choice
  steam-bridge; last resort steamworks.js (unmaintained, old P2P calls). Avoid `@pipelab/steamworks.js`'s
  networking_messages as it is (it ANDs the send flags, so every message goes unreliable). Wrap the choice in one
  small adapter (`desktop/steam-net.js`) so it can be swapped.
- **Steam's limits**: 512 KB per message, a 512 KB send buffer, 256 KB/s default send rate. Cut bodies into pieces of
  256 KB or less with back-pressure (`campaignLoad` and `assetsPut` may carry 24 MB). Every change already sends the
  whole state (a new story about 3.4 KB, a Director's state with a big map up to 1.5 MB: send it compressed, and
  only to the Director), Dungeon snapshots 3.6-5.3 KB up to about 6.7 a second while watched.
- The host must end a forwarded event stream the moment the Steam connection drops, or it keeps counting the guest
  as online and the turn clock runs against an absent player. The guest side must never invent the `gone` event (it
  makes the guest leave the story, `public/core/net.js`) and should answer "host away" quickly so `net.js` retries.
  The tunnel must not hold requests longer than about 60 s: a request's id protects against doing it twice only for
  that long (`server/actions.js`).
- On the host, allow through the tunnel only the story routes for codes the host shared with that SteamID (never
  `/api/safe`, `POST /api/rooms` or files), accept connections only from invited or seated SteamIDs, and cap streams,
  request rate, frame size and inflated size per peer. Room codes are unique only per server, so the remembered
  stories list must keep the host as well as the code.

### Still to change in the game (steps 4-5)

- "A copy on the server" (`server/safe.js`, `public/core/safe.js`) becomes, on Steam, a copy in a folder Steam Cloud
  syncs. The library itself is IndexedDB files, which cannot be synced directly: it moves into save files (a file
  backend for `kept.js`), with care for two computers that both changed it (the last to save must not simply win).
- The start screen calls the scripted bots "AI directs" / "AI is the hero": say "computer", so they are not mistaken
  for generative AI in Steam's disclosure (keep the tests' selectors in mind).
- `public/url.htm` is a stray saved web page (left out of the packed app); `public/restore.html` (the rescue page)
  works in the app too.
- An error handler in the page, and a "Copy report" button with `logs/app.log`; a version shown and stamped into
  saves; host and guest on different builds refused with a clear message.
- Tell Claude: each buyer's own key, stored encrypted (Electron safeStorage), the call made on the Director's own
  machine. Never ship the owner's key.
- Stories are all loaded at start: with no 14-day expiry, a player with hundreds of long stories waits at launch and
  holds them all in memory (measured: 400 MB of stories took 564 MB of memory and 3 seconds to start). Load a story
  when it is first asked for.

### Tests

- `test/desktop.mjs` (in `npm test`) and `test/e2e-desktop.js` (in the browser suites) cover step 1.
- Step 3: a fake Steam transport with Steam's rules (reliable ordered messages, 512 KB limit, send-buffer refusal,
  latency, bandwidth, sudden disconnects), unit tests for frames, chunking a 24 MB campaign, back-pressure and a host
  away and back; an `E2E_TUNNEL=1` mode in `test/lib.js` that joins every second person through the fake transport,
  so all suites run both ways; `test/e2e-p2p.js` for the screens with a mocked Steam bridge.
- What only real machines can show (the relay between two accounts on different networks, every invite path, the
  overlay, laptop sleep and Wi-Fi loss, Steam Cloud on a second PC, the Deck) needs the owner's computers: 4-6 rounds
  with two Steam accounts. Valve's test App ID 480 allows the first before the store app exists. A session attached
  to the owner's PC through Remote Control can install builds and read the logs.

### Shipping

- GitHub Actions: `.github/workflows/desktop.yml` builds Windows and Linux on request ("Run workflow") and keeps them
  as downloads for 14 days. Step 4 adds the upload to a Steam beta branch with `game-ci/steam-deploy` (an upload-only
  builder account; its login stays in GitHub's secrets, never in chat). The owner presses "Set build live".
- Linux under Steam Linux Runtime 3.0 needs `--no-sandbox` for Electron; if the native Linux build fails on the Deck,
  the Deck can run the Windows build through Proton. Aim for Deck "Playable".
- Store pictures can be made in the cloud from the game's own art: stage scenes, shoot them at whole-number scale with
  Playwright (pixels stay even), compose with ImageMagick or PIL (`test/shots.js` paints codes and the clock magenta,
  so store screenshots need a script of their own at 1920x1080). The trailer can be captured frame by frame, since
  every stage animation runs on one timeline with a speed setting (`public/stage/timeline.js`), with the music
  rendered from the game's own synthesiser, then put together with ffmpeg.
