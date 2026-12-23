import { expect, it } from 'vitest';
import { fitView, toScreen, toTile } from './view';

const grid = { width: 8, height: 6 };

it.each([
  [1060, 700],
  [400, 900],
])('finds the tile under every tile centre at %d x %d, all on screen', (width, height) => {
  const view = fitView(width, height, grid);
  for (let x = 0; x < grid.width; x++) {
    for (let y = 0; y < grid.height; y++) {
      const point = toScreen(view, { x, y });
      expect(toTile(view, point)).toEqual({ x, y });
      expect(point.x).toBeGreaterThan(0);
      expect(point.x).toBeLessThan(width);
      expect(point.y).toBeGreaterThan(0);
      expect(point.y).toBeLessThan(height);
    }
  }
});
