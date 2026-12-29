import { afterEach, describe, expect, it, vi } from 'vitest';
import { advance, newCity, order, RULES, STOPS } from '../sim/district';
import { habits, playHabit } from '../sim/district-robots';
import { allCities, answer, cityKey, give, goTo, loadCity, onTable, pack, placeNow, PLACES, saveCity, skip, unpack, useTown } from './district';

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

it('keeps three cities apart, and the first one where it always was', () => {
  expect(cityKey(false)).toBe('agentopolis-city');
  expect(new Set([false, true].flatMap((visiting) => PLACES.map((place) => cityKey(visiting, place)))).size).toBe(6);
  const store = memory();
  for (const place of PLACES) saveCity(store, newCity(place), false, place);
  for (const place of PLACES) expect(loadCity(store, false, place)).toMatchObject({ what: 'city', city: { seed: place } });
  expect(placeNow(store)).toBe(1);
  store.setItem('agentopolis-city-place', '3');
  expect(placeNow(store)).toBe(3);
  expect(placeNow(store, true)).toBe(1);
});

describe('going to another city', () => {
  const real = globalThis.localStorage;
  afterEach(() => vi.stubGlobal('localStorage', real));

  it('saves this one first, and finds it again', () => {
    const store = memory();
    vi.stubGlobal('localStorage', store);
    const mine = advance(order(newCity(), { do: 'take', shop: 'nora' }), 50);
    useTown.setState({ city: mine, place: 1, scene: null, full: false });
    expect(goTo(2, 7)).toBe(true);
    expect(useTown.getState()).toMatchObject({ place: 2, city: { seed: 7, t: 0 } });
    expect(goTo(1, 9)).toBe(true);
    expect(useTown.getState().place).toBe(1);
    expect(pack(useTown.getState().city)).toBe(pack(mine));
    expect(allCities().map(({ loaded }) => loaded.what)).toEqual(['city', 'city', 'none']);
  });

  it('stays when there is no room to save', () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => { throw new Error('full'); } });
    const mine = newCity(5);
    useTown.setState({ city: mine, place: 1, scene: null, full: false });
    expect(goTo(2, 7)).toBe(false);
    expect(useTown.getState()).toMatchObject({ place: 1, city: { seed: 5 }, full: true });
    useTown.setState({ full: false });
  });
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
