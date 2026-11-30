/**
 * This is Brick CityBall, a simplified model written for people building their own product. It is not the same model more advanced games use, but it is a starter kit that gets you on your way.
 *
 * Untitled Brick CityBall project: a small 3D wall-ball game on
 * brick-cityball, drawn in plain JavaScript. Rename it, restyle it, and add
 * your own rules as variants (see variants/README.md).
 */
/* global document, window, requestAnimationFrame */
import { createGame } from "brick-cityball";
import { keyToIntent, stepsFor, swingAction } from "./controls.js";
import { drawScene } from "./draw.js";
import { feel } from "./feel.js";
import { lavaFloor } from "../variants/lava-floor.js";
import { twoBalls } from "../variants/two-balls.js";
import { wallTennis } from "../variants/wall-tennis.js";

/*
 * The mount point for variants. A variant is a plain object:
 *
 *   name     a short name, shown in the Mode menu
 *   plugins  plugins that change the rules (optional)
 *   draw     draw(ctx, state, camera, view): draw extra things on the court (optional)
 *   onKey    onKey(event, controls): called on every key press (optional)
 *
 * controls is { dispatch, restart, getState }. To add a variant, import it
 * above and add it to this list. Nothing else in this file needs to change.
 */
const variants = [lavaFloor, twoBalls, wallTennis];

const YOU = "you";
/** Every swing's power. A power control is a good first variant to build. */
const POWER = 0.8;

const canvas = document.getElementById("court");
const ctx = canvas.getContext("2d");
const modeMenu = document.getElementById("mode");
const keys = new Set();

let variant = null;
let game;
/** The direction last sent to the game; a new game starts standing still. */
let moving = { dx: 0, dy: 0 };

function newGame() {
  moving = { dx: 0, dy: 0 };
  game = createGame({
    players: [
      { id: YOU, name: "You" },
      { id: "gus", name: "Gus", bot: "gus" },
    ],
    // The feel plugin (lighter gravity, higher bounces) comes first, in every mode.
    plugins: [feel, ...(variant?.plugins ?? [])],
  });
}

const controls = {
  dispatch: (action) => game.dispatch(action),
  restart: () => newGame(),
  getState: () => game.getState(),
};

/** Space: serve when it is your serve, otherwise swing. */
function act() {
  const s = game.getState();
  if (s.phase === "serve" && s.server === YOU) game.dispatch({ type: "serve", payload: { player: YOU } });
  else if (s.phase === "rally") game.dispatch(swingAction(YOU, keys, POWER));
}

// The Mode menu: Classic, then every variant.
for (const [i, v] of [{ name: "Classic" }, ...variants].entries()) modeMenu.append(new Option(v.name, String(i)));
modeMenu.addEventListener("change", () => {
  variant = Number(modeMenu.value) === 0 ? null : variants[Number(modeMenu.value) - 1];
  newGame();
  modeMenu.blur();
});
document.getElementById("restart").addEventListener("click", () => newGame());

// Keyboard. Game keys never reach the Mode menu, so it cannot change mode mid-rally.
const GAME_KEYS = new Set([" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);
window.addEventListener("keydown", (event) => {
  if (event.target === modeMenu && GAME_KEYS.has(event.key)) {
    event.preventDefault();
    modeMenu.blur();
  }
  if (event.key === " ") {
    event.preventDefault();
    if (!event.repeat) act();
  } else if (event.key === "r" || event.key === "R") newGame();
  else keys.add(event.key);
  variant?.onKey?.(event, controls);
});
window.addEventListener("keyup", (event) => keys.delete(event.key));
window.addEventListener("blur", () => keys.clear());

// Touch: the pad buttons hold a key down; Swing acts.
for (const button of document.querySelectorAll("[data-key]")) {
  const key = button.dataset.key;
  button.addEventListener("pointerdown", (e) => (e.preventDefault(), keys.add(key)));
  for (const end of ["pointerup", "pointerleave", "pointercancel"]) button.addEventListener(end, () => keys.delete(key));
}
document.getElementById("swing").addEventListener("pointerdown", (e) => (e.preventDefault(), act()));

// The loop: fixed steps for the game, one drawing per frame.
let last = null;
let carry = 0;
function frame(time) {
  if (last !== null) {
    const r = stepsFor(time - last, carry);
    carry = r.carryMs;
    const intent = keyToIntent(keys);
    if (intent.dx !== moving.dx || intent.dy !== moving.dy) {
      moving = intent;
      game.dispatch({ type: "move", payload: { player: YOU, ...intent } });
    }
    for (let i = 0; i < r.steps; i++) game.dispatch({ type: "tick" });
  }
  last = time;
  const ratio = window.devicePixelRatio || 1;
  const width = Math.round(canvas.clientWidth * ratio);
  const height = Math.round(canvas.clientHeight * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const view = { width, height };
  const state = game.getState();
  drawScene(ctx, state, view, (c, camera) => variant?.draw?.(c, state, camera, view));
  requestAnimationFrame(frame);
}

newGame();
requestAnimationFrame(frame);
