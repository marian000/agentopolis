import type { CityDesign, Grid, Tile } from '../game/city-design';
import type { Road } from '../sim/city';

export const roadKey = (road: Road) => `${road.from} > ${road.to}`;

/** The tiles of each road, first and last being the two buildings. */
export type RoadPaths = ReadonlyMap<string, readonly Tile[]>;

const DIRECTIONS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
] as const;
const TURN_COST = 0.4;
/** Makes a new road go around older ones when it can. Crossing is still allowed. */
const SHARED_TILE_COST = 4;
/** Two roads in opposite directions on the same stretch would be impossible to read. */
const AGAINST_TRAFFIC_COST = 8;

/** Finds a path on the grid for every road, or returns null if one has no way through. */
export function routeRoads({ buildings, roads }: CityDesign, grid: Grid): RoadPaths | null {
  const index = ({ x, y }: Tile) => y * grid.width + x;
  const tileOf = new Map(buildings.map((b) => [b.id, b.tile]));
  const taken = new Set(buildings.map((b) => index(b.tile)));
  const used = new Set<number>();
  const usedSteps = new Set<string>();
  const paths = new Map<string, readonly Tile[]>();

  for (const road of roads) {
    const from = tileOf.get(road.from);
    const to = tileOf.get(road.to);
    const path = from && to && findPath(from, to);
    if (!path) return null;
    paths.set(roadKey(road), path);
    for (const tile of path.slice(1, -1)) used.add(index(tile));
    path.slice(1).forEach((tile, i) => usedSteps.add(`${index(path[i]!)}>${index(tile)}`));
  }
  return paths;

  /** Dijkstra over tile and direction, since turning has a cost. The grid is small enough for a plain list. */
  function findPath(from: Tile, to: Tile): Tile[] | null {
    interface Step {
      tile: Tile;
      direction: number;
      cost: number;
      previous?: Step;
    }
    const open: Step[] = [{ tile: from, direction: -1, cost: 0 }];
    const closed = new Set<number>();
    while (open.length > 0) {
      let cheapest = 0;
      for (let i = 1; i < open.length; i++) if (open[i]!.cost < open[cheapest]!.cost) cheapest = i;
      const step = open.splice(cheapest, 1)[0]!;
      if (index(step.tile) === index(to)) {
        const path: Tile[] = [];
        for (let s: Step | undefined = step; s; s = s.previous) path.unshift(s.tile);
        return path;
      }
      const key = index(step.tile) * 5 + step.direction + 1;
      if (closed.has(key)) continue;
      closed.add(key);

      DIRECTIONS.forEach(([dx, dy], direction) => {
        const tile = { x: step.tile.x + dx, y: step.tile.y + dy };
        if (tile.x < 0 || tile.y < 0 || tile.x >= grid.width || tile.y >= grid.height) return;
        const arriving = index(tile) === index(to);
        if (taken.has(index(tile)) && !arriving) return;
        const turn = step.direction !== -1 && step.direction !== direction ? TURN_COST : 0;
        const shared = !arriving && used.has(index(tile)) ? SHARED_TILE_COST : 0;
        const against = usedSteps.has(`${index(tile)}>${index(step.tile)}`) ? AGAINST_TRAFFIC_COST : 0;
        open.push({ tile, direction, cost: step.cost + 1 + turn + shared + against, previous: step });
      });
    }
    return null;
  }
}
