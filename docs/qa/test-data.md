# Test data

**Audience:** anyone writing tests for their copy of the Brick CityBall kit, or setting up the page to try a use case by hand.

**Summary:** Your game has no database or saved data, so test data here means game states. Most tests start from a new engine game and change a few fields, because the hooks are pure functions: same state in, same state out. This page gives the helper the kit's own tests use, a ready-made state for each use case, and the bot-against-bot games the tests use to check a mode in real play. It also says how to put the page itself into a given state for checking by hand.

**Date:** 2026-11-29

## Contents

- [The environment](#the-environment)
- [The base state](#the-base-state)
- [States for each use case](#states-for-each-use-case)
- [Whole games between the bots](#whole-games-between-the-bots)
- [Setting the page up by hand](#setting-the-page-up-by-hand)

## The environment

- Node 22.12 or newer, and `npm install` run once (see the [setup guide](../technical/setup-guide.md)).
- Tests are files ending `.node-test.js` under `src/` or `variants/`, using `node:test` and `node:assert/strict`.
- No browser is needed: drawing tests pass a stand-in for the canvas context (see below).
- Nothing to clean up between tests: every test makes its own state.

## The base state

`variants/variants.node-test.js` builds every hand-made state from this helper. It makes a game with two people (no bot, so nothing moves on its own), then puts it in a rally where "you" has just hit and Gus is due:

```js
import { createGame } from "brick-cityball";

/** A rally where "you" just hit, so Gus is due, with the given changes. */
function rally(changes = {}) {
  const s = createGame({ players: [{ id: "you", name: "You" }, { id: "gus", name: "Gus" }] }).getState();
  return { ...s, phase: "rally", due: "gus", wallSinceHit: false, floorBounces: 0, ...changes };
}
```

To run real ticks through the engine and some plugins, the tests use the engine's `applyAction` and call each plugin's `afterAction` after it, the way the game does:

```js
import { applyAction } from "brick-cityball";

function runTicks(state, plugins, ticks) {
  let s = state;
  for (let i = 0; i < ticks && s.phase === "rally"; i++) {
    s = applyAction(s, { type: "tick" });
    for (const p of plugins) if (p.afterAction) s = p.afterAction(s, { type: "tick" });
  }
  return s;
}
```

For drawing, a stand-in context that records every call:

```js
const calls = [];
const ctx = new Proxy({}, {
  get: (_t, name) => (typeof name === "string" && name !== "then" ? (...a) => calls.push(name) : undefined),
  set: () => true,
});
```

## States for each use case

All positions are in bricks; the wall is at `y = 0`. Use the engine's default court (`state.court`) rather than hard-coding its size, so the tests still hold if you change it.

| Use case | Start from | Change | Then |
|----------|-----------|--------|------|
| UC-1 Start a game | `createGame().getState()` | nothing | `phase` is `"serve"`, `server` is `"you"`, score 0–0. Dispatch `{ type: "serve", payload: { player: "you" } }`: `phase` becomes `"rally"`, `due` is `"gus"`. |
| UC-2 Move | the new game | dispatch `{ type: "move", payload: { player: "you", dx: 1, dy: -1 } }`, then ticks | your `x` grows and `y` shrinks (toward the wall). |
| UC-2 Swing that hits | `rally({ due: "you", wallSinceHit: true })` with the ball at your player's `x`, `y` and a low `z` | `swingAction("you", new Set(["ArrowLeft"]), 0.8)` through `applyAction` | the ball's `vy` is negative (toward the wall), `vx` is negative (left), `due` is `"gus"`. |
| UC-2 Swing that misses | `rally({ due: "you", wallSinceHit: false })` | the same swing | nothing changes except `step`. |
| UC-3 Two bounces | `rally({ wallSinceHit: true, floorBounces: 1 })`, ball just above the floor and falling, inside the court | ticks until the bounce | `lastPoint` is `{ winner: "you", reason: "two-bounces" }`. |
| UC-3 Out | `rally()`, ball falling toward a spot past a side line | ticks | `lastPoint.reason` is `"out"`, winner `"gus"` (the player due). |
| UC-4 Win | `rally({ score: { you: 10, gus: 0 }, wallSinceHit: true, floorBounces: 1 })`, ball about to bounce | ticks | `phase` is `"over"`, `score.you` is 11. Uses the default first to 11. |
| UC-6 Lava | `rally({ ball: { x: 6, y: 6, z: 0, vx: 0, vy: 0, vz: 4 } })` (just bounced, in the band) | the lava plugin's `afterAction` with a tick | `lastPoint` is `{ winner: "gus", reason: "lava" }`, `phase` is `"point"`. |
| UC-6 Not lava | the same, with the ball deep in the court (`y: 14`) | the same | the very same state object comes back. |
| UC-7 Second ball | `plugin.onReset(rally())`, then put `ext["two-balls"]` on your player's spot at `z: 1` | the plugin's `afterAction` with a tick | `lastPoint` is `{ winner: "gus", reason: "second ball" }`. |
| UC-7 Grace | `phase: "serve"`, `server: "gus"`, second ball on your spot | apply the serve, then the plugin's `afterAction` with the serve, then a few ticks | no `"second ball"` point. |
| UC-8 Volley | `rally({ wallSinceHit: true, floorBounces: 0, ball: { x: 8, y: 12, z: 1, vx: 0, vy: 0, vz: 0 } })` | `beforeAction` with Gus's swing | the action comes back as `"wall-tennis/volley"`; `afterAction` on it gives `{ winner: "you", reason: "volley" }`. |
| UC-8 Legal hit | the same with `floorBounces: 1` | `beforeAction` with the swing | the same swing object comes back. |
| UC-8 Bot waits | the same as Volley, with Gus's `bot` set to `"gus"` | `beforeAction` | `null`. |
| UC-9 Resize | `cameraFor(state.court, view)` for views such as `{ width: 375, height: 380 }` (portrait phone), `{ width: 800, height: 84 }` (very short) and `{ width: 1600, height: 900 }` | `project` the court's corners and the top of the wall | every point is inside the view. |

Ball positions such as `y: 6` for the lava and `y: 14` for outside it are the values the kit's own tests use; if you move the lava band (`LAVA` in `variants/lava-floor.js`), move them with it.

## Whole games between the bots

To check a mode in real play, the tests let Gus play Lefty, with the feel plugin and the mode, for many ticks, resetting when a game ends, and count how points end:

```js
const g = createGame({
  players: [{ id: "gus", name: "Gus", bot: "gus" }, { id: "lefty", name: "Lefty", bot: "lefty" }],
  plugins: [feel, ...lavaFloor.plugins],
});
for (let i = 0; i < 100_000; i++) {
  g.dispatch({ type: "tick" });
  if (g.getState().phase === "over") g.reset();
}
```

Because the game is deterministic (the bots' choices come from the seed), the same loop gives the same result every run. Pass a different `seed` to `createGame` to try other games.

## Setting the page up by hand

There is no debug menu. To reach a state quickly while playing:

- **A mode:** pick it in the Mode menu.
- **Near the end of a game:** temporarily pass `pointsToWin: 2` to `createGame` in `newGame()` in `src/main.js`, and pass the same number to `awardPoint` in the modes if you test their points. Undo it afterwards.
- **A different bot:** change Gus to Lefty in `newGame()`.
- **The state at any moment:** add `window.game = controls;` at the end of `src/main.js` while testing, then run `game.getState()` in the browser console. Remove it afterwards.
