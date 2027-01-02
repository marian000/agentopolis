import { Mesher } from '../quarter/mesher';
import { car, person } from '../quarter/things';
import { CARD, clean, DARK, desk, hall, PALE, pallet, pane, passing, placeAt, plants, rug, sitter, STEEL, station, strollers, table, trees, WOOD, yard, type Walls } from './pieces';
import type { Site } from './site';

/** A print shop. Its two machines look alike and always do the same: whether there is room for more work is one of the questions to ask. */
export type RedwoodPlace = 'mail' | 'sketch' | 'machines' | 'paula' | 'greg';
const TRIM = '#a83a2a';
const WALLS: Walls = { west: -16, east: 15, north: -9, south: 9 };
const MAIL = { x: 4.6, z: -5.6, width: 2.6, screens: 2 } as const;
const GREG = { x: 10, z: -5.6, width: 3, screens: 2 } as const;
const PRESSES = [-13.6, -6.6] as const;
const WALKS = [[[-14.4, 7.6], [2, 7.6]], [[-14.6, -1.6], [1, -1.6]]] as const;

function press(m: Mesher, x: number, z: number): void {
  m.box(x, 0, z, x + 5.4, 0.5, z + 2, DARK, STEEL);
  for (let i = 0; i < 4; i++) {
    const left = x + 0.9 + i * 1;
    m.box(left, 0.5, z + 0.15, left + 0.8, 2.1, z + 1.85, clean('#dfe3e6'), clean('#c7ccd1'));
    m.box(left + 0.1, 1.2, z + 1.85, left + 0.7, 1.9, z + 1.88, clean(['#2b9fc4', '#c93f7c', '#e0b92f', '#22252d'][i]!));
  }
  m.wheel(x + 0.35, 1.05, z + 1, 0.62, 1.5, PALE, 'z', 18);
  m.box(x + 4.9, 0.5, z + 0.3, x + 5.9, 0.95, z + 1.7, PALE, PALE, true);
}
function shape(): Mesher {
  const m = new Mesher();
  yard(m, WALLS, 18);
  hall(m, WALLS, TRIM, '#d5d0c6', -5);
  m.box(-14.8, 0.02, -7.6, 1.6, 0.03, -2.6, clean('#c6c2b8'));
  for (const x of PRESSES) press(m, x, -6.2);
  // Rolls and piles of paper.
  for (let i = 0; i < 4; i++) for (const y of [0, 1.25]) if (y === 0 || i < 3) m.tube(-13.6 + i * 1.5 + (y ? 0.75 : 0), 4.6, y, y + 1.2, 0.62, 0.62, i % 2 ? PALE : clean('#e6ddc8'), 14);
  for (const [x, seed] of [[-5.4, 1], [-3.2, 2], [-1, 3]] as const) pallet(m, x, 3.6, 1, seed);
  pane(m, 2.8, -8.8, 2.8, 0.6);
  station(m, MAIL);
  station(m, GREG);
  // The wide table to draw on, with a large sheet.
  rug(m, 4, 1.4, 10, 6.4, '#cdbfae');
  table(m, 4.9, 3.2, 4.4, 2.2, 2);
  m.box(5.5, 0.83, 3.5, 8.7, 0.84, 5.1, clean('#fdfdf9'));
  for (const [x, z, wide] of [[5.8, 3.8, 0.7], [6.8, 4.2, 0.7], [7.8, 3.8, 0.7], [5.8, 4.5, 0.7]] as const) m.box(x, 0.84, z, x + wide, 0.845, z + 0.35, clean('#8fa6c9'));
  desk(m, 11.2, 3.4, 2.6, 1);
  m.box(7.8, 1.2, WALLS.north, 9.4, 2.9, WALLS.north + 0.1, WOOD);
  for (let i = 0; i < 6; i++) m.box(4 + (i % 3) * 1.1, 1.4 + Math.floor(i / 3) * 0.95, WALLS.north, 4.9 + (i % 3) * 1.1, 2.2 + Math.floor(i / 3) * 0.95, WALLS.north + 0.05, clean([...CARD, '#c93f7c', '#2b9fc4'][i]!));
  plants(m, [[3.6, -8.2], [14, 7.8], [14, -1.4], [-15, 8]]);
  trees(m, [[-28, -8, 1.8], [-27, 8, 1.5], [-14, -18, 1.7], [0, -19, 1.9], [14, -18, 1.6], [27, -8, 1.7], [28, 8, 1.5], [36, 0, 1.8]]);
  return m;
}
export const redwood: Site<RedwoodPlace> = {
  places: { mail: placeAt(4.4, -5.8, 3, 2.8, 1.9), greg: placeAt(9.8, -5.8, 3.4, 2.8, 1.9), sketch: placeAt(4.5, 2, 5.2, 4.6, 1.6), paula: placeAt(11, 3.2, 3, 2.6, 1.9), machines: placeAt(-13.8, -6.4, 13.4, 2.6, 2.6, 30) },
  home: { x: -0.5, y: 0.5, z: -0.5, distance: 60, turn: 0.4, tilt: 0.64 },
  signs: [{ text: 'REDWOOD PRINT', color: TRIM, x: -6, y: 3.65, z: WALLS.north + 0.08, wide: 5, tall: 0.5 }],
  shape,
  walks: WALKS,
  solid: [[-13.6, -6.2, -7.7, -4.2], [-6.6, -6.2, -0.7, -4.2], [-14.3, 3.9, -8.4, 5.3], [-5.4, 3.6, 0.3, 4.9]],
  copies: [
    { shape: person, colors: ['#3b6fd1', '#6b4a8c', '#a83a2a', '#4a7d56', '#c2643a'], at: (time) => [sitter(GREG), { x: 12.3, z: 5.2, angle: -Math.PI / 2 }, { x: -0.2, z: -3.2, angle: Math.PI }, ...strollers(WALKS, time)] },
    { shape: car, colors: ['#c9ccd2', '#a83a2a'], at: (time) => passing(time, 18) },
  ],
};
