import { describe, expect, it } from 'vitest';
import { carAt, CARS, DAY, doorAt, hourAt, ISLAND, MOST_WAITING, PLACES, places, REQUEST, REQUEST_STOPS, requestAt, ROAD, timeAt, waiterAt, waitingAt, walkerAt, WALKERS } from './plan';

const times = Array.from({ length: 600 }, (_, i) => (i * DAY * 3) / 600);
const inside = (x: number, z: number, edge = 0) =>
  PLACES.find((id) => { const p = places[id]; return x > p.x - edge && x < p.x + p.width + edge && z > p.z - edge && z < p.z + p.depth + edge; });

describe('the first quarter', () => {
  it('has buildings that stand on the island, apart from each other and from the road', () => {
    for (const a of PLACES) {
      const p = places[a];
      expect(p.x).toBeGreaterThan(ISLAND.west);
      expect(p.x + p.width).toBeLessThan(ISLAND.east);
      expect(p.z).toBeGreaterThan(ISLAND.north);
      for (const b of PLACES) if (a < b) {
        const q = places[b];
        expect(p.x + p.width <= q.x || q.x + q.width <= p.x || p.z + p.depth <= q.z || q.z + q.depth <= p.z).toBe(true);
      }
    }
  });

  it('keeps walkers and cars out of the houses, and walkers off the road', () => {
    for (const time of times) {
      for (let i = 0; i < WALKERS; i++) {
        const { x, z } = walkerAt(i, time);
        expect(inside(x, z)).toBeUndefined();
        const onRing = Math.max(ROAD.west - x, x - ROAD.east, ROAD.north - z, z - ROAD.south);
        expect(Math.abs(onRing)).toBeGreaterThan(ROAD.half);
      }
      for (let i = 0; i < CARS; i++) {
        const { x, z } = carAt(i, time);
        expect(inside(x, z, 1)).toBeUndefined();
      }
    }
  });

  it('never lets two cars touch', () => {
    for (const time of times) {
      const cars = Array.from({ length: CARS }, (_, i) => carAt(i, time));
      for (const [i, a] of cars.entries()) for (const b of cars.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(2.2);
    }
  });

  it('moves without jumps, also at the corners', () => {
    for (const time of times) {
      const [a, b] = [carAt(3, time), carAt(3, time + 0.05)];
      expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeCloseTo(0.26, 1);
    }
  });

  it('shows the same moment whatever the speed was', () => {
    let slow = 0;
    let fast = 0;
    for (let i = 0; i < 800; i++) slow += 0.125;
    for (let i = 0; i < 200; i++) fast += 0.5;
    expect(slow).toBe(fast);
    expect(walkerAt(4, slow)).toEqual(walkerAt(4, fast));
  });

  it('has a clock that can be set', () => {
    for (let hour = 0; hour < 24; hour += 0.5) expect(hourAt(timeAt(hour, DAY * 2 + 5))).toBeCloseTo(hour);
  });

  it('has a line at Nora’s that grows and goes away', () => {
    expect(waitingAt(7)).toBe(0);
    expect(waitingAt(9.7)).toBe(MOST_WAITING);
    expect(waitingAt(13)).toBe(0);
    expect(waitingAt(17.8)).toBeGreaterThan(5);
    expect(waitingAt(22)).toBe(0);
    for (let i = 0; i < MOST_WAITING; i++) expect(inside(waiterAt(i, 0).x, waiterAt(i, 0).z)).toBeUndefined();
  });

  it('closes the garage at night', () => {
    for (const door of [0, 1, 2]) expect(doorAt(door, timeAt(2))).toBe(0);
    expect(Math.max(...times.map((time) => doorAt(1, time)))).toBeGreaterThan(0.95);
  });

  it('brings a request to every stop and back', () => {
    const stops = new Set(Array.from({ length: 400 }, (_, i) => requestAt((i * REQUEST) / 399).stop));
    expect([...stops]).toEqual(REQUEST_STOPS.map((_, i) => i));
    expect(requestAt(REQUEST)).toMatchObject({ ...REQUEST_STOPS[0], over: true });
  });
});
