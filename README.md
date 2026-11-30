# Brick CityBall kit

This is Brick CityBall, a simplified model written for people building their own product. It is not the same model more advanced games use, but it is a starter kit that gets you on your way.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/banner-dark.svg">
  <img src="docs/images/banner-light.svg" alt="Brick CityBall kit: a 3D wall-ball game in plain JavaScript, ready to make your own.">
</picture>

**Brick CityBall kit is a small 3D wall-ball game in plain JavaScript that you
can copy and make your own: one wall, one ball, two rules, and a bot called
Gus to play against.** It is built on the
[brick-cityball](https://www.npmjs.com/package/brick-cityball) engine, draws
its 3D court with nothing but a canvas, and runs on the first try. Published
by Jason Carter.

<!-- Your voice goes here, after the notice. Real stories only. -->

![The Brick CityBall kit in play: a red brick wall at the far end of a pale court, the player "You" in dark blue and Gus in purple, the teal ball in the air near the wall, and the score "You 0 Gus 0" in the corner.](docs/images/screenshot-classic.png)

## Start in one click

Copy the kit and play it in your browser, or put it online, in one step.

[![Use this template](https://img.shields.io/badge/Use_this-template-2ea44f)](https://github.com/jdev1977/brick-cityball-kit/generate)
[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/jdev1977/brick-cityball-kit)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fjdev1977%2Fbrick-cityball-kit)
[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https%3A%2F%2Fgithub.com%2Fjdev1977%2Fbrick-cityball-kit)

Or on your own machine: `npm install`, then `npm run dev`, and open the
address it prints.

## Play

The game is you against Gus, first to 11. The rules are two: the ball must
not bounce twice, and it must stay inside the lines.

| Keyboard | Touch | Does |
|----------|-------|------|
| Arrows or WASD | the pad | Move. Up goes toward the wall. |
| Space | Swing | Serve when it is your serve; otherwise swing. Lean left or right to aim. |
| R | Restart | Start a new game. |

## Modes

Every mode is a variant, a few dozen lines built on the engine's plugin hooks.
Pick one from the Mode menu; each starts a new game.

- **Classic**: the two rules and nothing else.
- **Lava floor**: a band of lava across the court. A bounce in it loses the
  point for whoever hit it there.
- **Two balls**: a second ball bounces around every rally. Touching it costs
  you the point.
- **Wall-tennis**: no volleys. After the wall, let it bounce once.

![Lava floor mode: an orange band of lava across the court between the wall and the player.](docs/images/screenshot-lava.png)

## Make it yours

Brick CityBall keeps its model small: it does a few things, and does them
properly. Everything else is yours to invent.

- **Name, colours and art.** The kit ships with a placeholder name and a
  placeholder palette in `index.html`. Replace them with your own.
- **New rules and modes.** Add them as variants; `variants/` has three
  working ones and a list of ideas to try next.
- **How it is drawn.** `src/draw.js` draws the 3D court with nothing but a
  canvas: one `project` function turns a point in the world into a spot on
  the screen. Read it first; it is short.
- **Tests.** `npm test` runs the tests under `variants/` and `src/`, with no
  extra setup.

<details>
<summary><strong>Working with a coding agent</strong></summary>

`AGENTS.md` tells your agent how to extend the kit: build each part yourself
in plain JavaScript, one understood step at a time. `CLAUDE.md`, `GEMINI.md`,
`.github/copilot-instructions.md` and `.cursor/rules/agents.mdc` point other
agents at the same file.

`loops/variant-advancement.md` is a ready-made builder-and-critic loop for
growing one variant. Your agent offers it only when you ask for
improvements, asks first because it runs on your own usage, and stops after
3 rounds or your budget. Its rubric rewards fun, novelty, working on the
first try and ideas that are your own. It is a suggestion, not a hidden rule.
Want something else? Say so; your agent will do what you ask.

</details>

<details>
<summary><strong>Run it on your machine</strong></summary>

```sh
npm install
npm run dev      # the game, with live reload
npm test         # the tests
npm run build    # a production build in dist/
```

Edit `src/main.js` and the page reloads. Needs Node 22.12 or newer.

</details>

## FAQ

**What is Brick CityBall?**
A small, deterministic wall-ball game engine with plugin hooks
([brick-cityball](https://www.npmjs.com/package/brick-cityball) on npm), and
this kit: a playable 3D game built on it, for people making a game of their
own.

**Do I need a game engine or a 3D library?**
No. The kit draws its 3D court with a plain HTML canvas and one projection
function, and the engine package handles the ball, the rules and the bots.
The only other dependency is Vite, to run and build it.

**Can I use it to make my own game?**
Yes. It is MIT licensed. Give your game its own name, art and sound, and
take it anywhere: new modes, new rules, new characters.

**How do I add a mode?**
Copy one of the variants in `variants/`, change its hooks, and add it to the
`variants` list in `src/main.js`. It appears in the Mode menu straight away.

**Does it work on phones?**
Yes. On a touch screen it shows a movement pad and a Swing button, and the
court fits portrait and landscape.

## Licence

MIT. See `LICENSE`.
