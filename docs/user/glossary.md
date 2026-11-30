# Glossary

**Audience:** anyone reading the code or the docs of their copy of the Brick CityBall kit.

**Summary:** Plain-language definitions of the words you will meet in your game, its code and these docs, from "action" to "wall". Words in `code style` are names used in the code. Terms are in alphabetical order.

**Date:** 2026-11-29

## Contents

[A](#a) · [B](#b) · [C](#c) · [D](#d) · [E](#e) · [F](#f) · [G](#g) · [H](#h) · [L](#l) · [M](#m) · [N](#n) · [O](#o) · [P](#p) · [R](#r) · [S](#s) · [T](#t) · [V](#v) · [W](#w)

## A

**Action.** A message to the engine saying something happened: `{ type, payload }`. The engine knows four: `tick`, `move`, `swing` and `serve`. Any other type is for a mode to give meaning to.

**Advancement loop.** A ready-made builder-and-critic loop, in `loops/variant-advancement.md`, that grows one new mode over a few rounds. It runs only when you ask for it and agree a budget.

**`afterAction`.** A plugin hook called after each action. It gets the new state and returns the state to keep.

**`AGENTS.md`.** The file that tells coding agents how to work in your game.

**Aim.** Which way a swing sends the ball: left, straight or right, from the key you hold as you swing.

**`awardPoint`.** A helper in `variants/award.js` that gives a point the way the engine does, for modes that add new ways to lose one.

## B

**`beforeAction`.** A plugin hook called before each action. It returns the action to apply, a different action, or `null` to cancel it.

**Bot.** A player the engine moves by itself. There are two: Gus and Lefty.

**`BOUNCE_KEEP`.** In `src/feel.js`: how much of its upward speed the ball keeps on a floor bounce.

**Brick.** The unit of distance in the game. The court, the wall and every position are measured in bricks.

**Build.** `npm run build`: turns your game into a static site in `dist/` for hosting.

## C

**Camera.** The point the court is seen from, behind the back line and raised, looking at the wall. Made by `cameraFor`.

**Canvas.** The HTML element the game is drawn on, with the browser's 2D drawing commands.

**Carry.** In the frame loop: time left over from one frame that was not enough for a whole step, kept for the next frame.

**Classic.** The mode with no extra rules: the two rules only.

**Court.** The floor inside the lines, plus the wall. Its size is `{ width, depth, wallHeight }`, in bricks.

**`createGame`.** The engine function that makes a new game with its players and plugins.

## D

**Deterministic.** The same actions in always give the same state out. The bots' choices come from a seed, not from chance.

**Dev server.** `npm run dev`: serves your game locally and reloads the page when you save a file.

**`dispatch`.** Sends an action to the game and returns the new state.

**`due`.** The player who must hit next.

## E

**Engine.** The `brick-cityball` package: the rules, the ball, the players, the bots and the plugin hooks. Your game imports it and never edits it.

**`ext`.** The part of the state where plugins keep their own data, one key per plugin.

## F

**Feel.** The plugin in `src/feel.js` that gives the ball lighter gravity and higher bounces than the engine's own numbers. It is on in every mode.

**Fixed step.** The game moves forward in steps of the same length, however fast the screen draws. One step is one tick.

**Floor bounce.** The ball hitting the floor. The engine counts them from the last hit or the wall, whichever came last.

**Frame.** One drawing of the screen. Each frame runs as many ticks as the time since the last one needs, then draws once.

## G

**Grace.** In Two balls: a short time after each serve in which the second ball costs nobody a point.

**`GRAVITY_SCALE`.** In `src/feel.js`: how much of the engine's gravity the ball feels.

**Gus.** The bot you play against. He chases the ball everywhere, even when it is not his turn, and is a little slow getting there.

## H

**Hook.** A function in a plugin that the engine calls at a set moment: `setup`, `beforeAction`, `afterAction` or `onReset`.

**Horizon.** The height on the canvas of the camera's eye level. Far things are drawn close to it.

## L

**Lava floor.** A mode with a band of lava across the court. A bounce in it loses the point for whoever hit the ball there.

**Lefty.** The engine's other bot. He chases only on his turn and always aims to his left.

**Lines.** The side lines and the back line. A shot's first bounce must land on or inside them.

## M

**Mode.** One way to play, picked from the Mode menu: Classic, Lava floor, Two balls or Wall-tennis. Every mode other than Classic is a variant.

**Mount point.** The `variants` list in `src/main.js`, where modes are switched on.

## N

**Notice.** The line at the top of the page, the README, `AGENTS.md` and `src/main.js` that says what Brick CityBall is. It stays.

## O

**`onKey`.** An optional function on a variant, called on every key press with the event and `{ dispatch, restart, getState }`.

**`onReset`.** A plugin hook called when a game starts or is reset. It returns the starting state.

**Out.** A point lost because a shot's first bounce landed outside the lines, or it hit the wall outside its edges or above its top.

## P

**Phase.** Where a game is: `serve` (waiting for a serve), `rally`, `point` (the pause after a point) or `over`.

**Pill.** The shape players are drawn from: a body with rounded ends, and thick lines with round ends for arms and legs.

**Plugin.** An object with a `name` and some hooks that changes how the engine behaves without editing it.

**`POWER`.** In `src/main.js`: the power of every swing you make.

**`project`.** The function in `src/draw.js` that turns a point in the world into a spot on the canvas. It is all the 3D there is.

## R

**Rally.** The play between a serve and the end of the point.

**Reach.** How close the ball must be to a player, across, in depth and in height, for them to hit it.

**Run-off.** The strip around the court that players may run into but the ball's first bounce may not land in.

## S

**Seed.** A number the bots' random choices come from. The same seed gives the same game.

**Serve.** Starting a rally by hitting the ball at the wall. The winner of the last point serves.

**Starter.** What Brick CityBall is: a small model that does a few things properly, not the same model more advanced games use, but a starter kit that gets you on your way.

**State.** Everything about a game at one moment: the ball, the players, the score, the phase and the plugins' data.

**`stepsFor`.** The function in `src/controls.js` that works out how many fixed steps a frame needs.

**Swing.** Trying to hit the ball. It hits only on your turn, after the wall, and within reach.

## T

**Template.** The kit is a GitHub template: "Use this template" gives you your own copy with its own history.

**Tick.** One fixed step of game time: players move, the ball moves and the rules are checked.

**Two balls.** A mode with a second ball bouncing around every rally. Touching it costs you the point.

**Two bounces.** A point lost because the ball bounced twice before the player due hit it, or twice before the wall.

## V

**Variant.** The code's name for a mode other than Classic: a plain object with a `name`, its `plugins`, and an optional `draw` and `onKey`. Kept in `variants/`.

**View.** The canvas size in device pixels, `{ width, height }`, passed to every drawing function.

**Vite.** The tool that runs the dev server and builds the site.

**Volley.** Hitting the ball in the air. In Wall-tennis, a volley after the wall loses the point.

## W

**Wall.** The brick wall at the far end of the court, at `y = 0`. Every shot must reach it.

**`wallSinceHit`.** Whether the ball has touched the wall since the last hit. Nobody can hit until it has.

**Wall-tennis.** A mode with no volleys: after the wall, the ball must bounce once before it is hit.
