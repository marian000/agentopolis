import { describe, expect, it } from 'vitest';
import { level2 } from '../levels/level-2';
import { buildTrips, progressAt, runLength, truckAt } from '../map/timeline';
import { roadKey, routeRoads } from '../map/roads';
import { createRequests, scoreOfRun, simulate } from '../sim/simulation';
import type { BuildingKind } from '../sim/city';
import { cityAsCode } from './city-as-code';
import {
  moveBuilding,
  placeBuilding,
  removeBuilding,
  suggestTile,
  toggleRoad,
  type Change,
  type CityDesign,
} from './city-design';
import { advise } from './hints';
import { emptyCity } from './store';

const { grid } = level2;
const done = (change: Change): CityDesign => {
  if ('refused' in change) throw new Error(change.refused);
  return change.design;
};
/** Builds the way a player would: suggested spots, then roads. */
function build(kinds: BuildingKind[], ...chains: string[]): CityDesign {
  let design = emptyCity;
  for (const kind of kinds) design = done(placeBuilding(design, kind, suggestTile(design, grid)!, grid));
  for (const chain of chains) {
    const stops = chain.split(' > ');
    for (let i = 1; i < stops.length; i++) design = done(toggleRoad(design, stops[i - 1]!, stops[i]!, grid));
  }
  return design;
}
const all: BuildingKind[] = ['system-prompt', 'router', 'small-model', 'large-model'];
const solution = build(
  all,
  'requests > system-prompt > router > small-model > client',
  'router > large-model > client',
);

describe('building a city', () => {
  it('refuses taken tiles and tiles outside the map', () => {
    expect(placeBuilding(emptyCity, 'router', { x: 0, y: 2 }, grid)).toEqual({ refused: 'tile-taken' });
    expect(placeBuilding(emptyCity, 'router', { x: 8, y: 0 }, grid)).toEqual({ refused: 'tile-taken' });
  });

  it('refuses roads that make no sense', () => {
    const design = build(all, 'requests > small-model > large-model');
    expect(toggleRoad(design, 'client', 'small-model', grid)).toEqual({ refused: 'road-from-client' });
    expect(toggleRoad(design, 'small-model', 'requests', grid)).toEqual({ refused: 'road-into-requests' });
    expect(toggleRoad(design, 'large-model', 'small-model', grid)).toEqual({ refused: 'makes-loop' });
    expect(toggleRoad(design, 'router', 'router', grid)).toEqual({ refused: 'makes-loop' });
  });

  it('removes a road when it is asked for twice, and roads of a removed building', () => {
    const design = build(['small-model'], 'requests > small-model > client');
    expect(done(toggleRoad(design, 'requests', 'small-model', grid)).roads).toHaveLength(1);
    expect(removeBuilding(design, 'small-model')).toEqual(emptyCity);
  });

  it('keeps roads on free tiles, next to each other, wherever a building moves', () => {
    for (let y = 0; y < grid.height; y++) {
      for (let x = 0; x < grid.width; x++) {
        const change = moveBuilding(solution, 'router', { x, y }, grid);
        if ('refused' in change) continue;
        const taken = change.design.buildings.map((b) => `${b.tile.x},${b.tile.y}`);
        for (const path of routeRoads(change.design, grid)!.values()) {
          path.slice(1).forEach((tile, i) => {
            expect(Math.abs(tile.x - path[i]!.x) + Math.abs(tile.y - path[i]!.y)).toBe(1);
          });
          for (const tile of path.slice(1, -1)) expect(taken).not.toContain(`${tile.x},${tile.y}`);
        }
      }
    }
  });

  it('refuses a building that would close off a road', () => {
    const corner: CityDesign = {
      buildings: [
        { id: 'requests', kind: 'requests', tile: { x: 0, y: 0 } },
        { id: 'client', kind: 'client', tile: { x: 7, y: 3 } },
        { id: 'router', kind: 'router', tile: { x: 1, y: 0 } },
      ],
      roads: [{ from: 'requests', to: 'client' }],
    };
    expect(placeBuilding(corner, 'small-model', { x: 0, y: 1 }, grid)).toEqual({ refused: 'no-free-path' });
  });
});

describe('advice', () => {
  const hint = (design: CityDesign) => advise(design, level2).hint;

  it('leads from an empty map to a passing one', () => {
    expect(hint(emptyCity)).toContain('nowhere to go');
    expect(hint(build(['small-model']))).toContain('need a road');
    expect(hint(build(['small-model'], 'requests > small-model'))).toContain('stuck at “Small model”');
    expect(hint(build(['small-model'], 'requests > small-model > client'))).toContain('guessing');
    expect(hint(build(all.slice(0, 1).concat('small-model'), 'requests > system-prompt > small-model > client'))).toContain('So close');
    expect(hint(build(['system-prompt', 'large-model'], 'requests > system-prompt > large-model > client'))).toContain('overpay');
    expect(hint(build(['small-model', 'large-model'], 'requests > small-model > client', 'requests > large-model > client'))).toContain('at random');
    expect(advise(solution, level2)).toMatchObject({ passes: true, canRun: true });
  });

  it('explains a router with nothing to choose from', () => {
    const design = build(['router', 'small-model'], 'requests > router > small-model > client');
    expect(advise(design, level2)).toMatchObject({ canRun: false, passes: false });
    expect(hint(design)).toContain('two models');
  });

  it('notices trucks that arrive without an answer', () => {
    const design = build(['small-model'], 'requests > small-model > client', 'requests > client');
    expect(hint(design)).toContain('without an answer');
  });
});

describe('playing a run on the map', () => {
  const requests = createRequests(level2.requests, 9);
  const events = simulate(solution, requests, 9);
  const paths = routeRoads(solution, grid)!;
  const trips = buildTrips(requests, events, paths);

  it('ends with the same numbers as the simulation', () => {
    const { accuracy, cost } = scoreOfRun(events, requests.length);
    expect(progressAt(trips, runLength(trips))).toEqual({
      done: 100,
      correct: Math.round(accuracy * 100),
      lost: 0,
      cost,
    });
    expect(progressAt(trips, 0).done).toBe(0);
  });

  it('never puts opposite directions on the same stretch of road', () => {
    const steps = new Set<string>();
    for (const path of paths.values()) {
      path.slice(1).forEach((tile, i) => steps.add(`${path[i]!.x},${path[i]!.y} ${tile.x},${tile.y}`));
    }
    for (const step of steps) expect(steps.has(step.split(' ').reverse().join(' '))).toBe(false);
  });

  it('takes a comfortable time', () => {
    expect(runLength(trips)).toBeGreaterThan(12);
    expect(runLength(trips)).toBeLessThan(32);
  });

  it('keeps trucks on their roads', () => {
    const tiles = new Set([...paths.values()].flat().map((t) => `${t.x},${t.y}`));
    for (let time = 0; time < runLength(trips); time += 0.37) {
      for (const trip of trips) {
        const at = truckAt(trip, time);
        if (at) expect(tiles.has(`${Math.round(at.x)},${Math.round(at.y)}`)).toBe(true);
      }
    }
  });

  it('has a path for every road', () => {
    expect([...paths.keys()]).toEqual(solution.roads.map(roadKey));
  });
});

describe('the city as code', () => {
  it('shows the router as a choice between two models', () => {
    expect(cityAsCode(solution)).toBe(`async function answer(request) {
  const system = "Answer briefly. Say so if you are not sure.";
  if (isHard(request)) {
    let reply = await llm({
      model: "large",
      system,
      prompt: request,
    });
    return reply;
  } else {
    let reply = await llm({
      model: "small",
      system,
      prompt: request,
    });
    return reply;
  }
}`);
  });

  it('shows random splits, dead ends and empty maps', () => {
    expect(cityAsCode(emptyCity)).toContain('No roads yet');
    const split = build(['small-model'], 'requests > small-model', 'requests > client');
    expect(cityAsCode(split)).toContain('randomInt(2)');
    expect(cityAsCode(split)).toContain('Dead end');
    expect(cityAsCode(split)).toContain('no answer');
  });
});
