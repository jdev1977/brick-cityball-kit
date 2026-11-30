/**
 * Drawing Brick CityBall in 3D with nothing but a canvas.
 *
 * The world is in bricks: x across, y out from the wall (the wall is at
 * y = 0), z up. A pinhole camera sits behind the court's back line, a little
 * raised, looking at the wall. `project` turns a point in the world into a
 * spot on the canvas: the further away a point is, the closer it sits to the
 * horizon and the smaller it is drawn. That one function is all the 3D there
 * is; everything else is drawing shapes back to front.
 */

/**
 * The camera for a court and a canvas size. The focal length fits both the
 * height and the width, so a tall phone screen still shows the whole court
 * and the run-off behind it (two bricks each side).
 */
export function cameraFor(court, view) {
  const cam = { x: court.width / 2, y: court.depth + 9, z: 6, focal: Math.min(0.8 * view.height, 0.42 * view.width) };
  // Place the horizon so the scene, from the top of the wall to the back of the
  // run-off, sits in the middle of the canvas whatever its shape.
  const top = -((court.wallHeight - cam.z) * cam.focal) / cam.y;
  const bottom = (cam.z * cam.focal) / (cam.y - (court.depth + 2));
  return { ...cam, horizon: view.height / 2 - (top + bottom) / 2 };
}

/**
 * Project a point in the world onto the canvas. Returns the canvas x and y,
 * and `scale`: how many pixels one brick takes at that distance. Returns null
 * for a point at or behind the camera.
 */
export function project(point, camera, view) {
  const depth = camera.y - point.y;
  if (depth <= 0.01) return null;
  const scale = camera.focal / depth;
  return {
    x: view.width / 2 + (point.x - camera.x) * scale,
    y: camera.horizon - (point.z - camera.z) * scale,
    scale,
  };
}

// Placeholder look: change these to make it yours.
const COLOURS = {
  sky: "#f3efe6",
  floor: "#e4dccb",
  runOff: "#d6ccb6",
  line: "#ffffff",
  wall: "#b5482f",
  mortar: "#8f3522",
  shadow: "rgba(40, 30, 20, 0.25)",
  highlight: "rgba(255, 255, 255, 0.22)",
  ball: "#1f9e96",
  you: "#24323f",
  bot: "#6d4c9f",
  text: "#24323f",
};
const BALL_RADIUS = 0.3;

function polygon(ctx, points, fill) {
  if (points.some((p) => p === null)) return;
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (const p of points.slice(1)) ctx.lineTo(p.x, p.y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, a, b, colour, width) {
  if (!a || !b) return;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.stroke();
}

function drawCourt(ctx, court, cam, view) {
  const p = (x, y, z) => project({ x, y, z }, cam, view);
  const { width: w, depth: d, wallHeight: h } = court;
  const run = 2;
  polygon(ctx, [p(-run, 0, 0), p(w + run, 0, 0), p(w + run, d + run, 0), p(-run, d + run, 0)], COLOURS.runOff);
  polygon(ctx, [p(0, 0, 0), p(w, 0, 0), p(w, d, 0), p(0, d, 0)], COLOURS.floor);
  for (const [a, b] of [
    [p(0, 0, 0), p(0, d, 0)],
    [p(w, 0, 0), p(w, d, 0)],
    [p(0, d, 0), p(w, d, 0)],
  ])
    line(ctx, a, b, COLOURS.line, 3);
  // The wall, with rows of bricks.
  polygon(ctx, [p(0, 0, 0), p(w, 0, 0), p(w, 0, h), p(0, 0, h)], COLOURS.wall);
  for (let z = 0.5; z < h; z += 0.5) line(ctx, p(0, 0, z), p(w, 0, z), COLOURS.mortar, 1);
  for (let z = 0; z < h; z += 0.5) {
    const offset = (z * 2) % 2 === 0 ? 0 : 0.5;
    for (let x = offset; x <= w; x += 1) line(ctx, p(x, 0, z), p(x, 0, Math.min(z + 0.5, h)), COLOURS.mortar, 1);
  }
}

/**
 * Body proportions, in bricks. Everything is a pill: the body is a capsule,
 * and each arm and leg is a smaller one (a thick line with round ends).
 */
const BODY = { width: 0.5, bottom: 0.55, top: 1.35, head: 0.25, headAt: 1.65 };
const LEG = { apart: 0.15, width: 0.2, from: 0.6, to: 0.08 };
const ARM = { shoulder: 0.32, hand: 0.42, width: 0.16, from: 1.22, to: 0.7 };

/** A pill between two points on screen: a thick line with round ends. */
function capsule(ctx, a, b, width, colour) {
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineCap = "round";
  ctx.lineWidth = width;
  ctx.strokeStyle = colour;
  ctx.stroke();
}

/** Draw a player made of pills: legs, body, arms, head, a shadow at the feet, and the name above. Exported for variants. */
export function drawPlayer(ctx, player, cam, view) {
  const at = (dx, z) => project({ x: player.x + dx, y: player.y, z }, cam, view);
  const feet = at(0, 0);
  const bottom = at(0, BODY.bottom);
  const top = at(0, BODY.top);
  const head = at(0, BODY.headAt);
  if (!feet || !bottom || !top || !head) return;
  const colour = player.bot ? COLOURS.bot : COLOURS.you;
  const s = feet.scale;
  const px = (bricks, least) => Math.max(least, s * bricks);
  // Shadow on the floor.
  ctx.beginPath();
  ctx.ellipse(feet.x, feet.y, px(0.45, 5), px(0.15, 2), 0, 0, Math.PI * 2);
  ctx.fillStyle = COLOURS.shadow;
  ctx.fill();
  // Legs.
  for (const side of [-1, 1]) {
    const hip = at(side * LEG.apart, LEG.from);
    const foot = at(side * LEG.apart, LEG.to);
    if (hip && foot) capsule(ctx, hip, foot, px(LEG.width, 3), colour);
  }
  // The body: a rectangle with fully rounded ends.
  const w = px(BODY.width, 6);
  ctx.beginPath();
  ctx.roundRect(feet.x - w / 2, top.y, w, bottom.y - top.y, w / 2);
  ctx.fillStyle = colour;
  ctx.fill();
  // A soft highlight down one side, so it reads as round.
  ctx.beginPath();
  ctx.ellipse(feet.x - w * 0.18, (top.y + bottom.y) / 2, w * 0.12, (bottom.y - top.y) * 0.32, 0, 0, Math.PI * 2);
  ctx.fillStyle = COLOURS.highlight;
  ctx.fill();
  // Arms, hanging a little out from the body.
  for (const side of [-1, 1]) {
    const shoulder = at(side * ARM.shoulder, ARM.from);
    const hand = at(side * ARM.hand, ARM.to);
    if (shoulder && hand) capsule(ctx, shoulder, hand, px(ARM.width, 3), colour);
  }
  // The head.
  const r = px(BODY.head, 3);
  ctx.beginPath();
  ctx.ellipse(head.x, head.y, r, r, 0, 0, Math.PI * 2);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.fillStyle = COLOURS.text;
  ctx.font = `${Math.max(11, s * 0.4)}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText(player.name, head.x, head.y - r - 4);
}

/** Draw a ball and its shadow on the floor. Exported for variants that add balls. */
export function drawBall(ctx, ball, cam, view, colour = COLOURS.ball) {
  const shadow = project({ x: ball.x, y: ball.y, z: 0 }, cam, view);
  const at = project(ball, cam, view);
  if (!shadow || !at) return;
  ctx.beginPath();
  ctx.ellipse(shadow.x, shadow.y, shadow.scale * BALL_RADIUS, shadow.scale * BALL_RADIUS * 0.4, 0, 0, Math.PI * 2);
  ctx.fillStyle = COLOURS.shadow;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(at.x, at.y, Math.max(3, at.scale * BALL_RADIUS), 0, Math.PI * 2);
  ctx.fillStyle = colour;
  ctx.fill();
}

function message(state, you) {
  if (state.phase === "over") return `${state.lastPoint?.winner === you ? "You win" : "Game over"}. Press R to play again.`;
  if (state.phase === "serve") return state.server === you ? "Your serve: press Space." : "";
  if (state.phase === "point" && state.lastPoint) {
    const who = state.players.find((p) => p.id === state.lastPoint.winner)?.name ?? "";
    const why = { out: "out", "two-bounces": "two bounces" }[state.lastPoint.reason] ?? state.lastPoint.reason;
    return `Point to ${who} (${why}).`;
  }
  return "";
}

function drawHud(ctx, state, view) {
  const you = state.players.find((p) => !p.bot)?.id;
  ctx.fillStyle = COLOURS.text;
  ctx.textAlign = "left";
  ctx.font = `${Math.max(14, view.height * 0.045)}px system-ui, sans-serif`;
  ctx.fillText(state.players.map((p) => `${p.name} ${state.score[p.id] ?? 0}`).join("   "), 16, Math.max(24, view.height * 0.07));
  const text = message(state, you);
  if (text) {
    ctx.textAlign = "center";
    ctx.fillText(text, view.width / 2, view.height * 0.95);
  }
}

/**
 * Draw the whole scene, back to front: sky, court and wall, then the ball and
 * players from the furthest to the nearest, then the score. `extra(ctx, cam)`
 * lets variants draw their own things after the court.
 */
export function drawScene(ctx, state, view, extra) {
  const cam = cameraFor(state.court, view);
  ctx.fillStyle = COLOURS.sky;
  ctx.fillRect(0, 0, view.width, view.height);
  drawCourt(ctx, state.court, cam, view);
  extra?.(ctx, cam);
  const things = [
    { y: state.ball.y, draw: () => drawBall(ctx, state.ball, cam, view) },
    ...state.players.map((p) => ({ y: p.y, draw: () => drawPlayer(ctx, p, cam, view) })),
  ];
  for (const t of things.sort((a, b) => a.y - b.y)) t.draw();
  drawHud(ctx, state, view);
}
