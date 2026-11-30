# Dependencies

**Audience:** developers maintaining their own copy of the Brick CityBall kit.

**Summary:** Your game has one runtime dependency, the `brick-cityball` engine, and one development dependency, Vite, which runs the dev server and builds the static site. Tests use Node's built-in test runner. Everything is MIT licensed. Keep to these: `AGENTS.md` asks for every new part to be built in your own code rather than added as a library, unless you name one yourself.

**Date:** 2026-11-29

## Runtime

| Package | Range in `package.json` | Locked version | Licence | Purpose |
|---------|-------------------------|----------------|---------|---------|
| `brick-cityball` | `^0.1.2` | 0.1.2 | MIT | The engine: state, the two rules, the score, the ball's movement, the bots Gus and Lefty, and the plugin hooks. Imported in `src/main.js` (`createGame`) and in the modes (for example `stepBall`). It has no dependencies of its own. |

Usage notes:

- Use only its public API (`createGame`, `dispatch`, `getState`, `subscribe`, `reset`, `use`, the hooks and the exported helpers). Never edit it in `node_modules` or copy its source; see [AGENTS.md](../../AGENTS.md).
- It is a 0.x package, so a minor version can change behaviour. `^0.1.2` accepts 0.1.x updates only. How to update: [runbook](../ops/runbook.md). What the kit uses from it: [integrations.md](integrations.md).

## Development

| Package | Range in `package.json` | Locked version | Licence | Purpose |
|---------|-------------------------|----------------|---------|---------|
| `vite` | `^7.0.0` | 7.3.8 | MIT | `npm run dev` (dev server with live reload), `npm run build` (static site in `dist/`), `npm run preview` (serves the build). |

Vite brings its own dependencies (among them esbuild, Rollup and PostCSS, all MIT); they are used only while developing and building, and none of them ships in your game. `package-lock.json` pins every one.

Vite 7 needs Node 20.19 or newer, or 22.12 or newer on the 22 line. The kit asks for 22.12 or newer, because `npm test` also needs Node 22 (see the [setup guide](setup-guide.md)).

## Built in, no install

| Tool | Used for |
|------|----------|
| `node:test`, `node:assert` | The tests: `npm test` runs every `*.node-test.js` file under `variants/` and `src/`. |
| The browser's 2D canvas | All drawing, in `src/draw.js`. |
| `requestAnimationFrame` | The frame loop in `src/main.js`. |

## Adding a dependency

The kit's way is to build each part yourself, in plain JavaScript, one understood step at a time; physics, collisions, bots, sound and drawing are all written in your own code. If you decide to add a library you have chosen by name, that is your choice: add it with `npm install`, and note it in this file with its version, licence and purpose.
