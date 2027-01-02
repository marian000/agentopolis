import { Mesher } from '../quarter/mesher';
import { car, person } from '../quarter/things';
import { board, CARD, clean, DARK, hall, PALE, pane, passing, placeAt, plants, rug, shelf, sitter, STEEL, station, strollers, table, trees, WOOD, yard, type Walls } from './pieces';
import type { Site } from './site';

/** A title office with its paper archive. The crates all look alike, and the three scanners too: which of them lost something is the question. */
export type FairviewPlace = 'table' | 'archive' | 'room';
const TRIM = '#2f6f6a';
const WALLS: Walls = { west: -16, east: 15, north: -9, south: 9 };
const NAOMI = { x: 10.4, z: -5.6, width: 3, screens: 2 } as const;
const WALKS = [[[-14.6, -0.6], [0.6, -0.6]], [[2.4, 7.8], [13.4, 7.8]]] as const;
const RACKS = [-13.8, -9, -4.2] as const;

/** An open crate with the edges of papers. */
function crate(m: Mesher, x: number, y: number, z: number, color: string): void {
  m.box(x, y, z, x + 0.86, y + 0.5, z + 0.7, clean(color), clean('#8d6a42'));
  for (let i = 0; i < 5; i++) m.box(x + 0.1 + i * 0.14, y + 0.3, z + 0.08, x + 0.18 + i * 0.14, y + 0.6, z + 0.62, clean(i % 2 ? '#efe6cf' : '#e0d3b0'));
  m.box(x + 0.26, y + 0.14, z + 0.7, x + 0.6, y + 0.36, z + 0.72, PALE);
}
function scanner(m: Mesher, x: number, z: number): void {
  m.box(x, 0, z, x + 1.6, 0.8, z + 1.1, clean('#cfd3d6'), STEEL);
  m.box(x + 0.1, 0.8, z + 0.1, x + 1.5, 1.2, z + 1, clean('#e6e8ea'), clean('#d7dade'));
  m.taper(x + 0.3, 1.2, z + 0.15, x + 1.3, 1.6, z + 0.5, 0.06, DARK, DARK);
  m.box(x + 0.25, 0.9, z + 1, x + 1.35, 0.94, z + 1.5, PALE, PALE);
}
function shape(): Mesher {
  const m = new Mesher();
  yard(m, WALLS, 18);
  hall(m, WALLS, TRIM, '#d3cdbf', 7.6);
  // The archive: three racks, eight crates in each.
  rug(m, -14.6, -7.9, 14.6, 5.6, '#c3bba8');
  for (const [r, x] of RACKS.entries()) {
    for (const side of [0, 1, 2]) m.box(x + side * 2.05 - 0.05, 0, -7.2, x + side * 2.05 + 0.05, 2.7, -6.2, STEEL);
    for (const level of [0, 1]) {
      const y = 0.4 + level * 1.15;
      m.box(x, y - 0.08, -7.2, x + 4.1, y, -6.2, WOOD);
      for (let i = 0; i < 4; i++) crate(m, x + 0.1 + i * 1.02, y, -7.05, CARD[(r + level + i) % 4]!);
    }
  }
  // The three scanners, alike.
  for (const x of [-13.6, -10.2, -6.8]) scanner(m, x, 3.4);
  board(m, 4.6, WALLS.north, 4, 3, 4, ['#f1ead6', '#e3ddcb', '#b9d3cf']);
  pane(m, 2, -8.8, 2, 1);
  // Naomi's desk, and the long table with the two deeds.
  station(m, NAOMI);
  rug(m, 3.2, -3.4, 6.2, 5.6, '#b9cfcb');
  table(m, 4, -1.8, 4.6, 2, 2);
  for (const x of [4.7, 6.7]) { m.box(x, 0.83, -1.4, x + 1.1, 0.84, -0.1, clean('#efe6cf')); m.box(x + 0.15, 0.84, -1.2, x + 0.9, 0.845, -0.9, clean('#8d8672')); }
  // Six marked places by the door, all free.
  for (let i = 0; i < 6; i++) {
    const [x, z] = [4.2 + (i % 3) * 1.3, 4 + Math.floor(i / 3) * 1.2];
    m.box(x, 0.02, z, x + 1.1, 0.04, z + 1, clean('#f0c04a'));
    m.box(x + 0.08, 0.04, z + 0.08, x + 1.02, 0.045, z + 0.92, clean('#dcd6c8'));
  }
  shelf(m, 11, 3, 2.6, ['#2f6f6a', '#d8cdb4', '#8c3b2e']);
  plants(m, [[3, -8.2], [14, 8], [14, -1.6], [-15.2, 8]]);
  trees(m, [[-28, -8, 1.8], [-27, 8, 1.5], [-12, -18, 1.7], [2, -19, 1.9], [16, -18, 1.6], [27, -8, 1.7], [28, 8, 1.5], [36, 0, 1.8]]);
  return m;
}
export const fairview: Site<FairviewPlace> = {
  places: { table: placeAt(3.8, -2.8, 5, 4, 1.6), archive: placeAt(-14, -7.4, 14.2, 2.2, 2.8, 30), room: placeAt(4, 3.6, 4.2, 2.8, 1.4) },
  home: { x: -0.5, y: 0.5, z: -0.5, distance: 60, turn: 0.4, tilt: 0.64 },
  signs: [{ text: 'FAIRVIEW TITLE', color: TRIM, x: -6, y: 3.65, z: WALLS.north + 0.08, wide: 5, tall: 0.5 }],
  shape,
  walks: WALKS,
  solid: [[-13.8, -7.2, 0, -6.2], [-13.6, 3.4, -5.2, 4.9], [4, -1.8, 8.6, 0.2], [4.2, 4, 7.9, 6.2]],
  copies: [
    { shape: person, colors: ['#8c5a3b', '#3b6fd1', '#2f6f6a', '#6b4a8c'], at: (time) => [{ x: -1.4, z: -5, angle: Math.PI }, sitter(NAOMI), ...strollers(WALKS, time)] },
    { shape: car, colors: ['#c9ccd2', '#2f6f6a'], at: (time) => passing(time, 18) },
  ],
};
