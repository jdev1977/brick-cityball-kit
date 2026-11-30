# Data model

**Audience:** developers changing the drawing in their copy of the Brick CityBall kit, or writing a mode that reads the game state or draws on the court.

**Summary:** Your game stores nothing: there is no database, file or browser storage. Its data is the engine's game state, which lives in memory for one game, and a few small shapes the drawing code builds every frame: the view (the canvas size), the camera, the screen point that `project` returns, and the pill shapes a player is drawn from. This page lists each one, its fields and how they relate, with an example. The engine's state belongs to the `brick-cityball` package; it is shown here only as far as your code reads it.

**Date:** 2026-11-29

## Contents

- [How the shapes relate](#how-the-shapes-relate)
- [Game state (from the engine)](#game-state-from-the-engine)
- [View](#view)
- [Camera](#camera)
- [Screen point](#screen-point)
- [Pill body shapes](#pill-body-shapes)
- [Mode data](#mode-data)

## How the shapes relate

```mermaid
erDiagram
  STATE ||--|| COURT : has
  STATE ||--|| BALL : has
  STATE ||--|{ PLAYER : "has exactly 2"
  STATE ||--o{ EXT_ENTRY : "has 0..n, one per plugin"
  COURT ||--o{ CAMERA : "with a VIEW, makes one per frame"
  VIEW ||--o{ CAMERA : "with a COURT, makes"
  CAMERA ||--o{ SCREEN_POINT : "project() returns"
  PLAYER ||--|| PILL_BODY : "drawn with"

  STATE {
    number step
    string phase
    string server
    string due
    boolean wallSinceHit
    number floorBounces
    object score
    object lastPoint
    number pauseTicks
    number seed
  }
  COURT {
    number width
    number depth
    number wallHeight
  }
  BALL {
    number x
    number y
    number z
    number vx
    number vy
    number vz
  }
  PLAYER {
    string id
    string name
    number x
    number y
    number dx
    number dy
    string bot
  }
  EXT_ENTRY {
    string key
    any value
  }
  VIEW {
    number width
    number height
  }
  CAMERA {
    number x
    number y
    number z
    number focal
    number horizon
  }
  SCREEN_POINT {
    number x
    number y
    number scale
  }
  PILL_BODY {
    object BODY
    object LEG
    object ARM
  }
```

## Game state (from the engine)

Read with `game.getState()`. It is replaced, never changed in place: every action gives a new state object. All distances are in bricks (`x` across, `y` out from the wall at `y = 0`, `z` up), speeds in bricks per second.

| Field | Type | Meaning |
|-------|------|---------|
| `step` | number | Actions applied since the game started. |
| `court` | `{ width, depth, wallHeight }` | The court size. `src/main.js` uses the engine's default court. |
| `ball` | `{ x, y, z, vx, vy, vz }` | Where the ball is and how it is moving. |
| `players` | two players | Each `{ id, name, x, y, dx, dy, bot }`. `dx` and `dy` are the direction the player is moving, each from -1 to 1. `bot` is `"gus"`, `"lefty"` or `null` for a person. |
| `phase` | `"serve"`, `"rally"`, `"point"` or `"over"` | Waiting for a serve, in a rally, the pause after a point, or the game is finished. |
| `server` | player id | Who serves next. The winner of a point serves the next one. |
| `due` | player id | Who must hit next. |
| `wallSinceHit` | boolean | Whether the ball has touched the wall since the last hit. A player can hit only after it has. |
| `floorBounces` | number | Floor bounces since the last hit or the wall, whichever came last. A second one ends the point. |
| `score` | `{ [playerId]: number }` | Points so far. |
| `lastPoint` | `{ winner, reason }` or `null` | Who won the last point and why: `"two-bounces"` or `"out"`. |
| `pauseTicks` | number | Ticks left in the pause between points. |
| `seed` | number | Seed for the bots' random choices. |
| `ext` | `{ [pluginName]: any }` | Data kept by plugins, one key each. |

**Example** (a rally just after the serve, in Classic, with names from `src/main.js`; numbers rounded):

```json
{
  "step": 412,
  "court": { "width": 12, "depth": 18, "wallHeight": 10 },
  "ball": { "x": 4.1, "y": 6.3, "z": 2.4, "vx": 0, "vy": -14.2, "vz": 1.8 },
  "players": [
    { "id": "you", "name": "You", "x": 4.6, "y": 13.0, "dx": 0, "dy": 0, "bot": null },
    { "id": "gus", "name": "Gus", "x": 6.9, "y": 11.2, "dx": -0.4, "dy": -0.6, "bot": "gus" }
  ],
  "phase": "rally",
  "server": "you",
  "due": "gus",
  "wallSinceHit": false,
  "floorBounces": 0,
  "score": { "you": 3, "gus": 2 },
  "lastPoint": { "winner": "you", "reason": "two-bounces" },
  "pauseTicks": 0,
  "seed": 1938475,
  "ext": {}
}
```

## View

Built by `src/main.js` every frame and passed to every drawing function.

| Field | Type | Meaning |
|-------|------|---------|
| `width` | number | Canvas width in device pixels: the displayed width times `devicePixelRatio`, rounded. |
| `height` | number | Canvas height in device pixels, the same way. |

Example: `{ "width": 1600, "height": 900 }` for an 800 by 450 canvas on a screen with a pixel ratio of 2.

## Camera

Made by `cameraFor(court, view)`, once per frame inside `drawScene`, and handed to a mode's `draw`.

| Field | Type | Meaning |
|-------|------|---------|
| `x` | number | Across: the middle of the court. |
| `y` | number | Out from the wall: some way behind the back line. |
| `z` | number | Height: raised well above the players, so the floor is seen from above. |
| `focal` | number | Focal length in pixels. Chosen so the whole court and the run-off fit both the canvas's height and its width. |
| `horizon` | number | The canvas `y` of the camera's eye level, placed so the scene from the top of the wall to the back of the run-off is centred top to bottom. |

Constraints: `focal` grows with the canvas, so a canvas twice the size gives coordinates twice as large. The camera always looks straight at the wall; it does not follow the ball or the players.

## Screen point

Returned by `project(point, camera, view)`.

| Field | Type | Meaning |
|-------|------|---------|
| `x` | number | Canvas pixels from the left. |
| `y` | number | Canvas pixels from the top. |
| `scale` | number | Pixels per brick at that distance. Multiply a size in bricks by it to get a size on screen. |

`project` returns `null` instead of a point when the world point is at or behind the camera. Every drawing helper checks for `null` and skips the shape.

Example: `{ "x": 400, "y": 191.7, "scale": 20.6 }`.

## Pill body shapes

A player is drawn from pills: the body is a capsule, and each arm and leg is a thick line with round ends. The shapes are three constant objects near `drawPlayer` in `src/draw.js`, all in bricks, measured up from the floor or out from the player's centre.

| Object | Field | Meaning |
|--------|-------|---------|
| `BODY` | `width` | How wide the body is. |
| | `bottom`, `top` | Where the body starts and ends, measured up from the floor. |
| | `head` | The head's radius. |
| | `headAt` | The height of the middle of the head. |
| `LEG` | `apart` | How far each leg is from the middle. |
| | `width` | How thick a leg is. |
| | `from`, `to` | Hip height and foot height. |
| `ARM` | `shoulder`, `hand` | How far out from the middle the shoulder and the hand are; the hand is further out, so the arms hang a little away from the body. |
| | `width` | How thick an arm is. |
| | `from`, `to` | Shoulder height and hand height. |

Every part has a minimum size in pixels, so a player far from the camera is still a readable shape. The shadow is an ellipse at the feet, and the name is written just above the head.

## Mode data

A mode that needs data of its own keeps it in `state.ext`, under one key named after the mode. The Two balls mode, for example, keeps its second ball under `ext["two-balls"]`, with the same fields as `state.ball`. How each mode uses it is in the [API reference](api-reference.md) and [variants/README.md](../../variants/README.md).
