import { LAMP, LEAVES, Mesher } from '../quarter/mesher';
import { car, person } from '../quarter/things';
import { block, clean, DARK, hall, PALE, pane, parcel, passing, placeAt, plants, rug, sitter, station, STEEL, strollers, table, trees, WOOD, yard, type Walls } from './pieces';
import type { Site } from './site';

/** A furniture store with its customer care. Everything in it is whole: what broke on the way stands only in the letters. */
export type WestbridgePlace = 'care' | 'cases' | 'owen' | 'loretta';
const TRIM = '#3f6b4f';
const WALLS: Walls = { west: -17, east: 15, north: -9, south: 8 };
const CARE = [{ x: 2, z: -5.4, width: 2.8, screens: 2 }, { x: 5.6, z: -5.4, width: 2.8, screens: 2 }] as const;
const OWEN = { x: 11, z: -5.4, width: 2.8, screens: 2 } as const;
const WALKS = [[[-15.6, 6.8], [-1.2, 6.8]], [[-15.4, -1.2], [-1.4, -1.2]]] as const;

function sofa(m: Mesher, x: number, z: number, color: string): void {
  m.box(x, 0.12, z, x + 2.6, 0.5, z + 1.1, clean(color), clean(color), true);
  m.box(x, 0.5, z, x + 2.6, 1, z + 0.3, clean(color));
  for (const at of [x, x + 2.35]) m.box(at, 0.12, z, at + 0.25, 0.72, z + 1.1, clean(color));
  m.box(x + 1.28, 0.5, z + 0.3, x + 1.32, 0.52, z + 1.1, DARK);
}
function lamp(m: Mesher, x: number, z: number): void {
  m.tube(x, z, 0, 0.06, 0.25, 0.25, DARK, 10);
  m.tube(x, z, 0.06, 1.6, 0.03, 0.03, DARK, 6);
  m.tube(x, z, 1.5, 1.95, 0.32, 0.2, { color: '#ffe2a8', kind: LAMP }, 12);
}
function bed(m: Mesher, x: number, z: number, color: string): void {
  m.box(x, 0, z, x + 2.2, 1.2, z + 0.14, WOOD);
  m.box(x, 0.1, z + 0.14, x + 2.2, 0.36, z + 2.6, WOOD);
  m.box(x + 0.06, 0.36, z + 0.14, x + 2.14, 0.6, z + 2.54, PALE);
  m.box(x + 0.04, 0.5, z + 1, x + 2.16, 0.64, z + 2.58, clean(color));
  for (const at of [0.2, 1.2]) m.box(x + at, 0.6, z + 0.25, x + at + 0.8, 0.76, z + 0.75, clean('#ffffff'));
}
function shape(): Mesher {
  const m = new Mesher();
  yard(m, WALLS, 17);
  hall(m, WALLS, TRIM, '#dccfb8', -9);
  // Three rooms to look at: to sit, to sleep and to eat.
  for (const x of [-11.9, -6.4]) m.box(x, 0, -8.9, x + 0.15, 2.2, -4.6, clean('#cfd6c8'));
  rug(m, -16.2, -7.8, 3.9, 3, '#b9644e');
  sofa(m, -15.7, -7.9, '#4c7a8c');
  m.box(-15, 0.35, -5.9, -13.6, 0.43, -5.2, WOOD, WOOD, true);
  for (const at of [-14.9, -13.75]) m.box(at, 0, -5.8, at + 0.06, 0.35, -5.3, DARK);
  lamp(m, -12.5, -7.9);
  bed(m, -10.4, -8.7, '#8aa37b');
  m.box(-7.8, 0, -8.7, -7, 0.55, -8, WOOD);
  lamp(m, -11.3, -8.2);
  table(m, -5.6, -7.6, 3.2, 1.3, 2);
  sofa(m, -15.4, 2.2, '#c78d3f');
  sofa(m, -11.2, 2.2, '#8b5a72');
  for (let i = 0; i < 4; i++) {
    const x = -7 + i * 1.3;
    m.box(x, 0, 2.2, x + 1.1, 1.8, 2.8, clean(['#c2945f', '#8a6a4c', '#d9cdb8', '#a5764a'][i]!));
    for (const y of [0.3, 0.8, 1.3]) m.box(x + 0.45, y, 2.8, x + 0.65, y + 0.05, 2.83, DARK);
  }
  pane(m, 0, -8.8, 0, 5);
  for (const one of CARE) station(m, one);
  pane(m, 9.4, -8.8, 9.4, -2);
  station(m, OWEN);
  // The new cases lie in trays, all alike.
  m.box(1.4, 0, 1.2, 5.4, 0.8, 2.4, STEEL, PALE);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) m.box(1.6 + i * 0.47, 0.8 + j * 0.035, 1.5, 1.95 + i * 0.47, 0.825 + j * 0.035, 2.1, clean('#fffdf4'));
  table(m, 7.6, 2.6, 5.4, 1.9, 3);
  m.box(10.3, 1.3, WALLS.north, 13.6, 2.8, WALLS.north + 0.08, clean('#8aa37b'));
  m.ball(12, 2, WALLS.north + 0.1, 0.5, 0.5, { color: '#5f9a63', kind: LEAVES }, 10, 6);
  plants(m, [[14, 7], [-0.9, -8.2], [8.6, -8.1]]);
  trees(m, [[-32, -8, 1.8], [-31, 8, 1.5], [-18, -18, 1.9], [-3, -19, 1.7], [13, -18, 1.8], [27, -8, 1.6], [28, 8, 1.7]]);
  return m;
}
export const westbridge: Site<WestbridgePlace> = {
  places: { care: { ...placeAt(1.8, -5.6, 6.8, 2.8, 1.9), block: block(1.8, -5.6, 6.8, 2.8, 1.9) }, cases: placeAt(1.2, 1, 4.4, 2.4, 1.6), owen: placeAt(10.8, -5.6, 3.2, 2.8, 1.9), loretta: placeAt(7.2, 1.4, 6.2, 4.4, 1.8) },
  home: { x: -1, y: 0.5, z: -0.5, distance: 61, turn: 0.4, tilt: 0.63 },
  signs: [{ text: 'WESTBRIDGE FURNITURE', color: TRIM, x: -8.6, y: 3.65, z: WALLS.north + 0.08, wide: 6.2, tall: 0.5 }],
  shape,
  walks: WALKS,
  solid: [[-16, -8, -12, -5], [-10.4, -8.8, -8.2, -6], [-5.6, -7.6, -2.4, -6.3], [-15.4, 2.2, -8.6, 3.3], [-7, 2.2, -1.8, 2.9]],
  copies: [
    { shape: person, colors: ['#c2643a', '#3b6fd1', '#8a5a9c', '#14161b', '#4a7d56', '#d9a441'], at: (time) => [...CARE.map(sitter), sitter(OWEN), { x: 13.7, z: 3.5, angle: Math.PI }, ...strollers(WALKS, time)] },
    { shape: parcel, colors: ['#c79a67', '#b98a58'], at: () => [{ x: 2.2, z: 5.6, angle: 0 }, { x: 3.1, z: 5.7, angle: 0.3 }, { x: 2.5, z: 5.6, y: 0.5, angle: 0.1 }] },
    { shape: car, colors: ['#3f6b4f', '#c9ccd2'], at: (time) => passing(time, 17) },
  ],
};
