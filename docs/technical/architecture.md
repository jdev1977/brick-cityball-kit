# Architecture

**Audience:** developers who have just made their own copy of the Brick CityBall kit and want to know how the pieces fit before changing them.

**Summary:** Your game is a single web page. `index.html` holds the page, the canvas and the touch pad; `src/main.js` wires everything together; the `brick-cityball` package holds the rules, the ball, the players and the bots. Every frame, the page reads the keys, sends the engine a fixed number of `tick` actions (each one running through the plugins, including the kit's feel plugin and the plugins of the current mode), and then draws the new state onto the canvas with plain 2D canvas calls. Modes are plain objects in `variants/`, switched on in one list.

**Date:** 2026-11-29

## Contents

- [The pieces](#the-pieces)
- [How they fit](#how-they-fit)
- [One frame, step by step](#one-frame-step-by-step)
- [Inside one tick](#inside-one-tick)
- [Starting a game and switching modes](#starting-a-game-and-switching-modes)
- [Input: keyboard and touch](#input-keyboard-and-touch)
- [Where state lives](#where-state-lives)
- [Key design decisions](#key-design-decisions)
- [Related docs](#related-docs)

## The pieces

| Piece | File | What it does |
|-------|------|--------------|
| The page | `index.html` | The notice, the header (title, Mode menu, Restart button), the `#court` canvas, the help line, and the touch pad (arrow buttons and Swing). The pad shows only on a touch screen (`pointer: coarse`); the help line shows otherwise. Placeholder colours live in the `:root` CSS variables. |
| The wiring | `src/main.js` | Creates the game, builds the Mode menu, listens to keys and the pad, and runs the frame loop. It is the one place variants are switched on. |
| Controls | `src/controls.js` | Turns held keys into a movement direction (`keyToIntent`) and a swing (`swingAction`), and works out how many fixed steps a frame needs (`stepsFor`). See the [API reference](api-reference.md). |
| Drawing | `src/draw.js` | Draws the 3D court, the players and the ball on a 2D canvas, using one projection function, `project`. Entry point: `drawScene`. |
| Feel | `src/feel.js` | A plugin that gives the ball lighter gravity and higher bounces. It is added first in every mode. |
| Modes | `variants/*.js` | Lava floor, Two balls and Wall-tennis, plus `award.js`, a helper for giving a point. See [variants/README.md](../../variants/README.md). |
| The engine | `brick-cityball` (npm) | The state, the two rules, the score, the ball's movement, the bots Gus and Lefty, and the plugin hooks. It is a dependency and is never edited; see [integrations.md](integrations.md). |

## How they fit

```mermaid
flowchart LR
  subgraph Page["index.html"]
    Keys["Keyboard"]
    Pad["Touch pad and Swing"]
    Menu["Mode menu and Restart"]
    Canvas["#court canvas"]
  end
  subgraph Kit["Your code"]
    Main["src/main.js"]
    Controls["src/controls.js"]
    Draw["src/draw.js"]
    Feel["src/feel.js (plugin)"]
    Variants["variants/*.js"]
  end
  Engine["brick-cityball: createGame, rules, bots, hooks"]

  Keys --> Main
  Pad --> Main
  Menu --> Main
  Main --> Controls
  Main -- "dispatch(move / serve / swing / tick)" --> Engine
  Feel -- "plugin hooks" --> Engine
  Variants -- "plugins" --> Engine
  Engine -- "getState()" --> Main
  Main --> Draw
  Variants -- "draw(ctx, state, camera, view)" --> Draw
  Draw --> Canvas
```

`src/main.js` is the only file that knows about all the others. The engine knows nothing about the page: it only receives actions and returns state.

## One frame, step by step

The frame loop is the `frame` function at the bottom of `src/main.js`, called by `requestAnimationFrame`. The game itself runs in fixed steps; drawing happens once per frame, however fast or slow the screen refreshes.

```mermaid
flowchart TD
  A["requestAnimationFrame calls frame(time)"] --> B{"First frame?"}
  B -- yes --> F
  B -- no --> C["Controls: stepsFor(time - last, carry) gives steps and the time left over"]
  C --> D["Controls: keyToIntent(keys) gives dx, dy"]
  D --> D2{"Direction changed?"}
  D2 -- yes --> D3["dispatch a move action for 'you'"]
  D2 -- no --> E
  D3 --> E["Engine: dispatch a tick, once per step"]
  E --> E2["Feel and mode plugins run inside each tick"]
  E2 --> F["Size the canvas to its CSS size times devicePixelRatio"]
  F --> G["Drawing: drawScene(ctx, state, view, variant draw)"]
  G --> A
```

1. **Controls.** `stepsFor` turns the time since the last frame, plus the time carried over from before, into a whole number of steps and a new carry. `keyToIntent` turns the set of held keys into a direction. A `move` action is sent only when the direction changes, so a held key does not flood the engine.
2. **Engine.** One `{ type: "tick" }` is dispatched per step. Each tick moves the players and, in a rally, the ball, and applies the rules.
3. **Feel.** The feel plugin and the current mode's plugins run as hooks inside every tick, so they act on the same fixed steps as the engine.
4. **Drawing.** The canvas is resized only when its displayed size or the device pixel ratio changes, then `drawScene` draws the court, players and ball. The current mode's `draw`, if it has one, is passed in as a callback and draws on top of the court with the same camera.

## Inside one tick

The engine's `dispatch` handles a tick like this (from `brick-cityball`'s `createGame`):

```mermaid
sequenceDiagram
  participant Main as src/main.js
  participant Game as game.dispatch
  participant Plugins as Plugins (feel, then the mode's)
  participant Bots as Gus

  Main->>Game: { type: "tick" }
  Game->>Plugins: beforeAction(state, tick)
  alt a plugin returns null
    Game-->>Main: state unchanged (the bots wait too)
  else
    Game->>Bots: botAction(state, "gus")
    Bots-->>Game: serve / move / swing actions
    Game->>Plugins: each bot action through beforeAction and afterAction
    Game->>Game: built-in rules for the tick
    Game->>Plugins: afterAction(state, tick)
    Game-->>Main: the new state
  end
```

Plugins run in the order they were added. In your game that is always the feel plugin first, then the mode's plugins in the order the mode lists them.

## Starting a game and switching modes

`newGame()` in `src/main.js` creates a fresh engine game every time:

```js
game = createGame({
  players: [
    { id: "you", name: "You" },
    { id: "gus", name: "Gus", bot: "gus" },
  ],
  plugins: [feel, ...(variant?.plugins ?? [])],
});
```

It is called on page load, by the Restart button, by the R key, by a mode's `controls.restart()`, and whenever the Mode menu changes. The Mode menu is built from `[{ name: "Classic" }, ...variants]`: entry 0 is Classic (no variant, so only the feel plugin), and every other entry is one item of the `variants` list. Because a new game is created rather than reset, nothing from the previous mode carries over.

The bot is always Gus in the kit as it ships. The engine also has Lefty; you can play him by changing `bot: "gus"` to `bot: "lefty"` (and the name) in `newGame`.

## Input: keyboard and touch

- **Held keys** go into a `Set` called `keys` on `keydown` and leave it on `keyup`. The set is cleared when the window loses focus, so a key released in another window does not stay held.
- **Space** calls `act()`: it serves when the game is waiting for your serve, and otherwise sends a swing (built by `swingAction` with a fixed power, `POWER`) during a rally. Key repeats are ignored, so holding Space swings once.
- **R** starts a new game.
- **Every key press** is also passed to the current mode's `onKey(event, controls)`, where `controls` is `{ dispatch, restart, getState }`.
- **The Mode menu** never receives game keys: if it has focus when Space or an arrow is pressed, the key is stopped and the menu loses focus, so a rally cannot change the mode by accident. Choosing a mode also takes focus off the menu.
- **The touch pad** buttons add their `data-key` (for example `ArrowUp`) to the same `keys` set while pressed, and remove it on release, leave or cancel. Swing calls the same `act()` as Space.

## Where state lives

| State | Where | Lifetime |
|-------|-------|----------|
| The game (ball, players, score, phase, plugin data in `ext`) | Inside the engine; read with `game.getState()` | Until the next `newGame()` |
| The current mode | `variant` in `src/main.js` (`null` for Classic) | Until the Mode menu changes |
| Held keys | `keys` in `src/main.js` | While the keys are held |
| Last direction sent | `moving` in `src/main.js` | Reset to standing still by `newGame()` |
| Frame timing | `last` and `carry` in `src/main.js` | For the life of the page |

Nothing is saved: there is no storage, server or network call. Reloading the page starts again. A mode that needs data of its own keeps it in the engine state under one key named after the mode (see [variants/README.md](../../variants/README.md)).

## Key design decisions

The main choices, each with its reasons and costs, are written up in [architecture-decisions.md](architecture-decisions.md):

- the court is drawn with a plain 2D canvas and one projection function, with no 3D or game library;
- the game runs in fixed steps, separate from the screen's frame rate;
- the lighter feel is a plugin, not a change to the engine;
- modes are plugins, switched on in one list;
- coding agents get their guidance from `AGENTS.md`.

## Related docs

- [architecture-decisions.md](architecture-decisions.md): why it is built this way.
- [dependencies.md](dependencies.md): what it depends on.
- [api-reference.md](api-reference.md): every function in `src/` and `variants/`.
- [data-model.md](data-model.md): the shapes the drawing code uses.
- [AGENTS.md](../../AGENTS.md): how coding agents extend your game.
