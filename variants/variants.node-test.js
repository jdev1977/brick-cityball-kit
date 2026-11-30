// Tests for the three variants. Run them with: npm test
// Hooks are pure functions, so they are tested on hand-made states.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createGame } from "brick-cityball";
import { lavaFloor } from "./lava-floor.js";
import { twoBalls } from "./two-balls.js";
import { wallTennis } from "./wall-tennis.js";

const tick = { type: "tick" };
/** A rally where "you" just hit, so Gus is due, with the given changes. */
function rally(changes = {}) {
  const s = createGame({ players: [{ id: "you", name: "You" }, { id: "gus", name: "Gus" }] }).getState();
  return { ...s, phase: "rally", due: "gus", wallSinceHit: false, floorBounces: 0, ...changes };
}

test("lava floor: a bounce in the lava gives the point to the player due", () => {
  const [plugin] = lavaFloor.plugins;
  const s = plugin.afterAction(rally({ ball: { x: 6, y: 6, z: 0, vx: 0, vy: 0, vz: 4 } }), tick);
  assert.deepEqual(s.lastPoint, { winner: "gus", reason: "lava" });
  assert.equal(s.score.gus, 1);
  assert.equal(s.phase, "point");
});

test("lava floor: a bounce outside the lava changes nothing", () => {
  const [plugin] = lavaFloor.plugins;
  const before = rally({ ball: { x: 6, y: 14, z: 0, vx: 0, vy: 0, vz: 4 } });
  assert.equal(plugin.afterAction(before, tick), before);
});

test("two balls: the second ball moves every tick", () => {
  const [plugin] = twoBalls.plugins;
  const start = plugin.onReset(rally());
  const next = plugin.afterAction(start, tick);
  assert.notDeepEqual(next.ext["two-balls"], start.ext["two-balls"]);
});

test("two balls: a player within reach of the second ball loses the point", () => {
  const [plugin] = twoBalls.plugins;
  const s = plugin.onReset(rally());
  const you = s.players[0];
  const touching = { ...s, ext: { ...s.ext, "two-balls": { x: you.x, y: you.y, z: 1, vx: 0, vy: 0, vz: 0 } } };
  const after = plugin.afterAction(touching, tick);
  assert.deepEqual(after.lastPoint, { winner: "gus", reason: "second ball" });
});

test("wall-tennis: a volley (no bounce since the wall) gives the point to the other player", () => {
  const [plugin] = wallTennis.plugins;
  const s = rally({ wallSinceHit: true, floorBounces: 0, ball: { x: 8, y: 12, z: 1, vx: 0, vy: 0, vz: 0 } });
  const swing = { type: "swing", payload: { player: "gus", aim: 0, power: 1 } };
  const rewritten = plugin.beforeAction(s, swing);
  assert.equal(rewritten.type, "wall-tennis/volley");
  assert.deepEqual(plugin.afterAction(s, rewritten).lastPoint, { winner: "you", reason: "volley" });
});

test("wall-tennis: a swing after one bounce is a normal hit", () => {
  const [plugin] = wallTennis.plugins;
  const s = rally({ wallSinceHit: true, floorBounces: 1, ball: { x: 8, y: 12, z: 1, vx: 0, vy: 0, vz: 0 } });
  const swing = { type: "swing", payload: { player: "gus", aim: 0, power: 1 } };
  assert.equal(plugin.beforeAction(s, swing), swing);
});

// --- From the final review ---
import { applyAction } from "brick-cityball";
import { feel } from "../src/feel.js";

/** Run ticks through the engine, then the given plugins' afterAction, the way the game does. */
function runTicks(state, plugins, ticks) {
  let s = state;
  for (let i = 0; i < ticks && s.phase === "rally"; i++) {
    s = applyAction(s, { type: "tick" });
    for (const p of plugins) if (p.afterAction) s = p.afterAction(s, { type: "tick" });
  }
  return s;
}

test("lava floor: a real swing from deep in the court can land in the lava", () => {
  const [plugin] = lavaFloor.plugins;
  const base = rally();
  let s = { ...base, due: "you", wallSinceHit: true, floorBounces: 1, players: [{ ...base.players[0], x: 6, y: 14 }, base.players[1]], ball: { x: 6, y: 14, z: 0.5, vx: 0, vy: 0, vz: 0 } };
  s = applyAction(s, { type: "swing", payload: { player: "you", aim: 0, power: 0.8 } });
  const after = runTicks(s, [feel, plugin], 600);
  assert.deepEqual(after.lastPoint, { winner: "gus", reason: "lava" });
});

test("lava floor: in a game between the bots, some points end in the lava", () => {
  const g = createGame({ players: [{ id: "gus", name: "Gus", bot: "gus" }, { id: "lefty", name: "Lefty", bot: "lefty" }], plugins: [feel, ...lavaFloor.plugins] });
  let lava = 0;
  for (let i = 0; i < 100_000; i++) {
    const before = g.getState().lastPoint;
    g.dispatch(tick);
    const now = g.getState();
    if (now.lastPoint !== before && now.lastPoint?.reason === "lava") lava++;
    if (now.phase === "over") g.reset();
  }
  assert.ok(lava > 0);
});

test("two balls: after a point, the next rally does not score at once against a player who has not moved", () => {
  const [plugin] = twoBalls.plugins;
  let s = plugin.onReset(rally());
  const you = s.players[0];
  s = { ...s, phase: "serve", server: "gus", ext: { ...s.ext, "two-balls": { x: you.x, y: you.y, z: 1, vx: 0, vy: 0, vz: 0 } } };
  const serve = { type: "serve", payload: { player: "gus" } };
  s = plugin.afterAction(applyAction(s, serve), serve);
  const after = runTicks(s, [plugin], 20);
  assert.notEqual(after.lastPoint?.reason, "second ball");
});

test("wall-tennis: a bot waits for the bounce instead of volleying", () => {
  const [plugin] = wallTennis.plugins;
  const base = rally({ wallSinceHit: true, floorBounces: 0, ball: { x: 8, y: 12, z: 1, vx: 0, vy: 0, vz: 0 } });
  const s = { ...base, players: [base.players[0], { ...base.players[1], bot: "gus" }] };
  assert.equal(plugin.beforeAction(s, { type: "swing", payload: { player: "gus", aim: 0, power: 1 } }), null);
});

test("wall-tennis: between the bots, points are not all volleys", () => {
  const g = createGame({ players: [{ id: "gus", name: "Gus", bot: "gus" }, { id: "lefty", name: "Lefty", bot: "lefty" }], plugins: [feel, ...wallTennis.plugins] });
  const reasons = new Set();
  for (let i = 0; i < 100_000; i++) {
    g.dispatch(tick);
    if (g.getState().lastPoint) reasons.add(g.getState().lastPoint.reason);
    if (g.getState().phase === "over") g.reset();
  }
  assert.ok([...reasons].some((r) => r !== "volley"), [...reasons].join(","));
});
