import type { StreetId } from '../../game/street';
import type { SourceId } from '../../sim/district-city';

/**
 * Where everything stands on the 3D street of the first district, and what the first camera sees of it. Pure functions,
 * no drawing. One unit is about a metre, x goes east, z goes south, towards the camera. Every front looks south.
 */

export interface Lot {
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  /** Up to the roof. */
  readonly height: number;
  /** The road between the rows is in front of the back row and behind the front row. */
  readonly row: 'back' | 'front';
}

const DEPTH = 9;
function row(name: Lot['row'], z: number, gap: number, houses: readonly (readonly [StreetId, width: number, height: number, gapAfter?: number])[]): [StreetId, Lot][] {
  const all = houses.reduce((sum, [, width, , after = gap], i) => sum + width + (i < houses.length - 1 ? after : 0), 0);
  let x = -all / 2;
  return houses.map(([id, width, height, after = gap]) => {
    const lot: Lot = { x, z, width, depth: DEPTH, height, row: name };
    x += width + after;
    return [id, lot];
  });
}
/** Low houses in front, tall ones behind, and the empty window right next to Nora's. */
export const lots = Object.fromEntries([
  ...row('back', -24, 2, [['miller', 12, 5.4], ['home', 9, 15.4], ['clinic', 10, 11], ['dentist', 8, 15.4], ['hotel', 12, 18]]),
  ...row('front', -3, 2, [['frank', 14, 6], ['nora', 9, 11, 1.3], ['nora2', 8, 11], ['rosa', 8, 11], ['harbor', 11, 5.4]]),
]) as Readonly<Record<StreetId, Lot>>;
export const LOTS = Object.keys(lots) as StreetId[];

export const ISLAND = { west: -39, east: 39, north: -28, south: 20 } as const;
/** The middle of the ring road around the front row, and half its width. */
export const ROAD = { west: -33.5, east: 33.5, north: -9, south: 11.5, half: 2.5, corner: 5 } as const;

/* The camera */

/** Half of the picture is as high as this at a distance of one. */
export const FIELD = 26;
export interface Look { readonly x: number; readonly y: number; readonly z: number; readonly distance: number; readonly turn: number; readonly tilt: number }
/** High enough to see every door over the roofs of the front row, and almost from the front. */
const START = { x: 0, y: 2, z: -8, turn: 0.1, tilt: 0.84 } as const;

export function eyeOf({ x, y, z, distance, turn, tilt }: Look): readonly [number, number, number] {
  const flat = Math.cos(tilt) * distance;
  return [x + Math.sin(turn) * flat, y + Math.sin(tilt) * distance, z + Math.cos(turn) * flat];
}

/** Where a point of the street is on a picture of this size. */
export function projected(look: Look, width: number, height: number, [px, py, pz]: readonly [number, number, number]): readonly [x: number, y: number] {
  const [ex, ey, ez] = eyeOf(look);
  const [dx, dy, dz] = [px - ex, py - ey, pz - ez];
  const { turn, tilt } = look;
  const right = dx * Math.cos(turn) - dz * Math.sin(turn);
  const back = dx * Math.sin(turn) + dz * Math.cos(turn);
  const up = dy * Math.cos(tilt) - back * Math.sin(tilt);
  const ahead = -(dy * Math.sin(tilt) + back * Math.cos(tilt));
  const size = height / 2 / Math.tan((FIELD * Math.PI) / 360) / ahead;
  return [width / 2 + right * size, height / 2 - up * size];
}

/** Just south of the street, where the names of the front row begin. */
const NAMES = ROAD.south + ROAD.half + 0.5;
/** Room for the names: two lines of them below the front row, and above the back row on a phone. */
const roomOn = (width: number) => (width < 560 ? { top: 100, bottom: 104, side: 4 } : { top: 50, bottom: 104, side: 6 });
const fits = (look: Look, width: number, height: number, room = roomOn(width)) => Object.values(lots).every(({ x, z, width: w, height: h, row }) => {
  const corners = row === 'back' ? [[x, h, z], [x + w, h, z]] as const : [[x, 0, NAMES], [x + w, 0, NAMES]] as const;
  return corners.every((corner) => {
    const [a, b] = projected(look, width, height, corner);
    return a > room.side && a < width - room.side && b > room.top && b < height - room.bottom;
  });
});

/** The first look: as near as the whole street and its names allow. */
export function firstLook(width: number, height: number): Look {
  let best: Look = { ...START, distance: 400 };
  for (let z = -16; z <= 0; z += 1) for (let distance = 60; distance < best.distance; distance += 2) {
    const look = { ...START, z, distance };
    if (fits(look, width, height)) best = look;
  }
  return best;
}

/* The names */

export interface Name { readonly id: StreetId; readonly x: number; readonly y: number; readonly width: number; readonly height: number }
/** Where a name hangs: over the roof in the back row. In the front row below the street, or it would hide the trucks. */
export const nameSpot = (id: StreetId): readonly [number, number, number] => {
  const { x, z, width, depth, height, row } = lots[id];
  return row === 'back' ? [x + width / 2, height + 0.5, z + depth / 2] : [x + width / 2, 0, NAMES];
};
const GAP = 4;
/** Every second name of a row is placed first. The ones between them then have a free line further out. */
const FIRST: readonly StreetId[] = ['nora', 'rosa', 'home', 'dentist'];
/** The left top corner of every name. One that would cover another goes further out, and none leaves the picture. */
export function placeNames(names: readonly Name[], width: number, height: number): Readonly<Partial<Record<StreetId, readonly [number, number]>>> {
  const taken: { left: number; top: number; right: number; bottom: number }[] = [];
  const places: Partial<Record<StreetId, readonly [number, number]>> = {};
  for (const { id, x, y, width: w, height: h } of [...names].sort((a, b) => Number(FIRST.includes(b.id)) - Number(FIRST.includes(a.id)))) {
    const out = lots[id].row === 'back' ? -1 : 1;
    const left = Math.max(GAP, Math.min(width - w - GAP, x - w / 2));
    const start = Math.round(Math.max(GAP, Math.min(height - h - GAP, out < 0 ? y - h : y)));
    const isFree = (top: number) => taken.every((one) => left >= one.right + GAP || left + w + GAP <= one.left || top >= one.bottom + GAP || top + h + GAP <= one.top);
    // Right behind a name that is in the way: first away from the street, then towards it.
    const away = taken.map(({ top, bottom }) => (out > 0 ? bottom + GAP : top - h - GAP)).sort((a, b) => out * (a - b));
    const near = taken.map(({ top, bottom }) => (out > 0 ? top - h - GAP : bottom + GAP)).sort((a, b) => out * (b - a));
    const tries = [start, ...away.filter((top) => out * (top - start) > 0), ...near.filter((top) => out * (top - start) < 0)].filter((top) => top >= 0 && top + h <= height);
    const top = tries.find(isFree) ?? start;
    taken.push({ left, top, right: left + w, bottom: top + h });
    places[id] = [left, top];
  }
  return places;
}

/* The lines */

export type Vec = readonly [number, number, number];
/** An arc from one roof to another, high enough to be seen over the houses. */
export function arc(from: StreetId, to: StreetId, lift = 7, pieces = 28): readonly Vec[] {
  const end = (id: StreetId): Vec => { const { x, z, width, depth, height } = lots[id]; return [x + width / 2, height + 0.6, z + depth / 2]; };
  const [a, b] = [end(from), end(to)];
  const top = Math.max(a[1], b[1]) + lift - (a[1] + b[1]) / 2;
  return Array.from({ length: pieces + 1 }, (_, i) => {
    const part = i / pieces;
    const mix = (n: 0 | 1 | 2) => a[n] + (b[n] - a[n]) * part;
    return [mix(0), mix(1) + top * 4 * part * (1 - part), mix(2)];
  });
}
export const linkColor = (source: SourceId) => ({ miller: '#d8321f', harbor: '#1377b8' } as Partial<Record<SourceId, string>>)[source] ?? '#a35a00';
export const TWIN_COLOR = '#7a3fd0';
