import { describe, expect, it } from 'vitest';
import { DISTRICT_HINTS } from '../game/district-help';
import { hints } from '../levels/help';
import { WEEK, type ShopId } from './district-city';
import { isLoose, newCity, playWith, running } from './district';
import { habits, measure, nameOf, ordersOf, playHabit, special, type Habit } from './district-robots';

const careful = habits.find((habit) => nameOf(habit) === 'proof/0.25/reuse/7/sam/lab/defend')!;

/* Many cities. The numbers behind the plan come from 160 habits; here fewer of them guard the same promises. */

const few = habits.filter(({ most, sam, lab }) => most === 7 && sam === lab);
const CITIES = Array.from({ length: 12 }, (_, i) => i + 1);
const results = new Map<number, Readonly<Record<string, number>>>();
const LONG = 90_000;

describe('half a year', () => {
  it.each(CITIES)('is won by work and never by a shortcut (city %i)', (seed) => {
    const worth = Object.fromEntries(few.map((habit) => [nameOf(habit), measure(playHabit(seed, habit, 26)).worth]));
    results.set(seed, worth);
    const best = Math.max(...Object.values(worth));
    for (const [name, habit] of Object.entries<Habit>(special)) {
      if (['odd', 'neglect', 'farm', 'farmBlind', 'idle'].includes(name)) expect(measure(playHabit(seed, habit, 26)).worth, name).toBeLessThan(best * 0.85);
    }
    expect(measure(playHabit(seed, special.gamer, 26)).worth).toBeLessThan(best);
  }, LONG);

  it('has no habit that is best in more than a third of the cities', () => {
    const wins: Record<string, number> = {};
    for (const worth of results.values()) {
      const [name] = Object.entries(worth).sort((a, b) => b[1] - a[1])[0]!;
      wins[name] = (wins[name] ?? 0) + 1;
    }
    expect(results.size).toBe(CITIES.length);
    expect(Math.max(...Object.values(wins))).toBeLessThanOrEqual(CITIES.length / 3);
    expect(Object.keys(wins).length).toBeGreaterThanOrEqual(5);
    // Nobody who lets everything leave without a look gets to the top.
    expect(Object.keys(wins).filter((name) => name.startsWith('none'))).toEqual([]);
    // Nor does somebody who opens every single one for ever. Together with the shortcuts above, these are the habits that a hint may rule out.
    expect(Object.keys(wins).filter((name) => name.startsWith('all'))).toEqual([]);
    const proven = ['unseen', 'everything', 'odd', 'idle', 'farm', 'gamer'];
    for (const id of DISTRICT_HINTS) for (const idea of Object.keys(hints[id].not)) expect(proven).toContain(idea);
  });

  it.each(CITIES.slice(0, 6))('follows every request to one end (city %i)', (seed) => {
    playWith(newCity(seed), 20 * WEEK, 5, (city) => {
      if (city.t % WEEK === 5) {
        const all = [...city.waiting, ...city.record];
        expect(new Set(all.map(({ id }) => id)).size).toBe(all.length);
        expect(city.waiting.every(({ state, request }) => state === 'waits' && request.due > city.t)).toBe(true);
        expect(city.record.every(({ state }) => state !== 'waits')).toBe(true);
        expect(city.record.filter((one) => isLoose(one) && one.request.due + one.request.notice <= city.t - 10)).toEqual([]);
        expect(city.bank).toBeGreaterThanOrEqual(0);
        for (const shop of running(city)) {
          const { came, served, trust } = city.clients[shop];
          expect(served).toBeLessThanOrEqual(came);
          expect(trust).toBeGreaterThan(0);
        }
      }
      return ordersOf(city, careful);
    });
  }, LONG);

  it('never loses a client without a sign', () => {
    for (const seed of CITIES) for (const habit of [special.neglect, special.asleep, special.gamer]) {
      const seen: { shop?: ShopId; what: string; t: number }[] = [];
      let last = 0;
      const end = playWith(newCity(seed), 20 * WEEK, 5, (city) => {
        for (const one of city.news) if (one.t > last) seen.push(one);
        last = city.t;
        return ordersOf(city, habit);
      });
      for (const one of [...seen, ...end.news.filter(({ t }) => t > last)].filter(({ what }) => what === 'gone')) {
        const signs = seen.filter(({ shop, what, t }) => shop === one.shop && t < one.t && (what === 'call' || what === 'late' || what === 'noticed'));
        expect(signs.length, `${seed} ${one.shop}`).toBeGreaterThan(0);
      }
    }
  }, LONG);

  it('always has a way back to money coming in', () => {
    for (const seed of CITIES.slice(0, 6)) {
      const low = playHabit(seed, special.neglect, 20);
      const later = playHabit(seed, careful, 8, low);
      expect(measure({ ...later, weeks: later.weeks.slice(-4) }).flow).toBeGreaterThan(0);
    }
  }, LONG);
});
