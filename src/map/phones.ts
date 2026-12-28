import { knownAt, placeOf, type Guest } from '../sim/phones';
import { places, smooth, type Mover, type Spot } from './quarter/plan';

/** Where people and the truck stand on the Friday when both phones ring. Pure functions, no drawing. */

/** The colour of a guest in line. Until the player has opened a paper, nobody knows what a guest waits for. */
export type Waiter = 'unknown' | 'model' | 'desk';

/** Everybody who still waits for an answer at this second, the oldest email first. */
export function waitersAt(guests: readonly Guest[], second: number, isSeen: boolean): readonly Waiter[] {
  return knownAt(guests, second).map(placeOf).filter((place) => place === 'model' || place === 'desk').map((place) => (isSeen ? place : 'unknown'));
}

/** The line starts at the hotel's door and goes along the street, past the bakery and Nora's, up to Frank's. */
const DOOR = places.hotel.x + places.hotel.width / 2 - 1.2;
const STEP = 0.92;
const IN_ROW = 41;
export const MOST_GUESTS = IN_ROW * 2;
export function guestSpot(index: number): Spot {
  const isSecond = index >= IN_ROW;
  return { x: DOOR - (index % IN_ROW) * STEP - (isSecond ? STEP / 2 : 0), z: isSecond ? 7.85 : 8.45, angle: 0 };
}

/** Nora's order waits for this truck. It stands on the quay, turns into the street and drives away. */
export const TRUCK = { x: -9.8, z: 15.05 } as const;
/** Seconds until it is gone. */
export const TRUCK_LEAVES = 3.4;
export function truckAt(seconds: number): Mover {
  const part = Math.max(0, Math.min(1, seconds / TRUCK_LEAVES));
  const out = smooth(0.05, 0.5, part);
  const angle = Math.PI + Math.sin(out * Math.PI) * 0.42;
  return { x: TRUCK.x - part * part * 15, z: TRUCK.z - out * 2.3, angle, there: 1 - smooth(0.82, 1, part) };
}
