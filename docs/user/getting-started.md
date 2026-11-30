# Getting started

**Audience:** anyone who has just made their own copy of the Brick CityBall kit, with or without much JavaScript behind them.

**Summary:** In about ten minutes you will have your game running on your own machine, play a point against Gus, and make your first change: giving your game its own name and colours, then making every swing harder. Each step says what you should see, so you know it worked. If you would rather not install anything, the README's "Open in StackBlitz" button runs the same game in your browser, and every step after the install works there too.

**Date:** 2026-11-29

## Contents

- [Before you start](#before-you-start)
- [1. Install and run it](#1-install-and-run-it)
- [2. Play a point](#2-play-a-point)
- [3. Run the tests](#3-run-the-tests)
- [4. Make it yours: name and colours](#4-make-it-yours-name-and-colours)
- [5. Your first rule change: a harder swing](#5-your-first-rule-change-a-harder-swing)
- [Where next](#where-next)

## Before you start

You need:

- **Node 20.19 or newer** (or 22.12 or newer on the 22 line). Check with `node --version`.
- **Your copy** of the kit on your machine: on GitHub, "Use this template", then clone your new repository.
- A code editor and a browser.

## 1. Install and run it

In a terminal, in your copy's folder:

```sh
npm install
npm run dev
```

**What to expect:** `npm install` takes a few seconds and adds a `node_modules/` folder. `npm run dev` prints a local address, usually `http://localhost:5173/`.

**Check it worked:** open that address. You should see a pale page with a one-line notice at the top, a header reading "Untitled project" with a Mode menu and a Restart button, and below it a 3D court: a red brick wall at the far end, a light floor with white lines, "You" in dark blue and "Gus" in purple, and "You 0   Gus 0" in the top-left. Along the bottom: "Your serve: press Space."

If you see a blank page or an error instead, see [troubleshooting](troubleshooting.md).

## 2. Play a point

1. Press **Space** to serve. The ball flies at the wall.
2. Gus chases it and hits it back.
3. Move with the **arrow keys** or **W A S D**. Up goes toward the wall.
4. When the ball has come off the wall and is near you, press **Space** to swing. Hold Left or Right as you swing to aim that way.

There are two rules: hit the ball before it bounces twice, and keep it inside the lines. A bounce before the wall is fine.

**Check it worked:** when the point ends you see a message such as "Point to You (two bounces)." and the score changes. Press **R** at any time for a new game.

On a phone or tablet, a pad of arrows and a **Swing** button appear under the court instead.

## 3. Run the tests

Stop the dev server (Ctrl+C) or open a second terminal, then:

```sh
npm test
```

**Check it worked:** the output ends with a summary where `fail` is `0`. These are the tests for the controls, the drawing, the feel of the ball and the three modes.

## 4. Make it yours: name and colours

The name and colours the kit ships with are placeholders.

1. Open `index.html`. Change the `<title>` ("Untitled Brick CityBall project") and the `<h1>` ("Untitled project") to your game's name, for example "My Wall Game".
2. In the same file, change the colours in `:root`, for example `--accent: #c2410c;` for orange buttons.
3. Open `src/draw.js` and change the `COLOURS` object near the top, for example `wall: "#3b5b8c"` for a blue wall, and `ball: "#f4c430"`. If you change the page background `--bg`, change `sky` to match.
4. Save. With `npm run dev` running, the page reloads by itself.

**Check it worked:** the tab title, the header and the court show your name and colours.

Leave the notice line at the top of the page as it is; [AGENTS.md](../../AGENTS.md) explains why it stays.

## 5. Your first rule change: a harder swing

Every swing you make has the same power, set by one line in `src/main.js`:

```js
const POWER = 0.8;
```

1. Change it to `1` (the most the engine allows) and save.
2. Play a point.

**Check it worked:** your shots hit the wall harder and come back further, so Gus has to run further to reach them.

That is a change of a number. The next step up is a change of a rule, made as a mode. A good first one is a power control: hold Space longer to hit harder. The [user guide](user-guide.md#make-a-mode) walks through making a mode.

## Where next

- [User guide](user-guide.md): every feature, organised by what you want to do.
- [variants/README.md](../../variants/README.md): how modes work, and ideas to build next.
- [FAQ](faq.md) and [troubleshooting](troubleshooting.md).
- [Architecture](../technical/architecture.md), if you want to see how it all fits before changing more.
