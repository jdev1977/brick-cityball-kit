// Tests for the controls and the fixed-rate loop. Run them with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_STEPS, STEP_MS, keyToIntent, stepsFor, swingAction } from "./controls.js";

test("the arrow keys and WASD move the same way, and opposite keys cancel", () => {
  assert.deepEqual(keyToIntent(new Set(["ArrowLeft"])), { dx: -1, dy: 0 });
  assert.deepEqual(keyToIntent(new Set(["a"])), { dx: -1, dy: 0 });
  assert.deepEqual(keyToIntent(new Set(["ArrowUp", "d"])), { dx: 1, dy: -1 });
  assert.deepEqual(keyToIntent(new Set(["ArrowLeft", "ArrowRight", "w", "s"])), { dx: 0, dy: 0 });
});

test("a swing aims the way you are leaning", () => {
  assert.deepEqual(swingAction("you", new Set(["ArrowRight"]), 0.8), { type: "swing", payload: { player: "you", aim: 1, power: 0.8 } });
  assert.equal(swingAction("you", new Set(), 0.8).payload.aim, 0);
});

test("one frame at 60 a second is one step, with the rest carried over", () => {
  assert.deepEqual(stepsFor(STEP_MS, 0), { steps: 1, carryMs: 0 });
  const r = stepsFor(STEP_MS * 1.5, 0);
  assert.equal(r.steps, 1);
  assert.ok(Math.abs(r.carryMs - STEP_MS / 2) < 1e-9);
});

test("after a long pause (a hidden tab) it catches up at most MAX_STEPS and drops the rest", () => {
  assert.deepEqual(stepsFor(10_000, 0), { steps: MAX_STEPS, carryMs: 0 });
});
