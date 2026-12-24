import { BRICK, GLASS, LAMP, Mesher, PLAIN, PLANKS, TILES, type Kind, type Paint } from './mesher';

const STONE = '#d8cbb8';
const GLASS_DAY = '#7fa9c4';
const DARK = '#2b2f45';
const WOOD = '#8a5a3c';

export interface House {
  readonly x: number;
  readonly z: number;
  readonly width: number;
  readonly depth: number;
  /** Floors above the ground floor. */
  readonly floors: number;
  readonly wall: string;
  readonly wallKind?: Kind;
  readonly trim?: string;
  readonly roof: 'gable' | 'flat' | 'steep';
  readonly roofColor: string;
  readonly shutters?: string;
  /** The two colours of the awning. Without them the ground floor is a home. */
  readonly shop?: { readonly awning: readonly [string, string]; readonly sign: string };
  readonly balconies?: string;
  readonly seed: number;
}

/** A row of numbers from a seed, always the same. */
export function numbers(seed: number): () => number {
  let state = (seed * 2654435761) >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export const GROUND_FLOOR = 4.1;
const FLOOR = 3.3;
export const wallTop = (house: House) => 0.35 + GROUND_FLOOR + house.floors * FLOOR;

/** One window with its frame, sill and maybe shutters. `out` tells which way the wall looks. */
function pane(m: Mesher, wall: 'south' | 'east' | 'west', at: number, along: number, y: number, width: number, height: number, trim: string, glow: number, shutters?: string): void {
  // Drawn as if on a south wall, then turned.
  const box = (a0: number, y0: number, d0: number, a1: number, y1: number, d1: number, paint: Paint) => {
    if (wall === 'south') m.box(along + a0, y0, at + d0, along + a1, y1, at + d1, paint, paint, true);
    else if (wall === 'east') m.box(at + d0, y0, along - a1, at + d1, y1, along - a0, paint, paint, true);
    else m.box(at - d1, y0, along + a0, at - d0, y1, along + a1, paint, paint, true);
  };
  const h = width / 2;
  const frame = { color: trim };
  box(-h - 0.14, y - 0.12, -0.1, h + 0.14, y + height + 0.16, 0.08, frame);
  box(-h, y, 0, h, y + height, 0.11, { color: GLASS_DAY, kind: GLASS, glow });
  box(-0.045, y, 0.1, 0.045, y + height, 0.15, frame);
  box(-h, y + height * 0.62, 0.1, h, y + height * 0.62 + 0.08, 0.15, frame);
  box(-h - 0.24, y - 0.2, 0, h + 0.24, y - 0.06, 0.28, frame);
  if (shutters) for (const side of [-1, 1]) box(side < 0 ? -h - 0.72 : h + 0.18, y - 0.05, 0, side < 0 ? -h - 0.18 : h + 0.72, y + height + 0.08, 0.13, { color: shutters, kind: PLANKS });
}

function awning(m: Mesher, x0: number, x1: number, y: number, z: number, [first, second]: readonly [string, string]): void {
  const stripes = Math.round((x1 - x0) / 0.62);
  const step = (x1 - x0) / stripes;
  for (let i = 0; i < stripes; i++) {
    const [a, b] = [x0 + i * step, x0 + (i + 1) * step];
    const paint = { color: i % 2 ? second : first };
    m.quad([a, y - 0.8, z + 1.7], [b, y - 0.8, z + 1.7], [b, y, z], [a, y, z], paint);
    m.quad([a, y - 1.15, z + 1.7], [b, y - 1.15, z + 1.7], [b, y - 0.8, z + 1.7], [a, y - 0.8, z + 1.7], paint);
    m.quad([b, y - 0.86, z + 1.68], [a, y - 0.86, z + 1.68], [a, y - 0.06, z], [b, y - 0.06, z], paint);
  }
  m.triangle([x1, y - 0.8, z + 1.7], [x1, y - 0.8, z], [x1, y, z], { color: first });
  m.triangle([x0, y - 0.8, z], [x0, y - 0.8, z + 1.7], [x0, y, z], { color: first });
}

function wallLamp(m: Mesher, x: number, y: number, z: number): void {
  m.lamps.push([x, y - 0.2, z + 0.46]);
  m.box(x - 0.05, y, z, x + 0.05, y + 0.1, z + 0.45, { color: DARK });
  m.box(x - 0.16, y - 0.38, z + 0.3, x + 0.16, y, z + 0.62, { color: '#fff1c4', kind: LAMP }, { color: DARK }, true);
}

function plants(m: Mesher, x: number, y: number, z: number, width: number, random: () => number): void {
  m.box(x - width / 2, y, z, x + width / 2, y + 0.3, z + 0.34, { color: WOOD });
  const flowers = ['#ff5d47', '#ffd02e', '#ff9ac0', '#ffffff'];
  for (let i = 0; i < width / 0.3; i++) {
    const a = x - width / 2 + 0.15 + i * 0.3;
    m.ball(a, y + 0.38, z + 0.17, 0.19, 0.17, { color: '#4f9a5b' }, 6, 4);
    m.ball(a + 0.05, y + 0.54, z + 0.22, 0.09, 0.09, { color: flowers[Math.floor(random() * flowers.length)]! }, 5, 3);
  }
}

/** Any house of the quarter, from its description. */
export function house(m: Mesher, one: House): void {
  const { x, z, width, depth, floors, wall, trim = '#f7efe2', roof, roofColor, shutters, shop, balconies, seed } = one;
  const random = numbers(seed);
  const [x1, z1] = [x + width, z + depth];
  const wallPaint: Paint = { color: wall, kind: one.wallKind ?? PLAIN };
  const top = wallTop(one);
  m.box(x - 0.12, 0, z - 0.12, x1 + 0.12, 0.75, z1 + 0.12, { color: STONE });
  m.box(x, 0.35, z, x1, top, z1, wallPaint);
  // Bands of stone between the ground floor and the rest, and under the roof.
  m.box(x - 0.16, 0.35 + GROUND_FLOOR - 0.22, z - 0.16, x1 + 0.16, 0.35 + GROUND_FLOOR + 0.06, z1 + 0.16, { color: trim }, { color: trim }, true);
  m.box(x - 0.14, top - 0.4, z - 0.14, x1 + 0.14, top - 0.12, z1 + 0.14, { color: trim }, { color: trim }, true);
  m.box(x - 0.3, top - 0.14, z - 0.3, x1 + 0.3, top + 0.1, z1 + 0.3, { color: trim }, { color: trim }, true);

  const across = Math.max(2, Math.round((width - 0.6) / 2.35));
  const deep = Math.max(2, Math.round((depth - 1) / 2.7));
  for (let floor = 0; floor < floors; floor++) {
    const y = 0.35 + GROUND_FLOOR + floor * FLOOR + 0.85;
    for (let i = 0; i < across; i++) {
      const at = x + ((i + 0.5) * width) / across;
      const isBalcony = !!balconies && (i % 2 === 0) && floor < floors;
      pane(m, 'south', z1, at, isBalcony ? y - 0.55 : y, 1.05, isBalcony ? 2.25 : 1.7, trim, random(), shutters);
      if (isBalcony) balcony(m, at, y - 0.75, z1, balconies);
      else if (random() < 0.3) plants(m, at, y - 0.42, z1 + 0.05, 1.2, random);
    }
    for (let i = 0; i < deep; i++) {
      const at = z + ((i + 0.5) * depth) / deep;
      pane(m, 'east', x1, at, y, 1, 1.7, trim, random(), shutters);
      pane(m, 'west', x, at, y, 1, 1.7, trim, random(), shutters);
    }
  }
  if (shop) front(m, one, shop.awning, shop.sign);
  else {
    const door = x + width * 0.5;
    for (let i = 0; i < across; i++) {
      const at = x + ((i + 0.5) * width) / across;
      if (Math.abs(at - door) > 1.5) pane(m, 'south', z1, at, 1.45, 1.05, 1.8, trim, random(), shutters);
    }
    doorway(m, door, z1, trim, seed % 2 ? '#2b50f2' : '#c93a2b');
  }
  for (let i = 0; i < deep; i++) {
    const at = z + ((i + 0.5) * depth) / deep;
    pane(m, 'east', x1, at, 1.5, 1, 1.7, trim, random());
    pane(m, 'west', x, at, 1.5, 1, 1.7, trim, random());
  }

  if (roof === 'gable') {
    m.gable(x, x1, z, z1, top + 0.1, depth * 0.36, 0.55, { color: roofColor, kind: TILES }, wallPaint);
    for (let i = 0; i < Math.max(1, Math.round(width / 5)); i++) dormer(m, x + (width * (i + 0.5)) / Math.max(1, Math.round(width / 5)), z1 - depth * 0.2, top + depth * 0.1, trim, roofColor, random());
    chimney(m, x + width * 0.82, z + depth * 0.34, top + depth * 0.2, 2.6);
  } else if (roof === 'steep') {
    m.taper(x - 0.1, top + 0.1, z - 0.1, x1 + 0.1, top + 3.3, z1 + 0.1, 1.15, { color: roofColor, kind: TILES }, { color: '#59607c' });
    for (let i = 0; i < across; i += 1) dormer(m, x + ((i + 0.5) * width) / across, z1 - 0.72, top + 0.45, trim, roofColor, random());
    for (let i = 0; i < Math.round(width / 4); i++) m.box(x + 2.9 + i * 2.2, top + 3.3, z + depth * 0.45, x + 4.3 + i * 2.2, top + 3.55, z + depth * 0.45 + 2, { color: '#8a90a8' }, { color: GLASS_DAY, kind: GLASS, glow: 0.3 + i * 0.17 });
    chimney(m, x + 1.9, z + 2.4, top + 2.6, 2.1);
    chimney(m, x1 - 1.9, z + 2.4, top + 2.6, 2.1);
  } else {
    flatRoof(m, one, top, random);
  }
}

function front(m: Mesher, one: House, colors: readonly [string, string], sign: string): void {
  const { x, z, width, depth, trim = '#f7efe2' } = one;
  const z1 = z + depth;
  const door = x + width - 1.55;
  const glass = { color: GLASS_DAY, kind: GLASS, glow: 0.05 } as const;
  const wood = { color: sign };
  m.box(x + 0.25, 0.35, z1 - 0.05, x + width - 0.25, 4.0, z1 + 0.16, wood);
  // The shop window, in panes, and the door with its step.
  const panes = Math.max(2, Math.round((width - 3.4) / 1.7));
  const wide = (width - 3.3) / panes;
  for (let i = 0; i < panes; i++) m.box(x + 0.55 + i * wide, 0.95, z1 + 0.1, x + 0.55 + (i + 1) * wide - 0.14, 2.9, z1 + 0.21, glass);
  m.box(door - 0.62, 0.35, z1 + 0.1, door + 0.62, 3.0, z1 + 0.22, { color: trim });
  m.box(door - 0.46, 0.5, z1 + 0.2, door + 0.46, 2.85, z1 + 0.26, glass);
  m.box(door + 0.3, 1.5, z1 + 0.26, door + 0.4, 1.9, z1 + 0.34, { color: '#ffd02e' });
  m.box(door - 0.85, 0, z1, door + 0.85, 0.32, z1 + 0.85, { color: STONE });
  m.box(x + 0.25, 3.25, z1 + 0.1, x + width - 0.25, 4.05, z1 + 0.34, wood, wood, true);
  awning(m, x + 0.35, x + width - 0.35, 3.3, z1 + 0.18, colors);
  wallLamp(m, x + 0.12, 3.5, z1 + 0.1);
  wallLamp(m, x + width - 0.12, 3.5, z1 + 0.1);
}

function doorway(m: Mesher, x: number, z: number, trim: string, color: string): void {
  m.box(x - 0.85, 0.35, z - 0.05, x + 0.85, 3.5, z + 0.12, { color: trim });
  m.box(x - 0.62, 0.35, z + 0.08, x + 0.62, 2.75, z + 0.19, { color, kind: PLANKS });
  m.box(x - 0.62, 2.85, z + 0.08, x + 0.62, 3.3, z + 0.19, { color: GLASS_DAY, kind: GLASS, glow: 0.1 });
  m.box(x + 0.36, 1.5, z + 0.19, x + 0.48, 1.62, z + 0.28, { color: '#ffd02e' });
  m.box(x - 1.05, 0, z, x + 1.05, 0.2, z + 1.1, { color: STONE });
  m.box(x - 0.95, 0.2, z, x + 0.95, 0.4, z + 0.62, { color: STONE });
  m.box(x - 1.1, 3.55, z, x + 1.1, 3.72, z + 0.95, { color: trim }, { color: trim }, true);
  wallLamp(m, x + 1.2, 2.9, z);
}

function balcony(m: Mesher, x: number, y: number, z: number, color: string): void {
  m.box(x - 0.95, y - 0.16, z, x + 0.95, y, z + 1, { color: STONE }, { color: STONE }, true);
  m.box(x - 0.95, y + 0.86, z + 0.92, x + 0.95, y + 0.95, z + 1, { color }, { color }, true);
  for (let i = 0; i <= 9; i++) m.box(x - 0.93 + i * 0.2, y, z + 0.94, x - 0.88 + i * 0.2, y + 0.88, z + 0.98, { color });
  for (const side of [-1, 1]) m.box(x + side * 0.92 - 0.04, y, z, x + side * 0.92 + 0.04, y + 0.95, z + 1, { color });
}

function dormer(m: Mesher, x: number, z: number, y: number, trim: string, roof: string, glow: number): void {
  m.box(x - 0.8, y, z - 1.6, x + 0.8, y + 1.7, z + 0.45, { color: trim });
  m.box(x - 0.5, y + 0.4, z + 0.4, x + 0.5, y + 1.5, z + 0.5, { color: GLASS_DAY, kind: GLASS, glow });
  m.box(x - 0.04, y + 0.4, z + 0.48, x + 0.04, y + 1.5, z + 0.54, { color: trim });
  // A small roof with its ridge from north to south.
  const paint = { color: roof, kind: TILES } as const;
  const [a, b, t] = [z - 2, z + 0.75, y + 2.45];
  m.quad([x + 1.05, y + 1.6, b], [x + 1.05, y + 1.6, a], [x, t, a], [x, t, b], paint);
  m.quad([x - 1.05, y + 1.6, a], [x - 1.05, y + 1.6, b], [x, t, b], [x, t, a], paint);
  m.triangle([x - 0.95, y + 1.62, b - 0.08], [x + 0.95, y + 1.62, b - 0.08], [x, t - 0.08, b - 0.08], { color: trim });
}

function chimney(m: Mesher, x: number, z: number, y: number, height: number): void {
  m.box(x - 0.45, y, z - 0.38, x + 0.45, y + height, z + 0.38, { color: '#a9583f', kind: BRICK });
  m.box(x - 0.56, y + height, z - 0.49, x + 0.56, y + height + 0.18, z + 0.49, { color: STONE }, { color: STONE }, true);
  for (const side of [-0.2, 0.2]) m.tube(x + side, z, y + height + 0.18, y + height + 0.65, 0.14, 0.12, { color: '#c97050' }, 7);
}

function flatRoof(m: Mesher, { x, z, width, depth, trim = '#f7efe2' }: House, top: number, random: () => number): void {
  const [x1, z1] = [x + width, z + depth];
  const wall = { color: trim };
  m.box(x - 0.1, top + 0.1, z1 - 0.2, x1 + 0.1, top + 0.8, z1 + 0.1, wall);
  m.box(x - 0.1, top + 0.1, z - 0.1, x1 + 0.1, top + 0.8, z + 0.2, wall);
  m.box(x - 0.1, top + 0.1, z, x + 0.2, top + 0.8, z1, wall);
  m.box(x1 - 0.2, top + 0.1, z, x1 + 0.1, top + 0.8, z1, wall);
  m.quad([x, top + 0.2, z1], [x1, top + 0.2, z1], [x1, top + 0.2, z], [x, top + 0.2, z], { color: '#a8a7b8' });
  // Machines for cool air, a hut with a door, a tank on legs.
  for (let i = 0; i < 2; i++) {
    const [a, b] = [x + 1.4 + i * 1.9 + random(), z + 1.3 + random() * 1.2];
    m.box(a - 0.65, top + 0.2, b - 0.5, a + 0.65, top + 1.2, b + 0.5, { color: '#dfe4ee' });
    m.tube(a, b, top + 1.2, top + 1.28, 0.38, 0.38, { color: DARK }, 10);
  }
  const [hx, hz] = [x1 - 2.4, z + 2.4];
  m.box(hx - 1.2, top + 0.2, hz - 1.2, hx + 1.2, top + 2.5, hz + 1.2, wall, { color: '#8a90a8' });
  m.box(hx - 0.45, top + 0.2, hz + 1.18, hx + 0.45, top + 2, hz + 1.26, { color: '#4a5380' });
  if (width > 7.5) {
    const [tx, tz] = [x + width * 0.52, z + depth * 0.42];
    for (const [a, b] of [[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]] as const) m.box(tx + a - 0.08, top + 0.2, tz + b - 0.08, tx + a + 0.08, top + 1.7, tz + b + 0.08, { color: DARK });
    m.tube(tx, tz, top + 1.6, top + 3.5, 1.05, 1.05, { color: WOOD, kind: PLANKS }, 14);
    m.tube(tx, tz, top + 3.5, top + 4.3, 1.2, 0.08, { color: '#5b4a52' }, 14);
  }
}

/** Frank's garage has three wide doors, a yard full of tools and a sign on the roof. The doors move, so they are not drawn here. */
export const GARAGE_DOORS = [2.6, 6.6, 10.6] as const;
export const DOOR = { width: 3.1, height: 3.3 } as const;
export function garage(m: Mesher, x: number, z: number, width: number, depth: number): void {
  const [x1, z1] = [x + width, z + depth];
  const brick = { color: '#c56b4c', kind: BRICK } as const;
  const trim = { color: '#fff6e0' };
  const top = 5.1;
  m.box(x, 0, z, x1, top, z + 0.4, brick);
  m.box(x, 0, z, x + 0.4, top, z1, brick);
  m.box(x1 - 0.4, 0, z, x1, top, z1, brick);
  m.box(x, DOOR.height + 0.1, z1 - 0.4, x1, top, z1, brick, brick, true);
  let from = x;
  for (const at of [...GARAGE_DOORS, null]) {
    const to = at === null ? x1 : x + at - DOOR.width / 2;
    m.box(from, 0, z1 - 0.4, to, DOOR.height + 0.1, z1, brick);
    if (at !== null) {
      m.box(to - 0.12, 0, z1 - 0.1, to, DOOR.height + 0.24, z1 + 0.12, trim);
      m.box(to + DOOR.width, 0, z1 - 0.1, to + DOOR.width + 0.12, DOOR.height + 0.24, z1 + 0.12, trim);
      m.box(to - 0.12, DOOR.height + 0.08, z1 - 0.1, to + DOOR.width + 0.12, DOOR.height + 0.26, z1 + 0.12, trim, trim, true);
      from = to + DOOR.width;
      // What you see when the door is open: a lit wall with tools.
      m.quad([to, 0.04, z1 - 0.4], [to + DOOR.width, 0.04, z1 - 0.4], [to + DOOR.width, 0.04, z1 - 6.4], [to, 0.04, z1 - 6.4], { color: '#8d93a8' });
      m.box(to - 0.1, 0, z1 - 6.7, to + DOOR.width + 0.1, DOOR.height, z1 - 6.4, { color: '#ffdf9a', kind: GLASS, glow: 0.02 });
      m.box(to + 0.4, 0, z1 - 6.4, to + 1.8, 1, z1 - 5.7, { color: '#c93a2b' });
      m.box(to + 2, 0, z1 - 6.4, to + 2.8, 1.9, z1 - 5.9, { color: '#2b50f2' });
      for (let i = 0; i < 3; i++) m.wheel(to + 0.75 + i * 0.75, 2.4, z1 - 6.3, 0.34, 0.2, { color: DARK });
      wallLamp(m, to + DOOR.width / 2, 4.25, z1);
    }
  }
  m.box(x - 0.2, top, z - 0.2, x1 + 0.2, top + 0.3, z1 + 0.2, trim, trim, true);
  m.box(x + 0.1, top + 0.3, z + 0.1, x1 - 0.1, top + 0.75, z1 - 0.1, brick, { color: '#9ea0b2' });
  m.box(x + 0.4, top + 0.7, z + 0.4, x1 - 0.4, top + 0.79, z1 - 0.4, { color: '#a8a7b8' });
  for (let i = 0; i < 2; i++) {
    m.box(x + 1.5 + i * 2.4, top + 0.75, z + 1.6, x + 3.1 + i * 2.4, top + 1.9, z + 2.9, { color: '#dfe4ee' });
    m.tube(x + 2.3 + i * 2.4, z + 2.25, top + 1.9, top + 1.98, 0.46, 0.46, { color: DARK });
  }
  // Skylights, and the frame that holds the sign.
  for (let i = 0; i < 3; i++) m.box(x + 7.4 + i * 1.9, top + 0.75, z + 1.6, x + 8.8 + i * 1.9, top + 1.05, z + 4.6, { color: GLASS_DAY, kind: GLASS, glow: 0.1 });
  for (const at of [2.4, 7, 11.6]) m.box(x + at - 0.09, top + 0.7, z1 - 1.1, x + at + 0.09, top + 1.6, z1 - 0.92, { color: DARK });
}
