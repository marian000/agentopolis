import { describe, expect, it } from 'vitest';
import { sightOf, type Trip } from '../../game/street';
import { DAY, SHOPS } from '../../sim/district-city';
import { newCity, playWith } from '../../sim/district';
import { ordersOf, special } from '../../sim/district-robots';
import { boardOf, follow, letterSpots, MOST_LETTERS, truckAt } from './life';
import { lots, ROAD } from './plan';

/** Every day of trips that really comes up in some cities. */
const days = new Map<string, readonly Trip[]>();
for (const seed of [0, 1, 2, 3, 37]) playWith(newCity(seed), 12 * 300, 5, (city) => {
  const { trips } = sightOf(city, null);
  if (trips.length) days.set(trips.map(({ shop, source, t }) => `${shop} ${source} ${t % DAY}`).join(), trips);
  return ordersOf(city, special.asleep);
});

describe('what moves on the 3D street', () => {
  it('has a truck at the door exactly when its papers come, also the first one of the day', () => {
    let first = 0;
    for (const trips of days.values()) for (const trip of trips) {
      const { x, width, z, depth } = lots[trip.shop];
      for (const time of [trip.t, trip.t + 1]) {
        const at = truckAt(time, trip)!;
        expect(at.x).toBeCloseTo(x + width / 2);
        expect(at.z).toBeGreaterThan(z + depth);
        expect(at.z).toBeLessThan(ROAD.south);
        expect(at.there).toBe(1);
      }
      if (trip.t % DAY === 0) first++;
      else expect(Math.abs(truckAt(trip.t - 0.5, trip)!.x - x - width / 2)).toBeGreaterThan(1);
      expect(truckAt(trip.t - DAY, trip)).toBeNull();
    }
    expect(first).toBeGreaterThan(0);
  });

  it('never drives one truck through another', () => {
    for (const trips of days.values()) for (let time = Math.floor(trips[0]!.t / DAY) * DAY, end = time + DAY; time < end; time += 0.1) {
      const all = trips.flatMap((trip) => truckAt(time, trip) ?? []).filter(({ there }) => there > 0.5);
      all.forEach((a, i) => all.slice(i + 1).forEach((b) => {
        // One that stands at a door may be passed.
        const isPassing = Math.abs(a.z - b.z) > 0.9;
        if (!isPassing) expect(Math.hypot(a.x - b.x, a.z - b.z), `${trips.map(({ shop, source, t }) => `${shop} ${source} ${t % DAY}`).join()} at ${time % DAY}`).toBeGreaterThan(5);
      }));
    }
  });

  it('goes on without a jump, and comes to rest at the time of the city', () => {
    for (const trips of days.values()) for (const trip of trips) for (let time = Math.floor(trip.t / DAY) * DAY, end = time + DAY - 0.1; time < end; time += 0.05) {
      const [a, b] = [truckAt(time, trip), truckAt(time + 0.05, trip)];
      if (a && b) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeLessThan(1.2);
      else expect((a ?? b)?.there ?? 0).toBeLessThan(0.1);
    }
    let shown = 10;
    for (let i = 0; i < 200; i++) shown = follow(shown, 11, 16, 1400);
    expect(shown).toBe(11);
    expect(follow(10, 40, 16, 1400)).toBe(40);
    expect(follow(40, 10, 16, 1400)).toBe(10);
  });

  it('shows at most three letters, and one for one request', () => {
    for (const shop of SHOPS) {
      expect([0, 1, 2, 3, 34].map((count) => letterSpots(shop, count).length)).toEqual([0, 1, 2, 3, MOST_LETTERS]);
      for (const [x] of letterSpots(shop, 34)) {
        expect(x - 1).toBeGreaterThan(lots[shop].x);
        expect(x + 1).toBeLessThan(lots[shop].x + lots[shop].width);
      }
    }
  });

  it('has a board only where a system of yours stands', () => {
    expect((['away', 'asks', 'building', 'runs', 'stopped', 'leaving', 'gone'] as const).map(boardOf)).toEqual([null, null, 'building', 'runs', 'stopped', 'runs', null]);
  });
});
