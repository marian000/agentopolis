# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

Levels 1 and 2 are playable (stages 1 and 2). Do not start levels 3 and 4 until the author has played both and decided to continue. The spec is `DOCS/plan/agentopolis-plan.md` (in Romanian): read the relevant section before implementing anything.

## Commands

```bash
npm run dev                                 # http://localhost:5180
npm run build                               # type check, then dist/
npm test                                    # all tests, once
npm run test:watch
npx vitest run src/levels/level-2.test.ts   # one file
npx vitest run -t "same seed"               # tests whose name matches
npm run typecheck
```

There is no linter.

## Documentation

Plans, research and decisions live in `DOCS/` as Markdown, written in Romanian and indexed in `DOCS/README.md`: `plan/`, `design/`, `research/`, `decisions/`. Put new material in the matching folder and add it to the index.

## What this is

A browser tycoon game about running a company that delivers AI systems to clients. The game also explains how an LLM works inside (tokens, next-token prediction, temperature, context). Players place buildings (each maps to a real concept: small/large model, system prompt, context window, RAG, tools, router, evals, guardrails and so on), connect them with roads, and watch requests travel through as trucks.

All in-game text is in English and uses real AI and programming terms, each with a plain explanation a 14-year-old can follow.

The game is a learning tool for its author. Scope rule from the plan: a feature that neither teaches something about AI nor makes the game clearer stays out of the prototype.

## Stack and architecture

Vite, React and TypeScript for the UI; PixiJS for the 2D isometric map; Zustand for game state, saved in localStorage; Vitest. No backend.

```text
src/
  sim/        engine, formulas, events
  levels/     levels, buildings, reports and Codex terms, as data
  game/       saved progress, map editing rules, hints
  map/        road routing, truck timing, PixiJS drawing
  ui/         screens and styles
missions/     briefs for the real-world missions (in Romanian)
```

The proposed look, colours and screen flow are in `DOCS/design/wireframe.md`, and the in-game glossary text is in `DOCS/design/ai-codex.md`.

- `sim/` is a standalone TypeScript module that imports neither React nor Pixi. It takes the map, the requests and a seed, and returns events. The same seed must give the same result, so all randomness has to come from the seed.
- Levels are data, not code.
- A run flows one way: `simulate` returns events, `buildTrips` (`map/timeline.ts`) turns them into timed truck trips along the paths from `routeRoads`, and `CityView` plays them. `CityView` only draws; the rules stay in `sim/` and `game/`.
- `game/city-design.ts` holds every map edit as a pure function that returns a new design or a refusal. `hints.ts` turns refusals and `checkMap` problems into player text.
- Building names on the map are HTML buttons over the canvas, so the level also works with a keyboard. Keep it that way for new buildings.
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

- Build in the order of section 9. Stage 1 is the simulation for levels 1 and 2 with no graphics. After stage 2 there is a deliberate go/no-go decision by the author before levels 3 and 4.
- Out of the prototype: 3D, multiplayer, accounts, mobile version, music, level editor, real model calls.
- Simple shapes only until stage 5.
- The simulation values are invented for the game. The UI must say so, and each level report must state what was simplified.
- The next level unlocks only after the player adds the repo link for the current level's real-world mission.
- Use only invented data, never real client data.
- In the later "real mode", the API key stays on the server and spending is capped per session.
