import { routeRoads } from '../map/roads';
import { checkMap, type Building, type BuildingKind, type Road } from '../sim/city';

export interface Tile {
  readonly x: number;
  readonly y: number;
}

export interface Grid {
  readonly width: number;
  readonly height: number;
}

export interface PlacedBuilding extends Building {
  readonly tile: Tile;
}

/** What the player built. It is also a valid `CityMap`, so the simulation can read it as it is. */
export interface CityDesign {
  readonly buildings: readonly PlacedBuilding[];
  readonly roads: readonly Road[];
}

export type Refusal =
  | 'tile-taken'
  | 'no-free-path'
  | 'road-into-requests'
  | 'road-from-client'
  | 'makes-loop';

export type Change = { readonly design: CityDesign } | { readonly refused: Refusal };

export const sameTile = (a: Tile, b: Tile) => a.x === b.x && a.y === b.y;

const inGrid = ({ x, y }: Tile, grid: Grid) => x >= 0 && y >= 0 && x < grid.width && y < grid.height;

/** A change only counts if every road still finds a way across the map. */
function ifRoadsFit(design: CityDesign, grid: Grid): Change {
  return routeRoads(design, grid) ? { design } : { refused: 'no-free-path' };
}

export function placeBuilding(design: CityDesign, kind: BuildingKind, tile: Tile, grid: Grid): Change {
  if (!inGrid(tile, grid) || design.buildings.some((b) => sameTile(b.tile, tile))) {
    return { refused: 'tile-taken' };
  }
  let id: string = kind;
  for (let n = 2; design.buildings.some((b) => b.id === id); n++) id = `${kind}-${n}`;
  return ifRoadsFit({ ...design, buildings: [...design.buildings, { id, kind, tile }] }, grid);
}

export function moveBuilding(design: CityDesign, id: string, tile: Tile, grid: Grid): Change {
  if (!inGrid(tile, grid) || design.buildings.some((b) => b.id !== id && sameTile(b.tile, tile))) {
    return { refused: 'tile-taken' };
  }
  const buildings = design.buildings.map((b) => (b.id === id ? { ...b, tile } : b));
  return ifRoadsFit({ ...design, buildings }, grid);
}

export function removeBuilding(design: CityDesign, id: string): CityDesign {
  return {
    buildings: design.buildings.filter((b) => b.id !== id),
    roads: design.roads.filter((road) => road.from !== id && road.to !== id),
  };
}

export const hasRoad = (design: CityDesign, from: string, to: string) =>
  design.roads.some((road) => road.from === from && road.to === to);

/** Builds the road, or removes it if it is already there. */
export function toggleRoad(design: CityDesign, from: string, to: string, grid: Grid): Change {
  if (hasRoad(design, from, to)) {
    return {
      design: { ...design, roads: design.roads.filter((r) => r.from !== from || r.to !== to) },
    };
  }
  const kindOf = (id: string) => design.buildings.find((b) => b.id === id)?.kind;
  if (kindOf(from) === 'client') return { refused: 'road-from-client' };
  if (kindOf(to) === 'requests') return { refused: 'road-into-requests' };

  const next = { ...design, roads: [...design.roads, { from, to }] };
  if (checkMap(next).some((problem) => problem.type === 'loop')) return { refused: 'makes-loop' };
  return ifRoadsFit(next, grid);
}

/** The free tile furthest from other buildings, so there is room for roads around it. */
export function suggestTile(design: CityDesign, grid: Grid): Tile | undefined {
  let best: { tile: Tile; room: number } | undefined;
  for (let y = 0; y < grid.height; y++) {
    for (let x = 0; x < grid.width; x++) {
      const distances = design.buildings.map((b) => Math.abs(b.tile.x - x) + Math.abs(b.tile.y - y));
      if (distances.includes(0)) continue;
      const edge = x === 0 || y === 0 || x === grid.width - 1 || y === grid.height - 1;
      const room = Math.min(4, ...distances) - (edge ? 1.5 : 0);
      if (!best || room > best.room) best = { tile: { x, y }, room };
    }
  }
  return best?.tile;
}
