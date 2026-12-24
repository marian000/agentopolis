import { backAt, lostVisitors, mornings, type Doing, type Problem, type Trip } from '../sim/morning';
import { place } from './district';

/** Inside the garage: where everybody stands at a given minute. Pure functions of time, like the maps outside. */

export const GARAGE = { x: 220, y: -58, width: 1030, height: 652 } as const;

export function percentInGarage(x: number, y: number, z = 0): { left: string; top: string } {
  const at = place(x, y, z);
  return { left: `${((at.x - GARAGE.x) / GARAGE.width) * 100}%`, top: `${((at.y - GARAGE.y) / GARAGE.height) * 100}%` };
}

type Spot = readonly [x: number, y: number];
/** From behind the desk, through the gap in the wall, to Gus. */
const WAY: readonly Spot[] = [[1.95, 1.75], [3.3, 1.75], [4.4, 4.1], [6.15, 4.35]];

function along(share: number): Spot {
  const at = Math.min(1, Math.max(0, share)) * (WAY.length - 1);
  const turn = Math.min(WAY.length - 2, Math.floor(at));
  const [from, to] = [WAY[turn]!, WAY[turn + 1]!];
  return [from[0] + (to[0] - from[0]) * (at - turn), from[1] + (to[1] - from[1]) * (at - turn)];
}

export interface DanaNow {
  readonly at: Spot;
  readonly doing: Doing;
  /** The question on the way. */
  readonly trip: Trip | null;
  /** Whole minutes of waiting so far. */
  readonly waited: number;
}

export function danaAt(trips: readonly Trip[], time: number): DanaNow {
  const trip = trips.find((one) => time >= one.at && time < backAt(one)) ?? null;
  if (!trip) return { at: WAY[0]!, doing: 'rest', trip, waited: 0 };
  const gone = time - trip.at - 1;
  if (gone < 0) return { at: along(gone + 1), doing: 'walk', trip, waited: 0 };
  if (gone < trip.wait) return { at: WAY.at(-1)!, doing: 'wait', trip, waited: Math.floor(gone) };
  if (gone < trip.wait + trip.talk) return { at: WAY.at(-1)!, doing: 'talk', trip, waited: trip.wait };
  return { at: along(backAt(trip) - time), doing: 'walk', trip, waited: trip.wait };
}

/** Is Dana behind the desk, so the desk is drawn over her? */
export const isBehindDesk = ([x, y]: Spot) => x < 2.9 && y < 2;

export interface GarageNow {
  readonly dana: DanaNow;
  /** A customer at the desk, who may be about to leave. */
  readonly customer: { readonly at: Spot; readonly angry: boolean } | null;
  readonly ringing: boolean;
}

export function garageAt(problem: Problem, trips: readonly Trip[], time: number): GarageNow {
  const lost = lostVisitors(problem, trips);
  const now = mornings[problem].visitors.find(({ from, to }) => time >= from - 2 && time < to + 1);
  const isLost = now !== undefined && lost.includes(now);
  const leaving = isLost ? Math.max(0, time - now.to) : 0;
  return {
    dana: danaAt(trips, time),
    customer: now?.how === 'desk' ? { at: [1.95, 3.55 + leaving * 2], angry: isLost && time > now.from + 4 } : null,
    ringing: now?.how === 'phone' && isLost && time >= now.from && time < now.to,
  };
}
