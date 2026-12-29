import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { agentIdeas, answerIdeas, cityIdea, contextIdeas, evalIdeas, libraryIdeas, nextHint, noHints } from '../game/help';
import { askHint, backToCode, chooseRepair, closeSeason, finishTour, newGame, openBug, openClinic, pickOptions, reopenContract, useGame } from '../game/store';
import { runAgent } from '../sim/agent';
import { playConversation, type Treatment } from '../sim/context';
import { creditsFor, isSafe } from '../sim/contracts/contract';
import { BUGS, isRepaired } from '../sim/debug';
import { runEvals } from '../sim/evals';
import { askLibrary, averageTokens, type ChunkSize } from '../sim/retrieval';
import { expectedScore, meetsGoal } from '../sim/simulation';
import { contracts } from './contracts';
import { CONTRACTS, everyPlan } from './contracts/contract';
import { bugInfo, everyRepair } from './debug';
import { hints, ideas, tours, TOURS, type HintId } from './help';
import { level1 } from './level-1';
import { level2 } from './level-2';
import { level3 } from './level-3';
import { level4 } from './level-4';
import { level5 } from './level-5';
import { level6 } from './level-6';

const textsOf = (id: HintId) => [hints[id].look, hints[id].ask, ...Object.values(hints[id].not)];

describe.each(CONTRACTS)('hints for contract %s', (id) => {
  const contract = contracts[id];
  const safe = everyPlan(contract).filter((plan) => isSafe(contract, plan));
  const best = (['now', 'later'] as const).flatMap((season) => {
    const top = Math.max(...safe.map((plan) => creditsFor(contract, plan)[season]));
    return safe.filter((plan) => creditsFor(contract, plan)[season] === top).flat();
  });

  it('rule out only what no best plan uses', () => {
    for (const option of Object.keys(hints[id].not)) {
      expect(contract.options).toHaveProperty([option]);
      expect(best).not.toContain(option);
    }
  });

  it('never name a choice of a best plan', () => {
    for (const text of textsOf(id)) for (const option of best) expect(text.toLowerCase()).not.toContain(contract.options[option]!.name.toLowerCase());
  });
});

describe.each(BUGS)('hints for the program %s', (bug) => {
  const cures = everyRepair(bug).filter((fixes) => isRepaired(bug, fixes)).flat();

  it('rule out only what no working program uses', () => {
    for (const fix of Object.keys(hints[bug].not)) {
      expect(bugInfo[bug].fixes).toHaveProperty([fix]);
      expect(cures).not.toContain(fix);
    }
  });

  it('never name a repair that works', () => {
    for (const text of textsOf(bug)) for (const fix of cures) expect(text.toLowerCase()).not.toContain(bugInfo[bug].fixes[fix]!.name.toLowerCase());
  });
});

describe('hints for level 2', () => {
  const city = (...roads: [string, string][]) => ({
    buildings: [...new Set(roads.flat())].map((id) => ({ id, kind: id as 'client' })),
    roads: roads.map(([from, to]) => ({ from, to })),
  });

  it('rule out only cities that cannot pass, even with clear instructions', () => {
    const cities: Readonly<Record<string, ReturnType<typeof city>>> = {
      small: city(['requests', 'system-prompt'], ['system-prompt', 'small-model'], ['small-model', 'client']),
      large: city(['requests', 'system-prompt'], ['system-prompt', 'large-model'], ['large-model', 'client']),
      both: city(['requests', 'system-prompt'], ['system-prompt', 'small-model'], ['system-prompt', 'large-model'], ['small-model', 'client'], ['large-model', 'client']),
    };
    expect(Object.keys(hints.router.not)).toEqual(Object.keys(cities));
    expect(Object.keys(ideas.router!)).toEqual(Object.keys(cities));
    for (const [idea, map] of Object.entries(cities)) {
      expect(meetsGoal(expectedScore(map, level2.requests), level2.goal)).toBe(false);
      expect(cityIdea({ ...map, buildings: map.buildings.map((one) => ({ ...one, tile: { x: 0, y: 0 } })) })).toEqual([idea]);
    }
  });

  it('never name the missing building', () => {
    for (const text of textsOf('router')) expect(text).not.toMatch(/router|system prompt/i);
  });
});

const subsets = <T,>(items: readonly T[]) => items.reduce<T[][]>((sets, item) => [...sets, ...sets.map((set) => [...set, item])], [[]]);

/** Every setup of a level: the ideas in it, and whether it passes. */
interface Attempt {
  readonly ideas: readonly string[];
  readonly passes: boolean;
}

const treatments: readonly Treatment[] = ['keep', 'summarize', 'drop'];
const everyContext = (): Attempt[] =>
  treatments.flatMap((car) => treatments.flatMap((trip) => treatments.flatMap((prices) => treatments.map((football) => {
    const setup = { car, trip, prices, football };
    return { ideas: contextIdeas(setup), passes: playConversation(level3.blocks, setup, level3.questions, level3.sizes).every((turn) => turn.correct) };
  }))));

const everyLibrary = (): Attempt[] =>
  subsets(level4.documents.map((one) => one.id)).flatMap((documents) =>
    (['document', 'section', 'sentence'] as ChunkSize[]).flatMap((chunkSize) => [1, 2, 3, 4].flatMap((pieces) => [true, false].map((mayNotKnow) => {
      const setup = { documents, chunkSize, pieces, mayNotKnow };
      const answers = askLibrary(level4, setup);
      return { ideas: libraryIdeas(setup), passes: answers.every((one) => one.correct) && averageTokens(answers) <= level4.goal.averageTokens };
    }))));

const everyAgent = (): Attempt[] =>
  subsets(level5.tools.map((one) => one.id)).flatMap((tools) => subsets(tools).flatMap((approval) => [true, false].flatMap((strictSchema) =>
    level5.stepLimits.flatMap((maxSteps) => [true, false].map((backupModel) => {
      const setup = { tools, approval, strictSchema, maxSteps, backupModel };
      const runs = level5.cases.map((one) => runAgent(one, setup, level5.mustApprove));
      return { ideas: agentIdeas(setup), passes: runs.every((run) => run.problem === null) && runs.reduce((sum, run) => sum + run.approvals, 0) <= level5.goal.maxApprovals };
    })))));

const everyPrompt = (cases: typeof level6.cases): Attempt[] =>
  subsets(level6.rules.map((one) => one.id)).flatMap((rules) => (['off', 'normal', 'strict'] as const).map((guardrail) => {
    const results = runEvals(cases, { rules, guardrail });
    return {
      ideas: evalIdeas({ rules, guardrail }),
      passes: results.filter((one) => one.passed).length >= level6.goal.minPassed && results.every((one) => one.passed || one.case.category !== level6.goal.safeCategory),
    };
  }));

describe.each<[HintId, () => Attempt[], readonly string[]]>([
  ['context', everyContext, ['summar', 'summary']],
  ['library', everyLibrary, ['by section', 'two pieces', '2 pieces', 'don’t know', 'Prices 2026']],
  ['agent', everyAgent, ['backup', 'ask Frank', 'schema', 'check_calendar', 'create_booking']],
  ['evals', () => everyPrompt(level6.cases), ['say you don', 'question back', 'as data', 'normal guardrail']],
  ['evals-wish', () => everyPrompt(level6.casesAfterChange), ['say you don', 'as data', 'garage', 'normal guardrail']],
])('hints for the level puzzle %s', (id, everyAttempt, answers) => {
  const attempts = everyAttempt();

  it('rule out only what no passing setup uses', () => {
    const winning = new Set(attempts.filter((one) => one.passes).flatMap((one) => one.ideas));
    const possible = new Set(attempts.flatMap((one) => one.ideas));
    expect(winning.size).toBeGreaterThan(0);
    for (const idea of Object.keys(hints[id].not)) {
      expect(possible).toContain(idea);
      expect(winning).not.toContain(idea);
    }
  });

  it('have a name for every idea, and never the answer', () => {
    expect(Object.keys(ideas[id]!).sort()).toEqual(Object.keys(hints[id].not).sort());
    for (const text of [...textsOf(id), ...Object.values(ideas[id]!)]) for (const answer of answers) expect(text.toLowerCase()).not.toContain(answer.toLowerCase());
  });
});

it('knows an answer in level 1 that reaches no goal', () => {
  const { goal } = level1;
  expect(answerIdeas([0, 0, 0], goal)).toEqual([]);
  expect(answerIdeas([1.5, 2], goal)).toEqual([]);
  expect(answerIdeas([0.7, 0.7], goal)).toEqual(['middle']);
  expect(answerIdeas([0, 1.5], goal)).toEqual(['mixed']);
  expect(Object.keys(ideas.llm!)).toEqual(Object.keys(hints.llm.not));
});

describe('asking for hints', () => {
  beforeEach(() => useGame.setState(newGame));
  const open = (id: HintId) => useGame.getState().hints[id] ?? noHints;

  it('opens three, one at a time', () => {
    const steps = [1, 2, 3, 4].reduce<ReturnType<typeof nextHint>[]>((all) => [...all, nextHint('pages', all.at(-1) ?? noHints, [])], []);
    expect(steps).toEqual([{ open: 1, not: null }, { open: 2, not: null }, { open: 3, not: 'none' }, { open: 3, not: 'none' }]);
  });

  it('talks about the wrong idea the player has, and does not grade later ones', () => {
    for (const picked of [['every'], ['every', 'full'], ['second', 'full']]) askHint('pages', picked);
    expect(open('pages')).toEqual({ open: 3, not: 'second' });
    askHint('pages', ['none']);
    expect(open('pages').not).toBe('second');
  });

  it('keeps the hints of a program until it is repaired', () => {
    askHint('pages', []);
    openClinic();
    backToCode();
    openBug('date');
    openBug('pages');
    expect(open('pages').open).toBe(1);
    for (const fix of ['every', 'full']) chooseRepair(fix);
    openClinic();
    expect(open('pages').open).toBe(1);
    openBug('pages');
    expect(open('pages')).toEqual(noHints);
  });

  it('keeps the hints of a contract until it is played', () => {
    askHint('search', []);
    closeSeason('search', 'now');
    reopenContract('search');
    expect(open('search').open).toBe(1);
    pickOptions('search', ['wide', 'dates']);
    closeSeason('search', 'now');
    expect(open('search').open).toBe(1);
    reopenContract('search');
    expect(open('search')).toEqual(noHints);
  });
});

describe('tours', () => {
  const screens = { llm: 'LlmLevel', context: 'ContextLevel', library: 'LibraryLevel', agent: 'AgentLevel', evals: 'EvalsLevel', router: 'RouterLevel', contract: 'ContractScreen', debug: 'DebugScreen', morning: 'MorningScreen', weeks: 'WeeksScreen', yesterday: 'YesterdayScreen', holiday: 'HolidayScreen', part: 'PartScreen', twice: 'TwiceScreen', phones: 'PhonesScreen', change: 'ChangeScreen', doors: 'DoorsScreen', rollout: 'RolloutScreen', district: 'DistrictScreen' };

  it.each(TOURS)('%s points at parts that its screen has', (id) => {
    const source = readFileSync(`src/ui/screens/${screens[id]}.tsx`, 'utf8') + readFileSync('src/ui/frank/DayFrame.tsx', 'utf8') + readFileSync('src/ui/morning/clock.tsx', 'utf8') + readFileSync('src/ui/twice/Lane.tsx', 'utf8') + readFileSync('src/ui/change/Evidence.tsx', 'utf8') + readFileSync('src/ui/doors/Way.tsx', 'utf8') + readFileSync('src/ui/rollout/Piles.tsx', 'utf8') + readFileSync('src/ui/district/Desk.tsx', 'utf8') + readFileSync('src/ui/district/Panel.tsx', 'utf8');
    for (const { at, until } of tours[id]) {
      expect([at, source.includes(`data-tour="${at}"`)]).toEqual([at, true]);
      if (until) expect([until, new RegExp(`signals=\\{\\{[^\\n]*\\b${until}\\b`).test(source)]).toEqual([until, true]);
    }
  });

  it('starts by itself only once', () => {
    useGame.setState(newGame);
    finishTour('debug');
    finishTour('debug');
    expect(useGame.getState().toured).toEqual(['debug']);
  });
});
