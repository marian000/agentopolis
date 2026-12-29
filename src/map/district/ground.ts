import type { StreetId } from '../../game/street';
import { flat, bed, bench, plant, row, strip, tub, type Look } from '../quarter/ground';
import { DOOR, garage, GARAGE_DOORS, house } from '../quarter/houses';
import { CLEAN, GLASS, Mesher, PAVING, PLANKS } from '../quarter/mesher';
import { OPEN_DOOR } from './decor';
import type { Board } from './life';
import { ISLAND, linkColor, lots, ROAD } from './plan';

/** Everything on the street of the first district that never moves, as one shape. */

const STONE = '#cfc3b2';
const looks: Readonly<Record<Exclude<StreetId, 'frank' | 'miller' | 'harbor' | 'nora2'>, Look>> = {
  nora: { floors: 1, wall: '#79c4b4', roof: 'gable', roofColor: '#c4583f', shutters: '#fff6e0', shop: { awning: ['#ff7a45', '#fff6e0'], sign: '#1f5f63' }, seed: 11 },
  rosa: { floors: 1, wall: '#ffd98a', roof: 'steep', roofColor: '#8c5a6b', shutters: '#c4583f', shop: { awning: ['#c93a2b', '#fff6e0'], sign: '#8a3d2c' }, seed: 5 },
  hotel: { floors: 3, wall: '#f3e3d0', trim: '#ffffff', roof: 'steep', roofColor: '#4d6a8f', shop: { awning: ['#2b50f2', '#fff6e0'], sign: '#25346e' }, balconies: '#25346e', seed: 23 },
  clinic: { floors: 1, wall: '#a9d3f0', roof: 'gable', roofColor: '#7a6cae', shutters: '#ffffff', shop: { awning: ['#17a673', '#fff6e0'], sign: '#1d6b52' }, seed: 31 },
  home: { floors: 2, wall: '#f0a77c', roof: 'flat', roofColor: '#8c5a6b', shutters: '#3e7f7a', balconies: '#3e4a68', seed: 57 },
  dentist: { floors: 2, wall: '#fbeee0', trim: '#7fc4c9', roof: 'flat', roofColor: '#7fc4c9', shop: { awning: ['#5fb9c4', '#ffffff'], sign: '#2a7480' }, seed: 61 },
};

/** Where a supplier loads its trucks: low, long, with wide doors. */
function depot(m: Mesher, id: 'miller' | 'harbor', wall: string, door: string): void {
  const { x, z, width, depth } = lots[id];
  const [x1, z1] = [x + width, z + depth];
  const trim = { color: '#fff6e0' };
  m.box(x, 0, z, x1, 4.3, z1, { color: wall, kind: PLANKS }, { color: '#a8a7b8' });
  m.box(x - 0.2, 4.3, z - 0.2, x1 + 0.2, 4.7, z1 + 0.2, trim, { color: '#b9bccb' }, true);
  const doors = Math.floor((width - 1) / 3.4);
  for (let i = 0; i < doors; i++) {
    const at = x + (width * (i + 0.5)) / doors;
    m.box(at - 1.5, 0, z1 - 0.05, at + 1.5, 2.9, z1 + 0.1, trim);
    m.box(at - 1.32, 0, z1 + 0.06, at + 1.32, 2.7, z1 + 0.16, { color: door, kind: PLANKS });
  }
  // Its own colour, the same as its trucks and its lines.
  m.box(x - 0.06, 3.35, z1 - 0.02, x1 + 0.06, 3.75, z1 + 0.06, { color: linkColor(id), kind: CLEAN });
  // Boxes that wait for the next truck, and what stands on every flat roof.
  for (const [dx, y, size, color] of [[0.1, 0, 0.75, '#c08a5a'], [0.95, 0, 0.6, '#a9744a'], [0.2, 0.75, 0.55, '#d2a06a']] as const) {
    const wood = { color, kind: PLANKS } as const;
    m.box(x + dx, y, z1 + 0.18, x + dx + size, y + size, z1 + 0.18 + Math.min(size, 0.62), wood, wood);
  }
  m.box(x1 - 3, 4.7, z + 1.4, x1 - 1.2, 5.6, z + 2.8, { color: '#dfe4ee' });
  m.tube(x1 - 2.1, z + 2.1, 5.6, 5.7, 0.5, 0.5, { color: '#2b2f45' });
  for (let i = 0; i < 2; i++) m.box(x + 1.6 + i * 3.4, 4.7, z + 2, x + 3.6 + i * 3.4, 5.1, z + 5, { color: '#dfe4ee' }, { color: '#7fa9c4', kind: GLASS, glow: 0.4 });
}

export function street(): Mesher {
  const m = new Mesher();
  const { west, east, north, south } = ISLAND;
  m.box(west, -2.4, north, east, 0, south, { color: '#a89c90' }, { color: '#e2d6c4', kind: PAVING });
  for (const [x0, z0, x1, z1] of [[west - 0.3, north - 0.3, east + 0.3, north + 0.2], [west - 0.3, north, west + 0.2, south], [east - 0.2, north, east + 0.3, south]] as const) {
    m.box(x0, -0.35, z0, x1, 0.12, z1, { color: STONE, kind: CLEAN }, { color: STONE, kind: CLEAN }, true);
  }
  m.box(west - 0.3, -0.3, south - 1.1, east + 0.3, 0.1, south + 0.5, { color: '#a9744a', kind: PLANKS }, { color: '#c08a5a', kind: PLANKS }, true);

  const ring = [ROAD.west, ROAD.north, ROAD.east, ROAD.south, ROAD.corner] as const;
  strip(m, ring, -ROAD.half, ROAD.half, 0.03, '#5d6076');
  strip(m, ring, ROAD.half, ROAD.half + 0.32, 0.06, STONE);
  strip(m, ring, -ROAD.half - 0.32, -ROAD.half, 0.06, STONE);
  strip(m, ring, -0.07, 0.07, 0.05, '#f7efe2', [1.4, 1.6]);
  for (const x of [-13, 8]) for (let i = 0; i < 6; i++) flat(m, x + i * 0.62, ROAD.north - 2.1, x + 0.32 + i * 0.62, ROAD.north + 2.1, 0.055, '#fbf5ea');

  const { frank } = lots;
  garage(m, frank.x, frank.z, frank.width, frank.depth);
  GARAGE_DOORS.forEach((at, i) => m.box(frank.x + at - DOOR.width / 2, i === OPEN_DOOR ? DOOR.height - 0.5 : 0, frank.z + frank.depth - 0.3, frank.x + at + DOOR.width / 2, DOOR.height + 0.08, frank.z + frank.depth - 0.14, { color: '#2f7f9e', kind: PLANKS }, undefined, true));
  depot(m, 'miller', '#d9705c', '#8f2a20');
  depot(m, 'harbor', '#8cc3e2', '#25567f');
  for (const [id, look] of Object.entries(looks)) house(m, { ...lots[id as keyof typeof looks], ...look });

  bed(m, west + 0.9, -24, west + 2.7, 14);
  bed(m, east - 2.7, -24, east - 0.9, 14);
  for (let i = 0; i < 5; i++) bed(m, -31 + i * 13, 15.1, -24.5 + i * 13, 16.1);
  for (const x of [-20, 6, 19]) bench(m, x, 17.2);
  for (const id of ['nora', 'rosa', 'clinic', 'dentist', 'hotel'] as const) tub(m, lots[id].x + 0.6, lots[id].z + lots[id].depth + 0.55);
  // Posts for the ropes of the boats.
  for (let x = west + 3; x < east; x += 6) m.tube(x, south + 0.15, 0.1, 0.7, 0.16, 0.2, { color: '#5b3d2c', kind: CLEAN }, 8);
  return m;
}

/** The empty window next to Nora's, and the same house once she has rented it. */
export function secondShop(isRented: boolean): Mesher {
  const m = new Mesher();
  house(m, {
    ...lots.nora2, floors: 1, roof: 'gable', seed: 17,
    ...(isRented
      ? { wall: '#93d0c3', roofColor: '#c4583f', shutters: '#fff6e0', shop: { awning: ['#ff7a45', '#fff6e0'], sign: '#1f5f63' } }
      : { wall: '#cfd0d6', roofColor: '#8b8f9f', shutters: '#9a9daa', shop: { awning: ['#b9bcc7', '#d9dbe2'], sign: '#6c7082' } }),
  });
  if (!isRented) {
    // Boards over the window: nobody is in.
    const { x, z, width, depth } = lots.nora2;
    for (let i = 0; i < 3; i++) m.box(x + 0.5, 1 + i * 0.65, z + depth + 0.2, x + width - 2.4, 1.4 + i * 0.65, z + depth + 0.3, { color: '#a9835f', kind: PLANKS });
  }
  return m;
}

/** Nothing tall in front of a door. */
export const trees = plant([
  ...row(-22, 12, 5.4).flatMap((z) => [[ISLAND.west + 1.8, z], [ISLAND.east - 1.8, z]] as const),
  [-31.5, -21], [31.5, -21], [-31.5, -16.5], [31.5, -16.5],
], 1.05);
/** Slim ones behind the back row, where they hide nothing. */
export const cypresses = plant([[-30.4, -25.6], [-16.5, -26.2], [-5.5, -26.2], [6.4, -26.2], [16.5, -26.2], [30.6, -25.6]], 1);
export const bushes = plant(row(0, 4, 1).flatMap((i) => [[-29.4 + i * 13, 15.6], [-26 + i * 13, 15.6]] as const), 0.42);
export const lampposts = [...row(-26, 26, 13).map((x) => [x, ROAD.north - 3.6] as const), ...row(-26, 26, 13).map((x) => [x, ROAD.south + 3.2] as const)];

/** A small board on a post beside the door: your system runs here, it is stopped, or you are building it. */
export function board(what: Board): Mesher {
  const m = new Mesher();
  const ink = { color: '#12163a', kind: CLEAN } as const;
  const back = { color: { runs: '#ffffff', stopped: '#ff8f7d', building: '#ffd02e' }[what], kind: CLEAN } as const;
  m.tube(0, 0, 0, 1.5, 0.1, 0.1, ink, 7);
  m.box(-0.98, 1.3, -0.1, 0.98, 3.1, 0.1, ink, ink, true);
  m.box(-0.84, 1.44, 0.08, 0.84, 2.96, 0.15, back, back, true);
  if (what === 'runs') m.triangle([-0.4, 1.66, 0.17], [0.55, 2.2, 0.17], [-0.4, 2.74, 0.17], ink);
  if (what === 'stopped') for (const x of [-0.3, 0.3]) m.box(x - 0.16, 1.72, 0.14, x + 0.16, 2.68, 0.19, ink);
  if (what === 'building') for (const x of [-0.5, 0, 0.5]) m.box(x - 0.14, 2.06, 0.14, x + 0.14, 2.34, 0.19, ink);
  return m;
}
