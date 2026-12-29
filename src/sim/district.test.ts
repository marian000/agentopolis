import { describe, expect, it } from 'vitest';
import { pack, unpack } from '../game/district';
import { answerTo, changeOn, DAY, factsOf, isSlip, printOf, requestsOn, SHOPS, SOURCES, WEEK, type ShopId, type Version } from './district-city';
import {
  advance, ASSETS, deskOf, isLoose, isPossible, isWrong, lessonsOf, newCity, order, playWith, prices, RULES, sourceOf, unopened, untilNews, type City, type Order,
} from './district';
import { habits, nameOf, ordersOf, playHabit, special } from './district-robots';

const careful = habits.find((habit) => nameOf(habit) === 'proof/0.25/reuse/7/sam/lab/defend')!;
const obey = (city: City, ...orders: readonly Order[]) => orders.reduce(order, city);
const at = (day: number, step = 0) => day * DAY + step;
const reach = (city: City, t: number) => advance(city, t - city.t);
/** The first week as a player of the wireframe plays it: Nora on Monday, Rosa on Tuesday with the same reader. */
const twoShops = () => {
  let city = reach(obey(newCity(), { do: 'take', shop: 'nora' }), at(1, 6));
  city = obey(city, { do: 'approve', shop: 'nora', approve: 'unsure' }, { do: 'take', shop: 'rosa', reuse: 1 });
  city = obey(reach(city, at(2)), { do: 'approve', shop: 'rosa', approve: 'unsure' });
  return reach(city, at(3, 1));
};

describe('one city', () => {
  it.each([0, 1, 2, 3])('goes on in the same way at any speed, and after it was saved (city %i)', (seed) => {
    const steps = 3 * WEEK;
    const whole = playWith(newCity(seed), steps, 5, (city) => ordersOf(city, careful));
    let parts = newCity(seed);
    for (let i = 0; i < steps / 5; i++) {
      // The robot sees each of its orders only after all of them were given, as in `playWith`.
      for (const command of ordersOf(new Proxy(parts, { get: (_, key) => parts[key as keyof City] }), careful)) parts = order(parts, command);
      parts = i % 2 ? advance(parts, 5) : advance(advance(parts, 2), 3);
      if (i % 7 === 0) {
        const loaded = unpack(pack(parts));
        if (loaded.what !== 'city') throw new Error(loaded.what);
        parts = loaded.city;
      }
    }
    expect(JSON.parse(pack(parts))).toEqual(JSON.parse(pack(whole)));
  });

  it('is never changed by an order or by time, only copied', () => {
    const city = twoShops();
    const before = pack(city);
    advance(city, 100);
    untilNews(city, 100);
    order(city, { do: 'stop', shop: 'nora', stopped: true });
    expect(pack(city)).toBe(before);
    expect(order(city, { do: 'take', shop: 'clinic' })).toBe(city);
    expect(order(city, { do: 'buy', asset: 'sam' })).toBe(city);
    expect(order(city, { do: 'repair', program: 9 })).toBe(city);
  });

  it('has luck that no decision moves', () => {
    const [one, other] = [playHabit(5, careful, 12), playHabit(5, special.neglect, 12)];
    expect(one.changes).toEqual(other.changes);
    for (const shop of SHOPS) for (const day of [3, 30]) {
      const small = requestsOn(5, shop, day);
      // A shop that has grown gets more at every hour, and the city stays the same for all others.
      expect(requestsOn(5, shop, day, 1.25).length).toBeGreaterThan(small.length);
      expect(requestsOn(5, shop, day)).toEqual(small);
    }
  });

  it('stops by itself only when there is something to decide', () => {
    const city = untilNews(obey(newCity(), { do: 'take', shop: 'nora' }), WEEK);
    expect(city.news.at(-1)).toMatchObject({ what: 'starts', shop: 'nora' });
    expect(city.t).toBeLessThan(DAY);
  });
});

describe('what a system makes of a request', () => {
  const version: Version = { no: 1, knows: {}, notes: false, flaw: false };
  const days = Array.from({ length: 40 }, (_, day) => day + 10);
  const clear = (shop: ShopId) => days.flatMap((day) => requestsOn(7, shop, day)).filter((one) => (isSlip(one) ? one.smudge === undefined && !one.back : one.taken === undefined));

  it('is right with the print and the rules that it knows', () => {
    for (const shop of SHOPS) for (const revision of [0, 1, 2, 3, 4, 5, 6]) {
      const source = factsOf(7).source[shop];
      for (const one of clear(shop)) {
        const { got, right, sure } = answerTo(one, source, revision, true, { ...version, knows: { [source]: revision } });
        expect(got).toBe(right);
        expect(sure).toBe(true);
      }
    }
  });

  it('is wrong after every change, but not everywhere, and only a loud change makes it doubt', () => {
    for (const shop of ['nora', 'hotel'] as const) for (const revision of [1, 2, 3, 4, 5]) {
      const source = factsOf(7).source[shop];
      const quiet = clear(shop).map((one) => answerTo(one, source, revision, false, { ...version, knows: { [source]: revision - 1 } }));
      expect(quiet.every(({ sure }) => sure)).toBe(true);
      expect(quiet.filter(isWrong).length).toBeGreaterThan(quiet.length * 0.3);
      expect(clear(shop).every((one) => !answerTo(one, source, revision, true, { ...version, knows: { [source]: revision - 1 } }).sure)).toBe(true);
    }
    expect(printOf(1)).toEqual(['ordered', 'boxes', 'size']);
    const lucky = clear('nora').map((one) => answerTo(one, 'miller', 1, false, version)).filter((one) => !isWrong(one));
    expect(lucky.length).toBeGreaterThan(0);
  });

  it('does not see a note by hand before it was taught to, and then it only asks', () => {
    const notes = days.flatMap((day) => requestsOn(7, 'frank', day)).filter((one) => isSlip(one) && one.back);
    expect(notes.length).toBeGreaterThan(10);
    for (const one of notes) {
      const source = factsOf(7).source.frank;
      expect(answerTo(one, source, 0, false, version)).toMatchObject({ sure: true });
      expect(isWrong(answerTo(one, source, 0, false, version))).toBe(true);
      expect(answerTo(one, source, 0, false, { ...version, notes: true }).sure).toBe(false);
    }
  });
});

describe('the first week', () => {
  it('begins by hand: the same supplier, and a new slip on Thursday', () => {
    const city = newCity();
    expect(city.clients.nora.status).toBe('asks');
    expect(sourceOf(city, 'nora')).toBe(sourceOf(city, 'rosa'));
    expect(changeOn(0, 'miller', 3)).toEqual({ quiet: true });
    expect(SOURCES.flatMap((source) => Array.from({ length: 10 }, (_, day) => changeOn(0, source, day)).filter(Boolean))).toHaveLength(1);
  });

  it('lets the player save the second shop with what the first one showed', () => {
    const city = twoShops();
    expect(city.known.miller).toBe(0);
    const blind = reach(city, at(3, 55));
    expect(blind.clients.nora.calls).toBe(1);
    expect(blind.clients.rosa.calls).toBe(1);
    // Opening what has left takes a few minutes, and the truck gets to Rosa at 11:00.
    const looked = reach(obey(city, { do: 'search', shop: 'nora' }, { do: 'first', job: 'search:nora' }), at(3, 15));
    expect(looked.known.miller).toBe(1);
    expect(looked.news.at(-1)).toMatchObject({ what: 'found', shop: 'nora', cause: 'changed' });
    const saved = reach(obey(looked, { do: 'stop', shop: 'rosa', stopped: true }, { do: 'stop', shop: 'nora', stopped: true }, { do: 'repair', program: 1 }), at(4, 59));
    expect(saved.clients.nora.calls + saved.clients.rosa.calls).toBe(0);
    expect(saved.clients.rosa.version!.knows.miller).toBe(1);
  });

  it('never knows more than somebody saw', () => {
    const city = twoShops();
    expect(isPossible(city, { do: 'repair', program: 1 })).toBe(false);
    expect(city.record.some(isLoose)).toBe(true);
    expect(city.news.some(({ what }) => what === 'found' || what === 'noticed')).toBe(false);
  });
});

describe('work', () => {
  it('starts every version without proof, and counts sure mistakes apart', () => {
    const city = reach(twoShops(), at(3, 1));
    const proof = city.clients.nora.proof;
    expect(proof.plain!.seen).toBeGreaterThan(0);
    const looked = reach(obey(city, { do: 'search', shop: 'nora' }, { do: 'first', job: 'search:nora' }), at(3, 20));
    expect(looked.clients.nora.proof.plain!.sureWrong).toBeGreaterThan(0);
    const later = reach(obey(looked, { do: 'repair', program: 1 }), at(5));
    expect(later.clients.nora.version!.no).toBeGreaterThan(1);
    expect(later.clients.nora.proof.plain?.seen ?? 0).toBeLessThan(looked.clients.nora.proof.plain!.seen);
    // What had left stays as the old version wrote it.
    expect(later.record.filter((one) => one.shop === 'nora' && one.request.t === at(3)).every((one) => one.version.no === 1)).toBe(true);
    const back = order(later, { do: 'back', shop: 'nora' });
    expect(back.clients.nora.version!.no).toBeLessThan(later.clients.nora.version!.no);
  });

  it('shows in a trial only a mistake for which somebody has checked an example', () => {
    const cities = Array.from({ length: 30 }, (_, i) => playHabit(i + 1, careful, 14));
    const failed = cities.flatMap(({ news }) => news.filter(({ what, cause }) => what === 'failed' && cause === 'flaw'));
    expect(failed.length).toBeGreaterThan(0);
    const nothingSeen = Array.from({ length: 30 }, (_, i) => playHabit(i + 1, { ...careful, approve: 'none', sample: 0 }, 14));
    expect(nothingSeen.flatMap(({ news }) => news.filter(({ what, cause }) => what === 'failed' && cause === 'flaw')).length).toBeLessThan(failed.length);
  });

  it('tries a new shop only on papers that have already come in, and says on how many', () => {
    for (let seed = 0; seed < 12; seed++) {
      let last = 0;
      playWith(newCity(seed), 12 * WEEK, 5, (city) => {
        for (const one of city.news) if (one.t > last && one.example) expect(one.example.request.t, `${seed}`).toBeLessThanOrEqual(one.t);
        last = city.t;
        return ordersOf(city, careful);
      });
    }
    const city = reach(twoShops(), at(3, 1));
    expect(city.news.find(({ what, shop }) => what === 'starts' && shop === 'rosa')!.count).toBe(city.clients.rosa.tried);
    expect(playHabit(3, careful, 6).news.some(({ what, count }) => what === 'starts' && count! > 0)).toBe(true);
    // Nobody has ever looked at a request, so a new version is installed with nothing shown.
    const blind = playHabit(3, { ...careful, approve: 'none', sample: 0, trials: false }, 12);
    expect(blind.news.some(({ what, count }) => what === 'installed' && count === 0)).toBe(true);
  });

  it('keeps the examples when the record is thrown away, mistakes longest', () => {
    const cities = [1, 2, 3, 4, 5].map((seed) => playHabit(seed, { ...careful, approve: 'unsure', sample: 0 }, 16));
    const kept = cities.flatMap(({ clients, record }) => {
      const oldest = Math.min(...record.map(({ request }) => request.t));
      return Object.values(clients).flatMap(({ examples }) => {
        expect(examples.length).toBeLessThanOrEqual(60);
        return examples.filter(({ request }) => request.t < oldest);
      });
    });
    expect(kept.length).toBeGreaterThan(20);
    expect(kept.some(({ caught }) => caught)).toBe(true);
  });

  it('never spends time on a request that somebody else has already ended', () => {
    playWith(newCity(4), 12 * WEEK, 5, (city) => {
      const alive = new Set(city.record.filter((one) => !one.seen && !one.end).map(({ id }) => id));
      for (const id of [...city.sampled, ...city.jobs.flatMap((job) => (job.kind === 'search' ? job.cases : []))]) expect(alive.has(id)).toBe(true);
      return ordersOf(city, careful);
    });
  });

  it('keeps the requests that a stopped shop did by hand', () => {
    const stopped = order(twoShops(), { do: 'stop', shop: 'nora', stopped: true });
    const later = reach(stopped, at(4, 59));
    const hand = later.record.filter(({ state }) => state === 'hand');
    expect(hand.length).toBeGreaterThan(0);
    expect(hand.every((one) => one.shop === 'nora' && !one.out && !isLoose(one))).toBe(true);
  });

  it('writes down when a request left, who looked at it and when it ended', () => {
    const { record } = playHabit(3, careful, 20);
    for (const { request, state, out, seen, end, endAt } of record) {
      if (state === 'left' || state === 'approved') expect(out).toBeGreaterThanOrEqual(request.t);
      if (seen) expect(seen.t).toBeGreaterThanOrEqual(out!);
      if (end) expect(endAt).toBeGreaterThanOrEqual(out!);
    }
    expect(new Set(record.map(({ seen }) => seen?.by))).toEqual(new Set([undefined, 'you', 'sam']));
  });

  it('gives no program to a second shop before it has run at the first', () => {
    const city = reach(obey(newCity(), { do: 'take', shop: 'nora' }), at(1, 6));
    const early = reach(obey(newCity(), { do: 'take', shop: 'nora' }), 30);
    expect(isPossible({ ...early, clients: { ...early.clients, rosa: { ...early.clients.rosa, status: 'asks' } } }, { do: 'take', shop: 'rosa', reuse: 1 })).toBe(false);
    expect(isPossible(city, { do: 'take', shop: 'rosa', reuse: 1 })).toBe(true);
    const left = order(early, { do: 'leave', shop: 'nora' });
    expect(left.programs).toEqual([]);
  });

  it('always keeps a private message for a person', () => {
    const kept = Array.from({ length: 8 }, (_, i) => playHabit(i + 1, careful, 16)).flatMap(({ record }) => record.filter(({ request }) => 'private' in request));
    expect(kept.length).toBeGreaterThan(10);
    expect(kept.every(({ state }) => state === 'approved' || state === 'late')).toBe(true);
  });

  it('puts deadlines first, then the job that the player asks for', () => {
    const city = reach(obey(newCity(), { do: 'take', shop: 'nora' }), at(1, 36));
    const busy = obey(city, { do: 'take', shop: 'rosa', reuse: 1 }, { do: 'take', shop: 'hotel' });
    const morning = reach(busy, at(2, 0));
    const next = advance(morning, 1);
    expect(deskOf(next)[0]).toMatchObject({ kind: 'check', shop: 'nora' });
    const other = deskOf(next).find(({ kind }) => kind !== 'check')!;
    expect(deskOf(order(next, { do: 'first', job: other.id }))[0]!.id).toBe(other.id);
  });
});

describe('what can be bought', () => {
  it('needs a room first, and Sam goes when there is no money for wages', () => {
    const rich: City = { ...newCity(3), bank: 1000 };
    expect(ASSETS.filter((asset) => isPossible(rich, { do: 'buy', asset }))).toEqual(['office']);
    const full = obey(rich, { do: 'buy', asset: 'office' }, { do: 'buy', asset: 'sam' }, { do: 'buy', asset: 'lab' });
    expect(full.bank).toBe(1000 - prices.office.once - prices.sam.once - prices.lab.once);
    const poor = advance({ ...full, bank: 0, now: { ...full.now, odd: 120 } }, WEEK);
    expect(poor.assets).not.toContain('sam');
    expect(poor.bank).toBe(0);
    expect(order(full, { do: 'sell', asset: 'office' }).assets).toEqual([]);
  });

  it('pays Sam for every day that has begun, also when the job ends before Friday', () => {
    const full = obey({ ...newCity(3), bank: 1000 }, { do: 'buy', asset: 'office' }, { do: 'buy', asset: 'sam' });
    const cost = (steps: number) => {
      const before = advance(full, steps);
      return before.bank - order(before, { do: 'sell', asset: 'sam' }).bank;
    };
    expect(cost(0)).toBe(0);
    expect(cost(10)).toBe(Math.round(prices.sam.weekly / 5));
    expect(cost(WEEK - 1)).toBe(prices.sam.weekly);
    const sold = advance(order(advance(full, WEEK - 1), { do: 'sell', asset: 'sam' }), 1);
    expect(sold.weeks[0]!.paid).toBe(advance(full, WEEK).weeks[0]!.paid);
  });

  it('lets Sam check while you build', () => {
    const { weeks } = playHabit(3, careful, 20);
    expect(weeks.some(({ sams, yours }) => sams > 0 && yours > 0)).toBe(true);
  });
});

it('teaches a repair only what somebody has seen', () => {
  const city = twoShops();
  expect(lessonsOf(city, 1)).toEqual({ sources: [], notes: false, flaw: false });
  expect(unopened(city, 'nora').length).toBeGreaterThan(0);
  expect(city.rules).toBe(RULES);
});
