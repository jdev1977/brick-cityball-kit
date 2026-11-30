/**
 * The feel of the ball: lighter gravity and higher bounces than the engine's
 * own numbers, so there is more time to get under it. A plugin like any
 * variant: it adjusts the ball after each step through the public hooks and
 * never edits the engine. Change these two numbers to tune the game.
 */
import { DT, FLOOR_KEEP, GRAVITY } from "brick-cityball";

/** Share of the engine's gravity the ball feels. */
export const GRAVITY_SCALE = 0.6;
/** Share of its upward speed the ball keeps on a floor bounce (the engine keeps FLOOR_KEEP). */
export const BOUNCE_KEEP = 0.75;

/** @type {import("brick-cityball").Plugin} */
export const feel = {
  name: "feel",
  afterAction(state, action) {
    if (action.type !== "tick" || state.phase !== "rally") return state;
    let { vz } = state.ball;
    // A ball on the floor with upward speed has just bounced: give it the higher bounce.
    if (state.ball.z === 0 && vz > 0) vz = (vz / FLOOR_KEEP) * BOUNCE_KEEP;
    // The engine took off a full step of gravity; give back the share we do not want.
    vz += GRAVITY * (1 - GRAVITY_SCALE) * DT;
    return { ...state, ball: { ...state.ball, vz } };
  },
};
