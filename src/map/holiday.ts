import type { DayResult, Done } from '../sim/holiday';

/** The office of the player: where every request lies after so many steps. Pure functions, like the other maps. */

export type Spot = readonly [x: number, y: number, z: number];
export const PLACES = ['door', 'system', 'sam', 'left', 'you', 'out', 'shop'] as const;
export type Place = (typeof PLACES)[number];

/** `left`: the corner of Sam's desk with the work that nobody got to. */
export const spots: Readonly<Record<Place, Spot>> = {
  door: [0.25, 4.3, 44],
  system: [2.55, 1.2, 40],
  sam: [4.55, 3.1, 35],
  left: [5.35, 3.1, 35],
  you: [7.45, 3.1, 35],
  out: [8.85, 0.75, 31],
  shop: [2.6, 4.6, 31],
};
/** Where one request lies on top of another. */
const SHEET = 4;

/** Where a request ends up. With `isHere` the player does what comes to the desk. */
export function goesTo({ fate, by }: Done, isHere = false): Place {
  if (fate === 'shop') return 'shop';
  if (fate !== 'waits' && fate !== 'lost') return 'out';
  if (by === 'you') return isHere ? 'out' : 'you';
  return by === 'system' ? 'system' : 'left';
}
/** The desk on the way, if there is one. */
const stopsAt = ({ by, fate }: Done, isHere: boolean): Place | null =>
  by === 'you' && isHere ? 'you' : (by === 'review' || by === 'sam') && fate !== 'waits' && fate !== 'lost' ? 'sam' : null;

export interface Paper {
  readonly at: Spot;
  readonly place: Place;
  /** It lies where it ends up. */
  readonly isDone: boolean;
}

/** One request a step: into the system, then to a desk, then out. Work from yesterday starts on Sam's desk. */
export const stepsOf = ({ done }: DayResult) => done.length + 2;

export function papersAt({ done }: DayResult, now: number, { isHere = false, waiting = 0 }: { isHere?: boolean; waiting?: number } = {}): readonly Paper[] {
  const heights: Partial<Record<Place, number>> = { you: isHere ? 0 : waiting };
  return done.map((one, i) => {
    const age = now - i;
    const end = goesTo(one, isHere);
    const stop = stopsAt(one, isHere);
    const isDone = age >= (stop ? 3 : 2);
    const place: Place = age <= 0 ? (one.old ? 'left' : 'door') : age === 1 ? 'system' : isDone ? end : stop!;
    const [x, y, z] = spots[place];
    const height = isDone ? (heights[place] ?? 0) : 0;
    if (isDone) heights[place] = height + 1;
    return { at: [x, y, z + height * SHEET], place, isDone };
  });
}

export interface Counts {
  readonly out: number;
  readonly you: number;
  readonly left: number;
  readonly shop: number;
  readonly system: number;
  /** Minutes that Sam worked so far. */
  readonly minutes: number;
}
export function countsAt(day: DayResult, now: number, papers: readonly Paper[]): Counts {
  const lie = (place: Place) => papers.filter((one) => one.isDone && one.place === place).length;
  const later = day.done.slice(Math.max(0, now)).reduce((sum, { minutes }) => sum + minutes, 0);
  return { out: lie('out'), you: lie('you'), left: lie('left'), shop: lie('shop'), system: lie('system'), minutes: now <= 0 ? 0 : day.used - later };
}
