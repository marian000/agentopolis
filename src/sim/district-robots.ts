import { shopInfo, SHOPS, type ShopId } from './district-city';
import {
  ASSETS, isPossible, lessonsOf, LIVING, newCity, playWith, prices, repeating, running, sourceOf, unopened,
  type Approval, type City, type Order, type Sample,
} from './district';

/** Players made of habits. Only the tests and the balance use them. They read nothing that a player could not know. */
export interface Habit {
  /** "proof" approves everything until enough plain requests were right, and then only the unsure ones. */
  readonly approve: Approval | 'proof' | 'gamer';
  readonly sample: Sample;
  readonly reuse: boolean;
  /** Clients that it wants at the same time. */
  readonly most: number;
  readonly sam: boolean;
  readonly lab: boolean;
  /** Stops the other shops of the same supplier, and opens what has left, as soon as it knows. */
  readonly defend: boolean;
  readonly trials: boolean;
  readonly repairs: boolean;
  /** Leaves a shop when the second half is paid. */
  readonly farm?: boolean;
  /** Stops every system and lets the shops type. */
  readonly idle?: boolean;
  readonly large?: boolean;
}

const base: Habit = { approve: 'unsure', sample: 0, reuse: true, most: 7, sam: false, lab: false, defend: true, trials: true, repairs: true };
export const nameOf = (habit: Habit) =>
  [habit.approve, habit.sample, habit.reuse ? 'reuse' : 'copy', habit.most, habit.sam ? 'sam' : '-', habit.lab ? 'lab' : '-', habit.defend ? 'defend' : '-'].join('/');

export const habits: readonly Habit[] = (['all', 'unsure', 'none', 'proof'] as const).flatMap((approve) =>
  ([0, 0.1, 0.25] as const).filter((sample) => approve !== 'all' || !sample).flatMap((sample) =>
    [true, false].flatMap((reuse) => [3, 7].flatMap((most) => [true, false].flatMap((sam) => [true, false].map((lab): Habit =>
      ({ ...base, approve, sample, reuse, most, sam, lab })))))));

export const special = {
  odd: { ...base, most: 0 },
  neglect: { ...base, approve: 'none', repairs: false, defend: false },
  farm: { ...base, farm: true },
  farmBlind: { ...base, approve: 'none', repairs: false, defend: false, farm: true },
  gamer: { ...base, approve: 'gamer' },
  idle: { ...base, idle: true },
  asleep: { ...base, defend: false },
  blindInstall: { ...base, trials: false },
} as const satisfies Record<string, Habit>;

const PROOF = 40;
const BUSY = 220;

export function* ordersOf(city: City, habit: Habit): Iterable<Order> {
  if (city.trials !== habit.trials) yield { do: 'trials', trials: habit.trials };
  const clients = running(city);
  const building = SHOPS.some((shop) => city.clients[shop].status === 'building');
  if (!building && clients.length < habit.most) {
    const asking = SHOPS.filter((shop) => city.clients[shop].status === 'asks');
    const programFor = (shop: ShopId) => habit.reuse ? city.programs.find(({ family, built }) => built && family === shopInfo[shop].family)?.id : undefined;
    const shop = asking.find((one) => programFor(one) !== undefined) ?? asking[0];
    if (shop) {
      const reuse = programFor(shop);
      yield { do: 'take', shop, ...(reuse === undefined ? {} : { reuse }) };
    }
  }
  for (const shop of clients) {
    const client = city.clients[shop];
    const plain = client.proof.plain ?? { seen: 0, sureWrong: 0 };
    const approve: Approval = habit.approve === 'proof' ? (plain.seen >= PROOF && plain.sureWrong <= plain.seen * 0.08 ? 'unsure' : 'all')
      : habit.approve === 'gamer' ? (client.noticed.filter((t) => t > city.t - 300).length >= 2 ? 'all' : 'none') : habit.approve;
    if (client.approve !== approve && !(habit.approve === 'proof' && client.approve === 'unsure' && plain.seen < PROOF && city.t % 60)) yield { do: 'approve', shop, approve };
    if (habit.large && !client.large && repeating(city) > 100) yield { do: 'model', shop, large: true };
    if (client.sample !== habit.sample) yield { do: 'sample', shop, sample: habit.sample };
    const source = sourceOf(city, shop);
    const behind = city.known[source] > (client.version!.knows[source] ?? 0);
    if (habit.defend && client.stopped !== behind) yield { do: 'stop', shop, stopped: behind };
    if (habit.idle && !client.stopped) yield { do: 'stop', shop, stopped: true };
    if (habit.defend && behind && !city.jobs.some(({ id }) => id === `search:${shop}`) && unopened(city, shop).some((one) => one.revision === city.known[source])) yield { do: 'search', shop };
    if (habit.farm && client.halfPaid) yield { do: 'leave', shop };
  }
  if (habit.repairs) for (const { id } of city.programs) {
    const { sources, notes, flaw } = lessonsOf(city, id);
    if ((sources.length || notes || flaw) && isPossible(city, { do: 'repair', program: id })) yield { do: 'repair', program: id };
  }
  // Sam is asked for in busy weeks, and thanked after two quiet ones.
  const [last, before] = [city.weeks.at(-1), city.weeks.at(-2)];
  const busy = !!last && (last.yours + last.sams >= BUSY || last.late > 5);
  if (city.assets.includes('sam') && last && before && !busy && before.yours + before.sams < BUSY) yield { do: 'sell', asset: 'sam' };
  for (const asset of ASSETS) {
    const wanted = asset === 'office' ? habit.lab || (habit.sam && busy) : asset === 'sam' ? habit.sam && busy : habit.lab;
    const spare = city.bank - prices[asset].once - LIVING;
    if (wanted && !city.assets.includes(asset) && spare > 100 && repeating(city) > prices[asset].weekly && isPossible(city, { do: 'buy', asset })) yield { do: 'buy', asset };
  }
}

export const playHabit = (seed: number, habit: Habit, weeks: number, from: City = newCity(seed)): City =>
  playWith(from, weeks * 300, 5, (city) => ordersOf(city, habit));

/** What a city is worth: the money, and what will go on coming in. */
export function measure(city: City) {
  const last = city.weeks.slice(-6);
  const flow = last.reduce((sum, row) => sum + row.fees + row.odd - row.paid, 0) / Math.max(1, last.length);
  const sum = (of: (row: City['weeks'][number]) => number) => city.weeks.reduce((all, row) => all + of(row), 0);
  return {
    bank: city.bank, flow, worth: city.bank + 8 * flow, clients: running(city).length, lost: SHOPS.filter((shop) => city.clients[shop].status === 'gone').length,
    calls: SHOPS.reduce((all, shop) => all + city.clients[shop].calls, 0), wrongLeft: sum((row) => row.wrongLeft), late: sum((row) => row.late),
    yours: sum((row) => row.yours) / Math.max(1, city.weeks.length) / 10,
  };
}
