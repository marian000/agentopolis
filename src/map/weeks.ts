import type { Part } from '../sim/morning';
import { STOPS, ways, type Search, type Shop, type Stop } from '../sim/weeks';
import type { Drive } from './district';

/** Who is where in the first four weeks: the player's car in town, and Nora in her shop. Pure functions, like the other maps. */

const [NEAR, FAR, DOOR] = [3.15, 3.66, 2.55];
const HOME = 3.2;
export const SHOP_X: Readonly<Record<Shop, number>> = { nora: 4.6, frank: 8.1 };

const car = { id: 'you', look: 'car-violet', stays: true } as const;

export const parkedAt = (shop: Shop | null): readonly Drive[] => [
  { ...car, start: -10, path: shop ? [[SHOP_X[shop], NEAR], [SHOP_X[shop], DOOR]] : [[HOME + 0.1, FAR], [HOME, FAR]] },
];

/** From the office to a client. */
export const driveTo = (shop: Shop): readonly Drive[] => [{ ...car, start: 0, path: [[HOME, FAR], [SHOP_X[shop], FAR], [SHOP_X[shop], DOOR]] }];

/** Odd jobs: once around the town. */
export const oddJobs: readonly Drive[] = [{ ...car, start: 0, path: [[HOME, FAR], [9.6, FAR], [9.6, NEAR], [0.5, NEAR], [0.5, FAR], [HOME, FAR]], mark: 'good' }];

/* Inside Nora's shop, on a floor of the same size as Frank's garage. */

type Spot = readonly [x: number, y: number];
export const BENCH: Spot = [6.35, 4.3];
export const stopSpots: Readonly<Record<Stop, Spot>> = { city: [3.7, 1.1], nordic: [5.7, 1.1], velo: [7.7, 1.1], phone: [1.75, 1.75] };
/** Minutes for a walk across the shop. */
const WALK = 0.6;

export interface NoraNow {
  readonly at: Spot;
  readonly search: Search | null;
  readonly stop: Stop | null;
}

const between = (from: Spot, to: Spot, share: number): Spot => [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share];

export function noraAt(searches: readonly Search[], time: number): NoraNow {
  for (const search of searches) {
    let from = BENCH;
    let begins = search.at;
    for (const { stop, minutes } of ways[search.kind]) {
      const to = stopSpots[stop];
      if (time >= begins && time < begins + minutes) return { at: between(from, to, Math.min(1, (time - begins) / WALK)), search, stop };
      from = to;
      begins += minutes;
    }
    if (time >= begins && time < begins + WALK) return { at: between(from, BENCH, (time - begins) / WALK), search: null, stop: null };
  }
  return { at: BENCH, search: null, stop: null };
}

/** `walk`: looking in a catalog, `talk`: opening one page after the other, `wait`: on the phone. */
export function noraParts(searches: readonly Search[]): readonly Part[] {
  return searches.flatMap(({ at, kind }) => {
    let from = at;
    return ways[kind].map(({ stop, minutes }): Part => {
      const part = { from, to: from + minutes, doing: stop === 'phone' ? 'wait' : kind === 'words' && stop === 'nordic' ? 'talk' : 'walk' } as const;
      from += minutes;
      return part;
    });
  });
}

export const catalogs = STOPS.filter((stop) => stop !== 'phone');
