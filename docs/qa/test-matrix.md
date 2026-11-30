# Test matrix

**Audience:** anyone deciding what to test in their copy of the Brick CityBall kit, and how.

**Summary:** This table lists each feature of your game against seven kinds of test and marks each one required, recommended or N/A. Below it, each feature is mapped to the automated tests that already cover it in `src/*.node-test.js` and `variants/variants.node-test.js`, and to what still has to be checked by playing. "Smoke" means it loads and does the basic thing; "functional" means its behaviour matches the [use cases](use-cases.md); "regression" means a test that keeps it that way after you change something; "integration" means it works together with the engine and the other plugins.

**Date:** 2026-11-29

## Contents

- [The matrix](#the-matrix)
- [What the automated tests cover](#what-the-automated-tests-cover)
- [What to check by playing](#what-to-check-by-playing)
- [Notes on each column](#notes-on-each-column)

## The matrix

| Feature | Smoke | Functional | Regression | Integration | Performance | Accessibility | Security |
|---------|-------|------------|------------|-------------|-------------|---------------|----------|
| Page load and first draw (UC-1) | required | required | recommended | required | recommended | recommended | N/A |
| Keyboard movement (`keyToIntent`) (UC-2) | required | required | required | recommended | N/A | recommended | N/A |
| Swing and aim (`swingAction`) (UC-2) | required | required | required | required | N/A | recommended | N/A |
| Touch pad and Swing button (UC-2) | required | required | recommended | recommended | N/A | required | N/A |
| Fixed-step loop (`stepsFor`) | required | required | required | recommended | required | N/A | N/A |
| Scoring and the two rules (UC-3) | required | required | required | required | N/A | N/A | N/A |
| Win and restart (UC-4) | required | required | required | required | N/A | recommended | N/A |
| Mode menu (UC-5) | required | required | recommended | required | N/A | required | N/A |
| Feel plugin (`feel`) | required | required | required | required | N/A | N/A | N/A |
| Lava floor (UC-6) | required | required | required | required | N/A | recommended | N/A |
| Two balls (UC-7) | required | required | required | required | recommended | recommended | N/A |
| Wall-tennis (UC-8) | required | required | required | required | N/A | N/A | N/A |
| `awardPoint` and `otherPlayer` | recommended | required | required | recommended | N/A | N/A | N/A |
| Projection and camera (`project`, `cameraFor`) (UC-9) | required | required | required | N/A | recommended | N/A | N/A |
| Drawing the scene (`drawScene`, `drawPlayer`, `drawBall`) | required | required | required | recommended | required | recommended | N/A |
| Resize and orientation (UC-9) | required | required | recommended | N/A | recommended | recommended | N/A |
| Adding a mode (UC-10) | required | required | recommended | required | N/A | N/A | N/A |
| Build and hosting (`npm run build`) | required | recommended | recommended | N/A | recommended | N/A | recommended |

Security is N/A for almost every feature because the game is a static page that takes no input beyond keys and taps, stores nothing and talks to no server; the one place it applies is the build and its dependencies (see [security.md](../technical/security.md)).

## What the automated tests cover

Run them all with `npm test`. Each test name below is the one in the file.

| Feature | File | Tests |
|---------|------|-------|
| Keyboard movement | `src/controls.node-test.js` | "the arrow keys and WASD move the same way, and opposite keys cancel" |
| Swing and aim | `src/controls.node-test.js` | "a swing aims the way you are leaning" |
| Fixed-step loop | `src/controls.node-test.js` | "one frame at 60 a second is one step, with the rest carried over"; "after a long pause (a hidden tab) it catches up at most MAX_STEPS and drops the rest" |
| Projection and camera | `src/draw.node-test.js` | the centre of the wall projects to the centre column; further is nearer the horizon and smaller; a point at or behind the camera gives `null`; a canvas twice the size gives coordinates twice as large; the whole court is on screen; the court and run-off fit portrait and short landscape canvases; the scene is centred top to bottom |
| Drawing the scene | `src/draw.node-test.js` | "drawScene draws a game without throwing"; players are drawn as pills (two rounded bodies, at least three ellipses); a player has a pill body, two arms and two legs |
| Feel plugin | `src/feel.node-test.js` | gentler gravity; the higher bounce; left alone outside a rally; a full game between Gus and Lefty still finishes |
| Lava floor | `variants/variants.node-test.js` | a bounce in the lava gives the point to the player due; a bounce outside changes nothing; a real swing from deep in the court can land in the lava; some bot-against-bot points end in the lava |
| Two balls | `variants/variants.node-test.js` | the second ball moves every tick; a player within reach loses the point; after a point, the next rally does not score at once against a player who has not moved |
| Wall-tennis | `variants/variants.node-test.js` | a volley gives the point to the other player; a swing after one bounce is a normal hit; a bot waits for the bounce; bot-against-bot points are not all volleys |

Not covered by an automated test in the kit: `src/main.js` (the page wiring, the Mode menu, the keyboard and touch listeners, the frame loop), `awardPoint` and `otherPlayer` on their own (they are covered through the modes), and the scoring rules themselves, which are tested in the engine package.

## What to check by playing

After every change, as [AGENTS.md](../../AGENTS.md) asks: the page still loads, `npm test` passes, and Restart (the button or R) gives a clean start. Then, for anything you touched:

1. **Smoke:** open the page, serve, play one point in each mode.
2. **Touch:** in the browser's device mode (or on a phone), check that the pad shows, each arrow moves you, Swing serves and swings, and nothing scrolls or zooms when you tap.
3. **Mode menu:** pick each mode, then press an arrow key and Space at once; the mode must not change.
4. **Resize:** drag the window narrow and wide, and turn a phone both ways; the whole court stays on screen.
5. **Hidden tab:** start a rally, switch tabs for a while, come back; the game picks up where it was.

## Notes on each column

- **Performance** matters where something runs every frame or every tick: the loop, drawing and the second ball. A good check is the browser's performance panel during a long rally; frames should stay well inside the screen's refresh time. The kit sets no frame budget of its own; test on the slowest device you mean to support.
- **Accessibility** covers what the page offers today: keyboard play, touch targets (buttons are at least 44 pixels tall), labels on the Mode menu, the pad arrows and the canvas. The game itself is visual and has no screen-reader output, and colour is the only thing that tells "You" from Gus apart from the names; both are worth improving in your game.
- **Regression** tests are cheap here because the hooks are pure: build a state by hand, call the hook, compare. `variants/variants.node-test.js` shows the pattern; [test-data.md](test-data.md) lists the states to start from.
