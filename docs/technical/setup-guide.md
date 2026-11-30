# Setup guide

**Audience:** developers setting up their own copy of the Brick CityBall kit on their machine for the first time.

**Summary:** Your game needs Node and npm, nothing else: no database, no environment variables and no accounts. This guide covers the prerequisites, getting your copy, installing, running it locally, running the tests, and the problems people most often hit on a first run. For a quicker, more guided first run, see [getting started](../user/getting-started.md).

**Date:** 2026-11-29

## Contents

- [Prerequisites](#prerequisites)
- [Get your copy](#get-your-copy)
- [Install](#install)
- [Environment variables](#environment-variables)
- [Database](#database)
- [Run it locally](#run-it-locally)
- [Run the tests](#run-the-tests)
- [What is in the folder](#what-is-in-the-folder)
- [Common first-run problems](#common-first-run-problems)

## Prerequisites

| Tool | Version | Why |
|------|---------|-----|
| Node.js | 20.19 or newer, or 22.12 or newer | Vite 7's requirement. Node 22 or newer is the safest choice for `npm test` (see [troubleshooting](../user/troubleshooting.md#npm-test-says-it-could-not-find-the-test-files)). |
| npm | the one that comes with Node | Installs the two dependencies and runs the scripts. |
| A modern browser | any current one | Must support ES modules and the canvas `roundRect` method, which the player drawing uses. |
| Git | any | To clone your copy. |

## Get your copy

1. On the kit's GitHub page, click **Use this template**, then **Create a new repository**. Your copy gets its own history.
2. Clone it:

   ```sh
   git clone https://github.com/<you>/<your-game>.git
   cd <your-game>
   ```

No machine? The README's **Open in StackBlitz** button runs the same project in the browser; skip to [Run it locally](#run-it-locally) and use its terminal.

## Install

```sh
npm install
```

This installs `brick-cityball` (the engine) and `vite` (the dev server and build tool) into `node_modules/`, at the versions pinned in `package-lock.json`. See [dependencies.md](dependencies.md).

Then rename the project: in `package.json`, change `name` (`my-brick-cityball-project`) and `description` to your own.

## Environment variables

None. The game reads no environment variables, and there is no `.env` file to create.

## Database

None. The game stores nothing; every game lives in memory and is gone on reload.

## Run it locally

```sh
npm run dev
```

Vite prints a local address, usually `http://localhost:5173/`. Open it. The page reloads when you save a file.

Other scripts:

| Command | Does |
|---------|------|
| `npm run dev` | Dev server with live reload. Add `-- --host` to reach it from a phone on the same network. |
| `npm run build` | A production build in `dist/`. See the [deployment guide](deployment-guide.md). |
| `npm run preview` | Serves the last build locally, to check it before hosting. |
| `npm test` | The tests. |

## Run the tests

```sh
npm test
```

This runs Node's built-in test runner on every file ending `.node-test.js` under `variants/` and `src/`. No browser or extra setup is needed. A passing run ends with a summary where `fail` is `0`.

To run one file:

```sh
node --test src/draw.node-test.js
```

## What is in the folder

| Path | What |
|------|------|
| `index.html` | The page. |
| `src/` | Your game's code: `main.js` (wiring), `controls.js`, `draw.js`, `feel.js`, and their tests. |
| `variants/` | The modes, `award.js`, their tests, and the guide to writing modes. |
| `loops/variant-advancement.md` | The advancement loop. |
| `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`, `.cursor/rules/agents.mdc` | Guidance for coding agents. |
| `docs/` | These docs, and the README's images in `docs/images/`. |
| `.gitignore` | Keeps `node_modules/` and `dist/` out of git. |

## Common first-run problems

| Problem | Fix |
|---------|-----|
| `npm run dev` fails with a Node version or syntax error from Vite | Install Node 20.19+ or 22.12+, delete `node_modules/`, run `npm install` again. |
| `npm install` cannot find `brick-cityball` | Check your network and npm registry settings (`npm config get registry` should be the public registry). |
| A blank court when opening `index.html` directly | Use `npm run dev` and its address; a `file://` page cannot load the modules. |
| `Port 5173 is in use` | Use the other address Vite prints, or stop the other server. |
| `npm test` cannot find the test files | Use Node 22 or newer; see [troubleshooting](../user/troubleshooting.md#npm-test-says-it-could-not-find-the-test-files). |
| The court stops drawing and the console mentions `roundRect` | The browser is too old to have `roundRect`; update it. |

More in [troubleshooting](../user/troubleshooting.md).
