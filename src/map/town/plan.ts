import { createRandom } from '../../sim/random';
import type { CameraSpot } from '../quarter/rig';

/** Where everything stands in the town of the career. Every month has a block of its own, so every firm keeps its address for good. */

export const PITCH = { x: 52, z: 46 } as const;
export const BLOCK = { width: 40, depth: 34 } as const;
export const FLOOR = 3.4;
export const FIELD = 30;

export interface Cell { readonly column: number; readonly row: number }
/** The blocks around the office, ring after ring. Number 0 is the office. */
export function cellOf(block: number): Cell {
  if (block === 0) return { column: 0, row: 0 };
  const ring = Math.ceil((Math.sqrt(block + 1) - 1) / 2);
  const side = 2 * ring;
  const at = block - (2 * ring - 1) ** 2;
  const along = (at % side) - ring + 1;
  switch (Math.floor(at / side)) {
    case 0: return { column: ring, row: -along };
    case 1: return { column: -along, row: -ring };
    case 2: return { column: -ring, row: along };
    default: return { column: along, row: ring };
  }
}
export const ringOf = ({ column, row }: Cell) => Math.max(Math.abs(column), Math.abs(row));

export interface Lot { readonly x: number; readonly z: number; readonly width: number; readonly depth: number }
/** One of the four places in a block, from its south-west corner. */
export function lotIn({ column, row }: Cell, place: number): Lot {
  const [width, depth] = [BLOCK.width / 2 - 1, BLOCK.depth / 2 - 1];
  return { x: column * PITCH.x + (place % 2 ? 1 : -1 - width), z: row * PITCH.z + (place < 2 ? 1 : -1 - depth), width, depth };
}
/** A firm is known by its month and its place among the letters of that month. */
export const blockOfFirm = (id: number) => Math.floor(id / 10) + 1;
export const lotOf = (id: number): Lot => lotIn(cellOf(blockOfFirm(id)), id % 10);

/* What stands there */

export type Style = 'plain' | 'windows' | 'glass' | 'hall';
/** A part of a building: its corner, its size and what its walls look like. */
export interface Part { readonly x: number; readonly y: number; readonly z: number; readonly width: number; readonly height: number; readonly depth: number; readonly style: Style; readonly shade: number }
export interface Building { readonly parts: readonly Part[]; readonly height: number; readonly seed: number }

const seedOf = (...parts: readonly number[]) => parts.reduce((seed, part) => (Math.imul(seed, 31) + part + 1013) | 0, 17) >>> 0;
/** A building comes only from its address, from what kind of work is done there and from nothing else: it must never tell anything about the firm. */
export function buildingOf({ column, row }: Cell, place: number, isHall: boolean | null): Building {
  const seed = seedOf(column + 50, row + 50, place);
  const random = createRandom(seed);
  const lot = lotIn({ column, row }, place);
  const between = (from: number, to: number) => from + (to - from) * random();
  const width = between(13.5, 17);
  const depth = between(11, 14);
  const x = lot.x + (lot.width - width) / 2;
  const z = lot.z + (lot.depth - depth) / 2;
  const ring = ringOf({ column, row });
  const kind = random();
  const hall = isHall ?? (ring > 2 && kind < 0.3);
  const parts: Part[] = [];
  const add = (dx: number, y: number, dz: number, w: number, h: number, d: number, style: Style, shade = 1) => parts.push({ x: x + dx, y, z: z + dz, width: w, height: h, depth: d, style, shade });
  if (hall) {
    const height = between(6.5, 8.5);
    add(0, 0, 0, width, height, depth, 'hall');
    for (let i = 0; i < 3; i++) add(1.5 + (i * (width - 3)) / 3, height, 1.5, (width - 3) / 3 - 1, 0.7, depth - 3, 'plain', 1.12);
    add(width - 5.5, 0, depth - 0.2, 5, 4.6, 1.2, 'windows', 0.8);
    return { parts, height: height + 0.7, seed };
  }
  const tall = Math.max(2, Math.round(between(3, 6.5) + Math.max(0, 3 - ring) * between(0.4, 1.7)));
  const height = tall * FLOOR + 0.9;
  const style: Style = kind > 0.62 ? 'glass' : 'windows';
  const roof = (dx: number, y: number, dz: number, w: number, d: number) => {
    add(dx + w * 0.2, y, dz + d * 0.25, w * 0.3, between(1.2, 2.2), d * 0.35, 'plain', 0.86);
    add(dx + w * 0.62, y, dz + d * 0.3, w * 0.16, 0.9, d * 0.22, 'plain', 0.72);
  };
  if (random() < 0.45) {
    // A lower front with the taller part behind it.
    const low = Math.max(1, tall - 2 - Math.floor(random() * 2)) * FLOOR + 0.9;
    add(0, 0, 0, width, low, depth, style);
    add(random() < 0.5 ? 0 : width * 0.4, 0, 0, width * 0.6, height, depth * 0.62, style, 0.97);
    roof(0, low, depth * 0.62, width, depth * 0.38);
    roof(width * 0.2, height, 0, width * 0.6, depth * 0.6);
  } else {
    add(0, 0, 0, width, height, depth, style);
    if (random() < 0.5) add(width * 0.12, height, depth * 0.12, width * 0.76, FLOOR, depth * 0.6, style, 1.04);
    else roof(0, height, 0, width, depth);
  }
  return { parts, height: Math.max(...parts.map((part) => part.y + part.height)), seed };
}

/** The office grows with the systems that are in use. */
export const officeFloors = (standing: number) => Math.min(14, 3 + Math.floor(standing / 3));
export function officeOf(standing: number): Building {
  const height = officeFloors(standing) * FLOOR + 0.6;
  const parts: Part[] = [
    { x: -11, y: 0, z: -9, width: 22, height: FLOOR + 1, depth: 18, style: 'glass', shade: 0.5 },
    { x: -8, y: 0, z: -7, width: 16, height, depth: 13, style: 'glass', shade: 1 },
    { x: -5, y: height, z: -4, width: 7, height: 2, depth: 6, style: 'plain', shade: 0.6 },
  ];
  return { parts, height: height + 2, seed: 7 };
}

/** How many rings of blocks are drawn, so that the town never ends before the haze. */
export const ringsFor = (month: number) => ringOf(cellOf(month + 1)) + 5;

/** Where a point of the town falls in the picture, from -1 to 1 each way, up and to the right. */
export function seenAt({ x, y, z, distance, turn, tilt }: CameraSpot, aspect: number, point: readonly [number, number, number]): readonly [number, number] {
  const [a, b, c] = [point[0] - x, point[1] - y, point[2] - z];
  const right = Math.cos(turn) * a - Math.sin(turn) * c;
  const away = Math.sin(turn) * a + Math.cos(turn) * c;
  const up = Math.cos(tilt) * b - Math.sin(tilt) * away;
  const deep = distance - Math.sin(tilt) * b - Math.cos(tilt) * away;
  const half = Math.tan((FIELD * Math.PI) / 360) * deep;
  return [right / half / aspect, up / half];
}
/** The first look: every block that has had a letter, and the office, with room for the names above and the buttons below. */
export function firstLook(month: number, aspect: number): CameraSpot {
  const cells = Array.from({ length: month + 2 }, (_, i) => cellOf(i));
  const corners = cells.flatMap(({ column, row }) => [-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [0, 18].map((y) => [column * PITCH.x + (a * BLOCK.width) / 2, y, row * PITCH.z + (b * BLOCK.depth) / 2] as const))));
  const middle = (values: readonly number[]) => (Math.min(...values) + Math.max(...values)) / 2;
  const at = { x: middle(corners.map(([x]) => x)), y: 7, z: middle(corners.map(([, , z]) => z)), turn: 0.42, tilt: 0.62 };
  let distance = 110;
  while (distance < 2000 && corners.some((point) => { const [x, y] = seenAt({ ...at, distance }, aspect, point); return Math.abs(x) > 0.94 || y > 0.8 || y < -0.82; })) distance += 6;
  return { ...at, distance };
}

/* The names over the roofs */

export interface Tag { readonly id: string; readonly x: number; readonly y: number; readonly width: number; readonly height: number }
/** Where names stand so that none covers another: the first in the list win, and one without room is left out. */
export function placeTags(tags: readonly Tag[], width: number, height: number): Readonly<Record<string, readonly [x: number, y: number]>> {
  const placed: Record<string, readonly [number, number]> = {};
  const boxes: { x: number; y: number; width: number; height: number }[] = [];
  for (const tag of tags) {
    if (tag.x < 0 || tag.x > width || tag.y < 0 || tag.y > height) continue;
    const x = Math.max(4, Math.min(width - tag.width - 4, tag.x - tag.width / 2));
    // Above the roof, higher above it, and only then below.
    for (const step of [0, 1, 2, 3, -1]) {
      const y = step < 0 ? tag.y + 14 + (-1 - step) * (tag.height + 4) : tag.y - tag.height - 10 - step * (tag.height + 4);
      if (y < 4 || y + tag.height > height - 4) continue;
      if (boxes.some((box) => x < box.x + box.width + 4 && box.x < x + tag.width + 4 && y < box.y + box.height + 4 && box.y < y + tag.height + 4)) continue;
      boxes.push({ x, y, width: tag.width, height: tag.height });
      placed[tag.id] = [x, y];
      break;
    }
  }
  return placed;
}

/* The day: as much of it is gone as of the hours of the month. */
export const MORNING = 9;
export const hourOf = (used: number, own: number) => MORNING + 9.7 * Math.min(1, used / Math.max(1, used + own));

/* The traffic. It means nothing and takes only the time. */
export interface Drive { readonly x: number; readonly z: number; readonly turn: number }
export function carAt(car: number, rings: number, time: number): Drive {
  const random = createRandom(seedOf(car, 99));
  const lane = Math.floor(random() * 5) - 2;
  const isAcross = random() < 0.5;
  const way = random() < 0.5 ? 1 : -1;
  const pitch = isAcross ? PITCH.x : PITCH.z;
  const length = (rings * 2 + 1) * pitch;
  // Everybody in one lane drives equally fast, so nobody drives through anybody.
  const speed = 6 + Math.abs(lane) * 0.7;
  const at = ((((random() * length) + time * speed) % length) - length / 2) * way;
  const side = (lane + 0.5) * (isAcross ? PITCH.z : PITCH.x) + way * (isAcross ? 2.4 : -2.4);
  return isAcross ? { x: at, z: side, turn: way > 0 ? 0 : Math.PI } : { x: side, z: at, turn: way > 0 ? -Math.PI / 2 : Math.PI / 2 };
}
