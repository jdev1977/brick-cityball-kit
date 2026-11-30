# Architecture decisions

**Audience:** developers working on their own copy of the Brick CityBall kit who want to know why it is built the way it is, before deciding what to keep and what to change in their game.

**Summary:** These records explain the main choices in the kit, in Context / Decision / Consequences form. They are inferred from the code and the project's own guidance files. The kit draws its 3D court with a plain canvas and no libraries, runs the game in fixed steps, adds its lighter feel as a plugin, builds every mode as a plugin switched on in one list, and gives coding agents their instructions in `AGENTS.md`. Every one of these is yours to revisit in your game.

**Date:** 2026-11-29

## Contents

- [ADR-1: Draw the 3D court with a plain canvas](#adr-1-draw-the-3d-court-with-a-plain-canvas)
- [ADR-2: Use the engine as a package, never a fork](#adr-2-use-the-engine-as-a-package-never-a-fork)
- [ADR-3: Fixed steps for the game, one drawing per frame](#adr-3-fixed-steps-for-the-game-one-drawing-per-frame)
- [ADR-4: The lighter feel is a plugin](#adr-4-the-lighter-feel-is-a-plugin)
- [ADR-5: Modes are plugins, switched on in one list](#adr-5-modes-are-plugins-switched-on-in-one-list)
- [ADR-6: A new game for every mode change and restart](#adr-6-a-new-game-for-every-mode-change-and-restart)
- [ADR-7: Guidance for coding agents lives in AGENTS.md](#adr-7-guidance-for-coding-agents-lives-in-agentsmd)
- [ADR-8: Vite and node:test, and nothing else](#adr-8-vite-and-nodetest-and-nothing-else)

## ADR-1: Draw the 3D court with a plain canvas

**Context.** The game needs a court that looks 3D: a wall at the far end, a floor, a ball in the air with a shadow, and two players. The kit is meant to be read and understood by the person who copies it.

**Decision.** `src/draw.js` draws everything with the 2D canvas API. One function, `project`, turns a point in the world (in bricks) into a spot on the screen; everything else is lines, fills and circles at projected points. There is no 3D, WebGL or game library.

**Consequences.**
- The whole drawing path is short enough to read in one sitting, and every pixel can be traced to a line of your code.
- Nothing is downloaded at run time beyond your own code and the engine.
- Effects a 3D library would give you (lighting, textures, models) are not there. You add them yourself, one understood step at a time, as `AGENTS.md` describes; its example of a brick texture on the wall is built from projected corners, not an image or 3D library.

## ADR-2: Use the engine as a package, never a fork

**Context.** The rules, the ball's movement and the bots live in the `brick-cityball` package. A game built on it needs to change behaviour without losing the ability to update it.

**Decision.** The kit imports `createGame` from `brick-cityball` and changes behaviour only through the plugin hooks (`setup`, `beforeAction`, `afterAction`, `onReset`). It never copies, patches or edits the engine. `AGENTS.md` makes this a rule for coding agents too.

**Consequences.**
- You can update the package without merging your changes into its source (see the [runbook](../ops/runbook.md)).
- Anything the engine's state does not hold has to live in a plugin, under one key of `state.ext` named after it, or in the page.
- The engine's model stays small: the two rules (hit the ball before it bounces twice; keep it inside the lines) and nothing more. Rules of your own are plugins.

## ADR-3: Fixed steps for the game, one drawing per frame

**Context.** Screens refresh at different rates, and a frame can arrive late. The engine is deterministic: the same actions in give the same state out.

**Decision.** The engine advances in fixed `tick` steps. Each frame, `stepsFor` in `src/controls.js` works out how many whole steps the time since the last frame covers, and carries the remainder to the next frame. `src/main.js` dispatches that many ticks, then draws once.

**Consequences.**
- The game runs at the same speed on every screen, and tests can drive it tick by tick with no clock.
- On a fast screen some frames run no tick at all and redraw the same state; on a slow one a frame runs several ticks at once.
- How long a gap (for example after the tab was hidden) is allowed to run is decided in `stepsFor`; see the [API reference](api-reference.md).

## ADR-4: The lighter feel is a plugin

**Context.** The kit's game plays with lighter gravity and higher bounces than the engine's own numbers give, so rallies are easier to follow and to reach.

**Decision.** `src/feel.js` is a plugin, added first in every mode: `plugins: [feel, ...(variant?.plugins ?? [])]`. It does not change the engine's constants.

**Consequences.**
- Every mode, including Classic, plays with the same feel, and modes see the ball after the feel has acted.
- Removing `feel` from that line gives you the engine's own feel, with no other change.
- It is the first example of a plugin that changes physics rather than rules, and a model for physics of your own.

## ADR-5: Modes are plugins, switched on in one list

**Context.** The kit is meant to be taken somewhere new, mostly through new modes and rules.

**Decision.** A mode (a "variant") is a plain object: a `name`, its `plugins`, and optionally `draw(ctx, state, camera, view)` and `onKey(event, controls)`. The `variants` list near the top of `src/main.js` is the only mount point; the Mode menu is built from it, with Classic first.

**Consequences.**
- Adding a mode is an import and one entry in the list. Nothing else in `src/main.js` changes.
- A mode can change the rules, draw extra things and react to keys, but it cannot change the page around the canvas without editing `index.html` or `src/main.js`.
- Modes are tested on their own with `node:test`, without a browser (see `variants/variants.node-test.js`).
- How to write one: [variants/README.md](../../variants/README.md).

## ADR-6: A new game for every mode change and restart

**Context.** Modes keep data of their own in the state, and a restart must give a clean start.

**Decision.** `newGame()` calls `createGame` again on page load, on Restart, on R, on `controls.restart()` and on every mode change, rather than calling `game.reset()`.

**Consequences.**
- No data or plugin from the previous mode can leak into the next.
- Listeners added with `game.subscribe` are lost on every new game, so a mode that needs one adds it again in its plugin's `setup`.

## ADR-7: Guidance for coding agents lives in AGENTS.md

**Context.** Many people will extend their game with a coding agent, and each agent reads a different file.

**Decision.** `AGENTS.md` holds the guidance. `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md` and `.cursor/rules/agents.mdc` point to it. `loops/variant-advancement.md` holds the advancement loop, which an agent offers only when you ask to improve or extend your game.

**Consequences.**
- One file to edit when you change how agents should work in your copy.
- Agents are asked to build each part from scratch in plain JavaScript, one understood step at a time, rather than reach for a library; a library you name yourself is your choice.
- See [AGENTS.md](../../AGENTS.md) and [loops/variant-advancement.md](../../loops/variant-advancement.md) for the details; these docs do not repeat them.

## ADR-8: Vite and node:test, and nothing else

**Context.** The kit has to run on the first try after `npm install`, and stay small.

**Decision.** The only runtime dependency is `brick-cityball`. The only development dependency is Vite, for the dev server and the build. Tests use Node's built-in `node:test` and `node:assert`, in files ending `.node-test.js`.

**Consequences.**
- A fresh copy installs quickly and has little to keep up to date (see [dependencies.md](dependencies.md)).
- Tests cover the pure parts (controls, drawing maths, feel, modes); the page wiring in `src/main.js` is checked by playing it.
- The `.node-test.js` ending keeps the tests out of the way of any other test runner you add later.
