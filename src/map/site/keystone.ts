import { Mesher } from '../quarter/mesher';
import { car, person } from '../quarter/things';
import { clean, DARK, hall, ORANGE, pane, passing, placeAt, plants, rack, shelf, sitter, station, STEEL, strollers, table, trees, WOOD, yard, type Walls } from './pieces';
import type { Site } from './site';

/** Keystone's store of building materials, with the payments next to it. Nobody receives anything here while the player looks: what they scan at the door is a question to ask. */
export type KeystonePlace = 'payments' | 'service' | 'joyce' | 'warehouse' | 'table';
const TRIM = '#b5651d';
const WALLS: Walls = { west: -18, east: 15, north: -9, south: 8 };
const JOYCE = { x: 9.4, z: -5.2, width: 3.4, screens: 2 } as const;
const AGENT = { x: 2.6, z: -5.2, width: 3.4, screens: 3 } as const;
const WALKS = [[[-16.6, 6.6], [-1.2, 6.6]], [[-16.4, -3.6], [-1.4, -3.6]]] as const;

function bricks(m: Mesher, x: number, z: number): void {
  m.box(x, 0.02, z, x + 1.6, 0.16, z + 1.3, WOOD);
  for (let y = 0; y < 5; y++) for (let i = 0; i < 4; i++) m.box(x + 0.04 + i * 0.39, 0.16 + y * 0.24, z + 0.05, x + 0.4 + i * 0.39, 0.38 + y * 0.24, z + 1.25, clean((i + y) % 3 ? '#a9543a' : '#bd6a4c'));
}
function planks(m: Mesher, x: number, z: number): void {
  for (let y = 0; y < 5; y++) for (let i = 0; i < 4; i++) m.box(x, 0.12 + y * 0.2, z + i * 0.36, x + 4.2, 0.28 + y * 0.2, z + 0.32 + i * 0.36, clean((i + y) % 2 ? '#d2a877' : '#c2945f'));
  for (const at of [0.6, 3.4]) m.box(x + at, 0.02, z, x + at + 0.2, 0.12, z + 1.4, WOOD);
}
/** A forklift that stands still. */
function lift(m: Mesher, x: number, z: number): void {
  m.box(x, 0.35, z, x + 1.9, 1.05, z + 1.1, ORANGE, DARK, true);
  for (const [a, b] of [[0.3, 0.06], [1.6, 0.06], [0.3, 0.98], [1.6, 0.98]] as const) m.box(x + a, 1.05, z + b, x + a + 0.07, 2.1, z + b + 0.07, DARK);
  m.box(x + 0.2, 2.1, z, x + 1.8, 2.18, z + 1.1, DARK, DARK, true);
  for (const side of [0.2, 0.84]) m.box(x + 1.95, 0.1, z + side, x + 2.05, 2.5, z + side + 0.08, STEEL);
  for (const side of [0.2, 0.8]) m.box(x + 2.05, 0.16, z + side, x + 3, 0.22, z + side + 0.14, STEEL);
  for (const at of [0.4, 1.55]) for (const side of [0.06, 1.04]) m.wheel(x + at, 0.32, z + side, 0.32, 0.2, DARK);
}
function shape(): Mesher {
  const m = new Mesher();
  yard(m, WALLS, 17);
  hall(m, WALLS, TRIM, '#d2cfc6', -8);
  rack(m, -16.6, -8.4, 14, 3);
  rack(m, -16.6, -2.2, 8, 5);
  for (const x of [-7.4, -5.2, -3]) bricks(m, x, -2.3);
  planks(m, -16.4, 2);
  planks(m, -11.4, 2);
  lift(m, -6.4, 2.6);
  for (let i = 0; i < 4; i++) m.tube(-2.4 + (i % 2) * 0.8, 2.6 + Math.floor(i / 2) * 0.8, 0, 1, 0.33, 0.33, clean('#5b7f9b'), 12);
  pane(m, 0, -8.8, 0, 4.4);
  // The payment service is a closed cabinet, apart from the agent and from Joyce.
  station(m, AGENT);
  m.box(2.2, 0, -8.7, 5.4, 2.3, -7.9, clean('#4d5563'), DARK);
  for (const x of [2.35, 3.95]) {
    m.box(x, 0.15, -7.9, x + 1.3, 2.15, -7.87, clean('#69727f'));
    m.box(x + 1.08, 1, -7.87, x + 1.16, 1.4, -7.84, clean('#e6c35a'));
  }
  station(m, JOYCE);
  shelf(m, 8.8, -8.8, 5.2, ['#b5651d', '#d8cdb4', '#7f8b6a', '#5b6f86']);
  table(m, 4.4, 2.4, 6.4, 2.2, 3);
  plants(m, [[14, 6.9], [7.2, -8.1], [14, -1]]);
  trees(m, [[-32, -8, 1.8], [-31, 8, 1.6], [-16, -18, 1.7], [0, -19, 1.9], [16, -18, 1.6], [27, -8, 1.8], [28, 8, 1.5]]);
  return m;
}
export const keystone: Site<KeystonePlace> = {
  places: { payments: placeAt(2.4, -5.4, 3.8, 2.8, 1.9), service: placeAt(2.1, -8.8, 3.4, 1.4, 2.5), joyce: placeAt(9.2, -5.4, 3.8, 2.8, 1.9), warehouse: placeAt(-16.8, -2.4, 15.6, 6, 3.3, 32), table: placeAt(4, 1.2, 7.2, 4.6, 1.8) },
  home: { x: -1.5, y: 0.5, z: -0.5, distance: 62, turn: 0.4, tilt: 0.63 },
  signs: [{ text: 'KEYSTONE SUPPLY', color: TRIM, x: -9, y: 3.68, z: WALLS.north + 0.08, wide: 5.6, tall: 0.5 }],
  shape,
  walks: WALKS,
  solid: [[-16.6, -8.4, -2.6, -7.4], [-16.6, -2.2, -8.6, -1.2], [-7.4, -2.3, -1.4, -1], [-16.4, 2, -7.2, 3.5], [-6.4, 2.6, -3.4, 3.7]],
  copies: [
    { shape: person, colors: ['#8a5a9c', '#c2643a', '#4a7d56', '#3b6fd1'], at: (time) => [sitter(JOYCE), { x: 12.4, z: 3.4, angle: Math.PI }, ...strollers(WALKS, time)] },
    { shape: car, colors: ['#c9ccd2', '#b5651d'], at: (time) => passing(time, 17) },
  ],
};
