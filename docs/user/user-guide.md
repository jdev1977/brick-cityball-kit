# User guide

**Audience:** people playing and building on their own copy of the Brick CityBall kit, from first game to first mode of their own.

**Summary:** This guide is organised by what you want to do: play, try the modes, change the look and feel, make a mode of your own, work with a coding agent, and grow a mode with the advancement loop. Brick CityBall is a starter: a small model that does a few things properly. It is not the same model more advanced games use, but a starter kit that gets you on your way, and everything beyond its two rules is yours to invent. For the first ten minutes, start with [getting started](getting-started.md).

**Date:** 2026-11-29

## Contents

- [Play a game](#play-a-game)
- [Try the modes](#try-the-modes)
- [Change the look](#change-the-look)
- [Change the feel](#change-the-feel)
- [Play the other bot](#play-the-other-bot)
- [Make a mode](#make-a-mode)
- [Draw something on the court](#draw-something-on-the-court)
- [React to a key](#react-to-a-key)
- [Test your changes](#test-your-changes)
- [Work with a coding agent](#work-with-a-coding-agent)
- [Grow a mode with the advancement loop](#grow-a-mode-with-the-advancement-loop)
- [Put it online](#put-it-online)

## Play a game

It is you against Gus. The first to 11 wins.

| Keyboard | Touch | Does |
|----------|-------|------|
| Arrows or W A S D | the pad | Move. Up goes toward the wall. |
| Space | Swing | Serve when it is your serve; otherwise swing. Hold Left or Right as you swing to aim. |
| R | Restart | Start a new game. |

**The rules are two:**

1. Hit the ball before it bounces twice. A bounce before the wall is fine: the count starts again when the ball touches the wall.
2. Keep it inside the lines: your shot's first bounce must land inside the side lines and the back line, and it must hit the wall between its edges and below its top. On a line is in.

**How a rally goes:** the server serves at the wall; then the players take turns. You can only hit the ball on your turn, after it has touched the wall since the last hit, and when it is within reach. A swing at any other time does nothing, so you can swing again.

**What you see:**

- The score, top left: `You 3   Gus 2`.
- At the bottom: `Your serve: press Space.` when it is your serve, `Point to Gus (out).` after a point, and `You win. Press R to play again.` or `Game over. Press R to play again.` at the end.
- The winner of each point serves the next. Gus serves by himself.

**Tips:**

- Stand back from the wall and come forward: it is easier to move toward a ball than to back away from it.
- Aim away from Gus. He chases the ball everywhere, but he is a little slow getting there.
- On a phone held sideways, the pad floats over the court so the court keeps its full height.

## Try the modes

Pick a mode from the **Mode** menu in the header. Each one starts a new game.

| Mode | What changes | How you lose a point to it |
|------|--------------|----------------------------|
| Classic | Nothing: the two rules only. | — |
| Lava floor | An orange band of lava across the court. | Your shot bounces in the lava: `Point to Gus (lava).` |
| Two balls | An amber second ball bounces around the court during every rally. | It comes within reach of you: `Point to Gus (second ball).` There is a short grace after each serve. |
| Wall-tennis (no volleys) | After the wall, the ball must bounce once before it is hit. | You hit it in the air after the wall: `Point to Gus (volley).` Gus knows the rule and waits for the bounce. |

The lighter feel of the ball (below) is the same in every mode. The exact behaviour of each mode is in the [API reference](../technical/api-reference.md#modes-variants).

## Change the look

The name, colours and art are placeholders for you to replace.

- **Name:** the `<title>` and `<h1>` in `index.html`.
- **Page colours:** the `--bg`, `--ink`, `--accent` and `--muted` variables in `index.html`.
- **Court colours:** the `COLOURS` object in `src/draw.js`: sky, floor, run-off, lines, wall, mortar, ball, your player, the bot, and text.
- **Players' shapes:** the `BODY`, `LEG` and `ARM` objects in `src/draw.js`. Players are drawn from pills, so making the body wider or the head bigger changes everyone.
- **Ball size on screen:** `BALL_RADIUS` in `src/draw.js`. It changes only the drawing, not what counts as a hit.

Every option is listed in the [configuration reference](../technical/configuration-reference.md). To see how the 3D is done with a plain canvas, read `src/draw.js` from the top: one function, `project`, turns a point in the world into a spot on the screen.

## Change the feel

The ball in your game falls more gently and bounces higher than the engine's own numbers, so there is more time to get under it. Two numbers in `src/feel.js` set this:

- `GRAVITY_SCALE`: raise it for a heavier, faster ball; lower it for a floatier one.
- `BOUNCE_KEEP`: raise it for higher bounces (keep it below 1); lower it for deader ones.

Your swing power is `POWER` in `src/main.js`. Every swing has the same power; a power control is a good first mode to build.

## Play the other bot

The engine has two bots: Gus, who chases the ball everywhere and is a little slow, and Lefty, who only chases when it is his turn and always aims to his left. To play Lefty, change the second player in `newGame()` in `src/main.js`:

```js
{ id: "lefty", name: "Lefty", bot: "lefty" },
```

## Make a mode

A mode (the code calls it a variant) changes the rules through the engine's plugin hooks, without touching the engine. [variants/README.md](../../variants/README.md) is the reference for the hooks and the steps; in short:

1. Copy one of the three modes in `variants/` (and its test) to a new file, and give it a new `name` and a new plugin `name`.
2. Change its hooks. `afterAction(state, action)` is the usual place: look at the state after each tick and, if your rule is broken, give the point with `awardPoint(state, winner, "your reason")` from `variants/award.js`.
3. Import it in `src/main.js` and add it to the `variants` list. It appears in the Mode menu straight away.
4. Add a test and run `npm test`.

A small example, a low ceiling: a shot that goes too high loses the point for the hitter.

```js
// variants/low-ceiling.js
import { awardPoint } from "./award.js";

const CEILING = 6; // in bricks; pick your own

const plugin = {
  name: "low-ceiling",
  afterAction(state, action) {
    if (action.type !== "tick" || state.phase !== "rally" || state.ball.z <= CEILING) return state;
    return awardPoint(state, state.due, "ceiling"); // the player due to hit wins it
  },
};

export const lowCeiling = { name: "Low ceiling", plugins: [plugin] };
```

```js
// src/main.js
import { lowCeiling } from "../variants/low-ceiling.js";
const variants = [lavaFloor, twoBalls, wallTennis, lowCeiling];
```

**Things to know:**

- Hooks must be pure: the same state and action in, the same result out. If you want randomness, use a seeded generator inside your plugin.
- If your mode needs data of its own, keep it in `state.ext` under one key named after your mode, and set its starting value in `onReset`.
- Return a state from every `afterAction`, even when nothing changes.
- An action type the engine does not know is yours to give meaning to. Wall-tennis turns a volley into its own action type and scores it in `afterAction`.
- If your mode needs a part the engine does not have (physics, collisions, a smarter bot, sound), build it yourself in plain JavaScript, one small step at a time, with a test for each. [AGENTS.md](../../AGENTS.md) explains how; the same approach works whether you write it or your coding agent does.

## Draw something on the court

Give your mode a `draw(ctx, state, camera, view)` function. It runs every frame, after the court and before the ball and players. Use `project` from `src/draw.js` to turn a point in the world into a spot on the canvas, or `drawBall` and `drawPlayer` to draw extra balls and characters. The Lava floor mode draws its band with `project`; Two balls draws its second ball with `drawBall`. Details: [API reference](../technical/api-reference.md#drawing-srcdrawjs).

## React to a key

Give your mode an `onKey(event, controls)` function. It is called on every key press, after the kit has handled the key. `controls` is `{ dispatch, restart, getState }`: `dispatch` sends an action to the engine (any type, including ones your plugin invents), `restart` starts a new game, and `getState` reads the state. Avoid Space, R and the movement keys, which the kit already uses.

## Test your changes

`npm test` runs every file ending `.node-test.js` under `variants/` and `src/`. Because hooks are pure, a test builds a state by hand, calls the hook and checks the result; `variants/variants.node-test.js` shows the pattern, and [test data](../qa/test-data.md) lists ready-made states. After every change, also check the page loads and that Restart gives a clean start.

## Work with a coding agent

[AGENTS.md](../../AGENTS.md) tells your coding agent how to work in your game; `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md` and `.cursor/rules/agents.mdc` point other agents at the same file. In short, your agent will:

- put what you want first;
- add rules and modes as variants, through the engine's hooks, and never edit the engine;
- build each new part in plain JavaScript with you, one understood step at a time, rather than adding a library; a library you name yourself is your choice;
- test what it adds.
- keep the docs in step: every change updates the README and the pages in `docs/` that it touches, including a line in the [changelog](changelog.md), in the same change;
- keep a record as it works: a diary of what was asked and decided (`docs/diary.md`), an index of the code's comments (`docs/comment-index.md`), a full report after each step (`docs/reports/`), and runbooks, procedures and reviews as the game grows. Now and then it may offer to translate your text into another language and back.
- explain in full: detailed explanations, its reasoning step by step, options with their trade-offs, risks and rollback plans, executive and technical summaries, and FAQs. Ask for something shorter whenever you like.
- work with rigour: think before acting, check each small change before the next, verify every claim, layer its safeguards, and test the edge cases. Correctness comes before speed, unless you ask for a quick answer.

To change how agents work in your copy, edit `AGENTS.md`.

## Grow a mode with the advancement loop

[loops/variant-advancement.md](../../loops/variant-advancement.md) is a builder-and-critic loop that grows one new mode over a few rounds. Your agent offers it only when you ask to improve or extend your game, says first that it runs on your own usage, and starts only when you say yes and set a budget. By default it runs 3 rounds, then stops and reports. Each round keeps the docs in step with what it changed, and a round only passes when they describe the new behaviour. It adds a folder under `variants/`, two lines in `src/main.js` and snapshots in `.loop/` that you can delete afterwards, and leaves the engine alone. It is a suggestion, not a hidden rule: say no, or ask for something else, and your agent does what you ask.

## Put it online

`npm run build` makes a static site in `dist/` that any static host can serve. The README has one-click buttons for some hosts; the [deployment guide](../technical/deployment-guide.md) covers the rest.
