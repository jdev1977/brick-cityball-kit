// Tests for the feel plugin: lighter gravity and higher bounces. Run them with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { DT, FLOOR_KEEP, GRAVITY, createGame } from "brick-cityball";
import { BOUNCE_KEEP, GRAVITY_SCALE, feel } from "./feel.js";

function rally(ball) {
  const s = createGame().getState();
  return { ...s, phase: "rally", ball };
}

test("gravity pulls the ball down more gently than the engine's", () => {
  const after = feel.afterAction(rally({ x: 6, y: 9, z: 3, vx: 0, vy: 0, vz: -GRAVITY * DT }), { type: "tick" });
  assert.ok(Math.abs(after.ball.vz - -GRAVITY * GRAVITY_SCALE * DT) < 1e-9);
});

test("a bounce keeps BOUNCE_KEEP of the speed instead of the engine's FLOOR_KEEP", () => {
  const justBounced = rally({ x: 6, y: 9, z: 0, vx: 0, vy: 0, vz: 10 * FLOOR_KEEP });
  const after = feel.afterAction(justBounced, { type: "tick" });
  assert.ok(Math.abs(after.ball.vz - (10 * BOUNCE_KEEP + GRAVITY * (1 - GRAVITY_SCALE) * DT)) < 1e-9);
});

test("between points and before a serve the ball is left alone", () => {
  const s = { ...rally({ x: 6, y: 9, z: 3, vx: 0, vy: 0, vz: 0 }), phase: "serve" };
  assert.equal(feel.afterAction(s, { type: "tick" }), s);
});

test("a full game with the feel plugin still finishes", () => {
  const g = createGame({ players: [{ id: "gus", name: "Gus", bot: "gus" }, { id: "lefty", name: "Lefty", bot: "lefty" }], plugins: [feel] });
  for (let i = 0; i < 400_000 && g.getState().phase !== "over"; i++) g.dispatch({ type: "tick" });
  assert.equal(g.getState().phase, "over");
});
