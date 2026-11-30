# Configuration reference

**Audience:** developers tuning the look and feel of their copy of the Brick CityBall kit.

**Summary:** Your game has no environment variables and no config file. Everything you can tune is a constant at the top of a source file: the feel of the ball in `src/feel.js`, the colours and shapes in `src/draw.js`, the swing power and the players in `src/main.js`, and the page colours in `index.html`. This page lists each one by file, says what it changes and what happens when you raise or lower it. Change a value, save, and the dev server reloads the page.

**Date:** 2026-11-29

## Contents

- [Environment variables](#environment-variables)
- [Feel: `src/feel.js`](#feel-srcfeeljs)
- [Drawing: `src/draw.js`](#drawing-srcdrawjs)
- [Game setup: `src/main.js`](#game-setup-srcmainjs)
- [Page: `index.html`](#page-indexhtml)
- [Engine options you can pass](#engine-options-you-can-pass)

## Environment variables

None. The game is a static page and reads no environment variables, at build time or at run time.

## Feel: `src/feel.js`

| Name | Type | Meaning | Raise it | Lower it |
|------|------|---------|----------|----------|
| `GRAVITY_SCALE` | number, a share between 0 and 1 | How much of the engine's gravity the ball feels. The kit's value is below 1, so the ball hangs longer. | Heavier ball, faster rallies; 1 is the engine's gravity. | Floatier ball, more time to reach it. |
| `BOUNCE_KEEP` | number, a share between 0 and 1 | How much of its upward speed the ball keeps on a floor bounce. The kit keeps more than the engine does. | Higher bounces. Keep it below 1, or each bounce goes higher than the last. | Lower, deader bounces. |

Both are exported and tested in `src/feel.node-test.js`; the tests read the constants, so they still pass after you change them. To turn the feel off completely, remove `feel` from the plugins in `newGame()` in `src/main.js`.

## Drawing: `src/draw.js`

### `COLOURS`

The placeholder look. Change these to make your game your own (and keep them unlike any other product's).

| Key | Colours |
|-----|---------|
| `sky` | the background behind everything |
| `floor` | the court inside the lines |
| `runOff` | the strip around the court players may run into |
| `line` | the side lines and back line |
| `wall` | the brick wall |
| `mortar` | the lines between the bricks |
| `shadow` | shadows under the ball and players (a see-through colour) |
| `highlight` | the soft highlight down each player's body (see-through) |
| `ball` | the ball; `drawBall` uses it when no colour is passed |
| `you` | the person's player |
| `bot` | the bot (Gus) |
| `text` | the score, the message and the players' names |

Any CSS colour string works. `sky` matches `--bg` in `index.html`, so the canvas blends into the page; change both together.

### `BALL_RADIUS`

The ball's radius in bricks. It sets the size the ball and its shadow are drawn; the engine does not use it, so it does not change what counts as a hit.

### `BODY`, `LEG`, `ARM`

The pill shapes a player is drawn from, in bricks. Each field is described in [data-model.md](data-model.md#pill-body-shapes). They change only how a player looks; how far a player can reach is the engine's, not these.

### Inside `cameraFor` and `drawCourt`

Some numbers are written inline rather than as named constants:

- `cameraFor` sets how far behind the back line and how high the camera sits, and the share of the canvas's height and width the court may fill. Move the camera back or down and the court gets smaller and flatter; up and it is seen more from above.
- `drawCourt` draws a run-off strip around the court (`run`), and the bricks in rows. Change the brick spacing there for bigger or smaller bricks.
- `drawHud` and `drawPlayer` set font sizes from the canvas height and from the player's scale, with a minimum so text stays readable on a small screen.

If you change the run-off in `drawCourt`, change it in `cameraFor` too: the camera fits the scene to the back of the run-off, and `src/draw.node-test.js` checks that the corners of the run-off are on screen.

## Game setup: `src/main.js`

| Name | Type | Meaning |
|------|------|---------|
| `variants` | array | The modes in the Mode menu, after Classic. Import a mode and add it here; see [variants/README.md](../../variants/README.md). |
| `YOU` | string | Your player's id, `"you"`. The engine uses it for the score and turns; change it only together with the places that read it. |
| `POWER` | number from 0 to 1 | The power of every swing you make. Higher hits the wall harder and the ball comes back further. A power control is a good first mode to build. |
| players in `newGame()` | array of two | `{ id, name, bot }` for each side. Change `"Gus"` and `bot: "gus"` to `"Lefty"` and `bot: "lefty"` to play the other bot. |

## Page: `index.html`

| Name | Where | Meaning |
|------|-------|---------|
| `<title>` and `<h1>` | head and header | The placeholder project name. Rename it. |
| `--bg`, `--ink`, `--accent`, `--muted` | `:root` CSS variables | Page background, text, buttons, and quiet text. |
| `@media (pointer: coarse)` | CSS | Shows the touch pad and hides the keyboard help on touch screens. |
| `@media ... (orientation: landscape) and (max-height: ...)` | CSS | On a phone held sideways, the pad floats over the court so the court keeps its height. |

Keep the notice paragraph at the top of the page; see [AGENTS.md](../../AGENTS.md).

## Engine options you can pass

`newGame()` passes only `players` and `plugins` to `createGame`, so the engine's defaults apply to everything else. The engine also accepts:

| Option | Meaning |
|--------|---------|
| `court` | `{ width, depth, wallHeight }`, any of them, in bricks. The camera adapts to the court size. |
| `pointsToWin` | Points to win a game; a whole number of 1 or more. The default is first to 11. |
| `seed` | Seed for the bots' random choices. |

`createGame` throws a `TypeError` for a court size that is not a number above 0, a `pointsToWin` that is not a whole number of 1 or more, or two players with the same id. See [integrations.md](integrations.md).
