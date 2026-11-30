// Tests for the projection and drawing. Run them with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { createGame } from "brick-cityball";
import { cameraFor, drawScene, project } from "./draw.js";

const court = { width: 12, depth: 18, wallHeight: 10 };
const view = { width: 800, height: 450 };

test("the centre of the wall projects to the centre column", () => {
  const cam = cameraFor(court, view);
  const p = project({ x: 6, y: 0, z: 5 }, cam, view);
  assert.ok(p);
  assert.equal(p.x, view.width / 2);
});

test("a point further from the camera is closer to the horizon and smaller", () => {
  const cam = cameraFor(court, view);
  const near = project({ x: 6, y: 16, z: 0 }, cam, view);
  const far = project({ x: 6, y: 2, z: 0 }, cam, view);
  assert.ok(near && far);
  assert.ok(far.y < near.y);
  assert.ok(far.scale < near.scale);
});

test("a point at or behind the camera gives null instead of dividing by zero", () => {
  const cam = cameraFor(court, view);
  assert.equal(project({ x: 6, y: cam.y, z: 0 }, cam, view), null);
  assert.equal(project({ x: 6, y: cam.y + 5, z: 0 }, cam, view), null);
});

test("a canvas twice the size gives coordinates twice as large", () => {
  const big = { width: 1600, height: 900 };
  const a = project({ x: 3, y: 9, z: 1 }, cameraFor(court, view), view);
  const b = project({ x: 3, y: 9, z: 1 }, cameraFor(court, big), big);
  assert.ok(a && b);
  assert.ok(Math.abs(b.x - 2 * a.x) < 1e-9 && Math.abs(b.y - 2 * a.y) < 1e-9);
});

test("the whole court is on screen: back corners low, wall top high", () => {
  const cam = cameraFor(court, view);
  for (const corner of [{ x: 0, y: 18, z: 0 }, { x: 12, y: 18, z: 0 }, { x: 0, y: 0, z: 10 }, { x: 12, y: 0, z: 10 }]) {
    const p = project(corner, cam, view);
    assert.ok(p && p.x >= 0 && p.x <= view.width && p.y >= 0 && p.y <= view.height, JSON.stringify(corner));
  }
});

test("drawScene draws a game without throwing", () => {
  const calls = [];
  const ctx = new Proxy({}, { get: (_t, name) => (typeof name === "string" && name !== "then" ? (...a) => calls.push([name, a]) : undefined), set: () => true });
  drawScene(ctx, createGame().getState(), view);
  assert.ok(calls.length > 20);
});

test("players are drawn as pills: a rounded body, a head and a shadow, not stick lines", () => {
  const calls = [];
  const ctx = new Proxy({}, { get: (_t, name) => (typeof name === "string" && name !== "then" ? (...a) => calls.push(name) : undefined), set: () => true });
  drawScene(ctx, createGame().getState(), view);
  assert.equal(calls.filter((n) => n === "roundRect").length, 2);
  assert.ok(calls.filter((n) => n === "ellipse").length >= 3);
});

test("a player has a pill body, two pill arms and two pill legs", async () => {
  const { drawPlayer, cameraFor: cam } = await import("./draw.js");
  const calls = [];
  const ctx = new Proxy({}, { get: (_t, name) => (typeof name === "string" && name !== "then" ? (...a) => calls.push(name) : undefined), set: () => true });
  const player = { id: "you", name: "You", x: 4, y: 12, dx: 0, dy: 0, bot: null };
  drawPlayer(ctx, player, cam(court, view), view);
  assert.equal(calls.filter((n) => n === "roundRect").length, 1);
  assert.equal(calls.filter((n) => n === "stroke").length, 4);
});

test("the court and its run-off fit on a portrait phone and a short landscape canvas", () => {
  for (const v of [{ width: 375, height: 380 }, { width: 800, height: 84 }, { width: 800, height: 450 }]) {
    const cam = cameraFor(court, v);
    for (const corner of [{ x: -2, y: 20, z: 0 }, { x: 14, y: 20, z: 0 }, { x: 0, y: 0, z: 10 }, { x: 12, y: 0, z: 10 }]) {
      const p = project(corner, cam, v);
      assert.ok(p && p.x >= 0 && p.x <= v.width && p.y >= 0 && p.y <= v.height, `${v.width}x${v.height} ${JSON.stringify(corner)}`);
    }
  }
});

test("the scene is centred top to bottom, so no window size leaves a big empty band", () => {
  for (const v of [{ width: 831, height: 600 }, { width: 375, height: 380 }, { width: 800, height: 450 }, { width: 1600, height: 500 }]) {
    const cam = cameraFor(court, v);
    const top = project({ x: 6, y: 0, z: court.wallHeight }, cam, v);
    const bottom = project({ x: 6, y: court.depth + 2, z: 0 }, cam, v);
    const middle = (top.y + bottom.y) / 2;
    assert.ok(Math.abs(middle - v.height / 2) < 1, `${v.width}x${v.height}: middle at ${middle}`);
  }
});
