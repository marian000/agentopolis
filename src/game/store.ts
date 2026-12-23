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
import type { CityDesign } from './city-design';

export const LEVELS = [1, 2, 3, 4, 5, 6] as const;
export type PlayableLevel = (typeof LEVELS)[number];

/** Level 6 has a story: ship a version, hear the new wish, ship again, then write the report. */
export type EvalStage = 'first-version' | 'new-wish' | 'report';

export interface EvalWork {
  readonly config: EvalConfig;
  readonly tests: readonly CategoryId[];
  /** Do the tests know about Costel's new wish? */
  readonly testsUpdated: boolean;
  readonly stage: EvalStage;
}

/** Enough to replay a run exactly: the same city and seed give the same events. */
export interface SavedRun {
  readonly design: CityDesign;
  readonly seed: number;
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
  passed: [],
  curious: [],
  missions: { 1: '', 2: '', 3: '', 4: '', 5: '', 6: '' },
};

/** Version 1 had only two levels. */
export function migrateGame(saved: unknown, version: number): Progress {
  if (version >= 2) return saved as Progress;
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
  persist(() => newGame, { name: isVisit ? 'agentopolis-visit' : 'agentopolis', version: 2, migrate: migrateGame }),
);

export const updateGame = (change: Partial<Progress>) => useGame.setState(change);

const withLevel = (levels: readonly PlayableLevel[], level: PlayableLevel) =>
  levels.includes(level) ? levels : [...levels, level];

export const passLevel = (level: PlayableLevel) =>
  useGame.setState(({ passed }) => ({ passed: withLevel(passed, level) }));

export const earnCuriosity = (level: PlayableLevel) =>
  useGame.setState(({ curious }) => ({ curious: withLevel(curious, level) }));
