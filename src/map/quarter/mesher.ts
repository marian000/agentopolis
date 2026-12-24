import { BufferAttribute, BufferGeometry, Color } from 'three';

/** What a surface is made of. The material draws the pattern, see `material.ts`. */
export const PLAIN = 0;
export const BRICK = 1;
export const TILES = 2;
export const PLANKS = 3;
export const PAVING = 4;
/** Windows. `glow` says how early in the evening the light goes on: 0 is first, 1 is never. */
export const GLASS = 5;
/** Lamps and headlights: they shine at night. */
export const LAMP = 6;
/** Things that move, or must not get darker near the ground. */
export const CLEAN = 7;
export const LEAVES = 8;
export type Kind = typeof PLAIN | typeof BRICK | typeof TILES | typeof PLANKS | typeof PAVING | typeof GLASS | typeof LAMP | typeof CLEAN | typeof LEAVES;

export type Vec = readonly [x: number, y: number, z: number];
export interface Paint {
  readonly color: string;
  readonly kind?: Kind;
  readonly glow?: number;
}

const colors = new Map<string, Color>();
const colorOf = (name: string) => {
  let color = colors.get(name);
  if (!color) colors.set(name, (color = new Color(name)));
  return color;
};

/** Collects flat faces with their colours into one shape, so a whole street is one drawing call. */
export class Mesher {
  /** Where lamps hang, so the view can add a glow around them. */
  readonly lamps: Vec[] = [];
  readonly #position: number[] = [];
  readonly #normal: number[] = [];
  readonly #color: number[] = [];
  readonly #kind: number[] = [];
  readonly #glow: number[] = [];

  /** Three corners, counterclockwise as seen from outside. */
  triangle(a: Vec, b: Vec, c: Vec, { color, kind = PLAIN, glow = 0 }: Paint, normals?: readonly [Vec, Vec, Vec]): void {
    const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx] as const;
    const size = Math.hypot(...n) || 1;
    const flat: Vec = [n[0] / size, n[1] / size, n[2] / size];
    const { r, g, b: blue } = colorOf(color);
    [a, b, c].forEach((point, i) => {
      this.#position.push(...point);
      this.#normal.push(...(normals?.[i] ?? flat));
      this.#color.push(r, g, blue);
      this.#kind.push(kind);
      this.#glow.push(glow);
    });
  }

  quad(a: Vec, b: Vec, c: Vec, d: Vec, paint: Paint): void {
    this.triangle(a, b, c, paint);
    this.triangle(a, c, d, paint);
  }

  /** From one corner to the opposite one. The bottom is never seen, so it is left out unless asked for. */
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, paint: Paint, top: Paint = paint, bottom = false): void {
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], paint);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], paint);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], paint);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], paint);
    this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], top);
    if (bottom) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], paint);
  }

  /** A roof with its ridge from west to east. */
  gable(x0: number, x1: number, z0: number, z1: number, y: number, rise: number, over: number, roof: Paint, wall: Paint): void {
    const middle = (z0 + z1) / 2;
    const drop = (rise * over) / ((z1 - z0) / 2);
    const [w, e, n, s] = [x0 - over, x1 + over, z0 - over, z1 + over];
    const thick = 0.28;
    for (const x of [x0, x1]) {
      const face: [Vec, Vec, Vec] = [[x, y, z0], [x, y, z1], [x, y + rise, middle]];
      if (x === x0) this.triangle(face[0], face[1], face[2], wall);
      else this.triangle(face[1], face[0], face[2], wall);
    }
    const t = y + rise + thick;
    const b = y - drop + thick;
    this.quad([w, b, s], [e, b, s], [e, t, middle], [w, t, middle], roof);
    this.quad([e, b, n], [w, b, n], [w, t, middle], [e, t, middle], roof);
    const edge = { ...roof, kind: PLAIN } as const;
    this.quad([w, b - thick, s], [e, b - thick, s], [e, b, s], [w, b, s], edge);
    this.quad([e, b - thick, n], [w, b - thick, n], [w, b, n], [e, b, n], edge);
    this.quad([e, b - thick, s], [e, t - thick, middle], [e, t, middle], [e, b, s], edge);
    this.quad([e, t - thick, middle], [e, b - thick, n], [e, b, n], [e, t, middle], edge);
    this.quad([w, t - thick, middle], [w, b - thick, s], [w, b, s], [w, t, middle], edge);
    this.quad([w, b - thick, n], [w, t - thick, middle], [w, t, middle], [w, b, n], edge);
    this.box(w, t - 0.1, middle - 0.16, e, t + 0.12, middle + 0.16, edge);
  }

  /** A block whose top is smaller than its bottom. */
  taper(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, inset: number, paint: Paint, top: Paint = paint): void {
    const i = inset;
    this.quad([x0, y0, z1], [x1, y0, z1], [x1 - i, y1, z1 - i], [x0 + i, y1, z1 - i], paint);
    this.quad([x1, y0, z0], [x0, y0, z0], [x0 + i, y1, z0 + i], [x1 - i, y1, z0 + i], paint);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1 - i, y1, z0 + i], [x1 - i, y1, z1 - i], paint);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0 + i, y1, z1 - i], [x0 + i, y1, z0 + i], paint);
    this.quad([x0 + i, y1, z1 - i], [x1 - i, y1, z1 - i], [x1 - i, y1, z0 + i], [x0 + i, y1, z0 + i], top);
  }

  /** Upright, round, with a radius at the bottom and one at the top. */
  tube(x: number, z: number, y0: number, y1: number, r0: number, r1: number, paint: Paint, sides = 10): void {
    const at = (i: number, r: number, y: number): Vec => [x + Math.cos((i / sides) * Math.PI * 2) * r, y, z + Math.sin((i / sides) * Math.PI * 2) * r];
    const out = (i: number): Vec => [Math.cos((i / sides) * Math.PI * 2), 0, Math.sin((i / sides) * Math.PI * 2)];
    for (let i = 0; i < sides; i++) {
      this.triangle(at(i + 1, r0, y0), at(i, r0, y0), at(i, r1, y1), paint, [out(i + 1), out(i), out(i)]);
      this.triangle(at(i + 1, r0, y0), at(i, r1, y1), at(i + 1, r1, y1), paint, [out(i + 1), out(i), out(i + 1)]);
      this.triangle(at(i + 1, r1, y1), at(i, r1, y1), [x, y1, z], paint);
    }
  }

  /** A ball, or an egg when the two sizes differ. */
  ball(x: number, y: number, z: number, wide: number, tall: number, paint: Paint, sides = 10, rows = 6): void {
    const dir = (i: number, j: number): Vec => {
      const [a, b] = [(i / sides) * Math.PI * 2, (j / rows) * Math.PI];
      return [Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b)];
    };
    const at = (d: Vec): Vec => [x + d[0] * wide, y + d[1] * tall, z + d[2] * wide];
    for (let j = 0; j < rows; j++) for (let i = 0; i < sides; i++) {
      const [a, b, c, d] = [dir(i, j), dir(i + 1, j), dir(i + 1, j + 1), dir(i, j + 1)];
      if (j > 0) this.triangle(at(a), at(b), at(c), paint, [a, b, c]);
      if (j < rows - 1) this.triangle(at(a), at(c), at(d), paint, [a, c, d]);
    }
  }

  /** An upright wheel. `side` says if its axis goes along x or z. */
  wheel(x: number, y: number, z: number, radius: number, wide: number, paint: Paint, side: 'x' | 'z' = 'z', sides = 12): void {
    const at = (i: number, r: number, off: number): Vec => {
      const [a, b] = [Math.cos((i / sides) * Math.PI * 2) * r, Math.sin((i / sides) * Math.PI * 2) * r];
      return side === 'z' ? [x + a, y + b, z + off] : [x + off, y + b, z - a];
    };
    const h = wide / 2;
    for (let i = 0; i < sides; i++) {
      this.triangle(at(0, 0, h), at(i, radius, h), at(i + 1, radius, h), paint);
      this.triangle(at(0, 0, -h), at(i + 1, radius, -h), at(i, radius, -h), paint);
      this.quad(at(i, radius, -h), at(i + 1, radius, -h), at(i + 1, radius, h), at(i, radius, h), paint);
    }
  }

  build(): BufferGeometry {
    const geometry = new BufferGeometry();
    for (const [name, values, size] of [['position', this.#position, 3], ['normal', this.#normal, 3], ['color', this.#color, 3], ['kind', this.#kind, 1], ['glow', this.#glow, 1]] as const) {
      geometry.setAttribute(name, new BufferAttribute(new Float32Array(values), size));
    }
    return geometry;
  }
}
