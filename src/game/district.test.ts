import { describe, expect, it } from 'vitest';
import { advance, newCity, order, RULES, STOPS } from '../sim/district';
import { habits, playHabit } from '../sim/district-robots';
import { answer, cityKey, give, loadCity, onTable, pack, saveCity, skip, unpack, useTown } from './district';

const memory = (start: Record<string, string> = {}) => {
  const items = { ...start };
  return { items, getItem: (key: string) => items[key] ?? null, setItem: (key: string, value: string) => void (items[key] = value) };
};

it('keeps the whole city, apart from the story and from a visit', () => {
  const store = memory({ agentopolis: 'the story' });
  const city = advance(order(newCity(), { do: 'take', shop: 'nora' }), 77);
  expect(loadCity(store)).toEqual({ what: 'none' });
  expect(saveCity(store, city)).toBe(true);
  expect(loadCity(store)).toEqual({ what: 'city', city: JSON.parse(pack(city)) });
  expect(loadCity(store, true)).toEqual({ what: 'none' });
  expect(store.items.agentopolis).toBe('the story');
});

it('says when it cannot read a city, and puts it aside instead of throwing it away', () => {
  const good = pack(newCity());
  expect(unpack('{').what).toBe('damaged');
  expect(unpack('[]').what).toBe('damaged');
  expect(unpack(JSON.stringify({ ...newCity(), clients: {} })).what).toBe('damaged');
  expect(unpack(good.replace('"bank":0', '"bank":null')).what).toBe('damaged');
  const far = playHabit(2, habits[0]!, 3);
  expect(unpack(pack(far)).what).toBe('city');
  expect(unpack(JSON.stringify({ ...far, clients: { ...far.clients, nora: {} } })).what).toBe('damaged');
  expect(unpack(JSON.stringify({ ...far, programs: [] })).what).toBe('damaged');
  expect(unpack(JSON.stringify({ ...far, record: [1] })).what).toBe('damaged');
  const other = JSON.stringify({ ...newCity(), rules: RULES + 1 });
  expect(unpack(other).what).toBe('outdated');
  const store = memory({ [cityKey(false)]: other });
  saveCity(store, newCity());
  expect(store.items[`${cityKey(false)}-old`]).toBe(other);
  expect(loadCity(store).what).toBe('city');
});

it('says when there is no room', () => {
  const full = { getItem: () => null, setItem: () => { throw new Error('full'); } };
  expect(saveCity(full, newCity())).toBe(false);
});

it('stays small after a year', () => {
  const city = playHabit(3, habits.find(({ approve, sample, most }) => approve === 'unsure' && sample === 0.25 && most === 7)!, 52);
  // A browser gives a page about five million characters.
  expect(pack(city).length).toBeLessThan(1_000_000);
}, 60_000);

describe('the table', () => {
  it('shows everything that stops the clock, and only until it has an answer', () => {
    useTown.setState({ city: newCity(0), answered: [] });
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const { city, answered } = useTown.getState();
      const table = onTable(city, answered);
      if (i > 0) {
        const last = city.news.at(-1)!;
        if (STOPS.includes(last.what) && last.t >= city.t - 1) expect(table).toContain(last);
      }
      for (const news of table) {
        seen.add(news.what);
        if (news.what === 'asks') give({ do: 'take', shop: news.shop! });
        if (news.what === 'starts') give({ do: 'approve', shop: news.shop!, approve: 'unsure' }, { do: 'sample', shop: news.shop!, sample: 0.25 });
        if (news.program) give({ do: 'repair', program: news.program });
        answer(news);
      }
      expect(onTable(useTown.getState().city, useTown.getState().answered)).toEqual([]);
      skip();
    }
    // What is found at a desk and what comes in from outside belong to different steps.
    for (const what of ['asks', 'starts', 'found', 'call']) expect(seen).toContain(what);
  });
});
