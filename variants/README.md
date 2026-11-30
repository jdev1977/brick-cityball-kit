# Variants

A variant changes how this Brick CityBall project behaves without editing the
engine. It is a plain object with a `name`, the `plugins` that change the
rules, and, if it wants, a `draw` and an `onKey` handler. Turn one on by
importing it in `src/main.js` and adding it to the `variants` list there;
it then shows in the Mode menu. Turn it off by taking it out.

## The three here

| Variant | File | What changes |
|---------|------|--------------|
| Lava floor | `lava-floor.js` | A band of lava across the middle of the court. A bounce in it loses the point for whoever hit the ball there. |
| Two balls | `two-balls.js` | A second ball bounces around every rally. Touching it costs you the point. |
| Wall-tennis | `wall-tennis.js` | No volleys: after the wall the ball must bounce once before it is hit. |

`award.js` gives a point the way the engine does, for variants that add new
ways to lose one. `variants.node-test.js` tests all three.

## The hooks

| Hook | When | Returns |
|------|------|---------|
| `setup(game)` | once, when the plugin is added | nothing |
| `beforeAction(state, action)` | before each action | the action to apply, or `null` to cancel it |
| `afterAction(state, action)` | after each action | the state to keep |
| `onReset(state)` | after each reset | the starting state |

Hooks are pure: same arguments in, same result out. Plugins run in the order
they are listed. A variant that needs its own data keeps it under one state
key named after the variant.

## Drawing and keys

| Field | Called | Returns |
|-------|--------|---------|
| `draw(ctx, state, camera, view)` | every frame, after the court | nothing; draw with `project` and `drawBall` from `src/draw.js` |
| `onKey(event, controls)` | on every key press | nothing |

`controls` is `{ dispatch, restart, getState }`.

## Make one

1. Copy one of the three (and its test) to a new file here, or make a
   folder `variants/<name>/` for a bigger one, and give it a new `name`.
2. Change the hooks. Any action type the engine does not know is yours to
   give meaning to.
3. Import it in `src/main.js`, add it to `variants`, and try it.
4. Run `npm test`. Tests are plain `node:test` files ending in `.node-test.js`;
   `variants.node-test.js` shows the pattern.

## What to build next

Ideas that lead somewhere new. Pick one, or invent your own:

- **Power control**: hold Space longer to hit harder.
- **A shrinking court**: the side lines move in after every point.
- **Gravity flips**: every fifth rally, the ball falls up.
- **A wall with windows**: hit a window and the ball comes back from
  somewhere else.
- **A twist nobody asked for**: one rule that turns the whole thing
  sideways.

## Growing one properly

`loops/variant-advancement.md` is a ready-made builder-and-critic loop for
growing one variant over a few rounds. It is a suggestion, not a hidden
rule: your agent offers it only when you ask for improvements, asks first
because it runs on your own usage, and stops after 3 rounds or your budget.
Want something else? Say so; your agent will do what you ask.
