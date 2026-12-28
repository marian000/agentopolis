import { describe, expect, it } from 'vitest';
import { CLOSING, fridays, friday, HALF_HOUR } from '../sim/phones';
import { guestSpot, MOST_GUESTS, TRUCK, TRUCK_LEAVES, truckAt, waitersAt } from './phones';
import { ISLAND, places, PLACES, QUAY, ROAD } from './quarter/plan';

describe('the street on that Friday', () => {
  const spots = Array.from({ length: MOST_GUESTS }, (_, i) => guestSpot(i));

  it('has a line that stands on the pavement, outside the houses and the road', () => {
    for (const { x, z } of spots) {
      expect(z).toBeLessThan(ROAD.south - ROAD.half);
      expect(PLACES.some((id) => { const p = places[id]; return x > p.x && x < p.x + p.width && z < p.z + p.depth + 0.5 && z > p.z; })).toBe(false);
      expect(x).toBeGreaterThan(ROAD.west + ROAD.half);
    }
    for (const [i, a] of spots.entries()) for (const b of spots.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(0.6);
  });

  it('has room for the longest line of all 24 Fridays', () => {
    for (const facts of fridays) for (const jobs of [[], ['tell'], ['tell', 'cache'], ['cache'], ['easy']] as const) {
      const { guests } = friday(facts, jobs);
      for (let now = 0; now <= CLOSING; now += HALF_HOUR / 3) expect(waitersAt(guests, now, true).length).toBeLessThanOrEqual(MOST_GUESTS);
    }
  });

  it('does not say what a guest waits for before a paper is open', () => {
    const { guests } = friday(fridays[0]!, []);
    expect(new Set(waitersAt(guests, HALF_HOUR, false))).toEqual(new Set(['unknown']));
    expect(waitersAt(guests, HALF_HOUR, true)).toHaveLength(waitersAt(guests, HALF_HOUR, false).length);
  });

  it('has a truck that waits beside the road, and leaves without a jump', () => {
    expect(TRUCK.z - 1).toBeGreaterThan(ROAD.south + ROAD.half - 0.1);
    expect(TRUCK.z).toBeLessThan(QUAY + 1);
    for (let at = 0; at < TRUCK_LEAVES; at += 0.05) {
      const [a, b] = [truckAt(at), truckAt(at + 0.05)];
      expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeLessThan(0.6);
      expect(b.x).toBeGreaterThan(ISLAND.west);
    }
    expect(truckAt(Infinity).there).toBe(0);
  });
});
