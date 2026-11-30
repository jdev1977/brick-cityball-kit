/**
 * Controls and timing, kept apart from the page so they can be tested.
 *
 * Keys held down are kept in a Set (the touch buttons add to the same Set),
 * and turned into a direction for the player and an aim for a swing.
 */

/** One game step: the engine runs at 60 steps a second. */
export const STEP_MS = 1000 / 60;
/** The most steps one animation frame may run, so a hidden tab does not fast-forward when it comes back. */
export const MAX_STEPS = 5;

const LEFT = ["ArrowLeft", "a", "A"];
const RIGHT = ["ArrowRight", "d", "D"];
const UP = ["ArrowUp", "w", "W"];
const DOWN = ["ArrowDown", "s", "S"];
const held = (keys, names) => names.some((n) => keys.has(n));

/** Which way the keys held down move the player. Up moves toward the wall. Opposite keys cancel. */
export function keyToIntent(keys) {
  const dx = (held(keys, RIGHT) ? 1 : 0) - (held(keys, LEFT) ? 1 : 0);
  const dy = (held(keys, DOWN) ? 1 : 0) - (held(keys, UP) ? 1 : 0);
  return { dx, dy };
}

/** A swing, aimed the way the player is leaning (left, straight or right). */
export function swingAction(player, keys, power) {
  return { type: "swing", payload: { player, aim: keyToIntent(keys).dx, power } };
}

/** How many fixed steps to run for the time that has passed, and the time left over for next frame. */
export function stepsFor(elapsedMs, carryMs) {
  const total = elapsedMs + carryMs;
  const steps = Math.floor(total / STEP_MS);
  if (steps > MAX_STEPS) return { steps: MAX_STEPS, carryMs: 0 };
  return { steps, carryMs: total - steps * STEP_MS };
}
