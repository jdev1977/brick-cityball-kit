# Troubleshooting

**Audience:** anyone whose copy of the Brick CityBall kit does not start, does not test, or does something unexpected.

**Summary:** Each entry gives the symptom, the likely cause and the steps to fix it. The error messages quoted are the exact ones the code and the engine produce. Start with the section that matches what you were doing: installing and running, testing, playing, or writing a mode. If the game behaves in a way that is not an error (a swing that does nothing, a point you did not expect), the [FAQ](faq.md) probably explains it.

**Date:** 2026-11-29

## Contents

- [Installing and running](#installing-and-running)
- [Testing](#testing)
- [Playing](#playing)
- [Writing a mode](#writing-a-mode)
- [Building and hosting](#building-and-hosting)
- [Still stuck](#still-stuck)

## Installing and running

### `npm run dev` fails with a Node version error

**Symptom:** Vite stops at once and says your Node version is not supported, or fails with a syntax error inside `node_modules/vite`.
**Cause:** Vite 7 needs Node 20.19 or newer (or 22.12 or newer on the 22 line).
**Fix:**
1. Run `node --version`.
2. Install a newer Node (the current LTS is fine).
3. Delete `node_modules/` and run `npm install` again.

### `npm run dev` prints `vite: not found` or `'vite' is not recognized`

**Cause:** the dependencies are not installed.
**Fix:** run `npm install` in your copy's folder, then `npm run dev` again.

### The page is blank: no court, no header buttons working

**Symptom:** the notice and header show, but the canvas is empty and the Mode menu has no entries.
**Likely causes and fixes:**
1. **The page was opened as a file** (the address starts with `file://`). The game is a JavaScript module that imports packages, so it needs the dev server. Run `npm run dev` and open the address it prints.
2. **A JavaScript error.** Open the browser's developer console. An error such as `Failed to resolve import` or `does not provide an export named` means an `import` line in `src/main.js` or a mode names a file or export that does not exist; fix the path or the name.
3. **A `createGame` error at start** (see [Writing a mode](#writing-a-mode)).

### The dev server starts on a different port

**Symptom:** it prints `Port 5173 is in use, trying another one...` and gives a different address.
**Cause:** another program, often another dev server, is using the port.
**Fix:** open the address it prints, or stop the other program.

### Changes do not show

**Fix:**
1. Check that you saved the file.
2. Check the terminal running `npm run dev` for an error.
3. Reload the page. If you changed `package.json` or installed something, stop the dev server and start it again.

## Testing

### `npm test` says it could not find the test files

**Symptom:** an error naming `variants/**/*.node-test.js` or `src/**/*.node-test.js` as not found.
**Cause:** the test script passes glob patterns to `node --test`. Older Node versions treat them as file names. [TODO: verify] which Node 20.x releases, if any, accept glob patterns here; Node 22 does.
**Fix:** use Node 22 or newer, or list the files in the `test` script in `package.json` by name.

### A test you wrote does not run

**Cause:** `npm test` runs only files ending `.node-test.js` under `variants/` and `src/`.
**Fix:** rename it, for example `variants/low-ceiling.node-test.js`.

### A lava test fails after you moved the lava

**Symptom:** "lava floor: a real swing from deep in the court can land in the lava" or "in a game between the bots, some points end in the lava" fails.
**Cause:** these tests check the band is where shots really land. After moving `LAVA` in `variants/lava-floor.js`, real shots may miss it, and the hand-made test state (a ball bouncing at a given depth) may sit outside it.
**Fix:** move the band back toward where shots land, or update the test's ball position to sit inside your new band. Changing `GRAVITY_SCALE`, `BOUNCE_KEEP` or `POWER` moves where shots land too.

### `a full game with the feel plugin still finishes` fails or takes very long

**Cause:** with `BOUNCE_KEEP` at 1 or more, or very low gravity, the ball may never die away, so points do not end.
**Fix:** keep `BOUNCE_KEEP` below 1 and `GRAVITY_SCALE` above 0.

## Playing

### My player does not move

1. Click on the page first, so it has keyboard focus.
2. If the Mode menu was focused, press the key again: the first press takes focus off the menu.
3. On a touch screen, use the pad; the arrows must be held, not tapped.

### My player keeps running after I let go

**Cause:** the key-up happened somewhere the page could not see it.
**Fix:** click elsewhere and back on the page, or switch away from the window and back; held keys are cleared when the window loses focus.

### Space scrolls the page or presses a button

**Cause:** this should not happen; the game stops Space from doing anything else. If it does, a mode's `onKey` or a change to `src/main.js` may have removed that.
**Fix:** check that the Space branch in the `keydown` listener in `src/main.js` still calls `event.preventDefault()`.

### The game says "Press R to play again" on my phone

**Cause:** the end-of-game message is the same on every device.
**Fix:** tap **Restart** in the header.

### The court is cut off or tiny

**Fix:** resize or reload the page; the canvas refits on the next frame. If you changed the camera numbers in `cameraFor` or the run-off in `drawCourt`, run `npm test`: the drawing tests check the whole court fits.

## Writing a mode

These errors come from the engine. They show in the browser console, or in the `npm test` output.

| Message | Cause | Fix |
|---------|-------|-----|
| `use: a plugin named "lava-floor" is already added.` | Two plugins in one game share a name, for example a copied mode whose plugin `name` you did not change, or a plugin named `"feel"`. | Give each plugin a unique `name`. |
| `move: player "me" is not in this game.` | A `move`, `swing` or `serve` action names a player id that is not one of the two in the game. | Use `"you"` or the bot's id (`"gus"`), as set in `newGame()`. |
| `swing: aim must be a number, got undefined.` | A `swing` was dispatched without `aim` (or `power`), or with a value that is not a number. | Build swings with `swingAction(player, keys, power)`, or pass both numbers. |
| `move: dx must be a number, got undefined.` | A `move` without `dx` or `dy`. | Pass both, each from -1 to 1. |
| `createGame: court.width must be a number above 0, got 0.` | A `court` option with a size of 0 or less, or not a number. | Pass positive numbers, or leave `court` out for the default. |
| `createGame: pointsToWin must be a whole number of 1 or more, got 0.` | A bad `pointsToWin`. | Pass a whole number of 1 or more. |
| `createGame: players need different ids; both are "you".` | Both players have the same `id`. | Give them different ids. |

When one of these is thrown as you pick a mode, the previous game keeps running and the error is in the console.

### My mode does nothing

1. Check it is imported in `src/main.js` and in the `variants` list, and that you picked it in the Mode menu.
2. Check your hook looks at the right action: most rules act on `action.type === "tick"` during `state.phase === "rally"`.
3. Check the hook returns the new state; a hook that builds a new state but returns the old one changes nothing.

### The game freezes or the page goes blank after a point in my mode

**Cause:** usually an `afterAction` that returns nothing on some path, so the next step gets `undefined` as the state.
**Fix:** make sure every path through `afterAction` returns a state, and `onReset` too. The console shows the first error.

### The game pauses and the bot stands still

**Cause:** a `beforeAction` returns `null` for `tick` actions. A cancelled tick stops the bots too.
**Fix:** return the action unchanged for any action your rule is not about.

### My mode's points end the game at the wrong score

**Cause:** `awardPoint` uses the engine's default points to win unless told otherwise.
**Fix:** if you pass `pointsToWin` to `createGame`, pass the same number as the fourth argument of `awardPoint`.

## Building and hosting

### The built site shows a blank page

**Cause:** the site is served from a sub-folder (for example `https://example.github.io/my-wall-game/`) and the built files are looked for at the root.
**Fix:** see the [deployment guide](../technical/deployment-guide.md) for setting the base path.

### `npm run preview` shows an old version

**Fix:** run `npm run build` again first; `preview` serves whatever is in `dist/`.

## Still stuck

- Re-read [getting started](getting-started.md) from the top on a fresh copy, to see whether the problem is in your changes or your setup.
- Check `npm test` still passes; if it does not, the failing test's name tells you which part changed.
- If you work with a coding agent, describe the symptom and paste the console error; [AGENTS.md](../../AGENTS.md) already tells it how your game is put together.
