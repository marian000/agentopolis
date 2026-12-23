import type { Grid, Tile } from '../game/city-design';

/** Half the size of a tile on screen, before scaling. */
const HALF_WIDTH = 64;
const HALF_HEIGHT = 32;
/** Room above the island for tall buildings and their labels, and below for its edge. */
const ABOVE = 130;
const BELOW = 74;
const SIDES = 24;

export interface Point {
  readonly x: number;
  readonly y: number;
}

/** Isometric projection. Tile centres are whole numbers; z is height in pixels. */
export const project = (x: number, y: number, z = 0): Point => ({
  x: (x - y) * HALF_WIDTH,
  y: (x + y) * HALF_HEIGHT - z,
});

export interface View {
  readonly scale: number;
  readonly left: number;
  readonly top: number;
}

/** Fits the whole island into the given space, centred. */
export function fitView(width: number, height: number, grid: Grid): View {
  const worldWidth = (grid.width + grid.height) * HALF_WIDTH + SIDES * 2;
  const worldHeight = (grid.width + grid.height) * HALF_HEIGHT + ABOVE + BELOW;
  const scale = Math.max(0.1, Math.min(width / worldWidth, height / worldHeight));
  const west = project(-0.5, grid.height - 0.5).x - SIDES;
  const north = project(-0.5, -0.5).y - ABOVE;
  return {
    scale,
    left: (width - worldWidth * scale) / 2 - west * scale,
    top: (height - worldHeight * scale) / 2 - north * scale,
  };
}

export function toScreen(view: View, tile: Tile, z = 0): Point {
  const { x, y } = project(tile.x, tile.y, z);
  return { x: view.left + x * view.scale, y: view.top + y * view.scale };
}

/** The tile under a point of the screen. It may lie outside the grid. */
export function toTile(view: View, point: Point): Tile {
  const x = (point.x - view.left) / view.scale / HALF_WIDTH;
  const y = (point.y - view.top) / view.scale / HALF_HEIGHT;
  // Adding 0 turns -0 into 0.
  return { x: Math.round((y + x) / 2) + 0, y: Math.round((y - x) / 2) + 0 };
}
