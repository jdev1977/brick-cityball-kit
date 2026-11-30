# Use cases

**Audience:** anyone testing their copy of the Brick CityBall kit, by hand or by writing tests, before and after changing it.

**Summary:** These are the primary flows of your game, written as test-ready use cases: starting a game, moving and swinging, scoring, winning and restarting, switching modes, playing each of the three modes, resizing the window, and adding a new mode. Each one gives the exact starting state, the steps with what the page should show, the other paths and the error paths, and the rules that apply. They describe the kit as it ships; when you change your game, change the matching use case. The automated tests that already cover parts of these are named in [test-matrix.md](test-matrix.md).

**Date:** 2026-11-29

## Contents

- [The two rules, for reference](#the-two-rules-for-reference)
- [UC-1: Start a game](#uc-1-start-a-game)
- [UC-2: Move and swing](#uc-2-move-and-swing)
- [UC-3: Win or lose a point](#uc-3-win-or-lose-a-point)
- [UC-4: Win the game and restart](#uc-4-win-the-game-and-restart)
- [UC-5: Switch modes](#uc-5-switch-modes)
- [UC-6: Play Lava floor](#uc-6-play-lava-floor)
- [UC-7: Play Two balls](#uc-7-play-two-balls)
- [UC-8: Play Wall-tennis](#uc-8-play-wall-tennis)
- [UC-9: Resize the window or turn the phone](#uc-9-resize-the-window-or-turn-the-phone)
- [UC-10: Add a new mode](#uc-10-add-a-new-mode)

## The two rules, for reference

Brick CityBall has two rules, and only two:

1. **Hit the ball before it bounces twice.** Bounces are counted from the last hit, and the count starts again when the ball touches the wall, so a bounce before the wall is fine. Two bounces before the wall lose the point for the hitter; two after it lose it for the player who had to hit next.
2. **Keep it inside the lines.** A shot's first bounce must land inside the side lines and the back line, and every wall touch must be between the wall's edges and below its top. Otherwise the hitter loses the point. On a line is in.

A player can hit only during a rally, on their turn, after the ball has touched the wall since the last hit, and with the ball within reach. The modes add rules of their own on top.

---

## UC-1: Start a game

```
Use Case ID: UC-1
Name: Start a game
Actor(s): Player (keyboard or touch)
Preconditions: The dev server is running (npm run dev) or the built site is served; the page is not yet open.

Primary Success Path:
  1. Player opens the page.
     → The notice line shows at the top. The header shows "Untitled project", the Mode menu set to "Classic", and a Restart button.
     → The canvas shows the brick wall at the far end, the floor with white side and back lines, the run-off strip around it, and two pill-shaped players: "You" (dark blue) and "Gus" (purple), side by side.
     → The score in the top-left reads "You 0   Gus 0".
     → The message along the bottom reads "Your serve: press Space."
     → The ball waits at your player's position, just above the floor.
  2. Player presses Space (or taps Swing).
     → The ball flies toward the wall; the message disappears; the phase is now a rally, with Gus due to hit next.

Alternative Paths:
  1a. Touch screen (pointer: coarse)
      → The movement pad and the Swing button show below the court; the keyboard help line is hidden.
  1b. Keyboard device
      → The help line shows: "Arrows or WASD to move, Space to serve and swing (lean left or right to aim), R to restart."
  2a. Player moves before serving
      → Your player moves; the ball stays where it was until the serve. The serve leaves from where you are standing.

Exception / Error Paths:
  1c. The page is opened as a file (file://) instead of through the dev server
      → The module script does not load; the canvas stays blank. See the troubleshooting guide.
  2b. Player holds Space down
      → Only one serve; key repeats are ignored.

Postconditions: A game is in a rally against Gus, in Classic mode, with the score 0–0.
Business Rules: You always serve first in a new game. Only the player whose serve it is can serve; Gus serves by himself on his turn.
```

## UC-2: Move and swing

```
Use Case ID: UC-2
Name: Move and swing at the ball
Actor(s): Player
Preconditions: A rally is in progress (UC-1 step 2); Gus has hit, so it is your turn.

Primary Success Path:
  1. Player holds an arrow key or W, A, S, D (or presses a pad arrow).
     → Your player moves that way: up toward the wall, down away from it, left and right across. Diagonals combine. Releasing stops you.
  2. Player waits for the ball to come off the wall and gets within reach of it.
  3. Player presses Space (or taps Swing) with no left/right key held.
     → The ball flies straight back toward the wall. It is now Gus's turn.
  4. Player presses Space while holding Left (or A).
     → The ball flies toward the wall angled to the left. Holding Right angles it to the right.

Alternative Paths:
  1a. Opposite keys held together (Left and Right, or Up and Down)
      → They cancel; you do not move on that axis.
  1b. Player runs past the lines
      → Allowed a little way into the run-off; you stop at its edge.
  3a. Ball is out of reach, or has not touched the wall since Gus's hit, or it is Gus's turn
      → Nothing happens; the swing is ignored, and you may swing again.

Exception / Error Paths:
  1c. Window loses focus while a key is held
      → All held keys are released; your player stops.
  1d. The Mode menu has focus and the player presses an arrow or Space
      → The key goes to the game, not the menu; the menu loses focus, and the mode does not change.

Postconditions: The ball is on its way to the wall and Gus is due to hit, or (3a) the rally continues unchanged.
Business Rules: Every swing has the same power (POWER in src/main.js). Aim is left, straight or right only.
```

## UC-3: Win or lose a point

```
Use Case ID: UC-3
Name: Score a point
Actor(s): Player, Gus
Preconditions: A rally is in progress in Classic.

Primary Success Path:
  1. Gus misses: after your shot hits the wall, the ball bounces twice before Gus hits it.
     → The point goes to You. The message reads "Point to You (two bounces)." The score updates, for example "You 1   Gus 0".
     → The players stop moving; the ball stays where it ended.
  2. The short pause between points ends.
     → The ball appears in the winner's hand. As you won, the message reads "Your serve: press Space."

Alternative Paths:
  1a. Your shot's first bounce lands outside the side lines or the back line
      → Point to Gus: "Point to Gus (out)."
  1b. Your shot hits the wall outside its edges or above its top
      → Point to Gus (out).
  1c. Your shot bounces twice before reaching the wall
      → Point to Gus (two bounces).
  1d. Your shot bounces once before the wall, then reaches it
      → Play goes on; a bounce before the wall is fine.
  1e. You let the ball bounce twice after the wall
      → Point to Gus (two bounces), even if the second bounce is outside the lines.
  2a. Gus won the point
      → Gus serves by himself as soon as the pause ends; no message shows during his serve.

Exception / Error Paths:
  1f. The ball lands exactly on a line
      → It is in; play goes on.

Postconditions: The winner's score is one higher; the winner serves next.
Business Rules: The two rules above. The winner of a point always serves the next one.
```

## UC-4: Win the game and restart

```
Use Case ID: UC-4
Name: Win the game and play again
Actor(s): Player
Preconditions: A game is in progress; one player is one point from winning (the engine's default is first to 11).

Primary Success Path:
  1. The player who is one point away wins a point.
     → The game is over. The message reads "You win. Press R to play again." if you won, or "Game over. Press R to play again." if Gus won.
     → Players and ball stop. Space does nothing.
  2. Player presses R (or clicks or taps Restart).
     → A new game starts in the same mode: score 0–0, players back at their start spots, "Your serve: press Space."

Alternative Paths:
  2a. Player presses R or Restart in the middle of a game
      → The same fresh start, at any time.
  2b. Player picks a mode from the Mode menu
      → A fresh start in that mode (UC-5).

Exception / Error Paths:
  2c. Touch device with no keyboard
      → The message still says "Press R"; use the Restart button in the header instead.

Postconditions: A new game, score 0–0, in the same mode, with nothing carried over from the last one.
Business Rules: A game ends as soon as one player reaches the points to win; there is no need to win by two.
```

## UC-5: Switch modes

```
Use Case ID: UC-5
Name: Switch the mode
Actor(s): Player
Preconditions: The page is open, in any mode, in any phase.

Primary Success Path:
  1. Player opens the Mode menu.
     → It lists, in order: Classic, Lava floor, Two balls, Wall-tennis (no volleys).
  2. Player picks "Lava floor".
     → A new game starts at once in that mode: score 0–0, your serve. An orange band of lava shows across the floor.
     → The menu loses focus, so the next arrow key or Space goes to the game.
  3. Player picks "Classic".
     → A new game with no mode rules; the lava is gone.

Alternative Paths:
  2a. Player picks the mode already selected
      → The menu does not fire a change; the game continues.

Exception / Error Paths:
  2b. Player tries to change the mode with the arrow keys while the menu has focus
      → The keys go to the game instead; the menu loses focus and the mode stays the same.

Postconditions: A fresh game in the chosen mode. The feel plugin is active in every mode, Classic included.
Business Rules: Changing mode always starts a new game; the score is not kept.
```

## UC-6: Play Lava floor

```
Use Case ID: UC-6
Name: Play a point in Lava floor
Actor(s): Player, Gus
Preconditions: Mode is Lava floor; a rally is in progress.

Primary Success Path:
  1. Your shot comes off the wall and its bounce lands in the orange band.
     → Point to Gus: "Point to Gus (lava)." You hit it there, so you lose the point.
  2. Gus's shot bounces in the band.
     → Point to You (lava).

Alternative Paths:
  1a. The bounce lands outside the band
      → Nothing extra happens; the two rules apply as in Classic.
  1b. A shot bounces in the band before it reaches the wall
      → Still lava: the hitter loses the point.

Exception / Error Paths:
  1c. The bounce in the band is the ball's second since the wall
      → The two-bounce rule decides it first: "Point to … (two bounces)."
  1d. The bounce is in line with the band but outside the side lines
      → Not lava; the out rule decides it.

Postconditions: The player who hit the ball into the lava has lost the point.
Business Rules: Lava is judged on a bounce during a rally, inside the band and between the side lines.
```

## UC-7: Play Two balls

```
Use Case ID: UC-7
Name: Play a point in Two balls
Actor(s): Player, Gus
Preconditions: Mode is Two balls; it is a player's serve.

Primary Success Path:
  1. The server serves.
     → The amber second ball, which has been waiting at its start spot since the game began, starts bouncing around the court, off the floor, the wall, the side lines and the back line.
  2. For a short time after the serve, nothing happens if the second ball reaches a player.
  3. After that, the second ball comes within reach of your player.
     → Point to Gus: "Point to Gus (second ball)."

Alternative Paths:
  3a. The second ball comes within reach of Gus
      → Point to You (second ball). Gus does not dodge it; he keeps chasing the real ball.
  3b. Neither player touches it
      → The rally is decided by the two rules as in Classic.

Exception / Error Paths:
  3c. Both players are within reach of it on the same tick
      → The first player (You) loses the point.
  1a. Between points and before the serve
      → The second ball stays where it is and costs nobody a point.

Postconditions: The player who touched the second ball has lost the point; the next serve puts it back at its start.
Business Rules: "Within reach" is the same reach as for hitting the real ball. The second ball keeps bouncing; it never comes to rest.
```

## UC-8: Play Wall-tennis

```
Use Case ID: UC-8
Name: Play a point in Wall-tennis (no volleys)
Actor(s): Player, Gus
Preconditions: Mode is Wall-tennis (no volleys); a rally is in progress; it is your turn.

Primary Success Path:
  1. Gus's shot comes off the wall; player waits for it to bounce once.
  2. Player swings while the ball is within reach.
     → A normal hit; the rally goes on.

Alternative Paths:
  2a. Player swings at the ball in the air after the wall (a volley) and it is within reach
      → Point to Gus: "Point to Gus (volley)."
  2b. Gus's turn: the ball is in the air after the wall
      → Gus waits; he swings only after the bounce.

Exception / Error Paths:
  2c. Player swings when the ball is out of reach, or before it has reached the wall
      → Nothing happens, as in Classic; it is not a volley.
  2d. Player waits too long and the ball bounces twice
      → Point to Gus (two bounces).

Postconditions: The rally goes on after a legal hit, or the player who volleyed has lost the point.
Business Rules: After the wall, exactly one bounce before the hit. A bounce before the wall does not count toward it.
```

## UC-9: Resize the window or turn the phone

```
Use Case ID: UC-9
Name: Resize the window or turn the phone
Actor(s): Player
Preconditions: The page is open, any mode, any phase.

Primary Success Path:
  1. Player resizes the browser window (or zooms, or moves it to a screen with a different pixel ratio).
     → On the next frame the canvas is resized to its new displayed size at full sharpness. The whole court, the run-off and the top of the wall stay on screen, centred top to bottom. The game is not interrupted.
  2. Player turns a phone from portrait to landscape.
     → On a short landscape screen, the pad floats over the bottom of the court so the court keeps its height; the notice and header get smaller.

Alternative Paths:
  1a. A very tall, narrow window
      → The court is fitted to the width; there is empty sky above and below.
  1b. A very wide, short window
      → The court is fitted to the height.

Exception / Error Paths:
  1c. The tab is hidden and shown again later
      → The game resumes where it was; it does not fast-forward through the time it was hidden.

Postconditions: The same game continues, drawn to fit the new size.
Business Rules: The camera never moves with the players; it only refits to the canvas.
```

## UC-10: Add a new mode

```
Use Case ID: UC-10
Name: Add a new mode to your game
Actor(s): Developer (you, or a coding agent working for you)
Preconditions: Your copy is installed (npm install) and npm test passes.

Primary Success Path:
  1. Developer copies variants/wall-tennis.js to variants/low-ceiling.js and gives it a new name, for example "Low ceiling", and a new plugin name.
  2. Developer changes the hooks: for example, an afterAction that awards the point with reason "ceiling" when the ball goes above a height of their choosing.
  3. Developer imports it in src/main.js and adds it to the variants list:
       import { lowCeiling } from "../variants/low-ceiling.js";
       const variants = [lavaFloor, twoBalls, wallTennis, lowCeiling];
     → The dev server reloads; "Low ceiling" appears at the end of the Mode menu.
  4. Developer picks it and plays.
     → A shot that goes too high ends with "Point to Gus (ceiling)."
  5. Developer adds a test next to it, in a file ending .node-test.js under variants/, and runs npm test.
     → All tests pass, including the new one.

Alternative Paths:
  1a. A bigger mode
      → It goes in its own folder, variants/<name>/, as variants/README.md describes.
  2a. The mode needs data of its own
      → It keeps it in state.ext under one key named after the mode, and sets it in onReset.
  2b. The mode needs to draw
      → It adds draw(ctx, state, camera, view), using project or drawBall from src/draw.js.

Exception / Error Paths:
  3a. Two modes (or a mode and the feel plugin) have the same plugin name
      → When that mode is picked, createGame throws: use: a plugin named "…" is already added. The error is in the browser console, and the previous game keeps running.
  3b. The import path or export name is wrong
      → The module fails to load; the page shows no game, and the console names the missing file or export.
  5a. The test file does not end in .node-test.js, or is outside variants/ and src/
      → npm test does not run it.

Postconditions: The new mode is in the Mode menu, works from a fresh start, and has a passing test.
Business Rules: Never edit the engine; change behaviour only through the hooks. Build the parts yourself in plain JavaScript, one understood step at a time (see AGENTS.md). Restart must still give a clean start.
```
