# Onboarding

**Audience:** someone joining work on a game made from the Brick CityBall kit: a friend helping on your copy, a new team member, or you coming back after a break.

**Summary:** The kit is small: about nine hundred lines of JavaScript, one page, one engine package. You can know all of it in an afternoon. This page gives the context, an order to read the files in, who owns what, and some first tasks that each teach one part of the game.

**Date:** 2026-11-29

## Contents

- [The context](#the-context)
- [Get it running](#get-it-running)
- [Read these first, in this order](#read-these-first-in-this-order)
- [Who owns what](#who-owns-what)
- [Suggested first tasks](#suggested-first-tasks)
- [Where to look things up](#where-to-look-things-up)

## The context

- **What it is.** A 3D wall-ball game in plain JavaScript, drawn on a canvas with no libraries, built on the `brick-cityball` engine. It is a starter: a small model that does a few things properly, not the same model more advanced games use, but a starter kit that gets you on your way.
- **The rules.** Two: hit the ball before it bounces twice, and keep it inside the lines. A bounce before the wall is fine. Everything else is a mode.
- **How it grows.** New rules and modes are plugins in `variants/`. The engine is never edited. Each new part is built from scratch, in plain JavaScript, one understood step at a time, with a test.
- **Coding agents.** If you use one, it reads [AGENTS.md](../AGENTS.md). Read it yourself too; it is the house style.

## Get it running

```sh
npm install
npm run dev     # open the address it prints
npm test
```

Play a point in every mode before reading any code. Details: [getting started](user/getting-started.md).

## Read these first, in this order

| # | File | Why | Time |
|---|------|-----|------|
| 1 | [README.md](../README.md) | What the kit is and how to play. | 5 min |
| 2 | [AGENTS.md](../AGENTS.md) | How the game is meant to be extended. | 10 min |
| 3 | `src/main.js` | The wiring: the game, the Mode menu, the keys, the frame loop. Everything else hangs off it. | 10 min |
| 4 | `src/controls.js` | Keys to directions, and the fixed-step timing. Short. | 5 min |
| 5 | `src/draw.js` | The 3D court with one projection function. Read `project` and `cameraFor` first. | 15 min |
| 6 | `src/feel.js` | The smallest plugin: one hook that changes the physics. | 5 min |
| 7 | [variants/README.md](../variants/README.md), then `variants/lava-floor.js`, `wall-tennis.js` and `two-balls.js` | The three modes, from simplest to most involved. | 20 min |
| 8 | `variants/variants.node-test.js` | How a mode is tested. | 10 min |
| 9 | [architecture.md](technical/architecture.md) | The whole picture, now that you have seen the parts. | 10 min |

The engine's own source is in `node_modules/brick-cityball/src/` if you want to see how a tick, the rules and the bots work. Read it; do not change it.

## Who owns what

In your copy, you decide. A layout that works for a small group:

| Area | Files | Owner |
|------|-------|-------|
| The page and its look | `index.html`, `COLOURS` and shapes in `src/draw.js` | whoever owns the game's identity |
| Controls and the loop | `src/main.js`, `src/controls.js` | one person, as changes here touch every mode |
| Drawing | `src/draw.js` | |
| Feel | `src/feel.js` | |
| Each mode | its own file or folder in `variants/` | the person who made it |
| Agent guidance | `AGENTS.md` and its pointer files | whoever decides how agents work here |
| Docs | `docs/` | everyone: change the doc with the code |
| The engine | `brick-cityball` | its own maintainers; never edited here |

For the upstream template repo, the maintainers own everything in it; your copy is independent of it once made.

## Suggested first tasks

Each one is small and teaches one part.

1. **Rename and recolour the game** (`index.html`, `COLOURS` in `src/draw.js`). Teaches: where the look lives.
2. **Play Lefty instead of Gus** (`newGame()` in `src/main.js`). Teaches: how a game is created.
3. **Tune the feel** (`GRAVITY_SCALE`, `BOUNCE_KEEP` in `src/feel.js`), and run `npm test`. Teaches: plugins and the tests that read their constants.
4. **Draw a landing marker** under the ball from a mode's `draw`, with `project` (the example is in the [API reference](technical/api-reference.md#project)). Teaches: the camera and projection.
5. **Build the Low ceiling mode** from the [user guide](user/user-guide.md#make-a-mode), with a test. Teaches: hooks, `awardPoint` and testing a mode.
6. **Build a power control**: hold Space longer to hit harder. Work it out in steps: time how long Space is held, turn that into a power from 0 to 1, then send it with the swing. Each step gets its own small function and test. Teaches: controls, and building a part from scratch.

## Where to look things up

- Everything, indexed: [docs/README.md](README.md).
- A function: [API reference](technical/api-reference.md).
- A word: [glossary](user/glossary.md).
- A problem: [troubleshooting](user/troubleshooting.md).
- How to work on it: [contributing](contributing.md).
