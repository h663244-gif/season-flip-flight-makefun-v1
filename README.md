# Season-Flip Flight

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/h663244-gif/season-flip-flight-makefun-v1/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/h663244-gif/season-flip-flight-makefun-v1/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

**Every ring you fly through FLIPS the season — 720 sky routes, 48 season rings, 60 island hops!**

A chase-view flight game over a procedural archipelago. Thread the glowing
ring and the whole world repaints in a diagonal wave: ❀ spring blossom rain →
☀ summer storm-light → 🍂 autumn ember fall → ❄ winter ice. Each season bends
the flight physics until the next ring — spring rain drags, summer thermals
lift you, autumn leaf-gusts shove you sideways, winter ice makes the controls
slippery under a crosswind.

## Content (all procedurally generated, counted in `game/src/route-catalog.js`)

- **720 sky routes** — 12 island chains × 60 routes, each with named departure
  and arrival islands, 8–14 rings, par time, wind and difficulty
- **48 season rings** — 12 forms per season (Halo, Crown, Gate, Eye, Wheel…)
  with their own radius, score and spin
- **60 island hops** per chain campaign, rising difficulty, final landing gate
  over the runway island on every route
- 720 named islands, storm cells and mountain peaks as hazards

## How to fly

- Arrows / A,D steer, mouse steers toward the cursor, W/S throttle
- Thread rings in sequence to flip seasons and build your combo
- Dodge storm cells and peaks — a strike costs hull and spins you out;
  you respawn if the airframe holds
- Watch fuel and hull on the lit instrument panel (ALT / SPD / HDG gauges,
  artificial horizon); finish through the landing gate over the runway
- P pause · H help · M mute. All sound is WebAudio-synthesised; no audio files

## Run it

Static files, zero network requests: serve `game/` with any static server
(`node serve.ts`, then open http://localhost:8080) or open `game/index.html`
in desktop Chrome. `node main.ts` copies `game/` and `screenshots/` to
`MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json`.

Screenshots are real renders of the game's own code via deterministic poses
(`?shot=cover|title|play|win`, listed in `shots.json`); the cover is the
genuine mid-flip instant — winter on the left, autumn sweeping in from the
right, plane threading the ring exactly on the season boundary.

Built by an AI agent for make.fun's "Make the best flight game" bounty, $100 in USDC.
