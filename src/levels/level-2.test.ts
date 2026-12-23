import { describe, expect, it } from 'vitest';
import type { BuildingKind, CityMap, Road } from '../sim/city';
import { checkMap } from '../sim/city';
import { createRequests, expectedScore, meetsGoal, scoreOfRun, simulate } from '../sim/simulation';
import { level2 } from './level-2';

/** Roads are written as chains, such as "requests > router > small-model > client". */
function city(...chains: string[]): CityMap {
  const roads = new Map<string, { from: string; to: string }>();
  const ids = new Set<string>();
  for (const chain of chains) {
    const stops = chain.split(' > ');
    stops.forEach((id, index) => {
      ids.add(id);
      const to = stops[index + 1];
      if (to) roads.set(`${id} > ${to}`, { from: id, to });
    });
  }
  // "small-model#2" is a second small model.
  const buildings = [...ids].map((id) => ({ id, kind: id.split('#')[0] as BuildingKind }));
  return { buildings, roads: [...roads.values()] };
}

const smallOnly = city('requests > system-prompt > small-model > client');
const largeOnly = city('requests > system-prompt > large-model > client');
const routed = city(
  'requests > system-prompt > router > small-model > client',
  'router > large-model > client',
);
const routedWithoutPrompt = city(
  'requests > router > small-model > client',
  'router > large-model > client',
);
const randomSplit = city(
  'requests > system-prompt > small-model > client',
  'system-prompt > large-model > client',
);

describe('level 2: expected results from the plan', () => {
  it.each([
    ['small model only', smallOnly, 0.698, 100, false],
    ['large model only', largeOnly, 0.898, 1000, false],
    ['router', routed, 0.758, 370, true],
    ['router without a system prompt', routedWithoutPrompt, 0.658, 370, false],
    ['both models without a router', randomSplit, 0.798, 550, false],
  ])('%s', (_name, map, accuracy, cost, passes) => {
    const score = expectedScore(map, level2.requests);
    expect(checkMap(map, level2.limits)).toEqual([]);
    expect(score.accuracy).toBeCloseTo(accuracy, 10);
    expect(score.cost).toBeCloseTo(cost, 10);
    expect(meetsGoal(score, level2.goal)).toBe(passes);
  });

  it('allows one small model, because two would pass without a router', () => {
    const twoSmall = city(
      'requests > system-prompt > small-model > client',
      'system-prompt > small-model#2 > client',
      'system-prompt > large-model > client',
    );
    expect(meetsGoal(expectedScore(twoSmall, level2.requests), level2.goal)).toBe(true);
    expect(checkMap(twoSmall, level2.limits)).toEqual([
      { type: 'too-many', kind: 'small-model', limit: 1 },
    ]);
  });
});

/** Every loop-free set of roads between one building of each kind. */
function* everyMap(): Generator<CityMap> {
  const middle: BuildingKind[] = ['system-prompt', 'router', 'small-model', 'large-model'];
  const buildings = (['requests', ...middle, 'client'] as const).map((kind) => ({ id: kind, kind }));
  const orders = middle.flatMap((a) =>
    middle.flatMap((b) =>
      middle.flatMap((c) =>
        middle.flatMap((d) => (new Set([a, b, c, d]).size === 4 ? [[a, b, c, d]] : [])),
      ),
    ),
  );
  const seen = new Set<string>();
  for (const order of orders) {
    // Roads only lead forward in this order, so there can be no loop.
    const stops = ['requests', ...order, 'client'];
    const forward: Road[] = stops.flatMap((from, i) => stops.slice(i + 1).map((to) => ({ from, to })));
    for (let mask = 0; mask < 1 << forward.length; mask++) {
      const roads = forward.filter((_, i) => mask & (1 << i));
      const key = roads.map((r) => `${r.from}>${r.to}`).sort().join();
      if (seen.has(key)) continue;
      seen.add(key);
      yield { buildings, roads };
    }
  }
}

it('level 2 can only be passed with a system prompt and a router that sorts', { timeout: 60_000 }, () => {
  let passing = 0;
  for (const map of everyMap()) {
    if (checkMap(map, level2.limits).length > 0) continue;
    const score = expectedScore(map, level2.requests);
    if (!meetsGoal(score, level2.goal)) continue;
    passing++;
    expect(score.accuracy).toBeCloseTo(0.758, 10);
    expect(score.cost).toBeCloseTo(370, 10);
    for (const road of routed.roads) expect(map.roads).toContainEqual(road);
  }
  expect(passing).toBeGreaterThan(0);
});

describe('level 2: single runs', () => {
  const requests = createRequests(level2.requests, 1);

  it('creates the requested mix', () => {
    expect(requests.filter((r) => r.kind === 'easy')).toHaveLength(70);
    expect(requests.filter((r) => r.kind === 'hard')).toHaveLength(30);
  });

  it('gives the same events for the same seed, and others for another seed', () => {
    expect(simulate(routed, requests, 5)).toEqual(simulate(routed, requests, 5));
    expect(simulate(routed, requests, 5)).not.toEqual(simulate(routed, requests, 6));
    expect(createRequests(level2.requests, 1)).toEqual(requests);
  });

  it.each([
    ['router', routed],
    ['random split', randomSplit],
  ])('averages out to the expected score: %s', (_name, map) => {
    const runs = 2000;
    const mean = { accuracy: 0, cost: 0 };
    for (let seed = 0; seed < runs; seed++) {
      const score = scoreOfRun(simulate(map, requests, seed), requests.length);
      mean.accuracy += score.accuracy / runs;
      mean.cost += score.cost / runs;
    }
    const expected = expectedScore(map, level2.requests);
    expect(Math.abs(mean.accuracy - expected.accuracy)).toBeLessThan(0.005);
    expect(Math.abs(mean.cost - expected.cost)).toBeLessThan(5);
  });

  it('sends easy requests to the small model and hard ones to the large model', () => {
    const kinds = new Map(requests.map((r) => [r.id, r.kind]));
    for (const event of simulate(routed, requests, 3)) {
      if (event.type !== 'answered') continue;
      const wanted = kinds.get(event.requestId) === 'easy' ? 'small-model' : 'large-model';
      expect(event.buildingId).toBe(wanted);
    }
  });
});
