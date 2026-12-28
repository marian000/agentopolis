# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

All six levels of the prototype are playable (stages 1 to 4). Stage 5, the portfolio, is prepared: see section 9 of `DOCS/plan/agentopolis-plan.md`. The game now grows into a strategy game where agents write the code and the player decides and checks: `DOCS/plan/strategy-expansion.md`. Stages 6 (a week at Frank's) and 7 (five contracts, large map in level 2) are built, and so are the crisis and the negotiation from stage 8 and the firm from stage 9. A debugging job with three broken Python programs is built too (`DOCS/plan/broken-code.md`), and so are a tour and hints on the levels, the contracts and the broken programs (`DOCS/plan/tutorial-and-hints.md`). The next step is a simulator of the player's own firm (`DOCS/plan/simulator.md`); its versions 1, a morning at Frank's, 2, the first four weeks, 3, it worked yesterday, and 4, the holiday, are built. Chapter 1 ends there. Chapter 2 (`DOCS/plan/chapter-2.md`) has started: its six jobs, the wrong part, build it twice (`DOCS/plan/shared-piece.md`), both phones ring (`DOCS/plan/two-phones.md`), someone else's change (`DOCS/plan/someone-elses-change.md`), behind closed doors (`DOCS/plan/closed-doors.md`) and one quarter (`DOCS/plan/one-quarter.md`), are built. All of them wait for the author to play them. The game is being put on one road (`DOCS/plan/one-road.md`): steps A, the road and the new city screen, B, practice that opens job by job, and C, the same strip on top and the same progress words everywhere, are built. The combined contracts of stage 8 and the skills check of stage 9 are not started. Both plans are in Romanian: read the relevant section before implementing anything.

## Commands

```bash
npm run dev                                 # http://localhost:5180
npm run build                               # type check, then dist/
npm test                                    # all tests, once
npm run test:watch
npx vitest run src/levels/level-2.test.ts   # one file
npx vitest run -t "same seed"               # tests whose name matches
npm run typecheck
npm run desktop                             # the game in an Electron window
npm run desktop:mac                         # installers, in release/
npm run desktop:win
```

There is no linter.

## Documentation

Plans, research and decisions live in `DOCS/` as Markdown, written in Romanian and indexed in `DOCS/README.md`: `plan/`, `design/`, `research/`, `decisions/`. Put new material in the matching folder and add it to the index.

## What this is

A browser tycoon game about running a company that delivers AI systems to clients. The game also explains how an LLM works inside (tokens, next-token prediction, temperature, context). Players place buildings (each maps to a real concept: small/large model, system prompt, context window, RAG, tools, router, evals, guardrails and so on), connect them with roads, and watch requests travel through as trucks.

The game is in English and Romanian. AI and programming terms stay in English in both, each with a plain explanation a 14-year-old can follow.

The game is a learning tool for its author. Scope rule from the plan: a feature that neither teaches something about AI nor makes the game clearer stays out of the prototype.

## Stack and architecture

Vite, React and TypeScript for the UI; PixiJS for the 2D isometric map; three.js for the 3D quarter; Zustand for game state, saved in localStorage; Vitest. No backend.

```text
src/
  sim/        engine, formulas, events
  levels/     levels, buildings, reports and Codex terms, as data
  game/       saved progress, map editing rules, hints
  map/        road routing, truck timing, PixiJS drawing
  ui/         screens and styles
  i18n/       the Romanian texts, and how they reach the screen
missions/     briefs for the six real-world missions (in Romanian)
```

The proposed look, colours and screen flow are in `DOCS/design/wireframe.md`, and the in-game glossary text is in `DOCS/design/ai-codex.md`.

- `sim/` is a standalone TypeScript module that imports neither React nor Pixi. It takes the map, the requests and a seed, and returns events. The same seed must give the same result, so all randomness has to come from the seed.
- Levels are data, not code.
- Only level 2 uses the PixiJS map. Levels 3 to 6 each have a pure module in `sim/` (`context.ts`, `retrieval.ts`, `agent.ts`, `evals.ts`), data in `levels/level-N.ts` and a screen in `ui/screens/`. They are deterministic and have no seed.
- Each `level-N.test.ts` from 2 up tries every possible setup and checks that only the ideas the level teaches can pass. Run it after any change to level data: a small change in wording can move an embedding or a token count and open a shortcut.
- The one road is the first thing a player sees (`#/city`): ten story episodes with the six levels as lessons between them, in the order of `levels/road.ts`, not 1 to 6. `game/road.ts` computes from the save what is done and what comes next; only lessons put off (`later`) are saved. Done means ended, not won. Go to a stop through `doorOf` and `enter`, because `enter` takes the firm along (`answerPhone`, `packBags`). Every episode and report ends with `ui/road/NextStop.tsx`, and replay buttons stay pale. The screens never show a level number.
- The other clients (Frank's week, the contracts, the crisis, the negotiation, the firm, the broken programs) are practice. `levels/practice.ts` says after which episode each one opens, and `game/practice.ts` computes that from the save. A job that has been touched never closes, and direct addresses always work.
- `ui/Strip.tsx` is the strip on top of every screen, drawn once in `App.tsx`: the place on the road (`placeOf` in `game/road.ts`), help, the Codex and the city. `Help` puts its buttons there through a portal, wherever it stands in a screen. The row below (`.day-head`) holds only what belongs to the job: title, money, hours, steps. Do not add links to other jobs, the city or the Codex there. Progress has six words: New, In progress, Done, Later, Next, Best.
- `game/road.test.ts` walks the road. It must keep proving that every stop leads to exactly one next, also after a bad ending, with lessons put off and from an old save.
- A week at Frank's (`#/frank/1` to `3`, then `#/frank/week`) is three days with one shared plan, `WeekPlan`. The rules are in `sim/desk.ts`, `release.ts` and `bill.ts`, the data in `levels/frank-week.ts`, all texts about results in `levels/frank-stories.ts`, and credits, hours and safety in `game/week.ts`. Results are always computed from the plan, never saved.
- `levels/frank-week.test.ts` plays every safe week. It must keep proving that each day has at least two good ideas and that no plan is best both before and after the snow.
- The five contracts (`#/contract/<id>`) share one engine, `sim/contracts/contract.ts`: options cost hours, every kind of case goes through the contract's `visit` rule, and the same options play a season now and one later. Each contract is a rule in `sim/contracts/<id>.ts` and data in `levels/contracts/<id>.ts`, with no screen code of its own. The player's Python program is data too: lines that appear or disappear with options.
- `levels/contracts/contracts.test.ts` plays every plan. It must keep proving that the best plan now differs from the best plan later, that traps never win, and that every outcome can be reached.
- Three jobs are decided step by step, not planned at once: the crisis (`#/incident`), the negotiation (`#/deal`) and the firm (`#/firm`). Each has its rules in `sim/{incident,deal,firm}.ts` and its data and texts in `levels/`, and they share `game/live.ts` (what is saved) and `map/live.ts` (who drives). Only the crisis uses a seed, to draw the cause. A decision is saved before its animation plays, so a reload cannot take it back.
- Their tests try every plan. They must keep proving that the clues change the best first move in the crisis, that no offer pleases both directors, and that the best firm now is not the best firm later.
- The broken programs (`#/debug`) are a fourth step-by-step job: the rules are in `sim/debug.ts`, the programs, evidence and texts in `levels/debug.ts`. A repair replaces one line, and what the owner reads and what the log says are always computed. `levels/debug.test.ts` tries every repair and must keep proving that only the root cause passes and that a rehearsal never judges. A change to a line of shown code needs the same change in the rule.
- A morning at Frank's (`#/morning`) is one visit in five steps: watch, sort the questions, tell Frank, build, prove. The rules are in `sim/morning.ts`, the texts in `levels/morning.ts`, what follows from the saved decisions in `game/morning.ts`, where Dana walks in `map/morning.ts`, and the drawing in `ui/morning/`. `run` picks one of two problems. Minutes, notes and money are always counted from the five trips, never written by hand.
- `levels/morning.test.ts` tries every build and promise. It must keep proving that both problems can be solved with and without a model, that the plan that earns most is not the best per hour, that shortcuts never win, and that every harm of the next morning also shows up in the free test messages.
- The first four weeks (`#/weeks`) are the player's own firm with two possible clients. The rules are in `sim/weeks.ts`, the texts in `levels/weeks.ts`, what follows from the saved work in `game/weeks.ts`, who moves where in `map/weeks.ts`, and the drawing in `ui/weeks/`. Only the moves are saved, and `play` replays them. A move that is no longer possible is skipped. `run` picks one of three causes at Nora's. Frank's systems come from `sim/morning.ts`, so a change there moves the money here.
- `levels/weeks.test.ts` plays every firm. It must keep proving that shortcuts win in week 4 and never in week 12, that at least two different firms stand, that the bank never falls below zero in the four weeks, and that a wrong diagnosis cannot be sold as the right one.
- It worked yesterday (`#/yesterday`) is week 5 of that firm: a paying client calls because the system stopped helping. The rules are in `sim/yesterday.ts`, the texts in `levels/yesterday.ts`, who calls in `game/yesterday.ts`, who stands where in `map/yesterday.ts`, and the drawing in `ui/yesterday/`. It keeps a copy of the firm and the steps, and `playCall` replays them. `run` picks one of three causes. Without a client who can call, the player gets an example with Nora.
- `levels/yesterday.test.ts` tries every repair, line and rule. It must keep proving that the three causes look the same from outside, that only the right repair after reading its code keeps the client, that switching off earns more than a useless start, and that the old test stays green all the time.
- The holiday (`#/holiday`) is weeks 7 to 9 of that firm: the player leaves for five days and hands the work to Sam. The rules are in `sim/holiday.ts`, the texts in `levels/holiday.ts`, which client and firm in `game/holiday.ts`, where every paper lies in `map/holiday.ts`, and the drawing in `ui/holiday/`. It keeps a copy of the firm after the call, and the steps. `run` picks one of three weeks, and in every second price week the supplier takes the new list back on Thursday. An old price looks right: Sam finds it only against the price list, never by careful reading.
- `levels/holiday.test.ts` tries every handover that the hours allow. It must keep proving that the system alone, Sam alone, Sam reading everything and leaving work for yourself each fail in some week, that no handover is the best in every week, that a careful one survives them all for less money, and that nobody loses the client without a sign in a rehearsal.
- The wrong part (`#/part`) opens chapter 2: Nora's system sent a part that does not fit. The player follows one request through search, reranker, pages, model and check, changes one part, replays the same twelve requests, makes a promise, launches, and meets a second supplier. The rules are in `sim/part.ts`, the catalogs and requests in `sim/part-catalog.ts`, the texts in `levels/part.ts`, what follows from the saved steps in `game/part.ts`, places in `map/part.ts`, and the drawing in `ui/part/`. How a request ends is never written down: `trace` computes it from the pages of the catalogs. `run` picks one of three seasons.
- `levels/part.test.ts` plays every version at the launch with every version after it. It must keep proving that every promise can be kept in every season and that keeping it beats every broken one, that no version wins everywhere, that two versions look equal at the launch and differ with the second catalog, that old tests stay green when that catalog comes, and that the check lets a guess through when the page does not say it.
- Build it twice (`#/twice`) follows it: Frank wants the reader that takes the numbers from Nora's delivery slips. The player empties the box that the agent packed, chooses one shared reader or a copy, and decides every week which shop gets which version. The rules and slips are in `sim/twice.ts`, the texts in `levels/twice.ts`, what follows from the saved steps in `game/twice.ts`, and the drawing in `ui/twice/`. What the reader writes is never written down: `read` and `judge` compute it from the slip and from what is installed. `run` picks one of three seasons. Printed numbers on a slip stay in an element with `lang="en"`, because the comma is a part of the puzzle.
- `levels/twice.test.ts` tries every plan. It must keep proving that the three seasons have different winners and no habit wins everywhere, that a version held back arrives with the next one, that slips and rights never move between the shops, and that every loss can be seen in a trial first.
- Both phones ring (`#/phones`) is one Friday with three clients and too few hours, then a Monday, then a Friday without the player. The rules are in `sim/phones.ts`, the texts in `levels/phones.ts`, what follows from the saved steps in `game/phones.ts`, the line of guests and Nora's truck in `map/phones.ts`, and the drawing in `ui/phones/`. It is played in the 3D quarter: `ui/quarter/useQuarter.ts` runs the map for this screen and for `#/quarter`, and `Work` in `quarter-view.ts` is what a job shows on it. A label, a colour or a time of day appears only after its paper was opened, and opened papers are saved. In the rules, every guest of the hotel passes the model and then the front desk, one at a time, and is followed to the end, also after closing. `run` picks one of 24 Fridays, made of four independent facts. `knownAt` says what has already happened, and a screen may show nothing else. A job counts from its end.
- `levels/phones.test.ts` tries every order of jobs on every Friday. It must keep proving that each client is sometimes the best first call, that no habit wins on any Friday, that a faster model saves nobody when the desk is full, that nothing done only for today helps the next Friday, that the papers together tell all 24 Fridays apart, that a plan made without opening the papers costs more, and that no best plan uses an idea that the third hint rules out. Every job is right on some Friday, so a hint may never name one.
- Someone else's change (`#/change`) is one evening with one release. Agents wrote five changes, and the player has three half hours to check them. The texts are in `levels/change.ts`, what follows from the saved steps in `game/change.ts`, and the drawing in `ui/change/`. Checks are saved, but what is put in the release is saved only when it is signed. Before a check, a text may only use what `Seen` holds. The rules are in `sim/change.ts`: `hotelDay` follows every message, and nothing there knows which changes do not go together. `eveningOf` draws what can be seen before the truth, so that the one never tells the other. How the assistant behaves (`asks`) cannot be read in the code, only tried.
- `levels/change.test.ts` searches every evening for the best way to check. It must keep proving that judging the changes one by one loses, that no release is right on most evenings, that no first check is always best, that an agent's proof is always true, that a replay shows only what is in the box, and that the third hint rules out only a release without a check and an empty one.
- Behind closed doors (`#/doors`) is one week at a vet clinic: the player chooses which work to take and who gets which part of a private message, then signs three promises or refuses. The texts are in `levels/doors.ts`, what follows from the saved steps in `game/doors.ts`, and the drawing in `ui/doors/`. The jobs and doors are saved at every change, apart from the steps, because a look that shows nothing new is not saved. The rules are in `sim/doors.ts`: a sentence is a list of facts, four doors let it through whole, as a form or not at all, and `trace` follows it. Nothing there may know that a sentence is dangerous. What somebody learned too much is counted from what arrived. `seasonOf(run)` draws a clinic, and all of it can be seen. A look (`Look`) keeps the doors it was made with, and `unseen` goes by who receives something, never by danger.
- `levels/doors.test.ts` tries every plan in every clinic. It must keep proving that a broken promise never wins although it nearly always pays more, that no habit wins in half of the clinics, that refusing is sometimes right, that no single fact about a clinic gives the plan away, that every harm can be seen first in a message that the player can open, and that a hint rules out only what no best plan does and never says that refusing can be right.
- One quarter (`#/rollout`; the name `quarter` belongs to the 3D quarter) closes chapter 2: a delivery company wants the slip reader in its shops, and the player decides in week 3, again in week 8, and signs an offer in June. The rules are in `sim/rollout.ts`, the texts in `levels/rollout.ts`, what follows from the saved steps in `game/rollout.ts`, and the drawing in `ui/rollout/`. The steps are saved, and the plan in work as `draft`, which `draftOf` cleans. A pile of shops gets its colour only after its slip was opened. `verdictOf` reads each shop's slip with `read` from `sim/twice.ts`; a missing box size gives null, never a number. `playWeeks` plays this quarter, the next one and what is signed in June with the same rules. In week 3 `forecast` must show the weeks as if nobody else came. Runs 0 and 1 begin in the same way.
- `levels/rollout.test.ts` tries every plan. It must keep proving that no habit is best in more than half of the beginnings, that the future changes nothing before week 8, that every tool is in some best plan and none in all, that nothing built is never best with twenty shops, that every hour, question and dollar is counted alike before and after June, and that a hint rules out only what no best plan does, whatever was decided in week 3.
- The 3D quarter (`#/quarter`) is a look test for the endless city in `DOCS/plan/endless-city.md`: no rules, nothing saved, except that both phones ring is played in it. `map/quarter/plan.ts` says where everything stands and moves, as pure functions of time, and `light.ts` gives the light by hour. `quarter-view.ts` draws it with three.js and loads only on that screen. Buildings are made in code from our own pieces (`mesher.ts`, `houses.ts`, `things.ts`, `ground.ts`), and one material (`material.ts`) draws brick, tiles and windows from the place in the world, so there are no image files. A new thing that repeats must be instanced, one drawing call for all copies. The Romanian test skips `material.ts`, because its strings are shaders. The author accepted the 3D direction on 25 December 2026. This screen must also work on a phone, upright and on its side: one finger moves the map, two zoom and turn it, names that would cover each other wait, and touch screens get `BasicShadowMap`, because the soft shadows turn the whole city dark in the iOS Simulator.
- Help lives in `levels/help.ts` (tour steps and hints, as data), `game/help.ts` (which hint opens next) and `ui/help/`. It covers the six levels, the contracts, the broken programs, the morning, the first four weeks, week 5, the holiday, the wrong part, build it twice, both phones ring, someone else's change, behind closed doors and one quarter. Level 6 has two sets of hints, before and after Frank changes his mind. A tour step points at an element by `data-tour`, and explains controls, never choices. A step with `mayBeGone` is left out when its part is not on the screen. The third hint rules out one wrong idea; `levels/help.test.ts` must keep proving that it never rules out, and no hint ever names, a choice from a best plan or a working program.
- Texts are written in English everywhere, also in tests. `i18n/jsx-runtime.ts` replaces React's JSX runtime and translates what reaches an HTML element, with the English text as the key. A new or changed text needs an entry in `i18n/ro/` (or in `same.ts`, if it stays English on purpose). `i18n/ro.test.ts` reads every text from the source and plays every plan, and fails when one is missing. Use `tr` only for text that does not go through JSX. The placeholders are explained in `DOCS/decisions/languages.md`.
- Mark an element with `lang="en"` when its text must stay English, such as the words of the toy model in level 1.
- Romanian is longer. Check that a changed screen still fits 1280×720 in both languages.
- The maps at Frank's and in the contracts are SVG drawn by React (`ui/frank/Stage.tsx`). `map/district.ts` and `map/job.ts` decide who drives where and when, as pure functions of time. With reduced motion a scene jumps to its end.
- `store.ts` keeps the player's setup for each level, so renaming an id in level data breaks saved games.
- A run flows one way: `simulate` returns events, `buildTrips` (`map/timeline.ts`) turns them into timed truck trips along the paths from `routeRoads`, and `CityView` plays them. `CityView` only draws; the rules stay in `sim/` and `game/`.
- `game/city-design.ts` holds every map edit as a pure function that returns a new design or a refusal. `hints.ts` turns refusals and `checkMap` problems into player text.
- Building names on the map are HTML buttons over the canvas, so the level also works with a keyboard. Keep it that way for new buildings.
- `?visit` in the address hides the mission star, shows the practice list from the start and has its own save (`agentopolis-visit`). No level is locked, with or without it.
- A push to `main` on GitHub tests, builds and publishes the game (`.github/workflows/pages.yml`).
- `desktop/main.js` is the Electron app: it serves `dist/` from its own `agentopolis://` address, so progress stays put between versions. Keep game code out of it. `release/` holds the installers and is not in git.
- `Progress` is what localStorage keeps. When its shape changes, raise the version in `store.ts` and migrate, or players lose their save.
- `simulate` plays one seeded run and returns events, for animating the map. `expectedScore` computes the exact average, and is the only thing `meetsGoal` should judge. Both follow roads through `planCity`, so a new building rule belongs in `city.ts`, and a rule that changes answers must be added to both.
- A building with several outgoing roads splits requests at random; only a router sorts them.
- `checkMap` lists problems for the UI to explain; `simulate` and `expectedScore` throw on a map that has any. Pass the level's `limits` to `checkMap` too.

## Simulation model

The formula and parameters are in section 7 of the plan. Quality is clamped to 0.02–0.98 and is the probability of a correct answer.

Level 2 (model routing) has 70 easy and 30 hard requests; passing needs at least 75% correct for at most 400 credits. These expected results, with a clear prompt, are the acceptance tests for stage 1:

| Solution | Mean correct | Cost | Passes |
|---|---|---|---|
| Small model only | 69.8% | 100 | No (quality) |
| Large model only | 89.8% | 1000 | No (budget) |
| Router: easy to small, hard to large | 75.8% | 370 | Yes |

Without the clear prompt the router drops to 65.8%, so the level requires both ideas. `level-2.test.ts` proves this by trying every possible map; keep that test passing when changing building rules. The passing margin is thin: score from the expected value, never from a single random run.

## Constraints

- Build in the order of section 9. The author ticks a stage after playing it, not when the code is done.
- Out of the prototype: multiplayer, accounts, music, level editor, real model calls. 3D belongs to the endless city, not to the six levels. Only the 3D quarter is made for phones; the other screens were only checked for not scrolling sideways at 375 px.
- Simple shapes only until stage 5.
- The simulation values are invented for the game. The UI must say so, and each level report must state what was simplified.
- The real-world missions are optional. Nothing on the road waits for a project link, it only earns a star. The days at Frank's are open from the start, in order.
- The player never types code. They choose, read and check.
- A hint or a result names the problem, never the solution. Hints are free, and the result only shows how many were used. A rehearsal never says “passed”.
- Use only invented data, never real client data.
- In the later "real mode", the API key stays on the server and spending is capped per session.
