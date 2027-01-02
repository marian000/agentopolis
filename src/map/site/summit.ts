import { Mesher } from '../quarter/mesher';
import { car, person } from '../quarter/things';
import { clean, DARK, hall, PALE, pane, passing, placeAt, plants, shelf, sitter, station, STEEL, strollers, table, trees, yard, type Walls } from './pieces';
import type { Site } from './site';

/** A claims office. The system that the player inherits is software, so it hangs on the wall as a drawing, with boxes of one size: nobody sits at a part of it. */
export type SummitPlace = 'system' | 'bench' | 'log' | 'doug' | 'karen';
const TRIM = '#35506b';
const WALLS: Walls = { west: -15, east: 14, north: -9, south: 8 };
const DOUG = { x: -11.6, z: 1.4, width: 3, screens: 2 } as const;
const BENCH = { x: 5, z: -5, width: 4.4, screens: 4 } as const;
const MORE = [{ x: -7, z: 1.4, width: 2.4, screens: 2 }, { x: -3.4, z: 1.4, width: 2.4, screens: 2 }] as const;
const WALKS = [[[-13.6, 6.4], [0.6, 6.4]], [[-13, -3], [0.4, -3]]] as const;

function shape(): Mesher {
  const m = new Mesher();
  yard(m, WALLS, 17);
  hall(m, WALLS, TRIM, '#d6d3ca', -6);
  // The drawing of the system: six boxes of one size and the lines between them.
  const wall = WALLS.north;
  m.box(-13, 0.9, wall + 0.02, -1.4, 3.35, wall + 0.14, DARK);
  m.box(-12.8, 1.1, wall + 0.14, -1.6, 3.15, wall + 0.15, clean('#f7f6f1'));
  m.box(-12.2, 2.1, wall + 0.15, -2.4, 2.16, wall + 0.16, clean('#35506b'));
  for (let i = 0; i < 6; i++) {
    const x = -12.5 + i * 1.84;
    m.box(x, 1.72, wall + 0.15, x + 1.4, 2.54, wall + 0.2, clean('#8fb0cf'));
    m.box(x + 0.2, 2.24, wall + 0.2, x + 1.2, 2.34, wall + 0.21, clean('#22252d'));
    m.box(x + 0.2, 1.98, wall + 0.2, x + 0.9, 2.05, wall + 0.21, clean('#4b6b88'));
  }
  for (const one of [DOUG, ...MORE]) station(m, one);
  pane(m, 1.8, -8.8, 1.8, 2.4);
  station(m, BENCH);
  // The servers, with the log.
  for (let i = 0; i < 2; i++) {
    const x = 2.3 + i * 1.2;
    m.box(x, 0, -8.7, x + 1.05, 2.4, -7.7, DARK);
    for (let y = 0; y < 8; y++) m.box(x + 0.12, 0.3 + y * 0.26, -7.7, x + 0.93, 0.34 + y * 0.26, -7.68, clean(y % 3 ? '#4a5060' : '#7fb2ff'));
  }
  shelf(m, 9.8, -8.8, 3.6, ['#35506b', '#c9a05a', '#b8bfc6']);
  table(m, 5, 2.4, 6, 2, 3);
  // Machines that somebody has sent in.
  for (const [x, z] of [[-13.9, -7.9], [-13.9, -6.4]] as const) {
    m.box(x, 0, z, x + 1.1, 1.3, z + 1.1, PALE);
    m.wheel(x + 0.55, 0.62, z + 1.11, 0.36, 0.06, STEEL);
    m.wheel(x + 0.55, 0.62, z + 1.13, 0.26, 0.06, clean('#8fa6b8'));
  }
  plants(m, [[13, 7], [-14, 7.2], [1.1, -8.2]]);
  trees(m, [[-28, -8, 1.8], [-27, 8, 1.5], [-12, -18, 1.9], [2, -19, 1.7], [15, -18, 1.8], [26, -8, 1.7], [28, 8, 1.6]]);
  return m;
}
export const summit: Site<SummitPlace> = {
  places: { system: placeAt(-13, -8.9, 11.6, 1.6, 3.5, 28), bench: placeAt(4.8, -5.2, 4.8, 2.8, 1.9), log: placeAt(2.2, -8.8, 2.5, 1.5, 2.6), doug: placeAt(-11.8, 1.2, 3.4, 2.8, 1.9), karen: placeAt(4.6, 1.2, 6.8, 4.4, 1.8) },
  home: { x: -0.5, y: 0.5, z: -0.5, distance: 58, turn: 0.4, tilt: 0.63 },
  signs: [{ text: 'SUMMIT HOME WARRANTY', color: TRIM, x: 7, y: 3.65, z: WALLS.north + 0.08, wide: 6, tall: 0.5 }],
  shape,
  walks: WALKS,
  solid: [[-11.6, 1.4, -8.6, 2.4], [-7, 1.4, -4.6, 2.4], [-3.4, 1.4, -1, 2.4], [-14, -8, -12.7, -5.2]],
  copies: [
    { shape: person, colors: ['#c9a05a', '#3b6fd1', '#4a7d56', '#14161b', '#8a5a9c', '#c2643a'], at: (time) => [sitter(DOUG), ...MORE.map(sitter), { x: 11.8, z: 3.4, angle: Math.PI }, ...strollers(WALKS, time)] },
    { shape: car, colors: ['#35506b', '#c9ccd2'], at: (time) => passing(time, 17) },
  ],
};
