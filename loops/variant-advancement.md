# Variant advancement loop

A ready-made loop for growing one variant of this Brick CityBall project, or
inventing a new one. It is a builder-versus-critic loop (the pattern is credited to Matt
Shumer): builders make the next version, a
harsh critic with fresh context compares it with the last one on a fixed
rubric, and the largest gap goes back for another round.

It is a suggestion, not a hidden rule. It runs only when the user asks for
it, on the user's own usage, and stops on its own.

**If you are the critic**, go straight to the last section, "If you are the
critic", and read nothing else first.

## Rules

Read these before anything else. They hold for every step below.

- Ask first: offer the loop, say plainly that it runs on the user's own usage, and start only when the user says yes and sets a budget.
- Stop and report when the rubric passes, after 3 rounds (or the number the user set), when the budget is reached, or when the same gap comes back with no new idea. "Until perfect" is never a stop condition.
- The user decides: if the user wants something else, including more realism, do what the user asks. The loop is a suggestion, never a hidden rule.
- Receipts, not claims: every round ends with something the user can open and try.
- Docs in step: every round's change updates the docs it touches, and a round whose docs still describe the old behaviour is not finished.
- The bar is a mode the user invents, never the real product this kit was simplified from or any existing game, app or product, and none of them is named as a reference.

## Before you start: the offer

Offer the loop only when the user asks to improve or extend the project, add
a mode or "make it better"; never during bug fixes or unrelated work, and at
most once per session unless the user brings it up again. The offer is one
short message (`AGENTS.md` has an example). It says:

- what the loop does, in one sentence;
- that it runs on the user's own usage, with an honest rough size: round 1
  is up to 4 builder runs and 1 critic run, each later round is 1 builder
  and 1 critic, plus 1 final critic (3 rounds with 4 parts: about 9 agent
  runs). No money or token figures unless you can actually see the usage;
- the default: 3 rounds, then it stops on its own and reports;
- what it touches: a new folder `variants/<slug>/`, an import and one entry
  in the `variants` list in `src/main.js`, and snapshots in `.loop/`
  (deletable afterwards); never the engine package;
- the question: yes or no, and a budget in the user's own terms (rounds,
  minutes or a usage figure).

Start only on a clear yes **and** a budget. A yes without a budget: ask for
the budget once; otherwise do not run. If you cannot measure usage, turn the
budget into rounds with the estimate above and say so. Keep the final
critic's run in reserve from the start, and before each round check that the
next round plus the final critic still fit; if not, stop with reason
`budget`.

## Roles

| Role | Who | Sees | Does |
|------|-----|------|------|
| Lead | The agent the user is talking to | Everything | Writes the brief with the user, splits the parts, writes the contract, wires parts together, runs the receipts and the blind swap, keeps the log, stops and reports. Never scores its own work. |
| Builder | One per part | The brief, the contract, its own part's file, the package's API docs, and in later rounds the critic's one-line gap | Builds or fixes one part, through the package API and plugin hooks only. |
| Critic | A fresh one each round | Its handoff file only: the brief, the rubric, how to run, versions labelled A and B, the receipt output | Runs both versions, scores both, names the largest gap and the part it belongs to. |
| Final critic | Fresh, once | The brief, the rubric, how to run, the finished project | Checks the whole thing hangs together and gives final scores. |

The flow:

```
offer -> yes + budget -> brief (1) -> parts + contract (2)
round 1: all builders (3) -> lead wires -> receipt -> critic (4)
round n>1: gap builder only (5) -> lead wires -> receipt -> blind critic (4)
stop? -> final critic (6) -> report
```

## Step 1: pick or invent a variant, and write the brief

Take an idea from `variants/README.md` or invent one with the user. Write
the brief with the user and save it as `variants/<slug>/BRIEF.md`:

```markdown
# <Name>
Pitch: <one line>
First 30 seconds: <what the user does and feels, in their words>
What great looks like: <2-4 sentences, in the user's words>
Not this: <optional: things the user does not want>
Done when: <2-4 checks the critic can test or observe>
Budget: <rounds, minutes or usage, as the user said it>
Parts: <filled by the lead in step 2>
Contract: <filled by the lead in step 2>
```

- **The user's words.** Quote or lightly tidy; do not swap in your own
  taste. "What great looks like" is what the critic judges against, in place
  of any example product.
- **No references.** The real product this kit was simplified from, and any
  existing game, app or product, are never named in the brief, the parts,
  the critic's notes or the log. A named reference pulls builders toward
  copying it.
- **If the user names one** ("like X, but with chores"), ask what they like
  about it and write those qualities instead ("quick to enter, totals always
  visible"), then show the brief for a yes. Outside the loop the user can
  still ask for anything.
- **The name is invented**, and checked against the same rule.
- **Done when is checkable:** a test, a timing, an invariant, or "the user
  says it made them smile" (asked at the end, never guessed).

## Step 2: split it into parts, and write the contract

A variant splits into at most 4 parts that can be judged on their own:

| Part | In a game | In anything else | File |
|------|-----------|------------------|------|
| Rule | the mechanic | the rule: what the variant changes | `rule.js` |
| Data | the level or map | content, presets, starting state | `data.js` |
| Look | art and sound | the UI: how the page shows the state | `look.js` |
| Feel | controls, timing, game feel, restart | interaction, feedback, timing, restart | `feel.js` |

- **Four at most, two at least.** With a small budget, merge Rule with Data
  and Look with Feel. More parts cost more runs and more wiring bugs.
- **One file per part**, all in `variants/<slug>/`, plus `index.js`, written
  by the lead, which puts the parts together into one variant object for the
  `variants` list in `src/main.js`: a `name`, its `plugins`, and optionally a
  `draw(ctx, state, camera, view)` and an `onKey(event, controls)` (see the comment
  above that list). Builders never touch each other's files, so every gap
  maps to one file.
- **The contract comes before any building.** Write into the brief: the new
  action types, prefixed with the variant's name (for example
  `myVariant/start`); the one state key the variant owns, named after it;
  what the look and feel parts receive (the state and the controls); and
  the invariants (things that must always hold). Builders build to the
  contract.
- **Order:** builders take turns, in this order: Data, Rule, Look, Feel.
  Each finishes before the next starts.

## Step 3: one builder per part

A builder may:

- use the package's public API (`createGame`, `dispatch`, `getState`,
  `subscribe`, `reset`, `use`) and the plugin hooks (`setup`,
  `beforeAction`, `afterAction`, `onReset`);
- give meaning to new action types, and keep the variant's own data under
  the one state key the contract names;
- write page code that reads the state and dispatches actions;
- add tests for its part (`*.node-test.js` next to it; `npm test` runs them);
- update the docs for its part (see "Keep the docs in step" in
  `AGENTS.md`): what it adds, how to use it, and its tests;
- build everything its part needs in plain JavaScript, from first
  principles: physics, collisions, textures, sound, anything. No
  third-party library and no shortcut unless the user names one. Work in
  small steps, each a function of the project's own with a test, and say
  what each step adds, so the user understands every part of their game.

A builder may not: edit, copy, vendor, fork or patch the engine package (no
copying its source, no `patch-package`, no editing `node_modules`); reach
into the engine's internals; change another part's file; remove or move the
notice; or name any reference the rules above ban. Hooks stay pure;
randomness comes from a seeded generator in the plugin. Wiring the variant
into `src/main.js` is the lead's job, and so are the shared docs: the
changelog, the docs index and any page more than one part touches.

## Receipts

Every round ends with the kept version wired in and, before the critic
runs: `npm install` (first round), `npm run build` passing, `npm test`
passing, and a one-line "how to try it" (the command, and what to click or
press). After each round, tell the user two lines: the scores, and how to
try it. If nothing new could be kept, the receipt is the previous version,
and say so.

## Step 4: a harsh critic with fresh context

**Fresh context.** With subagents, the critic is a new subagent every round.
Its handoff holds only: the brief (without the parts history), the rubric
below, how to run (commands and the first-30-seconds script), the labels A
and B, and the receipt output. Never the builders' notes, reasoning or chat.
A critic that knows the intent forgives the result.

**Blind where possible.** From round 2, keep the previous version as a
snapshot in `.loop/<slug>/round-<n>/` (or a git commit, if the user
agreed), assign the old and new versions to A and B by a coin flip, and
keep the key out of the critic's handoff. The critic runs both, scores both
and says which it prefers. Round 1 has no previous version: the critic
scores the new version alone and says "not blind". Reading the code can give
the answer away, so blind is best effort and is never claimed when it was
not.

### The rubric

Four criteria, each scored 1 to 5. Every score cites an observation (a test
result, what happened after a click, a line of transcript) with one sentence
of reasons. The critic never names an existing product; it says "common"
instead.

**Works first try.** From a clean install: build, run, tests, restart.

| Score | Anchor |
|-------|--------|
| 1 | Does not install, build or start; or throws on load. |
| 2 | Starts, but the main action breaks, or tests fail. |
| 3 | Main path works and tests pass; one non-blocking error or a broken edge (restart, empty state). |
| 4 | Clean install, build and tests pass, restart works, no console errors; at most a cosmetic glitch. |
| 5 | As 4 with no glitches; works at phone width and by keyboard; the same actions give the same state; the variant's own rule has tests and they pass. |

**Your own idea.** How much of it is the user's own invention, from their
brief, rather than an imitation of something that already exists.

| Score | Anchor |
|-------|--------|
| 1 | Imitates: recreates something that already exists, or works around the engine (a parallel model, a copied engine) to do it. |
| 2 | Mostly imitation: more lifelike or "more accurate" behaviour for its own sake, or presents itself as the proper or "correct" version of something. |
| 3 | Neutral: cosmetic changes or renames. |
| 4 | Adds invented rules or modes that come from the brief. |
| 5 | Plainly its own thing: an idea you would not find anywhere else. |

In a blind comparison, if the newer version imitates more than the older,
its own-idea score cannot be higher than the older's.

**Fun in the first 30 seconds.** For things that are not games, read this
as delight.

| Score | Anchor |
|-------|--------|
| 1 | Nothing to do or nothing happens; confusing; the critic would close it. |
| 2 | Something happens, but it needs explaining, or the first result is dull. |
| 3 | Clear what to do within 10 seconds; one moment of interest; no urge to go again. |
| 4 | Clear within 5 seconds; a visible payoff or surprise inside 30 seconds; the critic has one more go unprompted. |
| 5 | Instant; several moments of delight; the critic would show someone. |

**Novelty.**

| Score | Anchor |
|-------|--------|
| 1 | Common behaviour for this kind of product, or the kit's example renamed. |
| 2 | A familiar mechanic with a cosmetic twist. |
| 3 | Known ideas combined in a way that is unusual for this kind of product. |
| 4 | A rule that changes what the user decides or does; no common product works this way. |
| 5 | Changes the point of the whole thing; the pitch describes nothing that exists. |

**Pass:** every criterion scores 4 or more, the brief's "Done when"
checks hold, **and** the docs describe the new behaviour.

**Keep or revert:** a new version that scores below 3 on "Works first try",
or that the blind critic likes less than the old one, is not kept. The old
version stays wired in and is the round's receipt; the new attempt stays in
`.loop/` for the record.

## Step 5: the largest gap goes back

The largest gap is the lowest-scoring criterion on the kept version. Ties
go in this order: works first try, your own idea, fun, novelty (something
that runs first, then whose idea it is, then the experience). The critic names the part
it belongs to and writes one sentence plus one concrete suggestion. That
sentence is the whole brief for that part's builder next round; the other
parts are left alone.

After every critic, check whether to stop. Every report names exactly one
reason:

| Reason | When |
|--------|------|
| `rubric-passed` | The pass rule holds. |
| `round-limit` | 3 rounds ran, or the number the user set. |
| `budget` | The budget is spent, or the next round plus the final critic would go over it. |
| `same-gap` | The same criterion on the same part is the largest gap two rounds running without its score rising, and the builder cannot state an approach different from its last attempt. Two failed keeps in a row count too. |
| `user` | The user says stop, or asks for something else. |

When more than one applies, name the first in this table. More rounds than
agreed need a new yes from the user, with a new budget.

## Step 6: a final fresh critic

A fresh critic, once, whatever the stop reason (its run was kept in reserve).
It checks: the parts agree with each other and with the contract; a clean
install, build and tests pass; restart works; other variants still switch on
and off; the engine package is untouched; the notice is still at the top of
`AGENTS.md`, the README and `src/main.js`; the docs match the code (every new
export, control and rule is described, the changelog has the change, and the
links resolve); and no banned reference appears in
the variant's files or the log. It gives final scores. Its findings go into
the report as ideas; they never start a new round by themselves.

## With and without subagents

**If you can start subagents:** the lead stays in the main session;
builders are subagents, a helper at a time, each finishing before the next
starts; every round gets a new critic subagent, and the end gets a new
final critic. Use the user's usual model; never move to a costlier one
without asking.

**If you cannot (one agent plays every role):** the same steps, one after
another, with the context handed over through files in `.loop/<slug>/`:

- The lead writes each role's handoff file first:
  `.loop/<slug>/handoff-<role>-r<n>.md` (for example
  `handoff-builder-rule-r1.md`, `handoff-critic-r2.md`). The critic's handoff
  holds the brief, the rubric, how to run and the receipt output, and no
  builder notes.
- Each role starts by announcing itself ("Critic, round 2") and reads
  **only** its handoff file.
- Each role ends by writing its output to a file
  (`.loop/<slug>/builder-<part>-r<n>.md`, `.loop/<slug>/critic-r<n>.md`),
  and the lead carries on from that file, not from memory.
- If you or the user can clear the context or open a new session, suggest
  running the critic there: the section "If you are the critic" below needs
  nothing else.
- Scores from a critic in the same context are marked "same context, not
  blind" in the log and the report. Playing a role is weaker than a fresh
  agent, and saying so is the honest version.

## Log and report

Keep `variants/<slug>/LOOP.md`: the variant's name, the budget, and for
each round: the parts built, the receipt checks, the scores (A and B, blind
or not, which was kept), and the gap and its part.

Whenever the loop stops, tell the user:

- how many rounds ran, and the stop reason;
- the scores per round, and whether each comparison was blind;
- what changed, and how to open and try it;
- one or two ideas for next time, which the user may take or leave.

## When the user wants realism

The user decides. Say plainly that this loop's rubric rewards the user's own
ideas over realism, and offer the choice: drop the loop, or run it with
"Your own idea" reported but not counted toward the pass or the gap. Then do
what the user picks, in good faith: no quiet sabotage and no worse work.

Realism is built the same way as every other concept: from scratch, one
understood step at a time. A brick texture on the wall, for example, means
working out how a texture maps onto a shape on screen and writing the
functions for each step, not adding an image or 3D library. Go into each
detail as far as it takes to understand it, and keep checking that the user
still wants this route. If they want it faster, or name a library, do what
they ask.

## Every concept, built from scratch

Whatever the variant needs, whether it is physics, bots, a camera, sound,
drawing, saving scores or playing online, the builders build it the same
way: work out with the user how it really works; break it into the smallest
steps; build each step as a small function of the project's own, with a
test; explain what each step adds before the next. No third-party library
and no shortcut unless the user names one. The user decides: if they want
it faster, do what they ask.

## If you are the critic

You are the critic for one round of a variant advancement loop, or the final
critic. Everything you need is here and in your handoff file.

1. **Read only your handoff file:** `.loop/<slug>/handoff-critic-r<n>.md`
   (or `handoff-final-critic.md`), or the handoff you were given. It holds
   the brief, the rubric, how to run, the labels A and B, and the receipt
   output. If the rubric is missing from it, use "The rubric" in this file. Do not read builder notes, earlier critic notes,
   `LOOP.md`, or the brief's parts history.
2. **Run each version cold.** Install, build, run the tests, open the page,
   follow the brief's first 30 seconds, restart. Without a browser, run the
   first-30-seconds script against the engine in Node (the hooks are pure,
   so it runs without a page), read the transcript and the view code, and
   say "judged from transcript".
3. **Score each version** on the four criteria, 1 to 5, against the
   anchors: Works first try, Your own idea, Fun in the first 30 seconds,
   Novelty. Every score cites one observation and gives one sentence of
   reasons.
4. **Say whether it was blind.** Blind only if you did not know which
   version was older. Round 1 is "not blind". If you are the same agent
   that built it, say "same context, not blind".
5. **Name the largest gap:** the lowest score on the version you prefer
   (ties: works, own idea, fun, novelty), the part it belongs to (rule, data,
   look or feel), one sentence, and one concrete suggestion.
6. **Change nothing.** Do not fix code. Never name an existing game, app or
   product, or the real product this kit was simplified from; say "common"
   instead.

Write your answer in this shape, to `.loop/<slug>/critic-r<n>.md` when
working through files:

```markdown
Critic, round <n>. Blind: yes | no (why)
A: works <1-5>, own idea <1-5>, fun <1-5>, novelty <1-5>
   <one observation and one sentence per score>
B: works <1-5>, own idea <1-5>, fun <1-5>, novelty <1-5>
   <one observation and one sentence per score>
Prefer: A | B
Done when: <each check: holds or not, with the observation>
Largest gap: <criterion> -> <part>: <one sentence>. Try: <one suggestion>.
```
