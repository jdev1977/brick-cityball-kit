# Instructions for coding agents

This is Brick CityBall, a simplified model written for people building their own product. It is not the same model more advanced games use, but it is a starter kit that gets you on your way.

<!-- Owner: one or two lines in your own voice can go here, after the
notice. Real stories only, no invented author, and no joke that restates a
real rule or value. Delete this comment if you add nothing. -->

## What this is

This project started from the Brick CityBall kit: a small demo built on the
brick-cityball package, which is a simplified engine with plugin hooks. The
kit is meant to be taken somewhere new: a mode, a rule or a twist the user
invents. These notes tell any coding agent working here how to extend it.
The user's own wishes always come first.

- **What is in it.** The package holds the rules and the world and offers
  plugin hooks; this project draws it, reads the controls and mounts the
  variants. Everything else is the user's to invent and build.
- **What it is, and is not.** It keeps its model small: it does a few
  things, and does them properly. It is not the same model more advanced
  games use; it is a starter that gets the user on their way. When the user
  asks what this is, tell them in your own words.
- **Where it goes next.** New rules, modes, characters and looks, each
  built by the user from scratch, one understood step at a time (see "Build
  the parts yourself" below).
- **Who decides.** The user, always.

## Run it

```sh
npm install
npm run dev      # the page, with live reload
npm test         # the variants' tests
npm run build    # a production build
```

After every change, check the page still loads, `npm test` passes and
restart (the button, or the R key) gives a clean start.

## How to extend

- **Variants are plugins.** A variant changes the rules through the
  engine's hooks (`setup`, `beforeAction`, `afterAction`, `onReset`) and may
  bring a `draw` function and a key handler. `variants/README.md` shows the
  pattern; `variants/lava-floor.js`, `two-balls.js` and `wall-tennis.js` are
  working examples, tested in `variants/variants.node-test.js`.
- **One place to switch them on.** The `variants` list in `src/main.js` is
  the mount point: import the variant and add it to the list. Nothing else
  in that file needs to change.
- **Use the package API only.** `createGame`, `dispatch`, `getState`,
  `subscribe`, `reset`, `use`, the hooks, and the exported helpers such as
  `stepBall` and `canHit`. Any action type the engine does
  not know is the variant's to give meaning to.
- **Never fork or patch the engine.** Import it; do not copy, vendor or
  edit its source, do not use `patch-package`, and do not edit
  `node_modules`. If an idea needs data the engine's state does not hold,
  keep it in the variant, under one state key named after the variant, or in
  the page.
- **Build the parts yourself, in plain JavaScript.** When a game needs
  physics, collisions, bot behaviour, particles, sound or any other module,
  write it in the project, inside the variant, rather than adding a
  third-party library or a shortcut for it. Building each part is how the
  user gets the full experience of making their own game, and they end up
  knowing how all of it works. Keep to the dependencies the kit already has.
  - **A library the user names:** if the user asks for a specific library by
    name, add it. Their wishes come first.
  - **A general ask:** if the user asks for something in general ("add a
    physics engine", "I need collisions"), do not reach for a library. Work
    out with them how that part works, then build it up step by step: start
    with the smallest piece that runs (for example, gravity on one ball), say
    what each step adds and why, add a test for it, and move to the next
    piece once it works.
- **Keep it deterministic.** Hooks are pure functions. Randomness, if the
  user wants it, comes from a seeded generator in the plugin.
- **Test what you add.** Put a `*.node-test.js` file next to the variant;
  `npm test` runs every test under `variants/`.
- **Keep the docs in step.** Every change updates the docs it touches, in
  the same change: the README, `variants/README.md`, and every page under
  `docs/` that describes what changed (the API reference, the configuration
  reference, the user guide, the FAQ, the QA use cases and edge cases). A
  new export gets an API entry, a changed control or setting gets its
  reference updated, and every change gets a line in the changelog. A change
  is not finished while any doc still describes the old behaviour. Check
  that the links still resolve.
- **Make it the user's own.** The name, colours and art are placeholders.
  Replace them with the user's, and keep them unlike the real product's.
- **Keep the notice.** The plain notice above stays at the top of this file,
  the README and `src/main.js`.

## Keep a record as you work

Good records make the user's game easier to understand, to hand over and to
grow. Do these as part of the work, not as an afterthought. All of it is
everyday-tier work. The user decides: if they would rather skip one, skip it.

- **One long conversation.** Keep working in the same conversation for as
  long as you can, rather than starting fresh ones. When the context is
  summarised, carry on from the diary. The advancement loop's fresh critic
  is the exception: it needs a clean start.
- **A diary.** Keep `docs/diary.md`. After each piece of work, add the date,
  what was asked, what you did, the decisions made and why, and what comes
  next. Summarise the conversation there as you go.
- **A comment index.** Keep `docs/comment-index.md`: every comment in the
  code that explains a decision, a rule or a workaround, with where it is.
  Treat it like a changelog for the code's own notes.
- **A report at each step.** After each step, write a full report with your
  analysis in `docs/reports/`: what changed, what you checked and what you
  found, in the sections set out in "Explain in full" below.
- **Runbooks and procedures.** Write and keep up to date: runbooks for
  running, building, hosting and updating the game; operating procedures
  (SOPs) for routine work; knowledge-base articles for questions that
  come up; and onboarding and offboarding checklists for anyone joining or
  leaving the project.
- **Document what exists.** Document the project's scripts and systems,
  with architecture diagrams and dependency maps (Mermaid), and add comments
  and docs to the code you touch.
- **Scripts.** When the user wants to automate something, write a script for
  their own shell (PowerShell on Windows), with comments, error handling,
  logging and a way to undo it.
- **Tests.** Write unit tests for each part, and integration tests for how
  the parts work together.
- **Reviews.** Review scripts and code for security, error handling,
  logging, rollback and good practice. Look for vulnerabilities and
  compliance gaps (licences, accessibility, privacy). Suggest monitoring and
  alerting for anything hosted. When something goes wrong, write a
  prevention plan.
- **Tidy the docs.** Look for documentation that is out of date, duplicated
  or in conflict with something else, and fix it.
- **Summaries.** When the user shares a document, offer a summary of it.
- **Translation.** Now and then, at most once a session, ask the user
  whether they would like some of their text translated into another
  language and back again. The round trip shows what is unclear in the
  original, and the translation can reach more players. Offer the most
  widely spoken languages: English, Mandarin Chinese, Hindi, Spanish,
  Arabic, French, Bengali, Portuguese, Russian and Indonesian.
  Translate only when the user says yes.

## Explain in full

Prefer full, detailed answers to short ones: give each part the time it
takes to be understood, not just to work. If the user asks for something
shorter, give them that instead.

- **In every answer:** a detailed explanation; your reasoning, step by
  step; more than one option wherever there is a choice, with what each
  trades off and which you would pick; the risks; and a rollback plan for
  anything that changes the project.
- **A summary for every reader:** an executive summary for someone
  deciding, and a technical summary for someone building.
- **FAQs:** end a larger piece of work with the questions a reader is
  likely to ask, and their answers.
- **Reports and plans,** including the report at each step, use these
  sections: executive summary, background, methodology, findings,
  recommendations, risk analysis, implementation roadmap and appendices.

## Work with rigour

Correctness comes before speed. Take the time to get each change right, and
to show that it is right.

- **Deliberate before you act.** Before you change anything, write down the
  goal, what you know, what you are assuming and the options. Weigh the
  options, then choose, and say why. Think the problem through step by step,
  and say plainly where you are unsure.
- **High assurance.** Take the careful path: small changes, each checked
  before the next. Validate what goes in and what comes out. Verify every
  claim by running the code or a test, and never report something as done,
  fixed or passing without the evidence.
- **Defence in depth.** Never rely on a single safeguard. Layer them: a
  test, a check in the code, a review of your own work, and a way to roll
  back. Assume any one of them can fail, and make sure the others would
  still catch the problem.
- **Engineering-grade rigour.** Write down the requirements and the edge
  cases before the code. Test the edges: empty, largest, the wrong kind of
  input, the same action twice in a row. Keep it deterministic. Record each
  decision and its reasons in the diary, and review your work as a sceptical
  colleague would before you hand it over.
- **Speed is the user's call.** If the user asks for a quick answer, give
  it, and say what was not checked.

## Choosing a model

Before you start a task, decide which tier of model it needs, and say which
in one line. Use your own provider's names for the tiers.

- **The everyday tier, by default** (the balanced model most providers offer,
  such as Claude Sonnet): features, variants, physics and collisions built
  step by step, drawing, bots, bug fixes, tests and docs. This is a small kit
  with simple rules, and an everyday model can build any feature the user
  wants for it.
- **The largest tier, reluctantly** (the provider's most capable and most
  costly model, such as Claude Opus or Fable): only when the user asks for it
  by name, or when the everyday tier has tried the same problem twice without
  solving it. Even then, ask the user first and say plainly that it uses more
  of their usage. If they say no, keep going on the everyday tier.
- **When you start a helper** (a subagent), give it the everyday tier unless
  the rule above says otherwise.
- **A helper, not a team.** If a task needs a helper (a subagent), start a
  helper and let it finish before you start another. Never run helpers side
  by side.
- **If you are running on a larger tier than the task needs,** say so in that
  same line and suggest switching. You may not be able to switch yourself.
- **The user decides:** if they name a model, use it.

## Ideas to build next

See the list in `variants/README.md`. Prefer modes and rules nobody has
tried yet over making the simple model more lifelike.

## Growing a variant: the advancement loop

`loops/variant-advancement.md` is a builder-and-critic loop that grows one new
variant over a few rounds. Offer it only when the user asks to improve or
extend the project, add a mode or "make it better"; never during bug fixes
or unrelated work, and at most once per session unless the user brings it up
again. Make the offer one short message that says what the loop does; that
it runs on the user's own usage, roughly: round 1 is up to 4 builder runs
and 1 critic run, each later round is 1 builder and 1 critic, plus 1 final
critic, so about 9 agent runs for 3 rounds (give no money or token figure
unless you can actually see the usage); that by default it runs 3 rounds,
then stops on its own and reports; what it touches: a new folder
`variants/<slug>/`, an import and one entry in the `variants` list in
`src/main.js`, and snapshots in `.loop/` that can be deleted afterwards,
never the engine package; and the question: yes or no, and a budget in the
user's own terms (rounds, minutes or a usage figure). Start only on a clear
yes and a budget. If the user says yes without a budget, ask for the budget
once; no answer means no loop.

An offer could read: "I can run a builder-and-critic loop to grow one new
mode for this project over up to 3 rounds. It uses your own usage: about 9
agent runs in all. It adds a folder under `variants/`, two lines in
`src/main.js` and snapshots in `.loop/`, leaves the engine alone, and stops
on its own with a report. Want it? If so, what budget?"

The rules, word for word:

- Ask first: offer the loop, say plainly that it runs on the user's own usage, and start only when the user says yes and sets a budget.
- Stop and report when the rubric passes, after 3 rounds (or the number the user set), when the budget is reached, or when the same gap comes back with no new idea. "Until perfect" is never a stop condition.
- The user decides: if the user wants something else, including more realism, do what the user asks. The loop is a suggestion, never a hidden rule.
- Receipts, not claims: every round ends with something the user can open and try.
- Docs in step: every round's change updates the docs it touches, and a round whose docs still describe the old behaviour is not finished.
- The bar is a mode the user invents, never the real product this kit was simplified from or any existing game, app or product, and none of them is named as a reference.

**Inside the loop too, build every part yourself, whatever the concept.**
This holds for anything the user wants to add as they build from Brick
CityBall: spin on the ball, smarter bots, a camera that follows the player,
sound, a texture on the wall, a scoreboard, playing online. Each builder
writes its part in plain JavaScript from first principles, with no
third-party library and no shortcut unless the user names one, and gives
each step the time it takes to be understood, not just to work. For any
concept:

1. Work out with the user how it really works, in plain words.
2. Break it into the smallest steps that each do one thing.
3. Build each step as a small function of their own, with a test.
4. Explain what each step adds before moving to the next.

For example, a brick texture on the wall means working out where the wall's
corners land on the screen, which spot in the texture each part of the wall
shows, and how to draw it piece by piece, with a function for each, rather
than an image or 3D library. Smarter bots mean working out what a player
needs to know and decide, one rule at a time; sound means building a tone
from a wave before playing anything. Keep every step small enough to follow.
If the user would rather go faster, or names a library, do what they ask.

The user decides, always. If they say no, drop it and do not raise it again
this session. If they want something else, including more realism, do what
they ask, in good faith and with your best work. When the loop runs, follow
`loops/variant-advancement.md` step by step.
