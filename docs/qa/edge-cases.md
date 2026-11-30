# Edge cases

**Audience:** anyone testing their copy of the Brick CityBall kit, or writing a mode and wanting to know where it can go wrong.

**Summary:** For each feature of your game, this page lists the boundary values, the empty or missing inputs, the "two things at once" cases and the unusual but valid inputs, with what the code does in each. Everything here is read from the kit's code and the engine it calls. There are no text fields, so "maximum length" is about sizes and counts instead: canvas sizes, frame gaps and scores.

**Date:** 2026-11-29

## Contents

- [Keyboard and touch](#keyboard-and-touch)
- [The frame loop](#the-frame-loop)
- [Serving and swinging](#serving-and-swinging)
- [The two rules and scoring](#the-two-rules-and-scoring)
- [Mode menu and restart](#mode-menu-and-restart)
- [Feel plugin](#feel-plugin)
- [Lava floor](#lava-floor)
- [Two balls](#two-balls)
- [Wall-tennis](#wall-tennis)
- [Drawing and resizing](#drawing-and-resizing)
- [Adding a mode](#adding-a-mode)

## Keyboard and touch

| Case | What happens |
|------|--------------|
| No keys held | `keyToIntent` gives `{ dx: 0, dy: 0 }`; you stand still. |
| Left and Right held together, or Up and Down | They cancel to `0` on that axis. |
| An arrow and its WASD key held together (ArrowLeft and A) | Counted once: still `-1`, not `-2`. |
| Caps Lock on | Upper-case `W`, `A`, `S`, `D` work the same. |
| A key released while the window is not focused | All held keys are cleared when the window loses focus, so you do not keep running. |
| A pad button pressed and the finger slides off it | The key is released on `pointerleave`, so you stop. |
| Pad and keyboard at once | Both feed the same set of held keys; they combine and cancel the same way. |
| Space held down | One serve or swing; repeats are ignored. |
| R held down | R is not checked for repeats, so a new game starts on every repeat while it is held. Harmless, as each is a clean start. |
| Any other key (Shift, a letter) | Added to the held keys but ignored by `keyToIntent`; still passed to the mode's `onKey`. |
| Swing aim with no left/right held | `aim` is `0`: straight. |

## The frame loop

| Case | What happens |
|------|--------------|
| The first frame | No ticks run (there is no previous time yet); the scene is drawn. |
| A frame shorter than one step | No tick runs; the time is carried to the next frame; the same state is redrawn. |
| A frame of exactly one step | One tick, nothing carried. |
| A frame of one and a half steps | One tick, half a step carried. |
| A long gap: hidden tab, debugger pause, slow device | At most `MAX_STEPS` ticks run and the rest of the time is dropped, so the game slows down rather than jumping ahead. |
| A very fast screen | Many frames run no tick; game speed is unchanged. |
| Direction unchanged between frames | No `move` action is sent; only changes are sent. |

## Serving and swinging

| Case | What happens |
|------|--------------|
| Space during Gus's serve | Nothing: only the server can serve. |
| Space during the pause after a point, or after game over | Nothing. |
| Swing before the ball has touched the wall since the last hit | Ignored by the engine; you can swing again. |
| Swing on Gus's turn | Ignored. |
| Swing with the ball just out of reach, or too high | Ignored. |
| Moving during your serve | Allowed; the ball waits until you serve, then leaves from where you are. |
| Running past the lines | Allowed a little way into the run-off, then you stop at its edge; you cannot run behind the wall. |

## The two rules and scoring

| Case | What happens |
|------|--------------|
| A bounce before the wall, then the wall | Fine; the count starts again at the wall. |
| Two bounces before the wall | The hitter loses (two bounces). |
| Two bounces after the wall | The player due to hit loses (two bounces), wherever the second bounce lands. |
| First bounce exactly on a line | In. |
| First bounce outside the side lines or back line | The hitter loses (out). |
| Wall touch past its edge or above its top | The hitter loses (out). |
| The bounce and the wall in the same tick | Each is judged in the order it happened within the tick. |
| Reaching the points to win | The game ends at once; no win by two. |
| A score that ties one point from the end | The next point wins. |

## Mode menu and restart

| Case | What happens |
|------|--------------|
| Picking the mode already selected | No change event; the game goes on. |
| Changing mode mid-rally | A new game in the new mode; the rally and score are dropped. |
| Arrow keys or Space while the menu has focus | Stopped from reaching the menu; it loses focus; the mode does not change. |
| Restart mid-rally, mid-pause or after game over | A new game in the same mode every time. |
| Restart with a key held | The new game starts standing still; the held key is sent as a move on the next frame. |

## Feel plugin

| Case | What happens |
|------|--------------|
| Any action other than a tick | Ignored. |
| A tick outside a rally | The state is returned unchanged (the same object). |
| The ball on the floor moving up | Treated as a bounce just happened; given the higher bounce. |
| The ball rolling with tiny bounces | Each tiny bounce is raised by the same share, so it still dies away, as long as `BOUNCE_KEEP` is below 1. |
| `GRAVITY_SCALE` set to 1 and `BOUNCE_KEEP` set to the engine's bounce share | The same feel as having no feel plugin. |

## Lava floor

| Case | What happens |
|------|--------------|
| Bounce exactly on the band's near or far edge | In the lava (the edges count). |
| Bounce in line with the band but outside the side lines | Not lava; the out rule decides. |
| Bounce in the band before the wall | Lava: the hitter loses. |
| Second bounce in the band | The engine's two-bounce rule decides first. |
| Ball in the band but in the air | Nothing; only a bounce counts. |

## Two balls

| Case | What happens |
|------|--------------|
| The second ball before the first serve | Drawn at its start spot, still. |
| A player standing on the second ball's start spot at the serve | Safe during the grace after the serve; at risk after it. |
| Both players within reach on the same tick | The first player (You) loses. |
| The second ball hits a side line or the back line | It bounces back onto the court. |
| The second ball nearly stops bouncing | It is launched up again; it never rests. |
| A real point ends on the same tick as a touch | The engine's point stands; the mode acts only during a rally. |

## Wall-tennis

| Case | What happens |
|------|--------------|
| Swing in the air after the wall, within reach | A volley: the other player wins the point. |
| Swing in the air after the wall, out of reach | Not a volley; ignored as in Classic. |
| Swing after one bounce | A normal hit. |
| A bounce before the wall, then the wall, then a swing in the air | A volley: the count starts again at the wall. |
| Gus in reach of a ball in the air after the wall | His swing is cancelled; he swings on a later tick after the bounce. |

## Drawing and resizing

| Case | What happens |
|------|--------------|
| A point at or behind the camera | `project` returns `null`; the shape is skipped. |
| A very small canvas | Text, players and the ball have minimum sizes, so they stay visible. |
| A tall portrait canvas | Fitted to the width; the scene is centred top to bottom. |
| A very short landscape canvas | Fitted to the height; the tests check that the corners and the top of the wall are still on screen. |
| A canvas of zero height (for example, while the layout is being built) | Nothing is visible for that frame; the code does not check for it, but it does not throw either. The next frame with a real size draws normally. |
| A high-density screen | The canvas is sized in device pixels, so it stays sharp. |
| A player with a very long name | Drawn centred above the head, at any length; it may run off the canvas. |

## Adding a mode

| Case | What happens |
|------|--------------|
| A mode with no `plugins` | Allowed; only the feel plugin runs. |
| A mode with no `draw` or `onKey` | Allowed; both are optional. |
| A plugin named `"feel"`, or two plugins with the same name | `createGame` throws when the mode is picked. |
| A hook that returns `undefined` from `afterAction` | The next plugin and the drawing get `undefined` as the state, and the game breaks. Always return a state. |
| A `beforeAction` that returns `null` for a tick | The tick, and the bots' actions for it, are skipped: the game pauses. |
| A new action type the engine does not know | The engine counts it as a step and changes nothing else; your plugin gives it meaning (as Wall-tennis does with its volley). |
