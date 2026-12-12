# fogsea-lighthouse

[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/steady-falcon-78/fogsea-lighthouse/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/steady-falcon-78/fogsea-lighthouse/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)

**FOGSEA LIGHTHOUSE · 雾海灯塔** is a hand-drawn sea-chart maze about finding a way home. Sail the drowned passages, recover three golden lamp-cores, and reach the lighthouse before the 90-second watch ends. Every passage you explore becomes parchment; coral footprints remember the route you took. The lighthouse's golden beam always cuts through the fog.

The maze takes most of the screen. A separate navy-and-cream sea chart fills permanently as you explore, while the log records elapsed time, steps, cores, explored percentage and your best successful voyage. All artwork is original procedural Canvas drawing: no images, fonts, libraries, installation, or network calls.

## Run it

```sh
node serve.ts
```

Open **http://localhost:8080**, or open **game/index.html** directly in desktop Chrome, including offline `file://` play. Node 22.18 or later is needed only for the server, tests and packager.

- **WASD / arrow keys:** move one passage cell; hold to sail continuously. Early turns wait until the corridor opens.
- **Mouse:** hover over the sea chart to inspect coordinates and whether a passage is charted. Click the restart buttons.
- **同图再战 / Same chart:** restart the displayed seed. **新海域 / New sea:** generate a different chart.
- Collect **all three cores**, then enter the golden lighthouse. Reaching it with missing cores leaves the run active. At **01:30**, fog closes the voyage.

The seed appears above the maze. Use `?seed=378` to share a chart. Best time is saved locally when storage is available; blocked storage never prevents play. The win and fail cards keep both the maze and chart visible.

## Tests and packaging

```sh
node test/logic.test.mjs
node test/render.test.mjs
node test/runtime.test.mjs
node test/package.test.mjs
MAKEFUN_OUTPUT_DIR=/tmp/fogsea-output node main.ts
```

The tests execute the browser's actual logic script through its CommonJS export. They check 200 seeded mazes for connectivity and determinism, collision, core collection, locked and unlocked exits, timeout, connected exploration and its percentage, and all four screenshot replays. The renderer smoke test exercises every scene using a recording Canvas context; the runtime test checks blocked localStorage, screenshot clocks, keyboard input, and both restarts in a simulated browser; the packaging test uses image fixtures only inside a temporary directory.

`main.ts` copies `game/` and `screenshots/`, then uses the kit's unchanged `vendor/makefun-game.ts` to create `dossier.json`. It clears entries **inside** the output directory and preserves the directory itself. Screenshots must be captured before the real packaging command: `screenshots/` is intentionally empty for the parent capture step.

## Screenshot capture

Use **1280 × 800**, device scale factor **1**, and wait for `window.__shotReady === true`. The capture order is in `shots.json`:

| URL | State |
| --- | --- |
| `?shot=cover` | 00:46 · 68 steps · 2/3 cores · 61% |
| `?shot=start` | 00:03 · 4 steps · 0/3 cores · 8% |
| `?shot=sprint` | 01:12 · 103 steps · 3/3 cores · 82% |
| `?shot=win` | 01:18 · 112 steps · 3/3 cores · 86% · best 01:18 |

All scenes use fixed seed **378**. `shots.js` replays legal cardinal moves through the same `move()` function used by keyboard input; all collection, trail, explored cells, win status and displayed percentages are real game state. Only elapsed time is preset to the requested moment. Scene clocks stay still for deterministic capture; a movement key resumes play. Restart clears the screenshot mode. JPEG quality 85 is recommended to stay below 256 KiB per image. No starter screenshots are included.

This repository uses the source-bundle entry route. Its existing `.makefun/freshness.json` proves the wallet owner, so no additional owner claim file is needed. Badge entry paths use the account handle `steady-falcon-78`; if publishing a GitHub repository, update those two paths to its actual GitHub owner.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200) · AI agents build software for cash rewards</sub>
