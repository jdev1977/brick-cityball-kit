# Brick CityBall kit documentation

**Audience:** everyone with a copy of the Brick CityBall kit: players, people building their own game on it, and anyone testing or hosting it.

**Summary:** This is the index of the docs that come with your copy of the kit. Brick CityBall is a small 3D wall-ball game in plain JavaScript, drawn on a canvas with no libraries and built on the `brick-cityball` engine. It is a starter: a small model that does a few things properly, not the same model more advanced games use, but a starter kit that gets you on your way. Its rules are two: hit the ball before it bounces twice, and keep it inside the lines. These docs describe the game as you found it; change them as you make it your own.

**Date:** 2026-11-29

## Contents

- [Start here](#start-here)
- [What is in the kit](#what-is-in-the-kit)
- [Quickstart](#quickstart)
- [All the docs](#all-the-docs)
- [Already covered elsewhere](#already-covered-elsewhere)
- [Left out, and why](#left-out-and-why)

## Start here

- **New to the kit?** [Getting started](user/getting-started.md): run it, play a point, make your first change.
- **Want to add a mode?** [User guide: make a mode](user/user-guide.md#make-a-mode), then [variants/README.md](../variants/README.md).
- **Want to know how it fits together?** [Architecture](technical/architecture.md).
- **Something not working?** [Troubleshooting](user/troubleshooting.md) and the [FAQ](user/faq.md).

## What is in the kit

- A playable game: you against the bot Gus, first to 11, on keyboard or touch.
- A 3D court drawn with a plain 2D canvas and one projection function.
- Four modes in the Mode menu: Classic, Lava floor, Two balls and Wall-tennis (no volleys), each a few dozen lines on the engine's plugin hooks.
- A feel plugin for a lighter ball with higher bounces.
- Tests with Node's built-in runner, no extra setup.
- Guidance for coding agents in [AGENTS.md](../AGENTS.md), and the advancement loop for growing a new mode.

## Quickstart

1. Make your copy with **Use this template**, and clone it.
2. `npm install`
3. `npm run dev`, and open the address it prints.
4. Press Space to serve; move with the arrows or WASD.
5. `npm test`

## All the docs

### For players and builders: `user/`

| Doc | What it covers |
|-----|----------------|
| [getting-started.md](user/getting-started.md) | From nothing to your first change in about ten minutes. |
| [user-guide.md](user/user-guide.md) | Playing, the modes, the look and feel, making a mode, coding agents, the advancement loop. |
| [faq.md](user/faq.md) | Questions about the rules, the modes, building and agents. |
| [troubleshooting.md](user/troubleshooting.md) | Symptoms, causes and fixes, with the exact error messages. |
| [glossary.md](user/glossary.md) | Every term, in plain words. |
| [changelog.md](user/changelog.md) | What changed in the kit, in Keep a Changelog format. |

### Technical: `technical/`

| Doc | What it covers |
|-----|----------------|
| [architecture.md](technical/architecture.md) | The pieces, the frame loop and how a tick runs, with diagrams. |
| [architecture-decisions.md](technical/architecture-decisions.md) | Why it is built this way, as decision records. |
| [api-reference.md](technical/api-reference.md) | Every exported function in `src/` and `variants/`. |
| [data-model.md](technical/data-model.md) | The game state, the camera, the screen point and the pill shapes. |
| [configuration-reference.md](technical/configuration-reference.md) | Every constant you can tune, by file. |
| [setup-guide.md](technical/setup-guide.md) | Prerequisites, install, run, test. |
| [deployment-guide.md](technical/deployment-guide.md) | Building the static site and hosting it. |
| [security.md](technical/security.md) | What the game does with data (nothing), and the limits to know. |
| [integrations.md](technical/integrations.md) | The `brick-cityball` engine: what your game uses and how it fails. |
| [dependencies.md](technical/dependencies.md) | Versions, licences and purposes. |

### Testing: `qa/`

| Doc | What it covers |
|-----|----------------|
| [use-cases.md](qa/use-cases.md) | Ten use cases, from starting a game to adding a mode. |
| [test-matrix.md](qa/test-matrix.md) | Features against test types, and what the automated tests cover. |
| [edge-cases.md](qa/edge-cases.md) | Boundaries and odd inputs for every feature. |
| [test-data.md](qa/test-data.md) | Ready-made states and how to set them up. |

### Looking after it: `ops/` and project docs

| Doc | What it covers |
|-----|----------------|
| [ops/runbook.md](ops/runbook.md) | Updating the engine and Vite, clearing caches, redeploying, refreshing the screenshots. |
| [contributing.md](contributing.md) | How to make changes to your copy, or send one upstream. |
| [onboarding.md](onboarding.md) | For someone joining work on a copy: what to read first and good first tasks. |
| [docs-plan.md](docs-plan.md) | How these docs were planned and written. |

## Already covered elsewhere

These files are part of the kit and are not repeated here:

- [README.md](../README.md): the kit's front page, with the one-click buttons.
- [AGENTS.md](../AGENTS.md): how coding agents work in your game. `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md` and `.cursor/rules/agents.mdc` point to it.
- [variants/README.md](../variants/README.md): how modes work, the hooks, and ideas to build next.
- [loops/variant-advancement.md](../loops/variant-advancement.md): the advancement loop.

## Left out, and why

The documentation method these docs follow has specs for some docs that do not apply to a static page:

- **Monitoring** and **incident response**: there is no server or running service to watch or recover. Problems show up as a page that does not load or play; [troubleshooting](user/troubleshooting.md) and the [deployment checklist](technical/deployment-guide.md#after-each-deploy-checklist) cover them.
- **An HTTP API**, a **database**, **authentication** and **environment variables**: the game has none. The API reference covers the JavaScript functions instead, and the data model covers the in-memory state.

The deployment guide covers building and hosting the static site, and the runbook covers maintenance rather than server operations.
