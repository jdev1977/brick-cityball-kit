# Maintenance runbook

**Audience:** whoever looks after a copy of the Brick CityBall kit: you, for your own game, and, in the short section marked as such, the maintainers of the upstream template repo.

**Summary:** Your game is a static site with no server, so there is nothing to start, stop, scale or migrate in production. The routine jobs are: running it locally, updating the `brick-cityball` engine and Vite, clearing Vite's cache, rebuilding and redeploying, and refreshing the README's screenshots after the look changes. Each is a short step-by-step procedure below. Monitoring and incident response are not covered because a static page has neither; see [docs/README.md](../README.md).

**Date:** 2026-11-29

## Contents

- [Start and stop locally](#start-and-stop-locally)
- [Update the engine](#update-the-engine)
- [Update Vite](#update-vite)
- [Clear caches](#clear-caches)
- [Rebuild and redeploy](#rebuild-and-redeploy)
- [Refresh the screenshots](#refresh-the-screenshots)
- [Upstream template repo only](#upstream-template-repo-only)

## Start and stop locally

1. Start: `npm run dev`, then open the address it prints.
2. Stop: Ctrl+C in that terminal.
3. Check a build: `npm run build`, then `npm run preview`; stop it with Ctrl+C.

There is no production process to start or stop: the host serves files. To take the site down, remove or pause it in your host's dashboard.

## Update the engine

The engine is a 0.x package, and `package.json` asks for `^0.1.2`, which accepts 0.1.x releases from 0.1.2 on. A 0.2 release may change behaviour, so it is a deliberate step.

1. See what is available:

   ```sh
   npm outdated brick-cityball
   ```

2. **A 0.1.x update** (shown under "Wanted"):

   ```sh
   npm update brick-cityball
   ```

3. **A newer minor version** (shown only under "Latest"): read the package's README and release notes on npm first, then:

   ```sh
   npm install brick-cityball@latest
   ```

4. Run `npm test`. The tests that drive real ticks (the lava, the feel plugin's full game, Wall-tennis between the bots) are the ones most likely to notice a change in the engine's behaviour.
5. Run `npm run dev` and play a point in every mode, then check Restart.
6. If something no longer works, check the names your code imports from the engine (listed in [integrations.md](../technical/integrations.md#the-api-your-game-uses)) against the new version's exports.
7. Commit `package.json` and `package-lock.json` together.

To go back: `git checkout -- package.json package-lock.json`, then `npm install`.

Never fix an engine problem by editing `node_modules/brick-cityball`; change behaviour through a plugin, as [AGENTS.md](../../AGENTS.md) describes.

## Update Vite

1. `npm outdated vite`.
2. Within the same major version: `npm update vite`.
3. A new major version: read its migration notes first, check its Node requirement against yours, then `npm install vite@latest --save-dev`.
4. Run `npm run dev`, `npm run build` and `npm run preview`, and check the page works in each.
5. Commit `package.json` and `package-lock.json`.

## Clear caches

If the dev server shows old code or odd import errors after an update:

1. Stop the dev server.
2. Delete Vite's cache: the `node_modules/.vite` folder.
3. Start it again with `npm run dev`.

If that does not help, delete `node_modules/` and run `npm install` again. In the browser, a hard reload (Ctrl+Shift+R, or Cmd+Shift+R) skips its cache.

## Rebuild and redeploy

1. `npm test`.
2. `npm run build`.
3. Git-connected host: push to the branch it deploys from. Other host: upload the contents of `dist/`.
4. Run the checklist in the [deployment guide](../technical/deployment-guide.md#after-each-deploy-checklist).

## Refresh the screenshots

The README shows `docs/images/screenshot-classic.png` (Classic, in play) and `docs/images/screenshot-lava.png` (Lava floor), and the banner is `docs/images/banner-light.svg` and `banner-dark.svg`. When you change your game's look, replace them so the README shows your game, not the kit's placeholder.

1. `npm run dev`, and open the page in a desktop browser window of a landscape shape.
2. For the Classic shot, serve and wait until the ball is in the air near the wall, with both players and the score on screen.
3. Take the screenshot of the page (most browsers' developer tools can capture the visible page or a single element such as the canvas).
4. Pick Lava floor in the Mode menu, serve, and take the second shot with the lava band in view.
5. Save them over the old files with the same names, or change the paths in `README.md`.
6. Update the `alt` text in `README.md` so it describes what is now in each picture.
7. `docs/images/social-card.png` is the picture shown when your repository is shared. If you make a new one, keep the important parts away from the edges, and upload it in your repository's **Settings**, under **Social preview**.

Keep your own name and art in them, and make sure nothing in them looks like another product.

## Upstream template repo only

These notes are for the maintainers of the upstream template repo, not for your copy.

- Before publishing a change to the template, check every README button from an account that has never seen the repo, and publish any new engine version before the kit that needs it.
- When a new engine version is published, follow [Update the engine](#update-the-engine) here too, so new copies start on it.
