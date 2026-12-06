# best-point-and-click-game-20261207-01

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/OxSugX/best-point-and-click-game-20261207-01/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/OxSugX/best-point-and-click-game-20261207-01/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Mercusuar Terakhir (The Last Lighthouse)** — an original Indonesian coastal point-and-click adventure. Dusk falls on a lighthouse keeper's cottage, a storm is coming, and a fishing boat has not returned. Help Nara the keeper relight the lighthouse: feed Kopi the cat to find the brass key, unlock the desk drawer for the lens cloth and the keeper's note, clean the telescope, spot the stranded boat, light the oil lamp and signal from the window. Kopi and Nara remember what you did — their dialogue changes at every stage of the story. All art is drawn in code (canvas, no image files), all sound is synthesised WebAudio, and the game runs fully offline from static files.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Play with mouse (click hotspots, click inventory items to hold them, then click a hotspot to use them) or keyboard (Tab cycles hotspots, Enter activates, 1–5 selects inventory, R restarts, M mutes). Finish the whole puzzle chain to see the beacon ending.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library. Deterministic: two runs write identical bytes.

## Layout

- `game/index.html` — page and canvas
- `game/src/config.js` — scene size, palette, hotspots, items, story stages
- `game/src/random.js` — seeded RNG
- `game/src/world.js` — puzzle chain, flags, inventory, dialogue state
- `game/src/dialogue.js` — every spoken line, per stage (Nara + Kopi remember)
- `game/src/input.js` — pointer + keyboard, hotspot hit-testing
- `game/src/render.js` — canvas painting: dusk sea, lighthouse beam, room, characters
- `game/src/inventory.js` — inventory strip and drawn item icons
- `game/src/audio.js` — synthesised WebAudio effects
- `game/src/shots.js` — deterministic `?shot=` staging for screenshots
- `game/src/main.js` — boot, loop, screens, play-test hooks
- `screenshots/` — four real renders of the game (opening, mid-puzzle, boat spotted, beacon ending)

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
