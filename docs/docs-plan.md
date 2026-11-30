# Documentation Plan

## Project summary

The Brick CityBall kit is a GitHub template repo: a playable 3D wall-ball
game in plain JavaScript, drawn on a canvas with no libraries. It is built on
the `brick-cityball` npm package, with three example modes and guidance for
coding agents. It is about 900 lines of JavaScript, plus `index.html`,
`AGENTS.md` and the advancement-loop prompt. It uses Vite for the dev server
and build, and `node --test` for tests.

## Scope notes (read before the chunks)

- **It is a template repo:** everyone who clicks "Use this template" gets a
  copy of `docs/`. So these docs describe the game *as they will find it*,
  and the maintainer-only parts (who owns what, review process) are kept
  short and marked as belonging to this repo.
- **Already written, so link rather than repeat:** `README.md`, `AGENTS.md`
  (with `GEMINI.md`, the Copilot and Cursor pointers, and `CLAUDE.md`),
  `variants/README.md` and `loops/variant-advancement.md`. The docs never
  contradict `AGENTS.md`'s guidance to build every part from scratch, in
  plain JavaScript, one understood step at a time.
- **Specs that do not apply:** there is no HTTP API, database, server,
  authentication, environment configuration, monitoring or incidents.
  - `deployment-guide.md` becomes **building and hosting the static site**;
  - `runbook.md` becomes the **maintenance runbook** (updating
    `brick-cityball`, refreshing the screenshots);
  - `monitoring.md` and `incident-response.md` are dropped, and the drop is
    noted in `docs/README.md`;
  - `integrations.md` covers the one real one, the `brick-cityball`
    package.
- **`api-reference.md` covers every exported function** of `src/` and
  `variants/`.
- **Public wording rules:** no product names other than Brick CityBall.
  Describe it only as a starter, never in terms that overstate it. Every doc is run through
  the private-value check before it is committed.

## Chunks

### Chunk 1 — Architecture and design decisions
Source files to read: `package.json`, `index.html`, `src/main.js`.
Docs to produce: `technical/architecture.md` (with a Mermaid diagram of the
frame loop: controls, then the engine, then the feel, then drawing),
`technical/architecture-decisions.md` (plain canvas with no libraries, the
lighter feel plugin, variants as plugins, the agent guidance) and
`technical/dependencies.md`.
Dependencies: none.

### Chunk 2 — Drawing and feel
Source files to read: `src/draw.js`, `src/feel.js`, and their tests.
Docs to produce: `technical/api-reference.md`, part 1 (`project`,
`cameraFor`, `drawScene`, `drawBall`, `drawPlayer`, and the feel plugin),
`technical/data-model.md` (the camera, the screen point, and the pill body
shapes) and `technical/configuration-reference.md` (the drawing and feel
constants).
Dependencies: Chunk 1.

### Chunk 3 — Controls and modes
Source files to read: `src/controls.js`, `variants/*.js`, `variants/README.md`,
and their tests.
Docs to produce: `technical/api-reference.md`, part 2 (the controls, Lava
floor, Two balls, Wall tennis, and `award`).
Dependencies: Chunk 2.

### Chunk 4 — QA
Source files to read: `src/*.node-test.js` and `variants/variants.node-test.js`.
Docs to produce: `qa/use-cases.md` (start a game, move and swing, score, win
and restart, switch modes, play each mode, resize the window, add a new
mode), `qa/test-matrix.md`, `qa/edge-cases.md` and `qa/test-data.md`.
Dependencies: Chunks 2 and 3.

### Chunk 5 — User docs
Source files to read: `README.md`, `AGENTS.md`, `variants/README.md`, a skim of
`loops/variant-advancement.md`, and the docs finished so far.
Docs to produce: `user/getting-started.md` (play it, then make your first
change), `user/user-guide.md` (play, the modes, make a mode, work with a
coding agent, the advancement loop), `user/faq.md` (at least 15 questions),
`user/troubleshooting.md` and `user/glossary.md`.
Dependencies: Chunks 1 to 3.

### Chunk 6 — Setup, hosting, security and history
Source files to read: `package.json`, `.gitignore`,
and the git log.
Docs to produce: `technical/setup-guide.md`,
`technical/deployment-guide.md` (`vite build`, and hosting the `dist/`
folder), `technical/security.md` (a static page, no data stored, keeping
dependencies current), `technical/integrations.md`, `ops/runbook.md` and
`user/changelog.md` (from the git history, since there are no tags).
Dependencies: none.

### Chunk 7 — Project root
Source files to read: every finished doc, plus `README.md` and `AGENTS.md`.
Docs to produce: `docs/README.md` (an index, including what was left out and
why), `docs/contributing.md` and `docs/onboarding.md`.
Dependencies: all others.

## Chunk execution order

1, 2, 3, 4, 5, 6, 7, then a final pass: check every cross-link, run the
private-value check over `docs/`, and list any remaining `[TODO: verify]`
items.

## Status log

Chunk 1 — Architecture and design decisions [DONE — 2026-11-29]

Chunk 2 — Drawing and feel [DONE — 2026-11-29]

Chunk 3 — Controls and modes [DONE — 2026-11-29]

Chunk 4 — QA [DONE — 2026-11-29]

Chunk 5 — User docs [DONE — 2026-11-29]

Chunk 6 — Setup, hosting, security and history [DONE — 2026-11-29]

Chunk 7 — Project root [DONE — 2026-11-29]

Final pass — cross-links checked, private-value check run, TODOs listed [DONE — 2026-11-29]
