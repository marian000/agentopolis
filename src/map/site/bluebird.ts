import { CLEAN, GLASS, Mesher } from '../quarter/mesher';
import { car, person } from '../quarter/things';
import { board, clean, DARK, desk, hall, PALE, pane, passing, placeAt, plants, sitter, STEEL, station, strollers, table, trees, yard, type Walls } from './pieces';
import type { Site } from './site';

/** Bluebird's office at the airport. The airplane is parked and stays there: a clock in the picture would compete with the evening that the player plays. */
export type BluebirdPlace = 'evening' | 'month' | 'ray';
const TRIM = '#2f78c4';
const WALLS: Walls = { west: -16, east: 15, north: -5, south: 9 };
const NIGHT = { x: 9, z: -1.6, width: 3, screens: 3 } as const;
const MORE = [{ x: -5.6, z: 1, width: 2.4, screens: 2 }, { x: -1.6, z: 1, width: 2.4, screens: 2 }] as const;
const WALKS = [[[-14.6, 7.6], [13.6, 7.6]], [[-9, 4.8], [-9, 0], [-7.4, 0], [-7.4, 4.8]], [[-24, -9], [-24, -18], [-20, -18], [-20, -9]]] as const;

function plane(m: Mesher, x: number, z: number): void {
  const skin = clean('#f6f6f2');
  const blue = clean(TRIM);
  m.wheel(x, 2.7, z, 1.5, 14, skin, 'x', 20);
  m.ball(x + 7, 2.7, z, 1.5, 1.5, skin, 20, 12);
  for (let i = 0; i < 4; i++) m.wheel(x - 7.5 - i, 2.85 + i * 0.14, z, 1.32 - i * 0.28, 1.02, skin, 'x', 20);
  for (const side of [-1, 1]) {
    m.box(x - 6.8, 2.35, z + side * 1.47 - 0.04, x + 6.8, 2.5, z + side * 1.47 + 0.04, blue);
    for (let i = -6; i < 6; i++) m.box(x + i * 1.05, 2.85, z + side * 1.47 - 0.06, x + i * 1.05 + 0.42, 3.25, z + side * 1.47 + 0.06, { color: '#5b7f9b', kind: CLEAN });
  }
  m.box(x + 7.6, 2.95, z - 0.8, x + 8.25, 3.3, z + 0.8, { color: '#5b7f9b', kind: CLEAN });
  for (const side of [-1, 1]) {
    m.quad([x + 1.8, 2.1, z + side * 1.2], [x - 1.6, 2.1, z + side * 1.2], [x - 4.4, 2.5, z + side * 8.4], [x - 3, 2.5, z + side * 8.4], PALE);
    m.quad([x - 3, 2.5, z + side * 8.4], [x - 4.4, 2.5, z + side * 8.4], [x - 1.6, 2.1, z + side * 1.2], [x + 1.8, 2.1, z + side * 1.2], PALE);
    m.box(x - 1.6, 1, z + side * 3.6 - 0.5, x + 0.9, 1.9, z + side * 3.6 + 0.5, blue, blue, true);
  }
  m.box(x - 10.2, 3, z - 0.1, x - 8, 6.4, z + 0.1, blue);
  m.box(x - 10, 3.3, z - 2.8, x - 8.6, 3.45, z + 2.8, PALE, PALE, true);
  for (const [at, side] of [[6.2, 0], [-1, -1.1], [-1, 1.1]] as const) {
    m.tube(x + at, z + side, 0.4, 1.8, 0.1, 0.1, STEEL, 6);
    m.wheel(x + at, 0.42, z + side, 0.42, 0.34, DARK);
  }
}
function shape(): Mesher {
  const m = new Mesher();
  yard(m, { ...WALLS, north: -28 }, 18);
  m.box(-50, -0.06, -30, 50, -0.03, -7, clean('#a3a5a8'));
  for (let x = -44; x < 46; x += 8) m.box(x, -0.03, -26.2, x + 4, -0.01, -25.8, clean('#f3c65a'));
  plane(m, -3, -16);
  hall(m, WALLS, TRIM, '#d3dbe2', 0);
  // Windows over the apron instead of a closed wall, and the desk at the gate.
  m.box(-14.6, 1, WALLS.north, 4.6, 3.1, WALLS.north + 0.06, { color: '#9cc0da', kind: GLASS, glow: 0.5 });
  for (let x = -14.6; x <= 4.6; x += 2.4) m.box(x - 0.05, 1, WALLS.north + 0.06, x + 0.05, 3.1, WALLS.north + 0.12, STEEL);
  m.box(-14, 0, -3.2, -10.6, 1.1, -2.2, clean(TRIM), PALE);
  board(m, 7, WALLS.north, 6.4, 6, 4, ['#f4f2ec', '#8fb8dd']);
  for (const x of [-14, -11.4]) for (let i = 0; i < 2; i++) {
    m.box(x, 0.35, 1 + i * 2.6, x + 2, 0.47, 1.7 + i * 2.6, clean('#33507a'), clean('#33507a'), true);
    m.box(x, 0.47, 1.62 + i * 2.6, x + 2, 1, 1.72 + i * 2.6, clean('#33507a'));
  }
  for (const one of MORE) station(m, one);
  station(m, NIGHT);
  pane(m, 3.4, -4.9, 3.4, 5.4);
  table(m, 6.4, 3.4, 5.2, 1.8, 3);
  desk(m, 12.6, -1.6, 1.6, 1);
  plants(m, [[2.6, -4.1], [-15, 8], [14, 5.9]]);
  trees(m, [[-30, 12, 1.6], [-26, 4, 1.4], [26, 8, 1.7], [24, -2, 1.5], [33, 14, 1.8], [-36, 15, 1.7]]);
  return m;
}
export const bluebird: Site<BluebirdPlace> = {
  places: { evening: placeAt(-14.2, -3.4, 4, 2.6, 2.4, 30), month: placeAt(6, 2.2, 6, 4, 1.8), ray: placeAt(8.8, -1.7, 3.2, 2.6, 1.9) },
  home: { x: -1.5, y: 1, z: -1, distance: 62, turn: 0.4, tilt: 0.6 },
  signs: [{ text: 'BLUEBIRD TRAVEL', color: TRIM, x: -5, y: 3.65, z: WALLS.north + 0.1, wide: 5.4, tall: 0.5 }],
  shape,
  walks: WALKS,
  solid: [[-14, -3.2, -10.6, -2.2], [-5.6, 1, -3.2, 2], [-1.6, 1, 0.8, 2]],
  copies: [
    { shape: person, colors: ['#2f78c4', '#c2643a', '#4a7d56', '#33507a', '#8a5a9c', '#e8701a'], at: (time) => [sitter(NIGHT), { x: -12.3, z: -3.9, angle: Math.PI / 2 }, ...MORE.map(sitter), ...strollers(WALKS, time)] },
    { shape: car, colors: ['#3b6fd1', '#c9ccd2'], at: (time) => passing(time, 18) },
  ],
};
