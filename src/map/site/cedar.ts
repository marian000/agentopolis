import { Mesher } from '../quarter/mesher';
import { car, person } from '../quarter/things';
import { board, clean, DARK, hall, ORANGE, pane, passing, placeAt, plants, shelf, sitter, STEEL, station, strollers, table, trees, yard, type Walls } from './pieces';
import type { Site } from './site';

/** The control room of a power company. Only its own equipment stands outside: a home with or without light would already say how a proposal ended. */
export type CedarPlace = 'screen' | 'archive' | 'workshop' | 'janet';
const TRIM = '#b4462f';
const WALLS: Walls = { west: -15, east: 14, north: -9, south: 8 };
const ERIC = { x: -11, z: -4.6, width: 4.2, screens: 3 } as const;
const BENCH = { x: 4.4, z: -5, width: 4.6, screens: 4 } as const;
const MORE = [{ x: -5.4, z: -4.6, width: 2.4, screens: 2 }, { x: -11, z: 0.2, width: 2.4, screens: 2 }, { x: -7, z: 0.2, width: 2.4, screens: 2 }] as const;
const WALKS = [[[-13.6, 6.2], [0, 6.2]], [[-12.4, -2.1], [-1.6, -2.1]], [[-1.6, 3.6], [-12.6, 3.6]]] as const;

/** A mast of steel with three arms. */
function mast(m: Mesher, x: number, z: number): void {
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) for (let i = 0; i < 6; i++) {
    const [low, high] = [1 - i * 0.14, 1 - (i + 1) * 0.14];
    m.box(x + a * (low + high) * 0.5 - 0.07, i * 2, z + b * (low + high) * 0.5 - 0.07, x + a * (low + high) * 0.5 + 0.07, (i + 1) * 2, z + b * (low + high) * 0.5 + 0.07, STEEL);
  }
  for (let y = 2; y <= 12; y += 2) m.box(x - 0.9, y - 0.06, z - 0.9, x + 0.9, y + 0.06, z + 0.9, STEEL);
  for (const [y, wide] of [[8, 3], [10, 2.5], [12, 1.8]] as const) {
    m.box(x - 0.09, y, z - wide, x + 0.09, y + 0.18, z + wide, STEEL);
    for (const side of [-wide, wide]) m.tube(x, z + side, y - 0.7, y, 0.12, 0.12, ORANGE, 6);
  }
}
function shape(): Mesher {
  const m = new Mesher();
  yard(m, WALLS, 17);
  // The equipment next door, and the lines over it.
  m.box(17, -0.06, -14, 31, 0.02, 6, clean('#c9c4b6'));
  for (const z of [-10, -4, 2]) {
    m.box(20, 0, z - 1.3, 24, 2.3, z + 1.3, clean('#7c8794'), clean('#98a2ad'));
    for (let i = 0; i < 3; i++) m.tube(20.8 + i * 1.2, z, 2.3, 3.5, 0.16, 0.08, ORANGE, 7);
    for (let i = 0; i < 5; i++) m.box(24, 0.3, z - 1 + i * 0.48, 24.3, 2, z - 0.86 + i * 0.48, STEEL);
  }
  for (const x of [-27, 1, 28]) mast(m, x, -18);
  for (const [from, to] of [[-27, 1], [1, 28]] as const) for (const [y, side] of [[7.4, -3], [7.4, 3], [9.4, -2.5], [9.4, 2.5]] as const) for (let i = 0; i < 12; i++) {
    const at = (j: number) => [from + ((to - from) * j) / 12, y - Math.sin((j / 12) * Math.PI) * 1.3] as const;
    const [[x0, y0], [x1, y1]] = [at(i), at(i + 1)];
    for (const [up, out] of [[0.05, 0], [0, 0.05]] as const) m.quad([x0, y0 - up, -18 + side + out], [x1, y1 - up, -18 + side + out], [x1, y1 + up, -18 + side - out], [x0, y0 + up, -18 + side - out], DARK);
  }
  hall(m, WALLS, TRIM, '#cfd1cf', -6);
  // A wall of screens with the lines of the county, and the desks in front of it.
  m.box(-12.6, 1, WALLS.north + 0.02, -1.6, 3.3, WALLS.north + 0.16, DARK);
  for (let i = 0; i < 4; i++) {
    const x = -12.3 + i * 2.7;
    m.box(x, 1.2, WALLS.north + 0.16, x + 2.5, 3.1, WALLS.north + 0.18, clean('#26344a'));
    for (let j = 0; j < 4; j++) {
      m.box(x + 0.2, 1.45 + j * 0.42, WALLS.north + 0.18, x + 2.3, 1.49 + j * 0.42, WALLS.north + 0.19, clean('#8fb4d8'));
      m.box(x + 0.5 + ((i * 3 + j * 5) % 7) * 0.22, 1.38 + j * 0.42, WALLS.north + 0.18, x + 0.68 + ((i * 3 + j * 5) % 7) * 0.22, 1.56 + j * 0.42, WALLS.north + 0.2, clean('#f4f2ec'));
    }
  }
  station(m, ERIC);
  for (const one of MORE) station(m, one);
  pane(m, 0.4, -8.8, 0.4, 2.4);
  // Old papers, a bench for the new screen, and Janet's table.
  shelf(m, 1.2, -8.8, 2.6, ['#b4462f', '#d8cdb4', '#6d7f93']);
  shelf(m, 10.4, -8.8, 2.8, ['#6d7f93', '#d8cdb4', '#b4462f']);
  board(m, 4.6, WALLS.north, 4.8, 4, 3, ['#f4f2ec', '#e3b9ab', '#b9c7d8']);
  station(m, BENCH);
  table(m, 5, 2.6, 5.6, 2, 3);
  plants(m, [[13, 7], [-14, 7.2], [13.1, -1.2]]);
  trees(m, [[-26, 9, 1.6], [-24, -3, 1.5], [22, 12, 1.5], [34, 10, 1.7], [-34, 2, 1.8], [36, -10, 1.6]]);
  return m;
}
export const cedar: Site<CedarPlace> = {
  places: { screen: placeAt(-11.2, -4.8, 4.6, 2.8, 2), archive: placeAt(1, -8.8, 3, 1.4, 2.5), workshop: placeAt(4.2, -5.2, 5, 2.8, 2), janet: placeAt(4.6, 1.4, 6.4, 4.4, 1.8) },
  home: { x: 2.5, y: 1, z: -2, distance: 66, turn: 0.4, tilt: 0.6 },
  signs: [{ text: 'CEDAR BASIN ELECTRIC', color: TRIM, x: 7, y: 3.65, z: WALLS.north + 0.08, wide: 6, tall: 0.5 }],
  shape,
  walks: WALKS,
  solid: [[-11, -4.6, -6.8, -3.6], [-11, 0.2, -8.6, 1.2], [-7, 0.2, -4.6, 1.2]],
  copies: [
    // Nobody at Eric's screen: the player sits there.
    { shape: person, colors: ['#3b6fd1', '#4a7d56', '#6b4a8c', '#14161b', '#c2643a', '#2f6f6a', '#8a5a9c'], at: (time) => [...MORE.map(sitter), { x: 11.3, z: 3.6, angle: Math.PI }, ...strollers(WALKS, time)] },
    { shape: car, colors: ['#c9ccd2', '#b4462f'], at: (time) => passing(time, 17) },
  ],
};
