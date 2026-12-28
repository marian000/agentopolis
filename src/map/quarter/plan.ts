/**
 * The first look at the new city: where everything stands and who moves where. Pure functions of time, no drawing.
 * One unit is about a metre. x goes east, z goes south, towards the water and the camera.
 */

export const PLACES = ['frank', 'nora', 'bakery', 'hotel', 'vet', 'books', 'home', 'dental', 'travel'] as const;
export type PlaceId = (typeof PLACES)[number];

export interface Place {
  /** The west and north edges, then the size. Every front looks south. */
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  /** How high its name floats. */
  readonly height: number;
}

export const places: Readonly<Record<PlaceId, Place>> = {
  frank: { x: -27, z: -3, width: 14, depth: 9, height: 9 },
  nora: { x: -11.5, z: -3, width: 8.5, depth: 9, height: 13 },
  bakery: { x: -2.4, z: -3, width: 7, depth: 9, height: 14 },
  hotel: { x: 5.4, z: -3, width: 12, depth: 9, height: 22 },
  vet: { x: -27, z: -24, width: 10, depth: 9, height: 13 },
  books: { x: -16, z: -24, width: 8, depth: 9, height: 17 },
  home: { x: -7, z: -24, width: 9, depth: 9, height: 21 },
  dental: { x: 3, z: -24, width: 7, depth: 9, height: 17 },
  travel: { x: 11, z: -24, width: 9, depth: 9, height: 19 },
};

export const ISLAND = { west: -38, east: 30, north: -28, south: 21 } as const;
/** The middle of the ring road around Frank's block, and half its width. */
export const ROAD = { west: -32, east: 23, north: -9.5, south: 11.5, half: 2.6, corner: 5 } as const;
export const QUAY = 15.4;

export interface Spot {
  readonly x: number;
  readonly z: number;
  /** Where it looks: 0 is east, a quarter turn is south. */
  readonly angle: number;
}

/** A closed way with round corners, walked clockwise as seen from above. */
export function ringSpot(west: number, north: number, east: number, south: number, corner: number, distance: number): Spot {
  const across = east - west - corner * 2;
  const down = south - north - corner * 2;
  const bend = (corner * Math.PI) / 2;
  const length = ringLength(west, north, east, south, corner);
  let left = ((distance % length) + length) % length;
  const sides = [
    { size: across, x: west + corner, z: north, angle: 0, cx: east - corner, cz: north + corner },
    { size: down, x: east, z: north + corner, angle: Math.PI / 2, cx: east - corner, cz: south - corner },
    { size: across, x: east - corner, z: south, angle: Math.PI, cx: west + corner, cz: south - corner },
    { size: down, x: west, z: south - corner, angle: (Math.PI * 3) / 2, cx: west + corner, cz: north + corner },
  ];
  for (const { size, x, z, angle, cx, cz } of sides) {
    if (left <= size) return { x: x + Math.cos(angle) * left, z: z + Math.sin(angle) * left, angle };
    left -= size;
    if (left <= bend) {
      const turned = angle + left / corner;
      return { x: cx + Math.sin(turned) * corner, z: cz - Math.cos(turned) * corner, angle: turned };
    }
    left -= bend;
  }
  return { x: west + corner, z: north, angle: 0 };
}

export const ringLength = (west: number, north: number, east: number, south: number, corner: number) =>
  2 * (east - west + south - north - corner * 4) + corner * Math.PI * 2;

/* The clock. The night passes faster than the day. */
const DAWN = 5;
const DUSK = 23;
const DAY_PACE = 9;
const NIGHT_PACE = 4;
const DAYLIGHT = (DUSK - DAWN) * DAY_PACE;
/** Seconds in one day at normal speed. */
export const DAY = DAYLIGHT + (24 - DUSK + DAWN) * NIGHT_PACE;

/** The hour, from 0 to 24, this many seconds after the first dawn. */
export function hourAt(time: number): number {
  const today = ((time % DAY) + DAY) % DAY;
  return (today <= DAYLIGHT ? DAWN + today / DAY_PACE : DUSK + (today - DAYLIGHT) / NIGHT_PACE) % 24;
}

/** The moment of the same day when the clock shows this hour. */
export function timeAt(hour: number, today = 0): number {
  const seconds = hour >= DAWN && hour <= DUSK ? (hour - DAWN) * DAY_PACE : DAYLIGHT + ((hour + 24 - DUSK) % 24) * NIGHT_PACE;
  return Math.floor(today / DAY) * DAY + seconds;
}

const clamp = (value: number) => Math.max(0, Math.min(1, value));
export const smooth = (from: number, to: number, value: number) => {
  const part = clamp((value - from) / (to - from));
  return part * part * (3 - 2 * part);
};
/** 0 at the ends, 1 in between. */
const during = (hour: number, from: number, full: number, empty: number, to: number) => smooth(from, full, hour) * (1 - smooth(empty, to, hour));

export interface Mover extends Spot {
  /** 0 is not there, 1 is there. In between it is just coming or going. */
  readonly there: number;
}

export const WALKERS = 26;
const WALK_WAYS = [
  // The pavement around the block, the promenade, and the pavement of the back street.
  { west: -28.4, north: -5.6, east: 19.4, south: 7.1, corner: 1.4 },
  { west: -34, north: 16.6, east: 26, south: 19.2, corner: 1.2 },
  { west: -28, north: -14.4, east: 20.5, south: -13.2, corner: 0.6 },
] as const;

/** `hour` is given when the clock of the city stands still while people go on walking. */
export function walkerAt(index: number, time: number, hour = hourAt(time)): Mover {
  const way = WALK_WAYS[index % 3]!;
  const { west, north, east, south, corner } = way;
  const length = ringLength(west, north, east, south, corner);
  const speed = 1.15 + ((index * 7) % 5) * 0.11;
  const distance = ((index * 0.618) % 1) * length + speed * time;
  const spot = ringSpot(west, north, east, south, corner, distance);
  const people = 5 + (WALKERS - 5) * during(hour, 6, 9, 19, 22.5);
  return { ...spot, there: clamp(people - index) };
}

export const CARS = 11;
export function carAt(index: number, time: number, hour = hourAt(time)): Mover {
  // Odd cars drive in the outer lane, the others come towards them in the inner one.
  const out = index % 2 === 1;
  const lane = out ? 1.25 : -1.25;
  const { west, north, east, south, corner } = ROAD;
  const size = [west - lane, north - lane, east + lane, south + lane, corner + lane] as const;
  const length = ringLength(...size);
  const inLane = Math.ceil((CARS - (out ? 1 : 0)) / 2);
  const distance = ((Math.floor(index / 2) + 0.17) / inLane) * length + 5.2 * time;
  const spot = ringSpot(...size, out ? distance : -distance);
  const cars = 3 + (CARS - 3) * during(hour, 6, 8, 19, 23);
  return { ...spot, angle: out ? spot.angle : spot.angle + Math.PI, there: clamp(cars - index) };
}

/** People waiting at Nora's door. The line grows in the morning rush and after work, and goes away again. */
export const MOST_WAITING = 9;
export const waitingAt = (hour: number) => MOST_WAITING * during(hour, 7.5, 9.5, 10, 12) + 6 * during(hour, 16, 17.5, 18, 19.5);
export function waiterAt(index: number, time: number): Mover {
  const { x, z, width, depth } = places.nora;
  return { x: x + width - 2.2 - index * 1.02, z: z + depth + 2.3, angle: 0, there: clamp(waitingAt(hourAt(time)) - index) };
}

/** How far the doors of Frank's garage are open, 0 to 1. */
export function doorAt(index: number, time: number, hour = hourAt(time)): number {
  const open = during(hour, 6.8, 7.4, 19, 19.6);
  const beat = (time / 26 + index / 3) % 1;
  return open * (0.12 + 0.88 * during(beat, 0.08, 0.2, 0.68, 0.8));
}

/** The way of one request: a customer on the quay, Nora's shop, your system at home, and back. */
const { nora, home } = places;
export const REQUEST_STOPS = [
  { x: 1.6, y: 2.1, z: 17.9 },
  { x: nora.x + nora.width / 2, y: 4.4, z: nora.z + nora.depth + 0.6 },
  { x: home.x + home.width / 2, y: 15.6, z: home.z + home.depth - 1.2 },
  { x: nora.x + nora.width / 2, y: 4.4, z: nora.z + nora.depth + 0.6 },
  { x: 1.6, y: 2.1, z: 17.9 },
] as const;
const STAY = 2.6;
const FLY = 2.8;
/** Seconds one request takes. */
export const REQUEST = (REQUEST_STOPS.length - 1) * (STAY + FLY) + STAY;

export function requestAt(seconds: number): { readonly x: number; readonly y: number; readonly z: number; readonly stop: number; readonly over: boolean } {
  const at = Math.max(0, Math.min(REQUEST, seconds));
  const stop = Math.min(REQUEST_STOPS.length - 1, Math.floor(at / (STAY + FLY)));
  const from = REQUEST_STOPS[stop]!;
  const to = REQUEST_STOPS[stop + 1] ?? from;
  const part = smooth(0, 1, (at - stop * (STAY + FLY) - STAY) / FLY);
  const mix = (a: number, b: number) => a + (b - a) * part;
  return { x: mix(from.x, to.x), y: mix(from.y, to.y) + Math.sin(part * Math.PI) * 5, z: mix(from.z, to.z), stop: part >= 1 ? stop + 1 : stop, over: seconds >= REQUEST };
}
