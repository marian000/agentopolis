import { CLEAN, GLASS, LAMP, LEAVES, Mesher, PAVING, type Paint } from '../quarter/mesher';
import type { Block } from '../quarter/rig';
import type { SitePlace, Spot } from './site';

/** The pieces that every client's workplace is made of. One unit is about a metre. x goes east, z goes south, towards the camera. */

export const block = (x: number, z: number, width: number, depth: number, height: number): Block => ({ x, z, width, depth, height });
export const SHELL = '#e9e7e0';
export const STEEL = { color: '#5b6270', kind: CLEAN } as const;
export const DARK = { color: '#22252d', kind: CLEAN } as const;
export const WOOD = { color: '#b98a5a', kind: CLEAN } as const;
export const PALE = { color: '#f4f2ec', kind: CLEAN } as const;
export const CARD = ['#c79a67', '#b98a58', '#d4ab7a', '#a97c4c'] as const;
export const SCREEN = { color: '#7fb2ff', kind: LAMP } as const;
export const ORANGE = { color: '#e8701a', kind: CLEAN } as const;
export const clean = (color: string): Paint => ({ color, kind: CLEAN });

export function desk(m: Mesher, x: number, z: number, width: number, screens: number): void {
  m.box(x, 0.68, z, x + width, 0.78, z + 1, WOOD, WOOD, true);
  for (const at of [x + 0.08, x + width - 0.16]) m.box(at, 0, z + 0.1, at + 0.08, 0.68, z + 0.9, STEEL);
  for (let i = 0; i < screens; i++) {
    const at = x + width / 2 + (i - (screens - 1) / 2) * 0.95;
    m.box(at - 0.05, 0.78, z + 0.24, at + 0.05, 1, z + 0.32, DARK);
    m.box(at - 0.42, 0.98, z + 0.24, at + 0.42, 1.52, z + 0.3, DARK);
    m.box(at - 0.38, 1.02, z + 0.3, at + 0.38, 1.48, z + 0.32, SCREEN);
  }
}
export function chair(m: Mesher, x: number, z: number, back: -1 | 1): void {
  m.tube(x, z, 0, 0.45, 0.06, 0.06, DARK, 6);
  m.box(x - 0.24, 0.45, z - 0.24, x + 0.24, 0.53, z + 0.24, DARK, DARK, true);
  m.box(x - 0.24, 0.53, z + back * 0.24 - 0.04, x + 0.24, 1.02, z + back * 0.24 + 0.04, DARK);
}
/** A wall of glass up to the waist of the building, so that the camera sees over it. */
export function pane(m: Mesher, x0: number, z0: number, x1: number, z1: number): void {
  const thin = 0.05;
  m.box(x0 - thin, 0, z0 - thin, x1 + thin, 0.35, z1 + thin, clean('#cfd3da'));
  m.box(x0 - thin / 2, 0.35, z0 - thin / 2, x1 + thin / 2, 1.5, z1 + thin / 2, { color: '#a9c3d6', kind: GLASS, glow: 1 }, STEEL);
}
export function rack(m: Mesher, x: number, z: number, length: number, seed: number): void {
  for (let i = 0; i <= length / 2; i++) for (const side of [0, 1]) m.box(x + i * 2 - 0.05, 0, z + side - 0.05, x + i * 2 + 0.05, 3.1, z + side + 0.05, clean('#2f55d8'));
  for (let level = 0; level < 3; level++) {
    const y = 0.25 + level * 1.05;
    m.box(x, y - 0.08, z, x + length, y, z + 1, ORANGE, clean('#8f949d'), true);
    for (let i = 0; i < length; i++) {
      const pick = (seed * 7 + level * 5 + i * 3) % 9;
      if (pick === 4) continue;
      const tall = 0.45 + (pick % 4) * 0.1;
      m.box(x + i + 0.1, y, z + 0.14, x + i + 0.9, y + tall, z + 0.86, clean(CARD[pick % 4]!));
      m.box(x + i + 0.46, y + tall, z + 0.14, x + i + 0.54, y + tall + 0.01, z + 0.86, clean('#efe0c2'));
    }
  }
}
export function pallet(m: Mesher, x: number, z: number, high: number, seed: number): void {
  m.box(x, 0.02, z, x + 1.3, 0.16, z + 1.3, WOOD);
  for (let y = 0; y < high; y++) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    m.box(x + 0.05 + i * 0.62, 0.16 + y * 0.5, z + 0.05 + j * 0.62, x + 0.63 + i * 0.62, 0.64 + y * 0.5, z + 0.63 + j * 0.62, clean(CARD[(seed + y + i * 2 + j) % 4]!));
  }
}

/** A truck with a box on it. It looks east, and the cab takes the colour of the copy. */
export function truck(): Mesher {
  const m = new Mesher();
  m.box(-4.2, 0.95, -1.2, 2, 3.5, 1.2, PALE, clean('#dcdad3'), true);
  for (const z of [-1.21, 1.21]) m.box(-4, 1.7, z - 0.01, 1.8, 2.3, z + 0.01, clean('#1240e0'));
  m.box(-4.1, 0.6, -0.9, 3.9, 0.95, 0.9, DARK, DARK, true);
  m.box(2.2, 0.6, -1.15, 4, 1.7, 1.15, clean('#ffffff'));
  m.taper(2.2, 1.7, -1.15, 3.95, 2.8, 1.15, 0.16, clean('#5b7f9b'), clean('#ffffff'));
  for (const z of [-0.8, 0.8]) m.box(4, 0.8, z - 0.2, 4.06, 1.05, z + 0.2, { color: '#fff0c0', kind: LAMP });
  for (const x of [-3, -1.9, 3]) for (const z of [-1, 1]) {
    m.wheel(x, 0.5, z, 0.5, 0.34, clean('#1c1e26'));
    m.wheel(x, 0.5, z + Math.sign(z) * 0.03, 0.24, 0.34, clean('#c6c9d1'));
  }
  return m;
}
export function parcel(): Mesher {
  const m = new Mesher();
  m.box(-0.36, 0, -0.3, 0.36, 0.5, 0.3, clean('#ffffff'));
  m.box(-0.36, 0.5, -0.05, 0.36, 0.51, 0.05, clean('#efe0c2'));
  return m;
}

const turnTo = (x: number, z: number) => Math.atan2(z, x);
/** Walks along the corners and back to the first one, at one speed. */
export function alongPath(corners: readonly (readonly [number, number])[], way: number): Spot {
  const sides = corners.map(([x, z], i) => {
    const [nx, nz] = corners[(i + 1) % corners.length]!;
    return { x, z, dx: nx - x, dz: nz - z, long: Math.hypot(nx - x, nz - z) };
  });
  const whole = sides.reduce((sum, { long }) => sum + long, 0);
  let left = ((way % whole) + whole) % whole;
  for (const { x, z, dx, dz, long } of sides) {
    if (left <= long) return { x: x + (dx * left) / long, z: z + (dz * left) / long, angle: turnTo(dx, dz) };
    left -= long;
  }
  return { x: corners[0]![0], z: corners[0]![1], angle: 0 };
}

export interface Walls { readonly west: number; readonly east: number; readonly north: number; readonly south: number }
/** Green ground, a yard around the building and a street in front of it. */
export function yard(m: Mesher, { west, east, north }: Walls, street: number): void {
  m.box(-90, -0.3, -70, 90, -0.14, 70, { color: '#b4cf93' });
  m.box(west - 8, -0.14, north - 4, east + 8, -0.06, street, { color: '#bdbcb6', kind: PAVING });
  m.box(-90, -0.14, street, 90, -0.05, street + 8, { color: '#85878b' });
  for (let x = -86; x < 88; x += 6) m.box(x, -0.05, street + 3.85, x + 3, -0.03, street + 4.15, clean('#f1efe8'));
}
/** A building cut open: the two far walls stand, the two near ones are low, so that the camera sees in. */
export function hall(m: Mesher, { west, east, north, south }: Walls, trim: string, floor: string, door = (west + east) / 2): void {
  const high = 4.2;
  const top = clean('#c4c3bd');
  m.box(west - 0.3, -0.14, north - 0.3, east + 0.3, 0.02, south + 0.3, clean('#8b8f97'), { color: floor, kind: CLEAN });
  m.box(west - 0.3, 0, north - 0.3, east + 0.3, high, north, clean(SHELL), top);
  m.box(west - 0.3, 0, north, west, high, south + 0.3, clean(SHELL), top);
  m.box(west, high - 0.7, north, east, high - 0.4, north + 0.04, clean(trim));
  m.box(west, high - 0.7, north, west + 0.04, high - 0.4, south, clean(trim));
  m.box(east, 0, north, east + 0.3, 0.5, south + 0.3, clean(SHELL), clean(trim));
  for (const [from, to] of [[west, door - 1.3], [door + 1.3, east]] as const) m.box(from, 0, south, to, 0.5, south + 0.3, clean(SHELL), clean(trim));
  for (let z = north + 2; z < south - 3; z += 3.2) m.box(west, 1.5, z, west + 0.06, 2.9, z + 2.2, { color: '#9cc0da', kind: GLASS, glow: 0.4 });
}
export function trees(m: Mesher, spots: readonly (readonly [x: number, z: number, size: number])[]): void {
  for (const [x, z, size] of spots) {
    m.tube(x, z, -0.14, 2.2 * size, 0.2 * size, 0.13 * size, { color: '#7a5f4a' }, 7);
    m.ball(x, 3.1 * size, z, 1.5 * size, 1.5 * size, { color: '#6c8f5d', kind: LEAVES }, 9, 7);
    m.ball(x + size * 0.7, 2.6 * size, z + size * 0.4, size, size, { color: '#7da169', kind: LEAVES }, 8, 6);
  }
}
export function plants(m: Mesher, spots: readonly (readonly [x: number, z: number])[]): void {
  for (const [x, z] of spots) {
    m.tube(x, z, 0, 0.5, 0.22, 0.3, PALE, 8);
    m.ball(x, 1, z, 0.48, 0.62, { color: '#5f9a63', kind: LEAVES }, 8, 6);
  }
}
export const rug = (m: Mesher, x: number, z: number, width: number, depth: number, color: string): void => m.box(x, 0.02, z, x + width, 0.035, z + depth, clean(color));
/** A long table with chairs on both sides, and a dark screen at its east end. */
export function table(m: Mesher, x: number, z: number, width: number, depth: number, seats: number): void {
  m.box(x, 0.7, z, x + width, 0.82, z + depth, WOOD, clean('#d2a877'), true);
  for (const at of [x + 0.8, x + width - 0.8]) m.box(at - 0.2, 0, z + depth / 2 - 0.4, at + 0.2, 0.7, z + depth / 2 + 0.4, DARK);
  for (let i = 0; i < seats; i++) {
    const at = x + ((i + 0.5) * width) / seats;
    chair(m, at, z - 0.7, -1);
    chair(m, at, z + depth + 0.7, 1);
  }
}
/** Shelves with the backs of folders. */
export function shelf(m: Mesher, x: number, z: number, width: number, colors: readonly string[]): void {
  m.box(x, 0, z, x + width, 2.3, z + 0.12, WOOD);
  for (const at of [x, x + width - 0.08]) m.box(at, 0, z, at + 0.08, 2.3, z + 0.55, WOOD);
  for (let level = 0; level < 5; level++) {
    const y = 0.08 + level * 0.46;
    m.box(x, y - 0.06, z, x + width, y, z + 0.55, WOOD);
    for (let i = 0; i * 0.2 < width - 0.3; i++) {
      const pick = (level * 5 + i * 3) % 7;
      if (pick !== 6) m.box(x + 0.12 + i * 0.2, y, z + 0.12, x + 0.28 + i * 0.2, y + 0.3 + (pick % 2) * 0.04, z + 0.48, clean(colors[pick % colors.length]!));
    }
  }
}
/** A dark board on the north wall, with rows of pale cards. */
export function board(m: Mesher, x: number, north: number, width: number, rows: number, columns: number, colors: readonly string[]): void {
  m.box(x, 1, north + 0.02, x + width, 3.2, north + 0.12, DARK);
  const [wide, tall] = [(width - 0.2) / columns, 2 / rows];
  for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) {
    m.box(x + 0.15 + column * wide, 1.14 + row * tall, north + 0.12, x + 0.05 + (column + 1) * wide, 1.06 + (row + 1) * tall, north + 0.14, clean(colors[column % colors.length]!));
  }
}

/** A desk where somebody works. They stand on its south side and look north, at the screens. */
export interface Station { readonly x: number; readonly z: number; readonly width: number; readonly screens: number }
export const station = (m: Mesher, { x, z, width, screens }: Station): void => { desk(m, x, z, width, screens); chair(m, x + width / 2 + 0.5, z + 1.6, 1); };
export const sitter = ({ x, z, width }: Station): Spot => ({ x: x + width / 2 - 0.3, z: z + 1.75, angle: -Math.PI / 2 });
/** A place on the floor, and a camera in front of it. */
export const placeAt = (x: number, z: number, width: number, depth: number, height: number, distance = 25): SitePlace =>
  ({ block: block(x, z, width, depth, height), look: { x: x + width / 2, y: 1.2, z: z + depth / 2 + 0.4, distance, turn: 0.36, tilt: 0.64 } });
export const deskPlace = ({ x, z, width }: Station): SitePlace => placeAt(x - 0.1, z - 0.1, width + 0.2, 2.6, 1.9);

/** People who walk the same rounds all day. */
export const strollers = (walks: readonly (readonly (readonly [number, number])[])[], time: number): readonly Spot[] =>
  walks.map((walk, i) => ({ ...alongPath(walk, time * (0.9 + i * 0.12) + i * 9), y: Math.abs(Math.sin(time * 5 + i * 1.7)) * 0.05 }));
/** Two vehicles on the street, one each way. They pass and never stop. */
export const passing = (time: number, street: number): readonly Spot[] => [
  { x: ((time * 7) % 140) - 70, z: street + 6, angle: 0 }, { x: 70 - ((time * 6 + 50) % 140), z: street + 2, angle: Math.PI },
];
