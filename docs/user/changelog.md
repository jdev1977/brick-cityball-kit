# Changelog

**Audience:** anyone with a copy of the Brick CityBall kit who wants to know what the kit contained when they copied it, and how it got there.

**Summary:** All notable changes to the kit, in [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) format. The kit has no release tags and its `package.json` version is `0.0.0`, so the entries are inferred from the upstream template repo's git history and grouped under that version. Your copy starts from whatever state the template was in when you made it; from then on, this file is yours to keep for your own game.

**Date:** 2026-11-29

## [Unreleased]

### Changed

- "Choosing a model" in `AGENTS.md` describes model tiers (everyday and largest) instead of naming one provider's models, so it works with any coding agent; Claude's models are given as examples.
- `AGENTS.md` asks coding agents to work with rigour: deliberate before acting, high assurance (small checked changes, every claim verified), defence in depth (layered safeguards and a way back) and engineering-grade rigour (requirements and edge cases first). Speed is the user's call.
- `AGENTS.md` asks coding agents to explain in full: detailed explanations, step-by-step reasoning, options, risks, rollback plans, executive and technical summaries, FAQs, and reports in set sections (executive summary to appendices). A shorter answer when the user asks for one.
- `AGENTS.md` asks coding agents to keep a record as they work: one long conversation, a diary, a comment index, a report at each step, runbooks and procedures, tests, reviews, tidy docs, summaries, and an occasional offer to translate.
- Coding agents use a helper (a subagent) at a time, never side by side, and the advancement loop's builders take turns.
- The kit uses brick-cityball 0.1.2 (`^0.1.2`, lockfile refreshed): new copies installed the earlier version, which is no longer on npm.
- The kit needs Node 22.12 or newer, set in `engines` in `package.json`: Vite 7 and the test script both need it.

### Added

- Documentation in `docs/`: architecture and design decisions, the API reference for every function in `src/` and `variants/`, the data model, configuration, setup, building and hosting, security, the engine integration, QA use cases and test data, the user guide, FAQ, troubleshooting, glossary, this changelog, and the maintenance runbook.
- `AGENTS.md` and the advancement loop keep the docs in step: every change updates the docs it touches, a loop round only passes when the docs describe the new behaviour, and the final critic checks that the docs match the code.

### Removed

- The maintainer's publishing notes, which every copy of the template inherited.

## [0.0.0] - 2026-11-29

### Added

- The project skeleton: `index.html`, `package.json` with the dev, build, preview and test scripts, the `brick-cityball` engine and Vite.
- A 3D court drawn with a plain canvas and one projection function, `project`, in `src/draw.js`, with tests for the projection.
- Controls and the game loop: arrows and WASD to move, Space to serve and swing with aim, R to restart, a fixed-step loop that does not fast-forward after a hidden tab, and a touch pad with a Swing button.
- Three modes as variants, in the Mode menu: Lava floor, Two balls and Wall-tennis (no volleys), with `award.js` and tests.
- The feel plugin, `src/feel.js`: lighter gravity and higher bounces, for more time to get under the ball, in every mode.
- Players drawn as pills: a rounded body with a highlight, a head, a shadow, and pill arms and legs.
- The README: how to play, the modes, how the court is drawn, and one "Make it yours" section; later a banner, screenshots, an answer-first opening, an FAQ, and a social card sized for GitHub's preview.
- Guidance for coding agents in `AGENTS.md`, with pointer files for other agents, and the advancement loop in `loops/variant-advancement.md`.

### Changed

- The advancement loop, and the agent guidance, now ask for every part to be built from scratch in plain JavaScript, one understood step at a time, for any concept, not only for more lifelike play.
- The advancement loop took its current name, and the "What this is" section of `AGENTS.md` was extended.
- The notice at the top of the page, the README, `AGENTS.md` and `src/main.js` took its final wording.
- The scene is centred top to bottom, whatever the window's shape, so no window size leaves a large empty band.

### Fixed

- Two balls: a short grace after each serve, so a player who has not moved since the last point does not lose the next one at once.
- Wall-tennis: the bots wait for the bounce instead of volleying.
- Lava floor: the band moved to where shots really land, so lava points happen in play.
- Phones: on a phone held sideways, the pad floats over the court so the court keeps its height.
- Restart: a new game starts with your player standing still, and the arrow keys and Space can no longer change the Mode menu during a rally.
- Clearer guidance for coding agents.

[Unreleased]: https://github.com/jdev1977/brick-cityball-kit/commits/main/docs
[0.0.0]: https://github.com/jdev1977/brick-cityball-kit/commits/main
