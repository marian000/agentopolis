import { describe, expect, it } from 'vitest';
import { hints, ideas } from '../levels/help';
import { approveTexts, sampleTexts, shopTexts, sourceTexts } from '../levels/district';
import { SHOPS } from '../sim/district-city';
import { newCity, playWith, type City } from '../sim/district';
import { ordersOf, playHabit, special } from '../sim/district-robots';
import { sceneOf } from './district-scenes';
import { DISTRICT_HINTS, habitsOf, isTight, momentOf, type DistrictHint } from './district-help';

describe('the hints of an endless city', () => {
  it('follow the moment, and each of them has one', () => {
    const seen = new Set<DistrictHint>();
    for (const seed of [0, 1, 2, 3]) playWith(newCity(seed), 12 * 300, 5, (city) => {
      seen.add(momentOf(city));
      return ordersOf(city, { ...special.asleep, approve: seed % 2 ? 'all' : 'unsure' });
    });
    expect([...seen].sort()).toEqual([...DISTRICT_HINTS].sort());
    expect(momentOf(newCity())).toBe('district-first');
    expect(momentOf(sceneOf('quiet'))).toBe('district-grow');
    expect(momentOf(sceneOf('slip'))).toBe('district-wrong');
  });

  it('never change for something that nobody has seen', () => {
    let all = 0;
    for (const seed of [1, 2, 3]) for (let weeks = 3; weeks < 9; weeks++) {
      const city = playHabit(seed, special.neglect, weeks);
      const hidden = city.record.filter((one) => one.state === 'left' && !one.seen && !one.end);
      all += hidden.length;
      const other: City = { ...city, record: city.record.map((one) => (hidden.includes(one) ? { ...one, got: one.right === one.got ? `${one.got}?` : one.right } as typeof one : one)) };
      expect([momentOf(other), habitsOf(other)]).toEqual([momentOf(city), habitsOf(city)]);
    }
    expect(all).toBeGreaterThan(50);
  });

  it('call the desk full only when it is', () => {
    const city = sceneOf('pile');
    const waiting = [...city.waiting].sort((a, b) => a.request.due - b.request.due).slice(0, 1);
    const first = waiting[0]!.request.due;
    expect(momentOf(city)).toBe('district-late');
    expect(isTight({ ...city, waiting: [] })).toBe(false);
    expect(isTight({ ...city, waiting, t: first - 1 })).toBe(false);
    expect(isTight({ ...city, waiting, t: first })).toBe(true);
    expect(isTight({ ...city, t: first, assets: ['sam'] })).toBe(false);
  });

  it('name no shop, no supplier and no setting', () => {
    const names = [...SHOPS.map((shop) => shopTexts[shop].name), ...Object.values(sourceTexts).map(({ name }) => name), ...Object.values(approveTexts).map(({ name }) => name), ...Object.values(sampleTexts), 'Sam', 'Nora', 'Rosa', 'Miller'];
    for (const id of DISTRICT_HINTS) {
      const { look, ask, not } = hints[id];
      expect(Object.keys(ideas[id]!)).toEqual(Object.keys(not));
      for (const text of [look, ask, ...Object.values(not), ...Object.values(ideas[id]!)]) for (const name of names) expect(` ${text} `).not.toMatch(new RegExp(`\\b${name}\\b`));
    }
  });
});
