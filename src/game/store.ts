import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { level2 } from '../levels/level-2';
import { level3 } from '../levels/level-3';
import { level4 } from '../levels/level-4';
import { level5 } from '../levels/level-5';
import { level6, type CategoryId } from '../levels/level-6';
import type { AgentSetup } from '../sim/agent';
import type { Treatments } from '../sim/context';
import type { EvalConfig } from '../sim/evals';
import type { LibrarySetup } from '../sim/retrieval';
import { contracts } from '../levels/contracts';
import type { ContractId } from '../levels/contracts/contract';
import { DAYS, type Day } from '../levels/frank-week';
import { creditsFor, isSafe as isSafeJob, type Season } from '../sim/contracts/contract';
import type { CityDesign } from './city-design';
import { creditsAfter, isSafe, snowMoney, type WeekPlan } from './week';

export const LEVELS = [1, 2, 3, 4, 5, 6] as const;
export type PlayableLevel = (typeof LEVELS)[number];

/** Level 6 has a story: ship a version, hear the new wish, ship again, then write the report. */
export type EvalStage = 'first-version' | 'new-wish' | 'report';

export interface EvalWork {
  readonly config: EvalConfig;
  readonly tests: readonly CategoryId[];
  /** Do the tests know about Frank's new wish? */
  readonly testsUpdated: boolean;
  readonly stage: EvalStage;
}

/** Enough to replay a run exactly: the same city and seed give the same events. */
export interface SavedRun {
  readonly design: CityDesign;
  readonly seed: number;
}

/** The three days at Frank's. */
export interface FrankWork {
  readonly plan: WeekPlan;
  /** Days that are over. Changing the plan of one opens it again. */
  readonly closed: readonly Day[];
  /** Rehearsals already watched, so watching them again is free. */
  readonly seen: readonly string[];
  /** New rehearsals used since the day was opened. */
  readonly tests: Readonly<Record<Day, number>>;
  /** Has the snow week been played with this plan? */
  readonly snow: boolean;
  /** The most credits ever, after the first week and after the snow. */
  readonly best: { readonly week: number | null; readonly snow: number | null };
}

/** One contract: the options picked, and how far this try has come. */
export interface ContractWork {
  readonly picked: readonly string[];
  readonly seen: readonly string[];
  readonly tests: number;
  /** The last season played with these options. */
  readonly played: Season | null;
  readonly best: Readonly<Record<Season, number | null>>;
}

/**
 * Opened with "?visit" in the address, as in the link on a CV. Every level is open and no mission is asked for.
 * A visit has its own save, so it never mixes with the player's real progress.
 */
const isVisit = new URLSearchParams(globalThis.location?.search).has('visit');

export interface Progress {
  readonly visiting: boolean;
  /** Questions already asked to the client. */
  readonly facts: readonly string[];
  /** Whole answers written in level 1, at temperature 0 and at a high one. */
  readonly coldAnswer: string | null;
  readonly hotAnswer: string | null;
  readonly cutOwnText: boolean;
  readonly design: CityDesign;
  readonly lastRun: SavedRun | null;
  readonly context: Treatments;
  readonly library: LibrarySetup;
  readonly agent: AgentSetup;
  readonly evals: EvalWork;
  readonly frank: FrankWork;
  /** Only the contracts the player has opened. */
  readonly contracts: Readonly<Partial<Record<ContractId, ContractWork>>>;
  /** Levels 2 to 6. Level 1 is passed by its two answers. */
  readonly passed: readonly PlayableLevel[];
  /** Levels whose curiosity star is earned, from 3 up. */
  readonly curious: readonly PlayableLevel[];
  /** Repo links for the real missions. */
  readonly missions: Readonly<Record<PlayableLevel, string>>;
}

export const emptyCity: CityDesign = { buildings: level2.fixed, roads: [] };

export const newGame: Progress = {
  visiting: isVisit,
  facts: [],
  coldAnswer: null,
  hotAnswer: null,
  cutOwnText: false,
  design: emptyCity,
  lastRun: null,
  context: level3.start,
  library: level4.start,
  agent: level5.start,
  evals: { config: level6.start, tests: level6.startTests, testsUpdated: false, stage: 'first-version' },
  frank: {
    plan: { rules: [], fix: null, test: 'new', replayed: false, tools: [] },
    closed: [],
    seen: ['emily:'],
    tests: { 1: 0, 2: 0, 3: 0 },
    snow: false,
    best: { week: null, snow: null },
  },
  contracts: {},
  passed: [],
  curious: [],
  missions: { 1: '', 2: '', 3: '', 4: '', 5: '', 6: '' },
};

/** Version 1 had only two levels, version 2 did not have the days at Frank's, version 3 had no contracts. */
export function migrateGame(saved: unknown, version: number): Progress {
  if (version >= 4) return saved as Progress;
  if (version === 3) return { ...(saved as Progress), contracts: {} };
  if (version === 2) return { ...(saved as Progress), frank: newGame.frank, contracts: {} };
  const { passedLevel2, missions, ...rest } = saved as Partial<Progress> & { passedLevel2?: boolean };
  return {
    ...newGame,
    ...rest,
    passed: passedLevel2 ? [2] : [],
    missions: { ...newGame.missions, ...missions },
  };
}

/** Saved in this browser only. */
export const useGame = create<Progress>()(
  persist(() => newGame, { name: isVisit ? 'agentopolis-visit' : 'agentopolis', version: 4, migrate: migrateGame }),
);

export const updateGame = (change: Partial<Progress>) => useGame.setState(change);

const withLevel = (levels: readonly PlayableLevel[], level: PlayableLevel) =>
  levels.includes(level) ? levels : [...levels, level];

export const passLevel = (level: PlayableLevel) =>
  useGame.setState(({ passed }) => ({ passed: withLevel(passed, level) }));

export const earnCuriosity = (level: PlayableLevel) =>
  useGame.setState(({ curious }) => ({ curious: withLevel(curious, level) }));

const updateFrank = (change: (frank: FrankWork) => Partial<FrankWork>) =>
  useGame.setState(({ frank }) => ({ frank: { ...frank, ...change(frank) } }));

/** Changes the plan and opens the day again. */
export const planDay = (day: Day, change: Partial<WeekPlan>) =>
  updateFrank(({ plan, closed }) => ({
    plan: { ...plan, ...change },
    closed: closed.filter((one) => one !== day),
    snow: false,
  }));

/** Opens a day again, with new rehearsals. */
export const reopenDay = (day: Day) =>
  updateFrank(({ closed, tests }) => ({
    closed: closed.filter((one) => one !== day),
    tests: { ...tests, [day]: 0 },
    snow: false,
  }));

/** Remembers a rehearsal. An old one costs nothing. */
export const watchRehearsal = (day: Day, key: string) =>
  updateFrank(({ seen, tests }) =>
    seen.includes(key) ? {} : { seen: [...seen, key], tests: { ...tests, [day]: tests[day] + 1 } },
  );

const higher = (old: number | null, now: number) => (old === null ? now : Math.max(old, now));

/** Ends a day. A day that hurt somebody stays open. */
export const closeDay = (day: Day) =>
  updateFrank(({ plan, closed, best }) => {
    if (!isSafe(plan, day)) return {};
    const now = DAYS.filter((one) => one === day || closed.includes(one));
    const isWeekOver = now.length === DAYS.length;
    return { closed: now, best: isWeekOver ? { ...best, week: higher(best.week, creditsAfter(plan, DAYS)) } : best };
  });

export const playSnow = () =>
  updateFrank(({ plan, best }) => ({
    snow: true,
    best: { ...best, snow: higher(best.snow, creditsAfter(plan, DAYS) + snowMoney(plan)) },
  }));

/** Keeps the records, forgets the decisions. */
export const restartWeek = () => updateFrank(({ best }) => ({ ...newGame.frank, best }));

/** The case that shows the problem is free. */
export const newContract = (id: ContractId): ContractWork => ({
  picked: [],
  seen: [`${contracts[id].opening}:`],
  tests: 0,
  played: null,
  best: { now: null, later: null },
});

export const contractWork = (game: Progress, id: ContractId) => game.contracts[id] ?? newContract(id);

const updateContract = (id: ContractId, change: (work: ContractWork) => Partial<ContractWork>) =>
  useGame.setState((game) => {
    const work = contractWork(game, id);
    return { contracts: { ...game.contracts, [id]: { ...work, ...change(work) } } };
  });

export const pickOptions = (id: ContractId, picked: readonly string[]) => updateContract(id, () => ({ picked, played: null }));

export const reopenContract = (id: ContractId) => updateContract(id, () => ({ played: null, tests: 0 }));

/** Remembers a rehearsal. An old one costs nothing. */
export const watchCase = (id: ContractId, key: string) =>
  updateContract(id, ({ seen, tests }) => (seen.includes(key) ? {} : { seen: [...seen, key], tests: tests + 1 }));

/** Ends a season. A plan that hurts somebody now does not get to the next one. */
export const closeSeason = (id: ContractId, season: Season) =>
  updateContract(id, ({ picked, best }) => {
    if (!isSafeJob(contracts[id], picked)) return {};
    return { played: season, best: { ...best, [season]: higher(best[season], creditsFor(contracts[id], picked)[season]) } };
  });
