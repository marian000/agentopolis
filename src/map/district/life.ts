import type { ShopStatus, Trip } from '../../game/street';
import { dayOf } from '../../sim/district-city';
import { ringLength, ringSpot, smooth, type Mover } from '../quarter/plan';
import { lots, ROAD, type Vec } from './plan';

/**
 * What moves on the 3D street: trucks, letters and the small boards at the doors. Pure functions of the time that the
 * map shows, so the street looks the same after a reload and at any speed.
 */

/* Time */

/**
 * The map shows the last step while the next one is being counted, so it comes to rest exactly at the time of the
 * city. A longer jump is not played, because time that is skipped teaches nothing.
 */
export function follow(shown: number, target: number, ms: number, step: number): number {
  if (target < shown || target - shown > 1.5 || step <= 0) return target;
  return Math.min(target, shown + ms / step);
}

/* Trucks. Everybody drives the same way around, on the side of the shops. */

/** How far a truck goes in a step of six minutes. */
export const PACE = 10;
/** So many steps it stands at the door. */
export const UNLOAD = 2;
const RING = [ROAD.west, ROAD.north, ROAD.east, ROAD.south, ROAD.corner] as const;
const AROUND = ringLength(...RING);
/** How far around the ring the front of a building is. */
function mileOf(id: Trip['shop'] | 'miller' | 'harbor'): number {
  const { x, width, row } = lots[id];
  const middle = x + width / 2;
  const { west, east, north, south, corner } = ROAD;
  const across = east - west - corner * 2;
  return row === 'back' ? middle - west - corner : across + (south - north - corner * 2) + corner * Math.PI + (east - corner - middle);
}
const onwards = (from: number, to: number) => (to - from + AROUND) % AROUND;

/** A truck of today at this moment, or null when it is at its supplier or belongs to another day. */
export function truckAt(time: number, { shop, source, t }: Trip): Mover | null {
  if (dayOf(time) !== dayOf(t)) return null;
  const [depot, door] = [mileOf(source), mileOf(shop)];
  const [out, back] = [onwards(depot, door), onwards(door, depot)];
  const since = time - t;
  const gone = since <= 0 ? out + since * PACE : out + Math.max(0, since - UNLOAD) * PACE;
  if (gone <= 0 || gone >= out + back) return null;
  const spot = ringSpot(...RING, depot + gone);
  // It pulls over to the shops where it stops, and others can pass.
  const aside = 1.1 * (1 - smooth(0, 7, Math.abs(gone - out)));
  return {
    x: spot.x - Math.sin(spot.angle) * aside, z: spot.z + Math.cos(spot.angle) * aside, angle: spot.angle,
    there: Math.min(smooth(0, 5, gone), smooth(0, 5, out + back - gone)),
  };
}

/* Letters */

/** More would hide the street just when it is needed. The exact number stands at the name. */
export const MOST_LETTERS = 3;
/** Letters over the door of a shop. Each is a request that waits for a person before it may leave. */
export function letterSpots(shop: Trip['shop'], waiting: number): readonly Vec[] {
  const { x, z, width, depth } = lots[shop];
  const count = Math.min(MOST_LETTERS, waiting);
  return Array.from({ length: count }, (_, i) => [x + width / 2 + (i - (count - 1) / 2) * 2.5, 5.4, z + depth + 1.2]);
}

/* Boards */

export const BOARDS = ['runs', 'stopped', 'building'] as const;
export type Board = (typeof BOARDS)[number];
/** What the board at the door says about your system there. It never says that its answers are right. */
export const boardOf = (status: ShopStatus): Board | null => (status === 'leaving' ? 'runs' : status === 'runs' || status === 'stopped' || status === 'building' ? status : null);
export function boardSpot(shop: Trip['shop']): Vec {
  const { x, z, width, depth } = lots[shop];
  return [x + width - 0.9, 0, z + depth + 2.2];
}
