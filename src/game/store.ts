import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { level2 } from '../levels/level-2';
import type { CityDesign } from './city-design';

export type PlayableLevel = 1 | 2;

/** Enough to replay a run exactly: the same city and seed give the same events. */
export interface SavedRun {
  readonly design: CityDesign;
  readonly seed: number;
}

export interface Progress {
  /** Questions already asked to the client. */
  readonly facts: readonly string[];
  /** Whole answers written in level 1, at temperature 0 and at a high one. */
  readonly coldAnswer: string | null;
  readonly hotAnswer: string | null;
  readonly cutOwnText: boolean;
  readonly design: CityDesign;
  readonly lastRun: SavedRun | null;
  readonly passedLevel2: boolean;
  /** Repo links for the real missions. */
  readonly missions: Readonly<Record<PlayableLevel, string>>;
}

export const emptyCity: CityDesign = { buildings: level2.fixed, roads: [] };

export const newGame: Progress = {
  facts: [],
  coldAnswer: null,
  hotAnswer: null,
  cutOwnText: false,
  design: emptyCity,
  lastRun: null,
  passedLevel2: false,
  missions: { 1: '', 2: '' },
};

/** Saved in this browser only. */
export const useGame = create<Progress>()(
  persist(() => newGame, { name: 'agentopolis', version: 1 }),
);

export const updateGame = (change: Partial<Progress>) => useGame.setState(change);
