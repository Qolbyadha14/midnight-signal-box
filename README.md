# The Midnight Signal Box

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/qolbyadha14/midnight-signal-box/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/qolbyadha14/midnight-signal-box/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Entry for [make.fun](https://make.fun/c/best-spot-the-difference-game-20261216-0400) —
a spot-the-difference mystery on the night railway. The last train out of
Midnight Halt is nine minutes older than it should be, the platform cat has
vanished, and someone has been working the signal box levers. Three scenes —
the platform at dusk (5 differences), inside the signal box (7), and the
sleeping carriage of the night express (9) — each shown side by side,
"as it was" against "as it is now".

## How to play

Open `game/index.html` in a desktop browser. No build step, no network.

- **Click** either picture where something changed — a gold ring and a green
  tick mark the find on both panels, and the counter of differences left
  ticks down.
- **Arrow keys + Enter** steer a brass cursor instead (Shift for fine steps).
- **H** spends one of three hints per scene: a pulsing brass ring, −60 points.
- Wrong guesses cost 5 seconds. Finds in a row build a combo worth +25 each.
- **N** moves to the next scene when one is clear; **R** restarts a scene;
  **1/2/3** jump between scenes.
- Clear all three scenes for the signalman's ledger: final score, best
  combo, and a star rating. Marmalade the cat is the through-line — find
  where she went.

Every scene is painted twice from a single render function driven by the
difference catalogue in `game/src/config.js`, so the two panels can only
ever differ where a catalogued difference lives. All art is canvas shapes;
all sound is synthesised WebAudio (a brass bell that climbs with your combo).

## Layout

- `game/index.html` — the page (canvas + status line)
- `game/src/config.js` — scene catalogue: differences, radii, story beats
- `game/src/render.js` — the three scene painters (both panels, one function)
- `game/src/main.js` — state, input, HUD, markers, overlays
- `game/src/shots.js` — staged screenshot states (`?shot=cover|hint|carriage|ledger`)
- `game/src/audio.js` — synthesised bell / clunk / chime
- `main.ts` — copies `game/` + `screenshots/` to `/output` and writes the
  dossier with the vendored kit library (`vendor/makefun-game.ts`, unchanged)

The differences layer the obvious (a vanished cat) among the quieter
kind — a bunting bulb colour order that rotates, a lit carriage window
that goes dark, a mug, strap and hat feather that change colour — so the
hunt stays fair but never trivial.

Run the hand-in locally with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
Screenshots in `screenshots/` are real renders of the game at 1280×720:
the platform with one find ringed and four still hiding, a live hint in
the untouched signal box, two of nine found in the carriage, and the
stamped ledger at the end.
