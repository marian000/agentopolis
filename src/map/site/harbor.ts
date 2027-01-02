import { SEATS, TEAMS } from '../../sim/harbor';
import { Mesher } from '../quarter/mesher';
import { boat, car, person } from '../quarter/things';
import { board, clean, hall, PALE, pane, passing, placeAt, plants, rug, sitter, station, strollers, STEEL, table, trees, yard, type Station, type Walls } from './pieces';
import type { Site } from './site';

/** The floor where Harbor answers its customers: four teams of six, with the same desks and everybody in their seat. Who works without the assistant, and who shares what, can never be seen here. */
export type HarborPlace = 'figures' | 'floor' | 'dana' | 'meeting';
const TRIM = '#24507d';
const WALLS: Walls = { west: -20, east: 15, north: -10, south: 9 };
/** Every team sits at two rows of three desks. */
const DESKS: readonly Station[] = Array.from({ length: TEAMS * SEATS }, (_, i) => {
  const [team, seat] = [Math.floor(i / SEATS), i % SEATS];
  return { x: -18.4 + (team % 2) * 9.4 + (seat % 3) * 2.5, z: -6.6 + Math.floor(team / 2) * 7.2 + Math.floor(seat / 3) * 3, width: 2, screens: 1 };
});
const DANA = { x: 6.4, z: -6, width: 3, screens: 2 } as const;
const WALKS = [[[-10.2, -7.6], [-10.2, 7.9], [-18.8, 7.9], [-10.2, 7.9]], [[0.9, 7.9], [0.9, -7.8]]] as const;

function shape(): Mesher {
  const m = new Mesher();
  yard(m, WALLS, 18);
  // The harbor behind the building.
  m.box(-90, -0.13, -60, 90, -0.05, -22, clean('#6f9db8'));
  m.box(-90, -0.13, -22, 90, 0.1, -20.6, clean('#a9a59b'));
  hall(m, WALLS, TRIM, '#cfd4d6', -4);
  for (let team = 0; team < TEAMS; team++) rug(m, -18.9 + (team % 2) * 9.4, -7.2 + Math.floor(team / 2) * 7.2, 8, 6, '#b9c4cc');
  for (const one of DESKS) station(m, one);
  pane(m, 2.4, -9.8, 2.4, 4.6);
  station(m, DANA);
  board(m, 10.4, WALLS.north, 4, 4, 3, ['#f4f2ec', '#8fb0cf', '#c9d3da']);
  table(m, 5.4, 2.4, 6, 2.2, 3);
  // Two machines of the kind that Harbor repairs.
  for (const x of [12.3, 13.6]) {
    m.box(x, 0, -2.6, x + 1.1, 1.3, -1.5, PALE);
    m.wheel(x + 0.55, 0.62, -1.49, 0.36, 0.06, STEEL);
    m.wheel(x + 0.55, 0.62, -1.47, 0.26, 0.06, clean('#8fa6b8'));
  }
  plants(m, [[14, 8], [3.2, -9.2], [-19.2, 8.2]]);
  trees(m, [[-34, -8, 1.7], [-33, 8, 1.5], [-20, -16, 1.5], [22, -14, 1.7], [27, -4, 1.6], [28, 9, 1.7]]);
  return m;
}
export const harbor: Site<HarborPlace> = {
  places: { floor: placeAt(-19, -7.2, 17.6, 13.4, 2, 40), dana: placeAt(6.2, -6.2, 3.4, 2.8, 1.9), figures: placeAt(10.3, -9.9, 4.3, 1.4, 3.4), meeting: placeAt(5, 1.2, 6.8, 4.6, 1.8) },
  home: { x: -2.5, y: 0.5, z: -0.5, distance: 66, turn: 0.4, tilt: 0.63 },
  signs: [{ text: 'HARBOR APPLIANCES', color: TRIM, x: -9, y: 3.65, z: WALLS.north + 0.08, wide: 5.8, tall: 0.5 }],
  shape,
  walks: WALKS,
  solid: DESKS.map(({ x, z, width }) => [x, z, x + width, z + 1] as const),
  copies: [
    { shape: person, colors: ['#24507d'], at: (time) => [...DESKS.map(sitter), sitter(DANA), ...strollers(WALKS, time)] },
    { shape: car, colors: ['#c9ccd2', '#3b6fd1'], at: (time) => passing(time, 18) },
    { shape: boat, colors: ['#f4f2ec', '#c2643a', '#24507d'], at: (time) => [-22, -4, 16].map((x, i) => ({ x, z: -26 - i * 3, y: Math.sin(time * 0.8 + i) * 0.06, angle: 0.3 * i })) },
  ],
};
