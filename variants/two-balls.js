/**
 * Two balls: a second ball bounces around the court during every rally.
 * Touching it costs you the point. It is moved with the engine's own
 * stepBall, so it falls and bounces like the real one.
 */
import { DT, REACH, REACH_HEIGHT, stepBall } from "brick-cityball";
import { drawBall } from "../src/draw.js";
import { awardPoint, otherPlayer } from "./award.js";

const KEY = "two-balls";
/** Ticks after a serve in which the second ball cannot cost anyone a point. */
const GRACE_TICKS = 30;
const GRACE = `${KEY}-grace`;
const START = { x: 6, y: 4, z: 3, vx: 3, vy: 2, vz: 0 };
/** Upward speed the second ball gets when it has nearly stopped bouncing. */
const RELAUNCH = 9;

function move(ball, court) {
  let b = stepBall(ball, court, DT).ball;
  // Keep it on the court: bounce off the side lines and the back line.
  if (b.x < 0 || b.x > court.width) b = { ...b, x: Math.min(Math.max(b.x, 0), court.width), vx: -b.vx };
  if (b.y > court.depth) b = { ...b, y: court.depth, vy: -Math.abs(b.vy) };
  if (b.z === 0 && b.vz < 1) b = { ...b, vz: RELAUNCH };
  return b;
}

/** @type {import("brick-cityball").Plugin} */
const plugin = {
  name: KEY,
  onReset: (state) => ({ ...state, ext: { ...state.ext, [KEY]: START } }),
  afterAction(state, action) {
    // Every rally starts with the second ball back at its spot and a short grace,
    // so a player standing still between points does not lose the next one at once.
    if (action.type === "serve" && state.phase === "rally") return { ...state, ext: { ...state.ext, [KEY]: START, [GRACE]: GRACE_TICKS } };
    if (action.type !== "tick" || state.phase !== "rally") return state;
    const ball = move(state.ext[KEY] ?? START, state.court);
    const grace = state.ext[GRACE] ?? 0;
    const next = { ...state, ext: { ...state.ext, [KEY]: ball, [GRACE]: Math.max(0, grace - 1) } };
    if (grace > 0) return next;
    const touched = state.players.find((p) => Math.abs(p.x - ball.x) <= REACH && Math.abs(p.y - ball.y) <= REACH && ball.z <= REACH_HEIGHT);
    return touched ? awardPoint(next, otherPlayer(state, touched.id), "second ball") : next;
  },
};

export const twoBalls = {
  name: "Two balls",
  plugins: [plugin],
  draw(ctx, state, camera, view) {
    const ball = state.ext[KEY];
    if (ball) drawBall(ctx, ball, camera, view, "#e0a21b");
  },
};
