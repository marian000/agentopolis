import { describe, expect, it } from 'vitest';
import { checkMap, type Building, type CityMap } from './city';
import { expectedScore, meetsGoal, scoreOfRun, simulate } from './simulation';

const requests: Building = { id: 'in', kind: 'requests' };
const client: Building = { id: 'out', kind: 'client' };
const small: Building = { id: 's', kind: 'small-model' };
const large: Building = { id: 'l', kind: 'large-model' };
const prompt: Building = { id: 'p', kind: 'system-prompt' };
const easy = { easy: 1, hard: 0 };
const road = (from: string, to: string) => ({ from, to });

describe('checkMap', () => {
  it('needs customer requests and a client', () => {
    expect(checkMap({ buildings: [], roads: [] })).toEqual([
      { type: 'needs-one', kind: 'requests' },
      { type: 'needs-one', kind: 'client' },
    ]);
  });

  it('finds roads to nowhere, repeated roads and repeated ids', () => {
    const map = {
      buildings: [requests, client, small, small],
      roads: [road('in', 'x'), road('in', 'out'), road('in', 'out')],
    };
    expect(checkMap(map).map((problem) => problem.type)).toEqual([
      'duplicate-id',
      'unknown-building',
      'duplicate-road',
    ]);
  });

  it('finds loops, and does not run them', () => {
    const map = {
      buildings: [requests, client, small, large],
      roads: [road('in', 's'), road('s', 'l'), road('l', 's'), road('l', 'out')],
    };
    expect(checkMap(map)).toEqual([{ type: 'loop' }]);
    expect(() => simulate(map, [], 1)).toThrow('cannot run');
    expect(() => expectedScore(map, easy)).toThrow('cannot run');
  });

  it('wants a router to have two models to choose from', () => {
    const router: Building = { id: 'r', kind: 'router' };
    const buildings = [requests, client, small, large, router];
    const roads = [road('in', 'r'), road('r', 's'), road('s', 'out'), road('l', 'out')];
    expect(checkMap({ buildings, roads })).toEqual([{ type: 'router-needs-two-models', id: 'r' }]);
    expect(checkMap({ buildings, roads: [...roads, road('r', 'l')] })).toEqual([]);
  });

  it('does not mistake two paths that meet again for a loop', () => {
    const map = {
      buildings: [requests, client, small, large],
      roads: [road('in', 's'), road('in', 'l'), road('s', 'out'), road('l', 'out')],
    };
    expect(checkMap(map)).toEqual([]);
  });
});

describe('unusual maps', () => {
  const run = (map: CityMap) => simulate(map, [{ id: 0, kind: 'easy' }], 1);

  it('loses requests at a dead end, but still charges for the answer', () => {
    const map = { buildings: [requests, client, small], roads: [road('in', 's')] };
    expect(run(map).at(-1)).toMatchObject({ type: 'lost', reason: 'dead-end', buildingId: 's' });
    expect(scoreOfRun(run(map), 1)).toEqual({ accuracy: 0, cost: 1 });
    expect(expectedScore(map, easy)).toEqual({ accuracy: 0, cost: 1 });
  });

  it('loses requests that reach the client without an answer', () => {
    const map = { buildings: [requests, client], roads: [road('in', 'out')] };
    expect(run(map).at(-1)).toMatchObject({ type: 'lost', reason: 'no-answer' });
    expect(expectedScore(map, easy)).toEqual({ accuracy: 0, cost: 0 });
  });

  it('gets no help from a system prompt placed after the model', () => {
    const map = {
      buildings: [requests, client, small, prompt],
      roads: [road('in', 's'), road('s', 'p'), road('p', 'out')],
    };
    expect(expectedScore(map, easy).accuracy).toBeCloseTo(0.67, 10);
  });

  it('pays for both models in a row, and keeps the last answer', () => {
    const map = {
      buildings: [requests, client, small, large],
      roads: [road('in', 's'), road('s', 'l'), road('l', 'out')],
    };
    const score = expectedScore(map, easy);
    expect(score.accuracy).toBeCloseTo(0.87, 10);
    expect(score.cost).toBe(11);
  });

  it('scores zero for zero requests', () => {
    const map = { buildings: [requests, client], roads: [] };
    expect(expectedScore(map, { easy: 0, hard: 0 })).toEqual({ accuracy: 0, cost: 0 });
  });
});

it('meetsGoal accepts a score exactly on the line', () => {
  const goal = { minAccuracy: 0.75, maxCost: 400 };
  expect(meetsGoal({ accuracy: 0.75, cost: 400 }, goal)).toBe(true);
  expect(meetsGoal({ accuracy: 0.749, cost: 400 }, goal)).toBe(false);
  expect(meetsGoal({ accuracy: 0.75, cost: 401 }, goal)).toBe(false);
});
