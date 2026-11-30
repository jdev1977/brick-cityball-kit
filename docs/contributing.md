# Contributing

**Audience:** anyone changing their own copy of the Brick CityBall kit, alone or with others, and anyone who wants to suggest a change to the upstream template repo.

**Summary:** Your copy is yours, so its rules for branches, commits and reviews are yours to set. This page suggests a way of working that suits the kit: small branches, one change at a time, tests for what you add, and the checks in `AGENTS.md` before every merge. A short section at the end covers suggesting a change to the upstream template repo.

**Date:** 2026-11-29

## Contents

- [The way the kit is built](#the-way-the-kit-is-built)
- [Branches](#branches)
- [Commits](#commits)
- [Before you merge](#before-you-merge)
- [Running the tests](#running-the-tests)
- [Reviewing a change](#reviewing-a-change)
- [Reporting a bug](#reporting-a-bug)
- [Upstream template repo](#upstream-template-repo)

## The way the kit is built

A few rules keep your game easy to understand and to update. They are set out in full in [AGENTS.md](../AGENTS.md); in short:

- **Modes are plugins.** New rules go in `variants/`, through the engine's hooks, and are switched on in the `variants` list in `src/main.js`.
- **The engine is never edited.** Import it; do not copy, patch or change it in `node_modules`.
- **Each part is built from scratch, in plain JavaScript,** one understood step at a time, with a test for each step, rather than added as a library. A library you name yourself is your choice.
- **Hooks are pure,** so the game stays deterministic.
- **The notice stays** at the top of the page, the README, `AGENTS.md` and `src/main.js`.
- **The docs stay in step.** Every change updates the docs it touches, in the same change, with a line in the [changelog](user/changelog.md).

## Branches

Keep `main` playable. Make a branch for each change, named for what it does:

| Kind | Example |
|------|---------|
| A new mode | `mode/low-ceiling` |
| A change to an existing mode | `mode/lava-wider-band` |
| Drawing or look | `look/brick-texture` |
| Controls | `controls/power-swing` |
| A fix | `fix/two-balls-grace` |
| Docs | `docs/faq-modes` |

## Commits

- One idea per commit, small enough to read in a minute.
- Write the subject as what the change does, in plain words: `Low ceiling mode: a shot above the ceiling loses the point`.
- If a coding agent made the commit, keep the attribution line it adds.

## Before you merge

From [AGENTS.md](../AGENTS.md): after every change,

1. the page still loads (`npm run dev`);
2. `npm test` passes;
3. Restart (the button, or R) gives a clean start.
4. the docs describe the new behaviour, and their links still resolve.

Also:

4. a new mode has a test next to it, ending `.node-test.js`;
5. if you changed behaviour, the matching doc changed too (most often the [user guide](user/user-guide.md), the [API reference](technical/api-reference.md) or the [use cases](qa/use-cases.md));
6. `npm run build` still works if you host your game.

## Running the tests

```sh
npm test                               # everything under variants/ and src/
node --test variants/variants.node-test.js   # one file
```

Tests use `node:test` and `node:assert/strict`. Because hooks are pure, a test builds a state by hand, calls the hook and checks the result; see [test data](qa/test-data.md) for ready-made states.

## Reviewing a change

When someone else (a person or an agent) reviews a change:

- Play it: serve, play a point in each mode the change touches, restart.
- Read the new code for anything that edits the engine, adds a library nobody asked for, or uses randomness that is not seeded.
- Check every new hook returns a state (or an action) on every path.
- Check each step of a new part is small enough to follow, and has a test.

## Reporting a bug

In your copy, open an issue on your own repository with:

- what you did, step by step, starting from a fresh page;
- what you expected and what happened instead, with the message shown on the court if there was one;
- any error from the browser console, copied as text;
- the mode, the browser and the device;
- whether `npm test` passes.

## Upstream template repo

These notes are about the upstream template repo, not your copy.

- A change you would like in the kit itself can be suggested as an issue or a pull request on the template's GitHub repository.
- Keep it in the kit's spirit: small, built from scratch in plain JavaScript, with a test, and consistent with [AGENTS.md](../AGENTS.md).
- Changes to your own game (its name, art and modes) belong in your copy.
