/**
 * Lava floor: a band of lava across the middle of the court. A bounce in it
 * loses the point for whoever hit the ball there.
 */
import { project } from "../src/draw.js";
import { awardPoint } from "./award.js";

/**
 * The lava band, in bricks from the wall. Placed where shots really land
 * after the wall: hits from deep in the court, and one of the bots' usual
 * spots. (Checked by measuring landings, with the kit's lighter ball.)
 */
export const LAVA = { from: 5, to: 7 };

const inLava = (ball, court) => ball.y >= LAVA.from && ball.y <= LAVA.to && ball.x >= 0 && ball.x <= court.width;

/** @type {import("brick-cityball").Plugin} */
const plugin = {
  name: "lava-floor",
  afterAction(state, action) {
    // A ball sitting on the floor with upward speed has just bounced.
    if (action.type !== "tick" || state.phase !== "rally" || state.ball.z !== 0 || state.ball.vz <= 0) return state;
    if (!inLava(state.ball, state.court)) return state;
    return awardPoint(state, state.due, "lava");
  },
};

export const lavaFloor = {
  name: "Lava floor",
  plugins: [plugin],
  draw(ctx, state, camera, view) {
    const p = (x, y) => project({ x, y, z: 0 }, camera, view);
    const corners = [p(0, LAVA.from), p(state.court.width, LAVA.from), p(state.court.width, LAVA.to), p(0, LAVA.to)];
    if (corners.some((c) => c === null)) return;
    ctx.beginPath();
    ctx.moveTo(corners[0].x, corners[0].y);
    for (const c of corners.slice(1)) ctx.lineTo(c.x, c.y);
    ctx.closePath();
    ctx.fillStyle = "rgba(255, 120, 20, 0.55)";
    ctx.fill();
  },
};
