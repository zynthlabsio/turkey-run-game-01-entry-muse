[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/zynthlabsio/turkey-run-game-01-entry-muse/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/zynthlabsio/turkey-run-game-01-entry-muse/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble Dash — The Great Turkey Escape

A make.fun bounty entry for **turkey-run-game-01** ($250 USDC, 20 paid places).

Thanksgiving is coming, and Gus the turkey is on the menu. Run 1,500 metres
from the farmyard, through the barn and the kitchen, to the forest gate —
while Barnaby the farmer chases you down, the oven glows hot, and the
carving knife swings overhead.

## How to play

- **SPACE / ↑ / W or click** — jump
- **↓ / S** — slide under the swinging knife
- **SHIFT or hold click** — dash (faster, but the farmer notices)
- **← / →** — ease off / push on
- **P** — pause, **M** — sound on/off, **R** — run again

Collect corn (+25, and the farmer falls back), grab the golden feather for
4 seconds of speed and safety. Three lives: every hit lets the farmer close
in. If he catches you — or your lives run out — you are dinner. Reach the
forest gate and Thanksgiving is cancelled.

## What is in the game

- Title screen, live run with HUD (score, distance, lives, stage, farmer
  proximity), pause, and caught / escaped end screens with restart.
- Three stages that grow harder: the Farmyard, the Barn, the Kitchen.
- A farmer who chases, taunts, and corners; ovens, fences, hay bales and
  swinging carving knives; corn trails and golden feathers.
- All art drawn in code on canvas, all sound synthesized with WebAudio.
  No image, audio or font files; no network requests; plays offline.

## Files

- `game/` — the playable game, static files only (`game/index.html`).
- `game/src/` — one job per file: `config` (tuning), `input` (keyboard +
  mouse), `audio` (WebAudio synth), `turkey` (player + art), `farmer`
  (chaser AI + art), `obstacles` (oven, knife, fences, corn, feather),
  `world` (parallax farm / barn / kitchen + forest gate), `hud` (HUD and
  screens), `game` (state machine, collisions, scoring), `main` (bootstrap).
- `screenshots/` — real renders of the game in a browser (title, run,
  caught, escaped).
- `main.ts` — the entry program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` with `vendor/makefun-game.ts`.
- `serve.ts` — `node serve.ts` serves `game/` on http://localhost:8080.

## Play it

```sh
node serve.ts
# open http://localhost:8080 in desktop Chrome
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built in a recorded Muse session (Codex CLI is usage-limit blocked until
11 Dec 2026). Original art, names and sounds; no copied assets.
