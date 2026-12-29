import { ringLength, ringSpot, type Spot } from '../quarter/plan';
import { lots } from './plan';

/**
 * What only makes the street look alive: people, boats, bikes and the colour of the light. None of it means anything,
 * so nothing here may take the city: a stopped system does not empty a shop, and a quiet street hides no trouble.
 * There are no vans, buses or cars on the road, because here a truck means a delivery.
 */

export const WALKERS = 24;
/** The pavement around the front row, the one in front of the back row, and the promenade. */
const WAYS = [
  { west: -29.9, north: -4.9, east: 29.9, south: 7.45, corner: 1.1 },
  { west: -29, north: -13.9, east: 29, south: -13.35, corner: 0.27 },
  { west: -35, north: 18.1, east: 35, south: 19.3, corner: 0.6 },
] as const;
export function walkerAt(index: number, time: number): Spot {
  const { west, north, east, south, corner } = WAYS[index % WAYS.length]!;
  const speed = (1.1 + ((index * 7) % 5) * 0.1) * (index % 2 ? 1 : -1);
  const spot = ringSpot(west, north, east, south, corner, ((index * 0.618) % 1) * ringLength(west, north, east, south, corner) + speed * time);
  return speed > 0 ? spot : { ...spot, angle: spot.angle + Math.PI };
}

export const boats = ['#c93a2b', '#ffffff', '#2b50f2', '#17a673'] as const;
const SEA = { west: -56, north: -46, east: 56, south: 31, corner: 14 } as const;
/** Two lie at the quay, two go around the island. */
export function boatAt(index: number, time: number): Spot {
  if (index < 2) return { x: [-33, 34][index]!, z: 22.6, angle: [0.05, Math.PI - 0.04][index]! };
  const { west, north, east, south, corner } = SEA;
  return ringSpot(west, north, east, south, corner, (index / boats.length + 0.35) * ringLength(west, north, east, south, corner) + 1.5 * time);
}

export const bikes = [0, 1, 2, 3].map((i) => ({ x: 9.6 + i * 0.65, z: 17, turn: Math.PI / 2 + 0.22, color: ['#2b50f2', '#ff5d47', '#17a673', '#ffd02e'][i]! }));
/** The middle door of the garage is up, and a car waits behind it. */
export const OPEN_DOOR = 1;
export const guest = { x: lots.frank.x + 6.6, z: lots.frank.z + lots.frank.depth - 2.9, turn: Math.PI / 2, color: '#46b3c9' } as const;

/**
 * The hour whose light the map shows. The working day is only six hours long, so its light goes from a low morning sun
 * to a warm afternoon: the time can be felt without looking at the clock. It never gets dark.
 */
export const lightHour = (hour: number) => 8.9 + (Math.max(9, Math.min(15, hour)) - 9) * 1.4;
