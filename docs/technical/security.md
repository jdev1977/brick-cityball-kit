# Security

**Audience:** developers hosting or extending their own copy of the Brick CityBall kit.

**Summary:** Your game is a static page that runs entirely in the player's browser. It has no accounts, no sign-in, no server, no cookies and no storage, and it makes no network requests of its own after the page loads. That leaves a small surface: the code and dependencies you ship, the host that serves them, and anything you add later. This page sets out what the game does and does not do with data, the limits worth knowing, and how to keep the dependencies current.

**Date:** 2026-11-29

## Contents

- [Authentication and permissions](#authentication-and-permissions)
- [Data](#data)
- [What runs where](#what-runs-where)
- [Dependencies](#dependencies)
- [The dev server](#the-dev-server)
- [Hosting](#hosting)
- [Known limits](#known-limits)
- [When you add features](#when-you-add-features)

## Authentication and permissions

There are none. Anyone who can open the page can play; there are no users, roles, sessions or tokens.

## Data

| Question | Answer |
|----------|--------|
| What does the game collect? | Nothing. Key presses and taps are read only to move your player and are not recorded. |
| What does it store? | Nothing. No cookies, `localStorage`, IndexedDB or files. The game state lives in memory and is gone on reload. |
| What does it send? | Nothing. After the page and its script have loaded, the game makes no network requests. |
| What does it receive? | Only the files of the page itself, from your host. |

## What runs where

- **In the player's browser:** `index.html`, your code in `src/` and `variants/`, and the `brick-cityball` engine, bundled into one script by the build.
- **On your machine only:** Vite and its dependencies, for the dev server and the build. None of them ships in `dist/`.
- **Nowhere:** there is no server-side code.

## Dependencies

The game ships one third-party package to players, `brick-cityball`, and uses one more, Vite, to build. `package-lock.json` pins every version, so `npm install` gives the same code on every machine.

To keep them current:

1. Run `npm audit` from time to time, and before each deploy.
2. Run `npm outdated` to see newer versions.
3. Update with `npm update`, then run `npm test` and play a game before deploying. For the engine, follow the [runbook](../ops/runbook.md).
4. Commit `package-lock.json` with every change, so your host builds what you tested.

Advisories against Vite usually concern the dev server rather than the built site, since Vite is not part of what players download.

## The dev server

`npm run dev` listens on your own machine only (`localhost`) by default. `npm run dev -- --host` makes it reachable from other devices on your network, which is handy for testing on a phone; use it only on a network you trust, and stop it when you are done. The dev server is for building, never for hosting players.

## Hosting

- Serve the site over HTTPS; every common static host does by default.
- You may add security headers at your host, such as a Content-Security-Policy. The built page loads only its own script from your own domain and has its CSS inline in a `<style>` tag, so a policy must allow inline styles (`style-src 'self' 'unsafe-inline'`) or the page loses its layout. The built `index.html` has no inline scripts. The kit ships no policy; if you add one, check it with `npm run preview` and the browser console before deploying.

## Known limits

- **Everything is visible.** Players can read and change the game's code in their browser. Do not put secrets, keys or anything private in `src/`, `variants/` or `index.html`; whatever is there is public once hosted.
- **Scores can be changed.** The score lives in the browser, so a player can change it. That does not matter for a local game, but a leaderboard built on it could not trust what the page sends.
- **No input validation is needed today** because the game takes no text input. If you add any, treat it as untrusted.

## When you add features

The kit's way is to build each new part yourself, in plain JavaScript (see [AGENTS.md](../../AGENTS.md)). A few things change the picture above:

- **Online play, leaderboards or saving to a server** bring a server, data in transit and stored data: you then need to think about sign-in, validating what clients send, and what you store.
- **Saving in the browser** (for example a best score in `localStorage`) is data on the player's device; say so if you add it.
- **Any new dependency** you choose to add ships to players if your code imports it; check its licence and audit it like the others.
