import type { Shop } from '../sim/weeks';
import type { Cause, Outcome } from '../sim/yesterday';

/** Where people stand in week 5, on the same floors as before. Pure functions, like the other maps. */

type Spot = readonly [x: number, y: number];

interface Spots {
  /** Behind the counter, where the system is. */
  readonly system: Spot;
  /** Where the work happens now, when it moved. */
  readonly moved: Spot;
  /** Where answers are checked. */
  readonly checks: Spot;
  readonly customer: Spot;
  readonly customerMoved: Spot;
}
export const spots: Readonly<Record<Shop, Spots>> = {
  nora: { system: [2.25, 1.75], moved: [8.95, 1.95], checks: [5.55, 2], customer: [1.95, 4], customerMoved: [1.95, 4] },
  frank: { system: [1.95, 1.75], moved: [3.05, 3.85], checks: [6.15, 4.35], customer: [1.95, 3.55], customerMoved: [2.3, 5.25] },
};

/** Where the label of the new thing hangs. */
export const thingAt: Readonly<Record<Shop, Readonly<Record<Cause, readonly [number, number, number]>>>> = {
  nora: { screen: [9.2, 2.75, -24], merge: [4.7, 0, 118], checks: [1.6, 0, 104] },
  frank: { screen: [3.1, 4.6, -58], merge: [7.3, 0, 96], checks: [3.65, 0, 102] },
};

/** Where somebody stands who has just worked on a request. Null: nothing happens yet. */
export function personAt(shop: Shop, cause: Cause, outcome: Outcome | null): Spot {
  const { system, moved, checks } = spots[shop];
  if (outcome === 'hand') return moved;
  if (outcome === 'checked') return checks;
  // In the new place people wait where the work comes in.
  return outcome === null && cause === 'screen' ? moved : system;
}
