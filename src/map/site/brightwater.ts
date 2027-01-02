import { GLASS, Mesher } from '../quarter/mesher';
import { car, person, van } from '../quarter/things';
import { clean, hall, PALE, pane, passing, placeAt, plants, shelf, sitter, STEEL, station, strollers, table, trees, yard, type Walls } from './pieces';
import type { Site } from './site';

/** Brightwater's office, with two of its houses behind it. They are alike, and nothing joins them: whether a paper of one counts in the other is for the player to find out. */
export type BrightwaterPlace = 'inbox' | 'folder' | 'register' | 'phone' | 'yard' | 'meeting';
const TRIM = '#1f7a72';
const WALLS: Walls = { west: -13, east: 13, north: -6, south: 9 };
const JOAN = { x: -10.6, z: -2.6, width: 3.2, screens: 3 } as const;
const PETER = { x: 0.6, z: -2.6, width: 2.6, screens: 2 } as const;
const LUIS = { x: 7.6, z: -2.6, width: 3, screens: 2 } as const;
const WALKS = [[[-11.8, 7.8], [3.4, 7.8]], [[-5.8, 5], [-5.8, 0.4], [-1.2, 0.4], [-1.2, 5]]] as const;

function flats(m: Mesher, x: number, color: string): void {
  const z = -21;
  m.box(x - 7, 0, z, x + 7, 10.4, z + 8, clean(color), clean('#a5a39c'));
  m.box(x - 7.3, 10.4, z - 0.3, x + 7.3, 10.9, z + 8.3, PALE, clean('#8b8d90'));
  for (let floor = 0; floor < 3; floor++) for (let i = 0; i < 4; i++) {
    const [left, low] = [x - 6.2 + i * 3.3, 1 + floor * 3.2];
    if (floor === 0 && i === 2) continue;
    m.box(left, low, z + 8, left + 2.3, low + 1.7, z + 8.08, { color: '#9cc0da', kind: GLASS, glow: 0.3 }, PALE);
    if (floor > 0) for (const [from, to] of [[0, 2.3]] as const) {
      m.box(left + from, low - 0.5, z + 8, left + to, low - 0.38, z + 9, PALE, PALE, true);
      for (let bar = 0; bar < 6; bar++) m.box(left + 0.05 + bar * 0.43, low - 0.38, z + 8.92, left + 0.1 + bar * 0.43, low + 0.35, z + 8.98, STEEL);
      m.box(left, low + 0.35, z + 8.9, left + 2.3, low + 0.42, z + 9, STEEL);
    }
  }
  // Every house has its own door and its own path to the street.
  m.box(x + 0.5, 0, z + 8, x + 2.1, 2.3, z + 8.1, clean(TRIM));
  m.box(x + 0.2, 2.5, z + 8, x + 2.4, 2.65, z + 9.2, PALE, PALE, true);
}
function shape(): Mesher {
  const m = new Mesher();
  yard(m, WALLS, 20);
  flats(m, -14, '#d9b48c');
  flats(m, 14, '#d9b48c');
  hall(m, WALLS, TRIM, '#dcd6c8', -3);
  station(m, JOAN);
  for (let i = 0; i < 6; i++) m.box(-11.9, 0.1 + i * 0.05, -2.4, -11, 0.14 + i * 0.05, -1.7, PALE);
  shelf(m, -5.6, -5.8, 4.4, ['#1f7a72', '#d9a441', '#8d6a8f', '#c9c3b2']);
  station(m, PETER);
  m.box(4.1, 0, -5.8, 5.4, 1.6, -4.9, STEEL);
  for (let i = 0; i < 4; i++) m.box(4.2, 0.1 + i * 0.37, -4.9, 5.3, 0.4 + i * 0.37, -4.87, clean('#8c93a1'));
  pane(m, 6.1, -5.8, 6.1, 0.8);
  station(m, LUIS);
  table(m, 5.2, 4, 5.8, 2, 3);
  plants(m, [[-12, 7.9], [12, 0.8], [0, -5.2]]);
  // Where the firm's van stands.
  for (const x of [-19.2, -14.8]) m.box(x - 0.06, -0.06, 10, x + 0.06, -0.03, 16, clean('#f3f1ea'));
  trees(m, [[0, -20, 1.9], [-27, -8, 1.7], [27, -6, 1.6], [24, 10, 1.5], [-32, 11, 1.7], [33, 14, 1.8]]);
  return m;
}
export const brightwater: Site<BrightwaterPlace> = {
  places: { inbox: placeAt(-10.9, -2.8, 3.8, 2.8, 1.9), folder: placeAt(-5.7, -5.8, 4.6, 1.6, 2.6), register: placeAt(0.4, -2.8, 3, 2.8, 1.9), phone: placeAt(7.4, -2.8, 3.4, 2.8, 1.9), yard: placeAt(-18.7, 10.4, 3.4, 5.2, 2.7, 30), meeting: placeAt(4.8, 2.8, 6.6, 4.4, 1.8) },
  home: { x: -3, y: 1.5, z: -1, distance: 68, turn: 0.4, tilt: 0.6 },
  signs: [{ text: 'BRIGHTWATER RESIDENTIAL', color: TRIM, x: 6, y: 3.65, z: WALLS.north + 0.08, wide: 6.4, tall: 0.5 }],
  shape,
  walks: WALKS,
  solid: [[-10.6, -2.6, -7.4, -1.6], [0.6, -2.6, 3.2, -1.6], [5.2, 4, 11, 6], [-5.6, -5.8, -1.2, -5.2]],
  copies: [
    { shape: person, colors: ['#d9a441', '#2f6f6a', '#3b6fd1', '#8a5a9c', '#c2643a'], at: (time) => [sitter(JOAN), sitter(PETER), sitter(LUIS), ...strollers(WALKS, time)] },
    { shape: van, colors: ['#1f7a72'], at: () => [{ x: -17, z: 13, angle: -Math.PI / 2 }] },
    { shape: car, colors: ['#c9ccd2', '#3b6fd1'], at: (time) => passing(time, 20) },
  ],
};
