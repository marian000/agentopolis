import { garage, house, type House } from './houses';
import { CLEAN, LAMP, Mesher, PAVING, PLANKS, type Vec } from './mesher';
import { ISLAND, places, QUAY, ringLength, ringSpot, ROAD, type PlaceId } from './plan';

/** Everything in the quarter that never moves, as one shape. */

const STONE = '#cfc3b2';
const ASPHALT = '#5d6076';
const GRASS = '#86bd68';

export type Look = Omit<House, 'x' | 'z' | 'width' | 'depth'>;
const looks: Readonly<Record<Exclude<PlaceId, 'frank'>, Look>> = {
  nora: { floors: 1, wall: '#79c4b4', roof: 'gable', roofColor: '#c4583f', shutters: '#fff6e0', shop: { awning: ['#ff7a45', '#fff6e0'], sign: '#1f5f63' }, seed: 11 },
  bakery: { floors: 1, wall: '#ffd98a', roof: 'steep', roofColor: '#8c5a6b', shutters: '#c4583f', shop: { awning: ['#c93a2b', '#fff6e0'], sign: '#8a3d2c' }, seed: 5 },
  hotel: { floors: 3, wall: '#f3e3d0', trim: '#ffffff', roof: 'steep', roofColor: '#4d6a8f', shop: { awning: ['#2b50f2', '#fff6e0'], sign: '#25346e' }, balconies: '#25346e', seed: 23 },
  vet: { floors: 1, wall: '#a9d3f0', roof: 'gable', roofColor: '#7a6cae', shutters: '#ffffff', shop: { awning: ['#17a673', '#fff6e0'], sign: '#1d6b52' }, seed: 31 },
  books: { floors: 2, wall: '#b8553f', wallKind: 1, roof: 'gable', roofColor: '#5a4a63', shop: { awning: ['#ffd02e', '#fff6e0'], sign: '#3b2a48' }, seed: 43 },
  home: { floors: 3, wall: '#f0a77c', roof: 'flat', roofColor: '#8c5a6b', shutters: '#3e7f7a', balconies: '#3e4a68', seed: 57 },
  dental: { floors: 2, wall: '#fbeee0', trim: '#7fc4c9', roof: 'flat', roofColor: '#7fc4c9', shop: { awning: ['#5fb9c4', '#ffffff'], sign: '#2a7480' }, seed: 61 },
  travel: { floors: 2, wall: '#e78fa0', roof: 'steep', roofColor: '#5f5a86', shutters: '#fff6e0', shop: { awning: ['#7a4bd6', '#fff6e0'], sign: '#4a2f86' }, seed: 73 },
};

export function strip(m: Mesher, ring: readonly [number, number, number, number, number], from: number, to: number, y: number, color: string, dash?: readonly [on: number, off: number], kind: 0 | 4 = 0): void {
  const [west, north, east, south, corner] = ring;
  const length = ringLength(west, north, east, south, corner);
  const step = dash ? dash[0] + dash[1] : 0.9;
  const pieces = Math.round(length / step);
  const at = (part: number, off: number): Vec => {
    const spot = ringSpot(west, north, east, south, corner, (part / pieces) * length);
    return [spot.x + Math.sin(spot.angle) * off, y, spot.z - Math.cos(spot.angle) * off];
  };
  const full = dash ? dash[0] / step : 1;
  for (let i = 0; i < pieces; i++) m.quad(at(i, from), at(i + full, from), at(i + full, to), at(i, to), { color, kind });
}

export const flat = (m: Mesher, x0: number, z0: number, x1: number, z1: number, y: number, color: string, kind: 0 | 3 | 4 | 7 = 0) =>
  m.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], { color, kind });

export function bed(m: Mesher, x0: number, z0: number, x1: number, z1: number): void {
  m.box(x0, 0, z0, x1, 0.2, z1, { color: STONE, kind: CLEAN }, { color: STONE, kind: CLEAN });
  flat(m, x0 + 0.14, z0 + 0.14, x1 - 0.14, z1 - 0.14, 0.21, GRASS, CLEAN);
}

export function bench(m: Mesher, x: number, z: number): void {
  const wood = { color: '#b57a4c', kind: CLEAN } as const;
  const iron = { color: '#2b2f45', kind: CLEAN } as const;
  for (const side of [-0.75, 0.75]) m.box(x + side - 0.06, 0, z - 0.25, x + side + 0.06, 0.45, z + 0.25, iron);
  m.box(x - 0.95, 0.45, z - 0.28, x + 0.95, 0.53, z + 0.28, wood, wood, true);
  m.box(x - 0.95, 0.65, z - 0.32, x + 0.95, 1, z - 0.24, wood, wood, true);
}

function table(m: Mesher, x: number, z: number, color: string): void {
  const iron = { color: '#2b2f45', kind: CLEAN } as const;
  m.tube(x, z, 0, 0.72, 0.05, 0.05, iron, 6);
  m.tube(x, z, 0.72, 0.8, 0.45, 0.45, { color: '#fff6e0', kind: CLEAN }, 12);
  for (const side of [-0.75, 0.75]) {
    m.box(x + side - 0.2, 0.42, z - 0.2, x + side + 0.2, 0.5, z + 0.2, { color, kind: CLEAN }, { color, kind: CLEAN }, true);
    m.box(x + side * 1.27 - 0.03, 0.5, z - 0.2, x + side * 1.27 + 0.03, 0.95, z + 0.2, { color, kind: CLEAN });
    m.box(x + side - 0.03, 0, z - 0.03, x + side + 0.03, 0.42, z + 0.03, iron);
  }
}

export function tub(m: Mesher, x: number, z: number): void {
  m.tube(x, z, 0, 0.55, 0.28, 0.36, { color: '#b5553f', kind: CLEAN }, 9);
  m.ball(x, 0.85, z, 0.42, 0.42, { color: '#4f9a5b', kind: CLEAN }, 8, 5);
  for (const [a, b] of [[0.2, 0.2], [-0.25, 0.1], [0.05, -0.28]] as const) m.ball(x + a, 1.12, z + b, 0.1, 0.1, { color: '#ffd02e', kind: CLEAN }, 5, 3);
}

export function quarter(): Mesher {
  const m = new Mesher();
  const { west, east, north, south } = ISLAND;
  // The land, with a stone wall that goes down into the water.
  m.box(west, -2.4, north, east, 0, south, { color: '#a89c90' }, { color: '#e2d6c4', kind: PAVING });
  m.box(west - 0.3, -0.35, north - 0.3, east + 0.3, 0.12, north + 0.2, { color: STONE, kind: CLEAN }, { color: STONE, kind: CLEAN }, true);
  m.box(west - 0.3, -0.35, north, west + 0.2, 0.12, south, { color: STONE, kind: CLEAN }, { color: STONE, kind: CLEAN }, true);
  m.box(east - 0.2, -0.35, north, east + 0.3, 0.12, south, { color: STONE, kind: CLEAN }, { color: STONE, kind: CLEAN }, true);
  flat(m, west, QUAY, east, south, 0.02, '#e9d9bf', PAVING);
  m.box(west - 0.3, -0.3, south - 1.1, east + 0.3, 0.1, south + 0.5, { color: '#a9744a', kind: PLANKS }, { color: '#c08a5a', kind: PLANKS }, true);

  const ring = [ROAD.west, ROAD.north, ROAD.east, ROAD.south, ROAD.corner] as const;
  strip(m, ring, -ROAD.half, ROAD.half, 0.03, ASPHALT);
  strip(m, ring, ROAD.half, ROAD.half + 0.32, 0.06, STONE);
  strip(m, ring, -ROAD.half - 0.32, -ROAD.half, 0.06, STONE);
  strip(m, ring, -0.07, 0.07, 0.05, '#f7efe2', [1.4, 1.6]);
  // Two crossings, from the shops to the quay and to the back street.
  for (const x of [-12.6, 4.4]) for (let i = 0; i < 6; i++) flat(m, x - 1.5 + i * 0.62, ROAD.south - 2.1, x - 1.18 + i * 0.62, ROAD.south + 2.1, 0.055, '#fbf5ea');
  for (let i = 0; i < 6; i++) flat(m, 1 + i * 0.62, ROAD.north - 2.1, 1.32 + i * 0.62, ROAD.north + 2.1, 0.055, '#fbf5ea');

  const { frank } = places;
  garage(m, frank.x, frank.z, frank.width, frank.depth);
  for (const [id, look] of Object.entries(looks)) {
    const { x, z, width, depth } = places[id as keyof typeof looks];
    house(m, { x, z, width, depth, ...look });
  }

  // Green places: along the quay, at both ends, behind the houses.
  for (let i = 0; i < 5; i++) bed(m, -30 + i * 11, 14.35, -23.5 + i * 11, 15.4);
  const flowers = ['#ff5d47', '#ffd02e', '#ff9ac0', '#fffdf4', '#7a4bd6'];
  for (let i = 0; i < 7; i++) {
    const x = -7.35 + i * 0.86;
    m.ball(x, 0.42, 14.88, 0.42, 0.34, { color: i % 2 ? '#5fa85f' : '#4f9a5b', kind: CLEAN }, 7, 4);
    m.ball(x + 0.1, 0.72, 14.98, 0.14, 0.12, { color: flowers[i % 5]!, kind: CLEAN }, 5, 3);
    m.ball(x - 0.22, 0.66, 14.76, 0.12, 0.11, { color: flowers[(i + 2) % 5]!, kind: CLEAN }, 5, 3);
  }
  bed(m, west + 0.9, -24, west + 2.9, 11);
  bed(m, east - 3.6, -24, east - 0.9, 11);
  bed(m, 21, -26.6, 25.4, -14.2);
  bed(m, -33.6, -26.6, -28.4, -14.2);
  for (const x of [-21, -8.6, 9.6, 20]) bench(m, x, 16.05);
  for (const x of [-0.9, 0.9, 2.7]) table(m, x + 0.4, 8.35, '#c93a2b');
  for (const x of [6.2, 16.6]) tub(m, x, 8.3);
  for (const x of [-26.4, -17.9]) tub(m, x, -14.55);
  // Bread and oranges in front of the bakery, tyres in front of the garage.
  for (let i = 0; i < 3; i++) m.wheel(-27.6, 0.3 + i * 0.01, 5.6 - i * 0.32, 0.36, 0.26, { color: '#23263a', kind: CLEAN }, 'z', 12);
  // The small house on the quay that rents boats, with its light.
  m.box(23.2, 0, 16.4, 26.6, 2.3, 18.6, { color: '#ff7a45', kind: PLANKS });
  m.gable(23.2, 26.6, 16.4, 18.6, 2.3, 1, 0.35, { color: '#fff6e0' }, { color: '#ff7a45', kind: PLANKS });
  m.box(23.8, 1, 18.58, 26, 1.95, 18.68, { color: '#fff1c4', kind: LAMP });
  // Posts on the deck, for the ropes of the boats.
  for (let x = west + 3; x < east; x += 5.5) m.tube(x, south + 0.15, 0.1, 0.7, 0.16, 0.2, { color: '#5b3d2c', kind: CLEAN }, 8);
  return m;
}

export const row = (from: number, to: number, step: number) => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);
export interface Planted {
  readonly x: number;
  readonly z: number;
  readonly size: number;
  readonly turn: number;
}
export const plant = (spots: readonly (readonly [number, number])[], size: number): readonly Planted[] =>
  spots.map(([x, z], i) => ({ x: x + ((i * 0.37) % 0.4) - 0.2, z, size: size * (0.86 + ((i * 0.618) % 1) * 0.32), turn: i * 2.4 }));

export const trees = plant([
  ...row(0, 4, 1).flatMap((i) => [[-28.4 + i * 11, 14.88], [-25 + i * 11, 14.88]] as const)
    // Nothing tall in front of Nora's, or it hides the line of people.
    .filter(([x]) => x < -15 || x > -2),
  ...row(-22, 9, 5.2).map((z) => [ISLAND.west + 1.9, z] as const),
  ...row(-22, 9, 5.2).map((z) => [ISLAND.east - 2.2, z] as const),
  [23.2, -16], [22.4, -20.6], [24.2, -24.6], [-31.6, -16], [-30.4, -21], [-32, -25.2],
], 1.12);
export const cypresses = plant([[-29.6, -17.6], [-29.4, -24], [22, -24.8], [24.4, -18.2], [-12.4, -26.2], [1.6, -26.2]], 1);
export const lampposts = [
  ...row(-30, 26, 8).map((x) => [x, 13.95 + 1.9] as const),
  ...[-20, -8, 2, 20].map((x) => [x, -13.75] as const),
] as const;
export const parkedBikes = [-15.6, -14.95, -14.3, -13.65].map((x, i) => ({ x, z: 16.2, turn: Math.PI / 2 + 0.22, color: ['#2b50f2', '#ff5d47', '#17a673', '#ffd02e'][i]! }));
/** Cars that wait inside Frank's garage. You see them when a door is up. */
export const guests = [
  { x: places.frank.x + 2.6, z: 3.1, turn: Math.PI / 2, color: '#46b3c9' },
  { x: places.frank.x + 10.6, z: 3.1, turn: Math.PI / 2, color: '#ffd02e' },
] as const;
export const boats = [
  { x: -20, z: 24.6, turn: 0.06, color: '#c93a2b' },
  { x: -2, z: 24.9, turn: Math.PI - 0.05, color: '#ffffff' },
  { x: 19, z: 24.5, turn: 0.04, color: '#2b50f2' },
] as const;
