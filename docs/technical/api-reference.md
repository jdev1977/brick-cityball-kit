# API reference

**Audience:** developers changing how their copy of the Brick CityBall kit draws, feels or plays, and anyone writing a new mode.

**Summary:** This is every exported function and value in `src/` and `variants/`: what it is for, its signature, its parameters, what it returns, how it fails, and an example. The kit has no HTTP API; these are plain JavaScript modules. The engine's own API (`createGame`, `dispatch`, the hooks) belongs to the `brick-cityball` package and is summarised in [integrations.md](integrations.md). Shapes such as the camera and the screen point are described in [data-model.md](data-model.md).

**Date:** 2026-11-29

## Contents

- [Conventions](#conventions)
- [Drawing: `src/draw.js`](#drawing-srcdrawjs)
  - [`cameraFor(court, view)`](#camerafor)
  - [`project(point, camera, view)`](#project)
  - [`drawScene(ctx, state, view, extra)`](#drawscene)
  - [`drawBall(ctx, ball, cam, view, colour)`](#drawball)
  - [`drawPlayer(ctx, player, cam, view)`](#drawplayer)
- [Feel: `src/feel.js`](#feel-srcfeeljs)
  - [`feel`](#feel)
  - [`GRAVITY_SCALE` and `BOUNCE_KEEP`](#gravity_scale-and-bounce_keep)
- [Controls: `src/controls.js`](#controls-srccontrolsjs)
  - [`keyToIntent(keys)`](#keytointent)
  - [`swingAction(player, keys, power)`](#swingaction)
  - [`stepsFor(elapsedMs, carryMs)`](#stepsfor)
  - [`STEP_MS` and `MAX_STEPS`](#step_ms-and-max_steps)
- [Modes: `variants/`](#modes-variants)
  - [The variant object](#the-variant-object)
  - [`lavaFloor`](#lavafloor-variantslava-floorjs)
  - [`twoBalls`](#twoballs-variantstwo-ballsjs)
  - [`wallTennis`](#walltennis-variantswall-tennisjs)
  - [`awardPoint`](#awardpoint-variantsawardjs)
  - [`otherPlayer`](#otherplayer-variantsawardjs)

## Conventions

- **Units.** World positions are in bricks: `x` across the court, `y` out from the wall (the wall is at `y = 0`), `z` up. Screen positions are canvas pixels, with `y` growing downward.
- **`view`** is `{ width, height }`, the canvas size in device pixels. `src/main.js` builds it every frame from the canvas's displayed size times `devicePixelRatio`.
- **`ctx`** is a `CanvasRenderingContext2D`. The drawing functions only call methods on it, so tests pass a stand-in object (see `src/draw.node-test.js`).
- **`state`** is the engine's state, from `game.getState()`. Drawing never changes it.
- **Errors.** None of the drawing functions throw on their own. A point that cannot be projected gives `null`, and a shape that needs it is skipped.

## Drawing: `src/draw.js`

The court is drawn in 3D with a pinhole camera and nothing but the 2D canvas. `project` is all the 3D there is; everything else is shapes drawn back to front.

### `cameraFor`

```js
cameraFor(court, view) → camera
```

**Purpose:** build the camera for a court and a canvas size. The camera sits behind the court's back line, raised a little, centred across the court and looking at the wall. Its focal length is chosen to fit both the height and the width of the canvas, so a tall phone screen still shows the whole court and the run-off on each side. The horizon is placed so the scene, from the top of the wall to the back of the run-off, sits in the vertical middle of the canvas whatever its shape.

| Parameter | Type | Required | Notes |
|-----------|------|----------|-------|
| `court` | `{ width, depth, wallHeight }` | yes | Usually `state.court`. |
| `view` | `{ width, height }` | yes | Canvas size in pixels. |

**Returns:** a camera `{ x, y, z, focal, horizon }` (see [data-model.md](data-model.md#camera)). A new object every call; it is cheap, and `drawScene` makes one per frame.

**Example:**

```js
import { cameraFor } from "./draw.js";

const cam = cameraFor(game.getState().court, { width: 800, height: 450 });
// cam.x is the middle of the court across; cam.y is behind the back line.
```

### `project`

```js
project(point, camera, view) → { x, y, scale } | null
```

**Purpose:** turn a point in the world into a spot on the canvas. The further a point is from the camera, the closer it sits to the horizon and the smaller it is drawn.

| Parameter | Type | Required | Notes |
|-----------|------|----------|-------|
| `point` | `{ x, y, z }` | yes | In bricks. A ball from the state works as is. |
| `camera` | camera | yes | From `cameraFor`. |
| `view` | `{ width, height }` | yes | The same view the camera was made for. |

**Returns:** `{ x, y, scale }`, where `x` and `y` are canvas pixels and `scale` is how many pixels one brick takes at that distance. Returns `null` for a point at or behind the camera (no division by zero).

**Behaviour the tests pin down** (`src/draw.node-test.js`):

- the middle of the wall projects to the middle column of the canvas;
- a point further away is nearer the horizon and has a smaller `scale`;
- a canvas twice the size gives coordinates twice as large;
- the court's corners, the run-off and the top of the wall are all on screen for landscape, portrait-phone and very short canvases.

**Example:** draw a marker on the floor where the ball will land, from a mode's `draw`:

```js
import { project } from "../src/draw.js";

draw(ctx, state, camera, view) {
  const spot = project({ x: state.ball.x, y: state.ball.y, z: 0 }, camera, view);
  if (!spot) return;
  ctx.beginPath();
  ctx.arc(spot.x, spot.y, spot.scale * 0.2, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
  ctx.fill();
}
```

The Lava floor mode uses `project` the same way to draw its band.

### `drawScene`

```js
drawScene(ctx, state, view, extra?) → undefined
```

**Purpose:** draw one whole frame, back to front:

1. the sky (fills the canvas);
2. the court: the run-off, the floor, the side lines and back line, and the brick wall with its mortar rows;
3. `extra(ctx, camera)`, if given, so a mode can draw on the court;
4. the ball and the players, sorted from the one nearest the wall to the one nearest the camera, so nearer things cover further ones;
5. the score in the top-left corner (`You 0   Gus 0`) and a message along the bottom.

| Parameter | Type | Required | Notes |
|-----------|------|----------|-------|
| `ctx` | `CanvasRenderingContext2D` | yes | |
| `state` | engine state | yes | |
| `view` | `{ width, height }` | yes | |
| `extra` | `(ctx, camera) => void` | no | `src/main.js` passes one that calls the current mode's `draw(ctx, state, camera, view)`. It runs after the court and before the ball and players, so what it draws is under them. |

**The message** depends on the phase. "You" is the first player who is not a bot.

| Phase | Message |
|-------|---------|
| `serve`, your serve | `Your serve: press Space.` |
| `serve`, Gus's serve | none |
| `rally` | none |
| `point` | `Point to Gus (two bounces).` or `Point to You (out).` |
| `over` | `You win. Press R to play again.` if you won the last point, otherwise `Game over. Press R to play again.` |

**Returns:** nothing. It does not throw for an ordinary game state; `src/draw.node-test.js` draws a new game into a stand-in context.

**Example:** this is the call in `src/main.js`:

```js
drawScene(ctx, state, view, (c, camera) => variant?.draw?.(c, state, camera, view));
```

### `drawBall`

```js
drawBall(ctx, ball, cam, view, colour?) → undefined
```

**Purpose:** draw a ball and its shadow on the floor directly below it. Exported for modes that add balls.

| Parameter | Type | Required | Notes |
|-----------|------|----------|-------|
| `ctx` | `CanvasRenderingContext2D` | yes | |
| `ball` | `{ x, y, z }` | yes | Velocity fields are ignored. |
| `cam` | camera | yes | |
| `view` | `{ width, height }` | yes | |
| `colour` | CSS colour string | no | Defaults to the kit's ball colour. |

**Returns:** nothing. Draws nothing if the ball or its shadow cannot be projected. The ball never shrinks below a few pixels, so it stays visible at the far wall.

**Example:** the Two balls mode draws its second ball this way:

```js
const ball = state.ext[KEY]; // the second ball, kept under the mode's own key
if (ball) drawBall(ctx, ball, camera, view, "#e0a21b");
```

### `drawPlayer`

```js
drawPlayer(ctx, player, cam, view) → undefined
```

**Purpose:** draw a player made of pills: a shadow at the feet, two legs, a body with rounded ends and a soft highlight, two arms, a round head, and the player's name above. Bots are drawn in the bot colour; a person in the "you" colour. Exported for modes that add characters.

| Parameter | Type | Required | Notes |
|-----------|------|----------|-------|
| `ctx` | `CanvasRenderingContext2D` | yes | |
| `player` | `{ x, y, name, bot }` | yes | A player from `state.players`. `bot` is `null` for a person. |
| `cam` | camera | yes | |
| `view` | `{ width, height }` | yes | |

**Returns:** nothing. Draws nothing if any of the feet, hips, shoulders or head cannot be projected. Every part has a minimum size in pixels, so a far player is still readable.

**Example:** a mode that adds a spectator by the back line:

```js
import { drawPlayer } from "../src/draw.js";

draw(ctx, state, camera, view) {
  drawPlayer(ctx, { id: "fan", name: "Fan", x: -1, y: state.court.depth, bot: "gus" }, camera, view);
}
```

The shapes it uses are listed in [data-model.md](data-model.md#pill-body-shapes).

## Feel: `src/feel.js`

### `feel`

```js
feel: Plugin  // { name: "feel", afterAction(state, action) }
```

**Purpose:** a plugin that gives the ball lighter gravity and higher bounces than the engine's own numbers, so there is more time to get under it. It is added first in every mode by `src/main.js`.

**How it works.** After each `tick` in a rally:

1. if the ball is on the floor and moving up, it has just bounced, so its upward speed is raised from the engine's bounce to the kit's higher one (`BOUNCE_KEEP` instead of the engine's `FLOOR_KEEP`);
2. the engine has just taken a full step of gravity off the ball's upward speed, so the plugin gives back the share it does not want (everything above `GRAVITY_SCALE`).

It changes only `state.ball.vz`. Any other action, and any tick outside a rally (serving, between points, game over), returns the state unchanged, the same object.

| Hook | Parameters | Returns |
|------|------------|---------|
| `afterAction(state, action)` | engine state; the action just applied | the state with the ball's `vz` adjusted, or the same `state` |

**Errors:** none.

**Example:**

```js
import { createGame } from "brick-cityball";
import { feel } from "./feel.js";

const game = createGame({ plugins: [feel] });
```

To play with the engine's own feel, remove `feel` from the `plugins` line in `newGame()` in `src/main.js`.

### `GRAVITY_SCALE` and `BOUNCE_KEEP`

```js
export const GRAVITY_SCALE; // share of the engine's gravity the ball feels
export const BOUNCE_KEEP;   // share of its upward speed the ball keeps on a floor bounce
```

These are the two numbers to change to tune your game's feel. See [configuration-reference.md](configuration-reference.md#feel-srcfeeljs).

**Behaviour the tests pin down** (`src/feel.node-test.js`):

- gravity pulls the ball down by `GRAVITY_SCALE` of the engine's gravity per step;
- a bounce keeps `BOUNCE_KEEP` of the speed instead of the engine's share;
- the ball is left alone outside a rally;
- a full game between Gus and Lefty with the feel plugin still finishes.

## Controls: `src/controls.js`

Controls and timing, kept apart from the page so they can be tested without a browser. Held keys are a `Set` of `KeyboardEvent.key` names; the touch pad adds to the same set.

### `keyToIntent`

```js
keyToIntent(keys) → { dx, dy }
```

**Purpose:** which way the held keys move the player.

| Parameter | Type | Required | Notes |
|-----------|------|----------|-------|
| `keys` | `Set` of key names | yes | `ArrowLeft`/`a`/`A`, `ArrowRight`/`d`/`D`, `ArrowUp`/`w`/`W`, `ArrowDown`/`s`/`S`. Other keys are ignored. |

**Returns:** `{ dx, dy }`, each `-1`, `0` or `1`. `dx` is right minus left; `dy` is down minus up, so **up moves toward the wall** (`dy` of `-1`). Opposite keys cancel to `0`. The arrows and WASD count the same.

**Errors:** none.

**Example:**

```js
keyToIntent(new Set(["ArrowUp", "d"]));          // → { dx: 1, dy: -1 }: toward the wall and to the right
keyToIntent(new Set(["ArrowLeft", "ArrowRight"])); // → { dx: 0, dy: 0 }
```

### `swingAction`

```js
swingAction(player, keys, power) → { type: "swing", payload: { player, aim, power } }
```

**Purpose:** build the engine's `swing` action, aimed the way the player is leaning.

| Parameter | Type | Required | Notes |
|-----------|------|----------|-------|
| `player` | string | yes | The player's id, `"you"` in the kit. |
| `keys` | `Set` of key names | yes | Only left and right matter: `aim` is `keyToIntent(keys).dx`. |
| `power` | number from 0 to 1 | yes | `src/main.js` passes its fixed `POWER`. |

**Returns:** the action. `aim` is `-1` (left), `0` (straight) or `1` (right). The engine clamps `aim` and `power` to their ranges, and ignores a swing when the player cannot hit (not their turn, the ball has not reached the wall since the last hit, or it is out of reach).

**Example:**

```js
game.dispatch(swingAction("you", new Set(["ArrowRight"]), 0.8));
// sends { type: "swing", payload: { player: "you", aim: 1, power: 0.8 } }
```

### `stepsFor`

```js
stepsFor(elapsedMs, carryMs) → { steps, carryMs }
```

**Purpose:** how many fixed game steps to run for the time that has passed, and the time left over for the next frame.

| Parameter | Type | Required | Notes |
|-----------|------|----------|-------|
| `elapsedMs` | number | yes | Milliseconds since the last frame. |
| `carryMs` | number | yes | The leftover returned last frame; `0` at the start. |

**Returns:** `steps`, the number of whole `STEP_MS` steps in `elapsedMs + carryMs`, and the new `carryMs`, the part that did not make a whole step. When the total is more than `MAX_STEPS` steps (for example when a hidden tab comes back), it returns `MAX_STEPS` and a carry of `0`: the game runs a few steps and drops the rest, rather than fast-forwarding.

**Example:**

```js
stepsFor(STEP_MS, 0);       // → { steps: 1, carryMs: 0 }
stepsFor(STEP_MS * 1.5, 0); // → { steps: 1, carryMs: STEP_MS / 2 }
stepsFor(10_000, 0);        // → { steps: MAX_STEPS, carryMs: 0 }
```

### `STEP_MS` and `MAX_STEPS`

| Name | Meaning |
|------|---------|
| `STEP_MS` | The length of one game step in milliseconds. It matches the engine's own step, so one tick is one step of game time. |
| `MAX_STEPS` | The most steps one frame may run. |

## Modes: `variants/`

### The variant object

Every mode is a plain object, mounted by adding it to the `variants` list in `src/main.js`:

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | string | yes | Shown in the Mode menu. |
| `plugins` | array of engine plugins | no | Added after the feel plugin, in this order. |
| `draw` | `(ctx, state, camera, view) => void` | no | Called every frame after the court, before the ball and players. |
| `onKey` | `(event, controls) => void` | no | Called on every `keydown`, after the kit has handled the key. `controls` is `{ dispatch, restart, getState }`. |

A plugin is `{ name, setup?, beforeAction?, afterAction?, onReset? }`; the hooks are listed in [variants/README.md](../../variants/README.md#the-hooks). A point a mode awards shows in the message with its reason, for example `Point to Gus (lava).`

### `lavaFloor` (`variants/lava-floor.js`)

```js
lavaFloor = { name: "Lava floor", plugins: [/* "lava-floor" */], draw }
```

**What it does:** a band of lava across the court, between the wall and where the players usually stand. A bounce in the lava during a rally loses the point for whoever hit the ball there: the point goes to the player due to hit next, with reason `"lava"`. A bounce outside the band changes nothing. A second bounce is judged by the engine first, so it ends the point as `"two-bounces"` wherever it lands.

- `afterAction` acts only on a `tick` in a rally, and only when the ball is on the floor moving up (it has just bounced), inside the band and between the side lines.
- `draw` fills the band on the floor in a see-through orange, using `project`.

**`LAVA`** (`{ from, to }`, exported): where the band starts and ends, in bricks out from the wall. It is placed where shots really land after the wall with the kit's lighter ball, so lava points happen in play. The tests check that a real swing from deep in the court can land in it, and that a game between the bots has some lava points. If you move it, run `npm test` to see whether that still holds.

**Example:**

```js
const [plugin] = lavaFloor.plugins;
const s = plugin.afterAction(stateWithBallJustBouncedInLava, { type: "tick" });
s.lastPoint; // → { winner: "gus", reason: "lava" } when Gus was due to hit next
```

### `twoBalls` (`variants/two-balls.js`)

```js
twoBalls = { name: "Two balls", plugins: [/* "two-balls" */], draw }
```

**What it does:** a second ball bounces around the court during every rally. A player within reach of it loses the point (reason `"second ball"`).

- **Movement.** The second ball is moved with the engine's own `stepBall`, so it falls and bounces off the wall and floor like the real one. It is kept on the court: it bounces off the side lines and the back line, and when it has nearly stopped bouncing it is launched up again. The feel plugin does not act on it, so it has the engine's own gravity and bounce.
- **Where it lives.** `state.ext["two-balls"]`, a ball `{ x, y, z, vx, vy, vz }`. `onReset` puts it at its start spot, and so does every serve.
- **Grace.** Each serve starts a short grace, counted in ticks in `state.ext["two-balls-grace"]`, in which the second ball cannot cost anyone a point. This stops a player who has not moved since the last point from losing the next one at once.
- **Touching.** "Within reach" uses the engine's `REACH` and `REACH_HEIGHT`, the same reach as for hitting the real ball. If both players are in reach on the same tick, the first player in `state.players` loses.
- `draw` draws the second ball in amber with `drawBall`.

**Example:**

```js
const [plugin] = twoBalls.plugins;
let s = plugin.onReset(game.getState());     // the second ball at its start spot
s = plugin.afterAction(s, { type: "tick" }); // in a rally, it moves one step
```

### `wallTennis` (`variants/wall-tennis.js`)

```js
wallTennis = { name: "Wall-tennis (no volleys)", plugins: [/* "wall-tennis" */] }
```

**What it does:** no volleys. After the wall, the ball must bounce once before it is hit. Hitting it in the air after the wall loses the point (reason `"volley"`).

- `beforeAction` looks at each `swing`. If the swing would really hit (the engine's `canHit` says yes) and the ball has not bounced since the wall:
  - a person's swing becomes a `"wall-tennis/volley"` action, and `afterAction` gives the point to the other player;
  - a bot's swing is cancelled (`null`), so the bot waits and swings on a later tick, after the bounce.
- Any other swing (after one bounce, or one that would miss anyway) goes through unchanged.
- It draws nothing.

**Example:**

```js
const [plugin] = wallTennis.plugins;
plugin.beforeAction(volleyState, { type: "swing", payload: { player: "you", aim: 0, power: 0.8 } });
// → { type: "wall-tennis/volley", payload: { player: "you" } }
```

### `awardPoint` (`variants/award.js`)

```js
awardPoint(state, winner, reason, pointsToWin?) → state
```

**Purpose:** give a point the way the engine does, for modes that add new ways to lose one: add 1 to the winner's score, record `lastPoint` as `{ winner, reason }`, make the winner the next server, start the engine's pause before the next serve, and end the game (`phase: "over"`) when the winner reaches `pointsToWin`, otherwise go to `phase: "point"`.

| Parameter | Type | Required | Notes |
|-----------|------|----------|-------|
| `state` | engine state | yes | |
| `winner` | player id | yes | |
| `reason` | string | yes | Shown in the message, for example `Point to You (volley).` |
| `pointsToWin` | number | no | Defaults to the engine's default (first to 11). If you pass a different `pointsToWin` to `createGame`, pass the same number here, or a mode's points can end the game at a different score from the engine's. |

**Returns:** the new state. **Errors:** none.

### `otherPlayer` (`variants/award.js`)

```js
otherPlayer(state, id) → string
```

**Purpose:** the other player's id. Any `id` that is not the first player's gives the first player's id.

**Example:** `otherPlayer(state, "you") // → "gus"`
