import { Graphics, GraphicsContext } from 'pixi.js';
import type { BuildingKind } from '../sim/city';
import type { RequestKind } from '../sim/quality';
import { project } from './view';

interface BoxColors {
  readonly top: string;
  readonly left: string;
  readonly right: string;
  readonly windows?: string;
}

/** Corners as [x, y, z], in tiles and pixels. */
type Corner = readonly [number, number, number?];

export const face = (corners: readonly Corner[]) => corners.map(([x, y, z]) => project(x, y, z));

/** Draws an upright box. Only the three sides the player can see. */
function box(
  g: Graphics | GraphicsContext,
  [x0, y0, x1, y1]: readonly [number, number, number, number],
  height: number,
  colors: BoxColors,
  base = 0,
  rows = 1,
): void {
  const top = base + height;
  g.poly(face([[x0, y1, base], [x1, y1, base], [x1, y1, top], [x0, y1, top]])).fill(colors.left);
  g.poly(face([[x1, y0, base], [x1, y1, base], [x1, y1, top], [x1, y0, top]])).fill(colors.right);
  g.poly(face([[x0, y0, top], [x1, y0, top], [x1, y1, top], [x0, y1, top]])).fill(colors.top);
  if (!colors.windows) return;

  const windows = (from: number, to: number, corner: (at: number, z: number) => Corner) => {
    const count = Math.max(1, Math.round((to - from) / 0.24));
    for (let row = 0; row < rows; row++) {
      const low = base + (height * (row + 0.28)) / rows;
      const high = base + (height * (row + 0.74)) / rows;
      for (let i = 0; i < count; i++) {
        const a = from + ((to - from) * (i + 0.2)) / count;
        const b = from + ((to - from) * (i + 0.8)) / count;
        g.poly(face([corner(a, low), corner(b, low), corner(b, high), corner(a, high)])).fill(colors.windows!);
      }
    }
  };
  windows(x0, x1, (x, z) => [x, y1, z]);
  windows(y0, y1, (y, z) => [x1, y, z]);
}

const white: BoxColors = { top: '#FFFFFF', left: '#F1F3FF', right: '#C9CFEE' };

const draw: Readonly<Record<BuildingKind, (g: Graphics) => void>> = {
  requests(g) {
    box(g, [-0.34, -0.34, 0.34, 0.34], 14, { top: '#3A4380', left: '#2A3266', right: '#1B214B' });
    box(g, [-0.22, -0.22, 0.22, 0.22], 38, { top: '#FFE48A', left: '#FFD02E', right: '#E0A800' }, 14);
    // An envelope on each side.
    for (const side of [
      (a: number, z: number): Corner => [a, 0.22, z],
      (a: number, z: number): Corner => [0.22, -a, z],
    ]) {
      g.poly(face([side(-0.14, 22), side(0.14, 22), side(0.14, 44), side(-0.14, 44)])).fill('#FFFFFF');
      const [a, b, c] = face([side(-0.14, 44), side(0, 32), side(0.14, 44)]);
      g.moveTo(a!.x, a!.y).lineTo(b!.x, b!.y).lineTo(c!.x, c!.y).stroke({ width: 2.5, color: '#12163A' });
    }
  },
  client(g) {
    box(g, [-0.46, -0.42, 0.46, 0.42], 50, { top: '#FFFFFF', left: '#EDF0FF', right: '#C3CAEE' });
    for (const x of [-0.38, 0.05]) {
      const door = (low: number, high: number) =>
        face([[x, 0.42, low], [x + 0.34, 0.42, low], [x + 0.34, 0.42, high], [x, 0.42, high]]);
      g.poly(door(0, 34)).fill('#12163A');
      g.poly(door(24, 34)).fill('#5C6BB5');
    }
    g.poly(face([[-0.46, 0.42, 39], [0.46, 0.42, 39], [0.46, 0.42, 46], [-0.46, 0.42, 46]])).fill('#FF5D47');
    box(g, [-0.26, -0.13, 0.26, 0.13], 9, { top: '#62D0FF', left: '#2BB0EE', right: '#1682B8' }, 54);
    box(g, [-0.15, -0.11, 0.13, 0.11], 8, { top: '#62D0FF', left: '#DDF3FF', right: '#A9DDF5' }, 63);
  },
  'small-model'(g) {
    box(g, [-0.44, -0.34, 0.44, 0.34], 36, {
      top: '#FFE48A', left: '#FFD02E', right: '#E0A800', windows: '#FFF8DC',
    });
    box(g, [-0.32, -0.22, -0.08, 0.02], 28, white, 36);
  },
  'large-model'(g) {
    box(g, [-0.46, -0.4, 0.46, 0.4], 58, {
      top: '#FF9A8A', left: '#FF5D47', right: '#C93A2B', windows: '#FFE3DD',
    }, 0, 2);
    box(g, [-0.36, -0.28, 0.08, 0.2], 30, {
      top: '#FFB3A6', left: '#FF7A66', right: '#D9493A', windows: '#FFE3DD',
    }, 58);
    box(g, [0.2, -0.2, 0.36, -0.04], 44, white, 58);
  },
  router(g) {
    box(g, [-0.3, -0.3, 0.3, 0.3], 52, {
      top: '#7C96FF', left: '#4B6BFF', right: '#2A44C9', windows: '#E4EAFF',
    }, 0, 2);
    box(g, [-0.38, -0.38, 0.38, 0.38], 12, white, 52);
    box(g, [-0.05, -0.05, 0.05, 0.05], 20, { top: '#FF9A8A', left: '#FF5D47', right: '#C93A2B' }, 64);
  },
  'system-prompt'(g) {
    box(g, [-0.42, -0.36, 0.42, 0.36], 30, {
      top: '#D9C2FF', left: '#A97BFF', right: '#7A4BD6', windows: '#F4ECFF',
    });
    g.poly(face([[-0.3, -0.24, 32], [0.3, -0.24, 32], [0.3, 0.24, 32], [-0.3, 0.24, 32]])).fill('#FFFFFF');
    for (const [y, end] of [[-0.12, 0.2], [0, 0.2], [0.12, 0.02]] as const) {
      const [a, b] = face([[-0.2, y, 32], [end, y, 32]]);
      g.moveTo(a!.x, a!.y).lineTo(b!.x, b!.y).stroke({ width: 3, color: '#7A4BD6' });
    }
  },
};

/** Height of each building, for its label and for clicks. */
export const buildingHeight: Readonly<Record<BuildingKind, number>> = {
  requests: 52,
  client: 71,
  'small-model': 64,
  'large-model': 102,
  router: 84,
  'system-prompt': 32,
};

export function createBuilding(kind: BuildingKind): Graphics {
  const g = new Graphics();
  g.poly(face([[-0.3, -0.4], [0.72, -0.4], [0.72, 0.44], [-0.3, 0.44]])).fill({ color: '#0F5B4A', alpha: 0.2 });
  draw[kind](g);
  return g;
}

export function createTree(): Graphics {
  return new Graphics()
    .ellipse(7, 2, 14, 6).fill({ color: '#0F5B4A', alpha: 0.22 })
    .rect(-2, -14, 4, 14).fill('#7A4B2E')
    .circle(0, -21, 13).fill('#1E9E6A')
    .circle(-4, -25, 8).fill('#46C487');
}

const truckColors: Readonly<Record<RequestKind, BoxColors>> = {
  easy: { top: '#FFE48A', left: '#FFD02E', right: '#D9A300' },
  hard: { top: '#FF9A8A', left: '#FF5D47', right: '#C93A2B' },
};

const truckContexts = new Map<string, GraphicsContext>();

/** A truck facing one of the four directions. Drawings are shared between trucks. */
export function truckContext(kind: RequestKind, dx: number, dy: number): GraphicsContext {
  const key = `${kind} ${dx} ${dy}`;
  let context = truckContexts.get(key);
  if (!context) {
    context = new GraphicsContext();
    const long = 0.19;
    const wide = 0.115;
    const [x, y] = dx !== 0 ? [long, wide] : [wide, long];
    context.poly(face([[-x, -y], [x + 0.07, -y], [x + 0.07, y], [-x, y]])).fill({ color: '#12163A', alpha: 0.3 });
    box(context, [-x, -y, x, y], 19, truckColors[kind], 4);
    // The windscreen shows only when the truck drives towards the player.
    if (dx > 0) {
      context.poly(face([[x, -y * 0.7, 12], [x, y * 0.7, 12], [x, y * 0.7, 20], [x, -y * 0.7, 20]])).fill('#DDF3FF');
    }
    if (dy > 0) {
      context.poly(face([[-x * 0.7, y, 12], [x * 0.7, y, 12], [x * 0.7, y, 20], [-x * 0.7, y, 20]])).fill('#DDF3FF');
    }
    truckContexts.set(key, context);
  }
  return context;
}
