import { CLEAN, GLASS, LEAVES, Mesher, PAVING, PLAIN } from '../quarter/mesher';
import { person } from '../quarter/things';
import { alongPath, block, CARD, chair, clean, DARK, desk, ORANGE, pallet, PALE, pane, parcel, rack, SCREEN, SHELL, STEEL, truck, WOOD } from './pieces';
import type { Site, SitePlace } from './site';

/**
 * Northline's depot, cut open: a hall with docks on the west side, and the offices on the east side.
 * One unit is about a metre. x goes east, z goes south, towards the camera. It is the same in every beginning:
 * the trucks, the boxes and the people are only there because a depot has them.
 */

export const DEPOT_PLACES = ['dispatch', 'bench', 'meeting', 'denise', 'alan', 'irene'] as const;
export type DepotPlace = (typeof DEPOT_PLACES)[number];

/** The building, and the line between the hall and the offices. */
export const HALL = { west: -22, east: 17, north: -12, south: 8, offices: -3 } as const;
export const DOCKS = [-18.5, -13, -7.5] as const;
const WALL = 4.4;
const TRIM = '#1240e0';

const look = (x: number, z: number, distance: number, turn: number, tilt: number) => ({ x, y: 1.2, z, distance, turn, tilt });
export const depotPlaces: Readonly<Record<DepotPlace, SitePlace>> = {
  dispatch: { block: block(-2.4, -11.6, 7.6, 2.2, 4.6), look: look(1.4, -8, 25, 0.35, 0.62) },
  bench: { block: block(7.2, -6.4, 5.6, 1.9, 2.4), look: look(10.6, -7.4, 25, 0.3, 0.64) },
  meeting: { block: block(7, -1.6, 9.4, 8.8, 2.7), look: look(11.4, 2.6, 26, 0.45, 0.7) },
  denise: { block: block(0.5, -7.1, 1.6, 1.4, 1.9), look: look(1.4, -8, 25, 0.35, 0.62) },
  alan: { block: block(13.6, -9.6, 1.6, 1.4, 1.9), look: look(11.4, -8, 25, 0.3, 0.64) },
  irene: { block: block(0.9, 3.4, 1.6, 1.4, 1.9), look: look(1.8, 2.8, 25, 0.4, 0.68) },
};

/** The belt along the north wall of the hall. */
export const BELT = { west: -20.5, east: -5, z: -10, y: 0.95 } as const;

function shape(): Mesher {
  const m = new Mesher();
  const { west, east, north, south, offices } = HALL;
  // The yard, the street behind it and the grass around.
  m.box(-70, -0.3, -50, 70, -0.14, 60, { color: '#b4cf93' });
  m.box(-32, -0.14, -16, 25, -0.06, 25, { color: '#bdbcb6', kind: PAVING });
  m.box(-70, -0.14, 25, 70, -0.05, 33, { color: '#85878b' });
  for (let x = -66; x < 68; x += 6) m.box(x, -0.05, 28.85, x + 3, -0.03, 29.15, clean('#f1efe8'));
  for (const x of DOCKS) for (const side of [-2, 2]) m.box(x + side - 0.07, -0.06, south + 1, x + side + 0.07, -0.03, south + 10, clean('#f3c65a'));
  // The floor, in the colours of the two halves.
  m.box(west - 0.3, -0.14, north - 0.3, east + 0.3, 0, south + 0.3, clean('#8b8f97'), { color: '#d6d5cf', kind: PLAIN });
  m.box(offices, 0, north, east, 0.02, south, clean('#c9b79c'), { color: '#d9c6a8', kind: CLEAN });
  m.box(west + 1, 0, 1.4, offices - 1, 0.015, 1.55, clean('#f3c65a'));
  m.box(west + 1, 0, -7.6, offices - 1, 0.015, -7.45, clean('#f3c65a'));
  // The two far walls stand, the two near ones are cut low.
  m.box(west - 0.3, 0, north - 0.3, east + 0.3, WALL, north, clean(SHELL), clean('#c4c3bd'));
  m.box(west - 0.3, 0, north, west, WALL, south + 0.3, clean(SHELL), clean('#c4c3bd'));
  m.box(west, WALL - 0.9, north, east, WALL - 0.55, north + 0.04, clean(TRIM));
  m.box(west, WALL - 0.9, north, west + 0.04, WALL - 0.55, south, clean(TRIM));
  m.box(east, 0, north, east + 0.3, 0.6, south + 0.3, clean(SHELL), clean(TRIM));
  let from: number = west;
  for (const x of [...DOCKS, null]) {
    const to = x === null ? east : x - 1.7;
    m.box(from, 0, south, to, 0.6, south + 0.3, clean(SHELL), clean(TRIM));
    if (x !== null) from = x + 1.7;
  }
  for (const x of DOCKS) for (const side of [-1.7, 1.7]) m.box(x + side - 0.12, 0, south - 0.05, x + side + 0.12, 1.1, south + 0.45, ORANGE);
  // Windows in the far walls.
  for (let x = offices + 9.4; x < east - 2; x += 2.6) m.box(x, 1.5, north, x + 1.9, 2.9, north + 0.06, { color: '#9cc0da', kind: GLASS, glow: 0.3 });
  for (let z = -9; z < 5; z += 3.2) m.box(west, 1.9, z, west + 0.06, 3, z + 2.2, { color: '#9cc0da', kind: GLASS, glow: 0.5 });
  // The hall: racks, pallets and a belt.
  rack(m, -20, -5.6, 14, 1);
  rack(m, -20, -2.6, 14, 2);
  ([[-20.6, 3, 2], [-15.9, 3.2, 1], [-10.4, 3, 2], [-20.6, 5.2, 1], [-10.6, 5.3, 1], [-5.6, 3.1, 2]] as const).forEach(([x, z, high], i) => pallet(m, x, z, high, i));
  m.box(BELT.west, BELT.y - 0.16, BELT.z - 0.5, BELT.east, BELT.y, BELT.z + 0.5, STEEL, DARK, true);
  for (let x = BELT.west + 0.4; x < BELT.east; x += 2.9) for (const z of [-0.4, 0.4]) m.box(x - 0.06, 0, BELT.z + z - 0.06, x + 0.06, BELT.y - 0.16, BELT.z + z + 0.06, STEEL);
  // The wall between the hall and the offices.
  pane(m, offices, north + 0.1, offices, -2.2);
  pane(m, offices, 0.4, offices, south - 0.1);
  // Dispatch: a wide board on the wall, and two desks.
  m.box(-1.9, 1.15, north + 0.02, 4.9, 3.3, north + 0.12, DARK);
  for (let row = 0; row < 5; row++) for (let column = 0; column < 4; column++) m.box(-1.7 + column * 1.62, 1.35 + row * 0.38, north + 0.12, -0.35 + column * 1.62, 1.58 + row * 0.38, north + 0.14, clean(column === 0 ? '#f4f2ec' : '#8fa6c9'));
  desk(m, -0.5, -8.6, 3.6, 3);
  chair(m, 1.3, -6.9, 1);
  desk(m, -2.2, -5, 2.4, 1);
  // A tray of letters on the second desk.
  for (let i = 0; i < 5; i++) m.box(-0.6, 0.78 + i * 0.035, -4.7, -0.05, 0.81 + i * 0.035, -4.3, PALE);
  // Engineering: a bench to test on, and the servers with Alan next to them.
  desk(m, 7.4, -6.2, 5.2, 4);
  chair(m, 9, -4.5, 1);
  chair(m, 11, -4.5, 1);
  for (let i = 0; i < 3; i++) {
    const x = 12 + i * 1.25;
    m.box(x, 0, -11.7, x + 1.05, 2.5, -10.7, DARK);
    for (let y = 0; y < 8; y++) m.box(x + 0.12, 0.3 + y * 0.27, -10.7, x + 0.93, 0.34 + y * 0.27, -10.68, clean(y % 3 ? '#4a5060' : '#7fb2ff'));
  }
  desk(m, 15.1, -8.4, 1.7, 1);
  pane(m, 6.3, north + 0.1, 6.3, -3.4);
  // The meeting room.
  pane(m, 6.6, -2, east, -2);
  pane(m, 6.6, -2, 6.6, 3.2);
  m.box(7, 0.02, -1.5, 16.6, 0.035, 7.4, clean('#8fa0bd'));
  m.box(8.6, 0.7, 1.4, 14.8, 0.82, 4, WOOD, clean('#d2a877'), true);
  for (const x of [9.4, 14]) m.box(x - 0.2, 0, 2.3, x + 0.2, 0.7, 3.1, DARK);
  for (const x of [9.6, 11.7, 13.8]) {
    chair(m, x, 0.7, -1);
    chair(m, x, 4.7, 1);
  }
  m.box(16.7, 1, 0.6, 16.85, 2.6, 4.8, DARK);
  m.box(16.66, 1.1, 0.7, 16.7, 2.5, 4.7, SCREEN);
  m.box(16.75, 0, 1.2, 16.95, 1, 1.4, DARK);
  m.box(16.75, 0, 4, 16.95, 1, 4.2, DARK);
  // Security, with a cabinet that is locked.
  desk(m, 0.4, 1.9, 2.8, 2);
  chair(m, 1.7, 3.7, 1);
  m.box(-2.6, 0, 5.6, -1.2, 1.5, 7.4, STEEL, DARK);
  for (let i = 0; i < 3; i++) m.box(-1.2, 0.2 + i * 0.45, 5.9, -1.17, 0.5 + i * 0.45, 7.1, clean('#8c93a1'));
  // Plants, because people work here.
  for (const [x, z] of [[5.5, -10.9], [5.4, 7], [16.2, -3], [-2.3, -2.9]] as const) {
    m.tube(x, z, 0, 0.5, 0.22, 0.3, PALE, 8);
    m.ball(x, 1, z, 0.48, 0.62, { color: '#5f9a63', kind: LEAVES }, 8, 6);
  }
  // Trees along the street.
  for (const [x, z, size] of [[-38, 14, 1.5], [-36, -6, 1.8], [-34, -20, 1.6], [-20, -22, 1.9], [-6, -23, 1.6], [9, -22, 1.8], [22, -22, 1.6], [31, -10, 1.8], [32, 6, 1.5], [31, 18, 1.7], [-40, 22, 1.7]] as const) {
    m.tube(x, z, -0.14, 2.2 * size, 0.2 * size, 0.13 * size, { color: '#7a5f4a' }, 7);
    m.ball(x, 3.1 * size, z, 1.5 * size, 1.5 * size, { color: '#6c8f5d', kind: LEAVES }, 9, 7);
    m.ball(x + size * 0.7, 2.6 * size, z + size * 0.4, size, size, { color: '#7da169', kind: LEAVES }, 8, 6);
  }
  return m;
}

/** The ways of the people in the hall, between the racks and around them. */
export const WALKS = [
  [[-20.9, -3.9], [-5, -3.9]],
  [[-4.6, -8.5], [-20.8, -8.5]],
  [[-21, 2.2], [-4.4, 2.2]],
  [[-17, 2.4], [-17, 7], [-12, 7], [-12, 2.4]],
] as const;
const BOXES = 7;
const STREET = 62;

export const depot: Site<DepotPlace> = {
  places: depotPlaces,
  home: { x: -1.6, y: 0, z: 0.6, distance: 70, turn: 0.42, tilt: 0.66 },
  signs: [{ text: 'NORTHLINE FREIGHT', color: TRIM, x: -12.6, y: 2.75, z: HALL.north + 0.08, wide: 6, tall: 0.62 }],
  shape,
  walks: WALKS,
  solid: [[-20, -5.6, -6, -4.6], [-20, -2.6, -6, -1.6], [BELT.west, BELT.z - 0.5, BELT.east, BELT.z + 0.5]],
  copies: [
    // Denise, Alan, Irene and Ellen, then the people in the hall.
    { shape: person, colors: ['#e8701a', '#2f6f6a', '#6b4a8c', '#14161b', '#3b6fd1', '#c2643a', '#4a7d56', '#8a5a9c'], at: (time, isMeeting) => [
      isMeeting ? { x: 11.7, z: 0.2, angle: Math.PI / 2 } : { x: 1.3, z: -6.4, angle: -Math.PI / 2 }, { x: 14.4, z: -8.9, angle: 0.3 }, { x: 1.7, z: 4.1, angle: -Math.PI / 2 }, { x: 15.7, z: 2.6, angle: Math.PI },
      ...WALKS.map((walk, i) => ({ ...alongPath(walk, time * (0.9 + i * 0.12) + i * 9), y: Math.abs(Math.sin(time * 5 + i * 1.7)) * 0.05 })),
    ] },
    { shape: truck, colors: ['#1240e0', '#1240e0', '#e8701a', '#1240e0', '#5b6270'], at: (time) => [
      // Two stand at the docks. Two pass on the street, and one waits in the yard.
      { x: DOCKS[0], z: HALL.south + 5, angle: Math.PI / 2 }, { x: DOCKS[2], z: HALL.south + 5, angle: Math.PI / 2 }, { x: 9, z: 18.5, angle: 0 },
      { x: ((time * 7) % (STREET * 2)) - STREET, z: 31, angle: 0 }, { x: STREET - ((time * 6 + 50) % (STREET * 2)), z: 27, angle: Math.PI },
    ] },
    { shape: parcel, colors: [...CARD], at: (time) => Array.from({ length: BOXES }, (_, i) => {
      const long = BELT.east - BELT.west - 1;
      return { x: BELT.west + 0.5 + ((time * 0.7 + (i * long) / BOXES) % long), z: BELT.z, y: BELT.y, angle: 0 };
    }) },
  ],
};

/** The hour on the clock after so many hours of work: each day goes from the morning to the late afternoon. */
export const depotHour = (used: number, day: number): number => 9.6 + ((used % day) / day) * 7.2;
