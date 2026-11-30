# FAQ

**Audience:** anyone playing or building on their own copy of the Brick CityBall kit.

**Summary:** Answers to the questions people are most likely to have, drawn from the places in the code where the game does something you might not expect: why a swing did nothing, why a bounce was fine, why the score went to Gus, and how modes, the engine and coding agents fit together. For errors and things that do not work, see [troubleshooting](troubleshooting.md).

**Date:** 2026-11-29

## Contents

- [Playing](#playing)
- [The modes](#the-modes)
- [Building](#building)
- [Coding agents and the advancement loop](#coding-agents-and-the-advancement-loop)

## Playing

**1. What are the rules?**
Two: hit the ball before it bounces twice, and keep it inside the lines. That is all of it; anything else is a mode.

**2. The ball bounced before it reached the wall. Why did play go on?**
A bounce before the wall is fine. Bounces are counted from the last hit, and the count starts again when the ball touches the wall. Two bounces before the wall do lose the point for the hitter.

**3. I pressed Space and nothing happened. Why?**
A swing only hits during a rally, on your turn, after the ball has touched the wall since the last hit, and with the ball within reach (close to you, and not too high). Any other swing is ignored, so you can press again. During Gus's serve, between points and after the game is over, Space does nothing.

**4. Holding Space did not swing again. Is that a bug?**
No. Key repeats are ignored, so holding Space gives one serve or one swing. Press it again for the next one.

**5. How do I aim?**
Hold Left (or A) or Right (or D) as you swing. With neither held, the ball goes straight. There are three aims: left, straight and right.

**6. Can I hit harder?**
Not while playing: every swing has the same power, `POWER` in `src/main.js`. Change it there, or build a power control as your first mode.

**7. The ball landed on the line. In or out?**
In. On a line counts as inside.

**8. My shot went out after its second bounce. Why was that my point to lose, not Gus's?**
It depends on whose bounce it was. If your shot bounced twice after the wall, Gus was due to hit it and lost the point, wherever the second bounce landed. If its first bounce landed out, you lost it. The lines judge a shot's first bounce only.

**9. What is the score to win?**
First to 11. There is no need to win by two. You can change it by passing `pointsToWin` to `createGame` in `src/main.js` (and the same number to `awardPoint` in the modes).

**10. I switched tabs and came back. Why did the game not jump ahead?**
On purpose. After a long gap the game runs only a few steps and drops the rest of the time, so nothing happens while you are away.

**11. Does it work on a phone?**
Yes. On a touch screen a pad of arrows and a Swing button show under the court, and on a phone held sideways the pad floats over the court. The end-of-game message still says "Press R"; on a phone, tap Restart in the header instead.

## The modes

**12. Why did switching modes reset my score?**
Every mode change starts a new game, so nothing from one mode carries into the next.

**13. In Lava floor, Gus's shot bounced in the lava but I lost the point. Why?**
The point goes against whoever hit the ball into the lava. Check whose shot it was: if your shot went off the wall and bounced in the band, it was yours. A second bounce is judged by the two-bounce rule first, wherever it lands.

**14. In Two balls, I lost a point as soon as the rally started. Why?**
There is a short grace after each serve in which the second ball costs nobody a point. After that, anyone within reach of it loses the point, so move away from it early. If both players touch it on the same tick, You lose.

**15. In Wall-tennis, why does Gus never volley?**
He knows the rule: his swing at a ball in the air after the wall is held back, and he swings after the bounce. A swing of yours at a ball in the air after the wall, within reach, is a volley and loses the point.

## Building

**16. Is this a full game engine?**
No. Brick CityBall is a starter: a small model that does a few things, and does them properly. It is not the same model more advanced games use, but a starter kit that gets you on your way. The engine package holds the rules, the ball, the players and the bots; your copy draws it, reads the controls and adds modes.

**17. Can I change the engine?**
Not by editing it. Import it and change behaviour through the plugin hooks (`setup`, `beforeAction`, `afterAction`, `onReset`). Do not copy, patch or edit its source in `node_modules`; that way you can still update it. If you need data the engine does not hold, keep it in your mode under `state.ext`.

**18. Should I add a physics, 3D or game library?**
The kit's way is to build each part yourself, in plain JavaScript, one understood step at a time: gravity on one ball first, then a bounce, then the next piece, each with a test. That is how the kit's own 3D court is drawn, with a plain canvas and one projection function. If you have a particular library in mind and name it, that is your choice.

**19. Where does my mode keep its data?**
In `state.ext`, under one key named after your mode. Set its starting value in `onReset`. Two balls keeps its second ball under `ext["two-balls"]`.

**20. Why are the tests called `.node-test.js`?**
`npm test` runs Node's built-in test runner on files ending `.node-test.js` under `variants/` and `src/`. A test with any other name, or in another folder, is not run.

**21. Can I play two people on one keyboard?**
Not as it ships: the second player is a bot. The engine takes any two players; a second set of keys sending `move` and `swing` actions for a second person is a mode you could build.

**22. Is anything saved?**
No. The game stores nothing, sends nothing and has no server. Reloading the page starts again.

## Coding agents and the advancement loop

**23. Which file does my coding agent read?**
`AGENTS.md`. `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md` and `.cursor/rules/agents.mdc` point at it. Edit `AGENTS.md` to change how agents work in your copy.

**24. What is the advancement loop, and will it run by itself?**
A builder-and-critic loop in `loops/variant-advancement.md` that grows one new mode over a few rounds. It never runs by itself: your agent offers it only when you ask to improve or extend your game, tells you it runs on your own usage, and starts only when you say yes and set a budget. It stops on its own, after 3 rounds by default.

**25. My agent offered the loop and I do not want it. What now?**
Say no. Your agent drops it for the session. The loop is a suggestion, not a hidden rule; whatever you ask for instead comes first.
