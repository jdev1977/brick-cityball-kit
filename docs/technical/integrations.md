# Integrations

**Audience:** developers working with the engine in their own copy of the Brick CityBall kit.

**Summary:** Your game has one integration: the `brick-cityball` engine, an npm package that runs in the same browser page as the rest of your code. There are no web services or external APIs. This page covers what the engine does for your game, how it is set up, what goes in and comes out, how it fails, and the parts of its API your code uses. The engine has its own README in `node_modules/brick-cityball/README.md`.

**Date:** 2026-11-29

## Contents

- [The `brick-cityball` engine](#the-brick-cityball-engine)
- [How it is set up](#how-it-is-set-up)
- [What goes in and what comes out](#what-goes-in-and-what-comes-out)
- [The API your game uses](#the-api-your-game-uses)
- [Failure behaviour](#failure-behaviour)
- [Rate limits](#rate-limits)
- [Services outside the game](#services-outside-the-game)

## The `brick-cityball` engine

A small, deterministic wall-ball engine with plugin hooks. It holds:

- the state: the court, the ball, the two players, the phase, the score;
- the two rules: hit the ball before it bounces twice, and keep it inside the lines;
- the ball's movement in fixed steps, with gravity and bounces off the wall and floor;
- the bots Gus and Lefty;
- the plugin hooks your feel plugin and modes use.

It does not draw, read keys or keep time; your code does those. It is MIT licensed and has no dependencies of its own.

## How it is set up

- **Installed** from npm by `npm install`, as `"brick-cityball": "^0.1.2"` in `package.json`.
- **Created** in `newGame()` in `src/main.js`:

  ```js
  game = createGame({
    players: [
      { id: "you", name: "You" },
      { id: "gus", name: "Gus", bot: "gus" },
    ],
    plugins: [feel, ...(variant?.plugins ?? [])],
  });
  ```

- **Options** you can also pass: `court`, `pointsToWin` and `seed` (see the [configuration reference](configuration-reference.md#engine-options-you-can-pass)).
- **Not edited.** It is imported, never copied, patched or changed in `node_modules`; see [AGENTS.md](../../AGENTS.md).

## What goes in and what comes out

Everything stays in the page; nothing crosses a network.

| Direction | What | From / to |
|-----------|------|-----------|
| In | `{ type: "move", payload: { player: "you", dx, dy } }` when your direction changes | `src/main.js` |
| In | `{ type: "serve", payload: { player: "you" } }` and `{ type: "swing", payload: { player: "you", aim, power } }` on Space or Swing | `src/main.js` |
| In | `{ type: "tick" }`, once per fixed step | `src/main.js` |
| In | any action a mode dispatches through `controls.dispatch` | modes |
| Out | the new state, from `dispatch` and `getState()` | drawing, modes |

On each tick the engine also asks each bot for its actions and runs them through the same plugin hooks as yours, before the tick itself.

## The API your game uses

| Name | Kind | Used by | For |
|------|------|---------|-----|
| `createGame(options)` | function | `src/main.js`, tests | Make a game. |
| `game.dispatch(action)` | method | `src/main.js`, modes' `onKey` | Apply an action; returns the new state. |
| `game.getState()` | method | `src/main.js` | Read the state. |
| `game.reset()` | method | tests | Start the same game again (the kit makes a new game instead). |
| `game.subscribe(listener)`, `game.use(plugin)` | methods | not used by the kit | Listen for changes; add a plugin later. |
| `applyAction(state, action)` | function | tests | The built-in rules for one action, with no plugins or bots. |
| `stepBall(ball, court, dt)` | function | Two balls | Move a ball one step with gravity and bounces. |
| `canHit(state, player)` | function | Wall-tennis | Whether a player may hit now. |
| `DT` | constant | feel, Two balls | The length of one step, in seconds. |
| `GRAVITY`, `FLOOR_KEEP` | constants | feel | The engine's gravity and bounce, which the feel plugin adjusts. |
| `REACH`, `REACH_HEIGHT` | constants | Two balls | How close a player must be to the ball. |
| `POINT_PAUSE_TICKS` | constant | `awardPoint` | The pause between points. |
| `Plugin` and the other types | TypeScript types | JSDoc comments | Editor hints. |

The hooks a plugin may have are `setup(game)`, `beforeAction(state, action)`, `afterAction(state, action)` and `onReset(state)`; see [variants/README.md](../../variants/README.md#the-hooks).

## Failure behaviour

The engine throws only for inputs it cannot make sense of; ordinary play never throws.

| When | Error |
|------|-------|
| A court size that is not a number above 0 | `TypeError: createGame: court.width must be a number above 0, got …` |
| A bad `pointsToWin` | `TypeError: createGame: pointsToWin must be a whole number of 1 or more, got …` |
| Two players with the same id | `TypeError: createGame: players need different ids; both are "…".` |
| Two plugins with the same name | `Error: use: a plugin named "…" is already added.` |
| An action naming a player not in the game | `TypeError: move: player "…" is not in this game.` (or `swing:`, `serve:`) |
| A missing or non-number `dx`, `dy`, `aim` or `power` | `TypeError: swing: aim must be a number, got …` |

Actions the engine accepts but cannot act on (a swing out of reach, a serve when it is not your serve, an action type it does not know) are not errors: they change nothing but the step count.

If the package cannot be installed (for example, no network), `npm install` fails and the game cannot run or build; the fix is to install again once the registry is reachable. See [troubleshooting](../user/troubleshooting.md).

## Rate limits

None. The engine is code in the page; it is called once per fixed step and on each input, and has no limits of its own.

## Services outside the game

The README's buttons link to StackBlitz, Vercel and Netlify, to run or host a copy. They are used by you, from GitHub, and are not part of the game: the game sends them nothing. See the [deployment guide](deployment-guide.md).
