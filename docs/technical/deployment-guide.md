# Deployment guide: building and hosting

**Audience:** developers putting their own copy of the Brick CityBall kit online.

**Summary:** Your game is a static site: `npm run build` turns it into a `dist/` folder of plain HTML, JavaScript and CSS that any static host can serve, with no server code, no database and no environment variables. This guide covers the build, the differences between running locally and hosting, the steps for the common hosts, how to roll back, and a checklist to run after each deploy.

**Date:** 2026-11-29

## Contents

- [The build](#the-build)
- [Local, preview and hosted](#local-preview-and-hosted)
- [Hosting with the one-click buttons](#hosting-with-the-one-click-buttons)
- [Hosting anywhere else](#hosting-anywhere-else)
- [Hosting in a sub-folder](#hosting-in-a-sub-folder)
- [Rolling back](#rolling-back)
- [After each deploy: checklist](#after-each-deploy-checklist)

## The build

```sh
npm install
npm test
npm run build
```

`npm run build` runs `vite build`. It reads `index.html`, follows its `<script type="module" src="/src/main.js">` through every import (your code, the modes and the `brick-cityball` engine), and writes:

- `dist/index.html`, with the script tag pointing at the built file;
- `dist/assets/`, the bundled, minified JavaScript (and any CSS) with content hashes in the file names, so a new build never serves a stale file from a cache.

`dist/` is in `.gitignore`: it is made fresh on every build, never committed.

The kit has no `vite.config.js`; Vite's defaults apply. Add one only if you need a setting such as `base` (below).

## Local, preview and hosted

| | `npm run dev` | `npm run preview` | Hosted |
|--|---------------|-------------------|--------|
| Serves | the source, unbundled | `dist/` | `dist/` |
| Reloads on save | yes | no | no |
| Address | `http://localhost:5173/` | `http://localhost:4173/` | your host's |
| Use it for | building your game | checking a build before hosting | players |

There are no environment-specific settings: the same build runs everywhere.

## Hosting with the one-click buttons

The kit's README has buttons for StackBlitz (runs it in the browser), Vercel and Netlify. Each one copies the repository and builds it. In your copy, point them at your own repository, or delete the ones you do not use; the comment under them in the README says so.

Whichever host you use, the settings are the same:

| Setting | Value |
|---------|-------|
| Build command | `npm run build` |
| Output (publish) folder | `dist` |
| Install command | `npm install` (the host's default) |
| Node version | 20.19 or newer, or 22.12 or newer |
| Environment variables | none |

Most hosts detect Vite and fill these in for you. Connect your repository, and every push to your main branch deploys.

## Hosting anywhere else

Any host that serves static files works:

1. Run `npm run build`.
2. Upload the contents of `dist/` (not the folder itself) to the host's web root.
3. Make sure `index.html` is served at the root address.

There are no routes to rewrite: the game is one page.

## Hosting in a sub-folder

By default the build expects to be served from the root of a domain (`https://example.com/`). If it is served from a sub-folder, such as a project site at `https://<you>.github.io/my-wall-game/`, the page loads but the script is looked for at the root, and the court stays blank.

Build with the sub-folder as the base:

```sh
npx vite build --base=/my-wall-game/
```

or add a `vite.config.js`:

```js
import { defineConfig } from "vite";

export default defineConfig({ base: "/my-wall-game/" });
```

## Rolling back

The site is just files, so rolling back is serving an older build:

- **Hosts with deploy history** (most git-connected hosts): pick the last good deploy in the host's dashboard and promote or restore it.
- **From git:** `git revert` the bad commit and push; the host rebuilds the earlier code. Or check out the last good commit, run `npm run build`, and upload `dist/`.
- **Manual uploads:** keep the previous `dist/` (for example as a dated zip) and upload it again.

If the problem came from an engine update, also put `package.json` and `package-lock.json` back to the earlier version (see the [runbook](../ops/runbook.md)).

## After each deploy: checklist

1. The page opens at the hosted address with no errors in the browser console.
2. The notice line, the header with your game's name, the Mode menu and Restart all show.
3. The court is drawn: wall, floor, lines, both players, the score `You 0   Gus 0`.
4. Space serves, and a point can be played to the end.
5. Each mode in the Mode menu starts a new game and plays.
6. R and the Restart button give a clean start.
7. On a phone (or the browser's device mode): the pad and Swing button show and work, in portrait and landscape.
8. The tab title is your game's name, not the placeholder.
9. A hard reload shows the new version (the file names in `dist/assets/` changed).
