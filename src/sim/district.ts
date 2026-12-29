import {
  answerTo, changeOn, DAY, dayOf, factsOf, FIRST_CITY, luck, requestsOn, shopInfo, SHOPS, SOURCES, WEEK, weekOf,
  type Change, type Family, type Request, type ShopId, type SourceId, type Version,
} from './district-city';

/**
 * The first district of the endless city. You have a desk and thirty hours a week. The systems that you build go on
 * working, and everything that they send is followed to its end. `order` and `advance` are the only ways to change a
 * city, and the state holds all that the next step needs. The same city and the same orders give the same result at
 * any speed.
 */

/** Raise it when the same state would play on differently, or when its shape changes. */
export const RULES = 1;

/* Money and time, all invented for the game */
export const LIVING = 60;
/** Ordinary work: dollars in a step, and the most steps in a week. */
export const ODD = 1;
export const ODD_STEPS = 120;
export const prices = {
  office: { once: 120, weekly: 15 },
  sam: { once: 80, weekly: 90 },
  lab: { once: 150, weekly: 5 },
} as const;
export type Asset = keyof typeof prices;
export const ASSETS = Object.keys(prices) as Asset[];
/** Sam sits down at 9:00 and stays for four hours of work, whenever it comes in. */
export const SAM_STEPS = 40;
/** The clock time that the agents need, and the steps that are yours. */
export const work = { agents: 20, reuse: 0.6, trial: 6, labTrial: 1, review: 10 } as const;
/** Requests of a shop that a trial replays, without a test lab and with one. */
export const TRIAL = { desk: 8, lab: 60 } as const;
const REGRESSION = 0.4;
export const START_TRUST = 60;
/** Weeks without a call before the second half of the price is paid. */
export const GOOD_WEEKS = 6;
/** So many wrong requests that a client notices within five working days make a call: three, or more at a busy shop. */
export const callAt = (volume: number) => Math.max(3, Math.ceil(volume * 0.07));
const GROW_AFTER = 8;
export const GROWTH = { volume: 1.25, fee: 1.2, most: 2 } as const;
/** Requests that have ended stay on record for this long. */
export const RECORD = 2 * WEEK;

/** What a request costs on each model, in dollars. The small one is in the price. */
export const LARGE_COST = 0.15;

export const APPROVALS = ['all', 'unsure', 'none'] as const;
/** Which requests wait for a person before they leave. */
export type Approval = (typeof APPROVALS)[number];
/** Share of the requests that have left and are opened afterwards. */
export const SAMPLES = [0, 0.1, 0.25] as const;
export type Sample = (typeof SAMPLES)[number];

export type Kind = 'plain' | 'unsure' | 'note' | 'private';
export const kindOf = (request: Request, sure: boolean): Kind =>
  'private' in request ? 'private' : 'back' in request ? 'note' : sure ? 'plain' : 'unsure';
/** What people have checked with one version. A mistake that the system was sure about counts apart. */
export interface Proof { readonly seen: number; readonly wrong: number; readonly sureWrong: number }

export type Cause = 'changed' | 'flaw' | 'note' | 'slip';
/** One request with everything that belongs to it. What the system wrote is never rewritten by a later repair. */
export interface Case {
  readonly id: number;
  readonly request: Request;
  readonly shop: ShopId;
  readonly revision: number;
  readonly version: Version;
  readonly got: number;
  readonly sure: boolean;
  readonly right: number;
  /** It waits, it left as the system wrote it, a person approved it, it came too late, or the system was stopped. The shop does the last two by hand. */
  readonly state: 'waits' | 'left' | 'approved' | 'late' | 'hand';
  /** When it left the firm. */
  readonly out?: number;
  /** When a person of the firm looked at it, and who. */
  readonly seen?: { readonly t: number; readonly by: Person };
  /** A wrong one that left ends in one of these two ways. */
  readonly end?: 'fixed' | 'noticed';
  readonly endAt?: number;
}
export type Person = 'you' | 'sam';

/** A request that somebody has checked, kept for trials. The record is thrown away after two weeks, these are not. */
export interface Example {
  readonly request: Request;
  readonly revision: number;
  /** A mistake that a better version does not make. A trial replays these first. */
  readonly caught: boolean;
}

export interface Client {
  /** The first step at which the shop may ask for help. */
  readonly asksAt: number;
  readonly status: 'away' | 'asks' | 'building' | 'runs' | 'gone';
  readonly program?: number;
  readonly version?: Version;
  /** The version before, to go back to. */
  readonly before?: Version;
  readonly approve: Approval;
  readonly sample: Sample;
  readonly stopped: boolean;
  readonly trust: number;
  readonly proof: Readonly<Partial<Record<Kind, Proof>>>;
  /** When the client noticed something wrong, in the last five working days. */
  readonly noticed: readonly number[];
  readonly examples: readonly Example[];
  /** With how many examples the installed version was tried. Zero means that nothing has been shown. */
  readonly tried: number;
  readonly calls: number;
  readonly unpaid: boolean;
  /** Weeks without a call: all, and since the last time the shop grew. */
  readonly good: number;
  readonly sinceGrown: number;
  readonly grown: number;
  readonly halfPaid: boolean;
  /** Requests of this week, and how many of them the system answered in time. */
  readonly came: number;
  readonly served: number;
  /** Does it run on the large model, and how many requests has that answered this week? */
  readonly large: boolean;
  readonly onLarge: number;
  /** Does the player know that notes are written by hand here? */
  readonly knowsNotes: boolean;
}

/** One program can serve several shops. Each of them has a version of its own installed. */
export interface Program {
  readonly id: number;
  readonly family: Family;
  readonly version: Version;
  /** A new version that the agents have finished and that you have not read yet. */
  readonly pending?: Version;
  /** Somebody saw what the last repair broke. */
  readonly flawSeen: boolean;
  /** It has run at some shop. Only then can another shop have it. */
  readonly built: boolean;
}

export type Job =
  | { readonly id: string; readonly kind: 'build'; readonly shop: ShopId; readonly left: number }
  | { readonly id: string; readonly kind: 'try'; readonly shop: ShopId; readonly program: number; readonly left: number }
  | { readonly id: string; readonly kind: 'review'; readonly program: number; readonly left: number }
  | { readonly id: string; readonly kind: 'search'; readonly shop: ShopId; readonly cases: readonly number[] };
export interface AgentWork { readonly what: 'build' | 'repair'; readonly program: number; readonly shop?: ShopId; readonly left: number; readonly version: Version }

/** What a player may read about. Nothing is written here before somebody could know it. */
export type News = { readonly t: number; readonly shop?: ShopId; readonly program?: number; readonly source?: SourceId; readonly count?: number; readonly money?: number; readonly cause?: Cause;
  /** The request behind it, while it is on record, or the example that failed in a trial. */
  readonly case?: number; readonly example?: Example } & {
  readonly what:
    | 'asks' | 'starts' | 'found' | 'noticed' | 'call' | 'late' | 'repaired' | 'failed' | 'installed' | 'gone' | 'neighbours' | 'grown'
    | 'spared' | 'half' | 'week' | 'quit' | 'review';
};
/** The clock stops by itself only at these. */
export const STOPS: readonly News['what'][] = ['asks', 'starts', 'found', 'noticed', 'call', 'failed', 'gone', 'quit'];

export interface WeekRow {
  readonly week: number;
  readonly fees: number;
  readonly once: number;
  readonly odd: number;
  readonly paid: number;
  readonly clients: number;
  /** Steps of your desk and of Sam. */
  readonly yours: number;
  readonly sams: number;
  /** Wrong requests that left, whether or not anybody noticed. The screen shows it only as far as it is known. */
  readonly wrongLeft: number;
  readonly late: number;
}

export interface City {
  readonly rules: number;
  readonly seed: number;
  readonly t: number;
  readonly bank: number;
  readonly assets: readonly Asset[];
  readonly clients: Readonly<Record<ShopId, Client>>;
  readonly programs: readonly Program[];
  /** Every change so far of each source, and how many of them the player knows. */
  readonly changes: Readonly<Record<SourceId, readonly Change[]>>;
  readonly known: Readonly<Record<SourceId, number>>;
  readonly waiting: readonly Case[];
  readonly record: readonly Case[];
  /** Cases of the sample that nobody has opened yet. */
  readonly sampled: readonly number[];
  readonly jobs: readonly Job[];
  readonly agents: readonly AgentWork[];
  /** The job that the player wants done first. */
  readonly first: string | null;
  /** Is a new version tried at every shop before it runs there? */
  readonly trials: boolean;
  readonly nextCase: number;
  readonly now: Omit<WeekRow, 'week' | 'clients'> & { readonly samToday: number };
  readonly weeks: readonly WeekRow[];
  readonly news: readonly News[];
}

type Draft<T> = T extends readonly (infer U)[] ? Draft<U>[] : T extends object ? { -readonly [K in keyof T]: Draft<T[K]> } : T;
type Open = Draft<City>;

const EMPTY_WEEK = { fees: 0, once: 0, odd: 0, paid: 0, yours: 0, sams: 0, wrongLeft: 0, late: 0, samToday: 0 };
/** A new object each time: two clients must never share a list. */
const newClient = (): Omit<Client, 'asksAt'> => ({
  status: 'away', approve: 'all', sample: 0, stopped: false, trust: START_TRUST, proof: {}, noticed: [], examples: [], tried: 0, calls: 0, unpaid: false,
  good: 0, sinceGrown: 0, grown: 0, halfPaid: false, came: 0, served: 0, large: false, onLarge: 0, knowsNotes: false,
});
const each = <K extends string, V>(keys: readonly K[], value: (key: K) => V) => Object.fromEntries(keys.map((key) => [key, value(key)])) as Record<K, V>;

export function newCity(seed: number = FIRST_CITY): City {
  const city: City = {
    rules: RULES, seed, t: 0, bank: 0, assets: [], clients: each(SHOPS, (shop) => ({ ...newClient(), asksAt: factsOf(seed).asks[shop] })), programs: [],
    changes: each(SOURCES, () => []), known: each(SOURCES, () => 0), waiting: [], record: [], sampled: [], jobs: [], agents: [],
    first: null, trials: true, nextCase: 1, now: EMPTY_WEEK, weeks: [], news: [],
  };
  const open = structuredClone(city) as Open;
  startDay(open);
  ask(open);
  return open as City;
}

/* Reading a city */

export const sourceOf = (city: Pick<City, 'seed'>, shop: ShopId) => factsOf(city.seed).source[shop];
export const running = (city: City) => SHOPS.filter((shop) => city.clients[shop].status === 'runs');
export const feeOf = (city: City, shop: ShopId) => Math.round(shopInfo[shop].fee * GROWTH.fee ** city.clients[shop].grown);
export const isWrong = ({ got, right }: Pick<Case, 'got' | 'right'>) => got !== right;
/** A wrong answer is with the client, and nobody has put it right or noticed it. */
export const isLoose = (one: Case) => one.state === 'left' && isWrong(one) && !one.end;
/** What comes in every week without anything new, after wages and rent. */
export const repeating = (city: City) =>
  running(city).reduce((sum, shop) => sum + feeOf(city, shop) - (city.clients[shop].large ? weekly(city, shop) * LARGE_COST : 0), 0) - city.assets.reduce((sum, asset) => sum + prices[asset].weekly, 0) - LIVING;
/** Requests of a shop that left without a look and are still on record. */
export const unopened = (city: City, shop: ShopId) => city.record.filter((one) => one.shop === shop && one.state === 'left' && !one.seen && !one.end);

export function causeOf(one: Pick<Case, 'version' | 'revision' | 'request' | 'right'>, source: SourceId): Cause {
  const { version, revision, request } = one;
  const knows = { ...version, knows: { ...version.knows, [source]: revision } };
  if ('back' in request && !version.notes) return 'note';
  if (answerTo(request, source, revision, false, version).got !== answerTo(request, source, revision, false, knows).got) return 'changed';
  if (version.flaw && answerTo(request, source, revision, false, { ...version, flaw: false }).got !== answerTo(request, source, revision, false, version).got) return 'flaw';
  return 'slip';
}

/** Everything on your desk, in the order in which it will be done. The deadlines come first, and building takes what is left. */
export type DeskJob = { readonly id: string; readonly kind: Job['kind'] | 'check' | 'sample'; readonly shop?: ShopId; readonly left: number; readonly due?: number };
export function deskOf(city: City): readonly DeskJob[] {
  const checks = running(city).flatMap((shop): DeskJob[] => {
    const mine = city.waiting.filter((one) => one.shop === shop);
    return mine.length ? [{ id: `check:${shop}`, kind: 'check', shop, left: mine.length, due: Math.min(...mine.map(({ request }) => request.due)) }] : [];
  });
  const rest = city.jobs.map((job): DeskJob => ({ id: job.id, kind: job.kind, left: job.kind === 'search' ? job.cases.length : job.left, ...('shop' in job ? { shop: job.shop } : {}) }));
  const sample: DeskJob[] = city.sampled.length ? [{ id: 'sample', kind: 'sample', left: city.sampled.length }] : [];
  const rank = { check: 0, search: 1, review: 2, try: 3, sample: 4, build: 5 };
  return [...checks, ...rest, ...sample].map((job, i) => ({ job, i }))
    .sort((a, b) => Number(b.job.id === city.first) - Number(a.job.id === city.first) || rank[a.job.kind] - rank[b.job.kind] || (a.job.due ?? 0) - (b.job.due ?? 0) || a.i - b.i)
    .map(({ job }) => job);
}

/** What a repair of this program would teach it now. Empty when there is nothing that the player has seen. */
export function lessonsOf(city: City, id: number): { readonly sources: readonly SourceId[]; readonly notes: boolean; readonly flaw: boolean } {
  const program = city.programs.find((one) => one.id === id);
  const shops = SHOPS.filter((shop) => city.clients[shop].program === id && city.clients[shop].status !== 'gone');
  if (!program) return { sources: [], notes: false, flaw: false };
  return {
    sources: [...new Set(shops.map((shop) => sourceOf(city, shop)))].filter((source) => city.known[source] > (program.version.knows[source] ?? 0)),
    notes: !program.version.notes && shops.some((shop) => city.clients[shop].knowsNotes),
    flaw: program.flawSeen && program.version.flaw,
  };
}

/* Orders */

export type Order =
  | { readonly do: 'take'; readonly shop: ShopId; /** A program that you have, or nothing for a new one. */ readonly reuse?: number }
  | { readonly do: 'approve'; readonly shop: ShopId; readonly approve: Approval }
  | { readonly do: 'sample'; readonly shop: ShopId; readonly sample: Sample }
  | { readonly do: 'model'; readonly shop: ShopId; readonly large: boolean }
  | { readonly do: 'stop'; readonly shop: ShopId; readonly stopped: boolean }
  | { readonly do: 'first'; readonly job: string | null }
  /** Opens everything at a shop that left without a look. */
  | { readonly do: 'search'; readonly shop: ShopId }
  | { readonly do: 'repair'; readonly program: number }
  /** Puts the version from before back. */
  | { readonly do: 'back'; readonly shop: ShopId }
  | { readonly do: 'trials'; readonly trials: boolean }
  | { readonly do: 'buy' | 'sell'; readonly asset: Asset }
  | { readonly do: 'leave'; readonly shop: ShopId };

/** The same city comes back when an order is not possible. */
export function order(city: City, command: Order): City {
  if (!isPossible(city, command)) return city;
  const open = structuredClone(city) as Open;
  obey(open, command);
  return open as City;
}

function obey(open: Open, command: Order) {
  const city = open as City;
  switch (command.do) {
    case 'take': {
      const { shop, reuse } = command;
      const { family, build } = shopInfo[shop];
      const source = sourceOf(city, shop);
      const id = reuse ?? Math.max(0, ...open.programs.map((one) => one.id)) + 1;
      if (reuse === undefined) {
        // Your agents look at the papers of today, so a new program starts with what is true now.
        open.known[source] = open.changes[source].length;
        const version = { no: 1, knows: { [source]: open.changes[source].length }, notes: false, flaw: false };
        open.programs.push({ id, family, version, flawSeen: false, built: false });
        open.agents.push({ what: 'build', program: id, shop, left: work.agents, version });
      } else open.jobs.push({ id: `build:${shop}`, kind: 'build', shop, left: Math.ceil(build * work.reuse) });
      Object.assign(open.clients[shop], { status: 'building', program: id });
      break;
    }
    case 'approve':
      open.clients[command.shop].approve = command.approve;
      open.waiting = open.waiting.filter((one) => {
        if (one.shop !== command.shop || waits(one as Case, command.approve)) return true;
        letGo(open, one);
        return false;
      });
      break;
    case 'sample': open.clients[command.shop].sample = command.sample; break;
    case 'model': {
      const client = open.clients[command.shop];
      // Another model is another system: what people have checked says nothing about it.
      Object.assign(client, { large: command.large, proof: {}, tried: 0 });
      break;
    }
    case 'stop': open.clients[command.shop].stopped = command.stopped; break;
    case 'first': open.first = command.job; break;
    case 'search': {
      const cases = unopened(city, command.shop).map((one) => one.id);
      open.sampled = open.sampled.filter((id) => !cases.includes(id));
      open.jobs = [...open.jobs.filter((job) => job.id !== `search:${command.shop}`), { id: `search:${command.shop}`, kind: 'search', shop: command.shop, cases }];
      break;
    }
    case 'repair': startRepair(open, command.program); break;
    case 'back': {
      const client = open.clients[command.shop];
      const { version, before } = client;
      Object.assign(client, { version: before, before: version, proof: {} });
      break;
    }
    case 'trials': open.trials = command.trials; break;
    case 'buy': open.bank -= prices[command.asset].once; open.assets.push(command.asset); break;
    case 'sell': {
      const gone = open.assets.filter((asset) => asset === command.asset || command.asset === 'office');
      // Whoever goes in the middle of a week is paid for every day that has begun.
      const days = Math.ceil((open.t % WEEK) / DAY) / (WEEK / DAY);
      const owed = Math.min(open.bank, Math.round(gone.reduce((sum, asset) => sum + prices[asset].weekly, 0) * days));
      open.bank -= owed;
      open.now.paid += owed;
      open.assets = open.assets.filter((asset) => !gone.includes(asset));
      break;
    }
    case 'leave': lose(open, command.shop); break;
  }
}

export function isPossible(city: City, command: Order): boolean {
  const client = 'shop' in command ? city.clients[command.shop] : undefined;
  const runs = client?.status === 'runs';
  switch (command.do) {
    case 'take': {
      const { reuse, shop } = command;
      const program = city.programs.find((one) => one.id === reuse);
      return client?.status === 'asks' && (reuse === undefined || (program?.family === shopInfo[shop].family && program.built));
    }
    case 'approve': return runs && APPROVALS.includes(command.approve);
    case 'sample': return runs && SAMPLES.includes(command.sample);
    case 'model': return runs && client.large !== command.large;
    case 'stop': return runs;
    case 'first': return command.job === null || deskOf(city).some(({ id }) => id === command.job);
    case 'search': return runs && unopened(city, command.shop).length > 0;
    case 'repair': {
      const { sources, notes, flaw } = lessonsOf(city, command.program);
      return (sources.length > 0 || notes || flaw) && !busy(city, command.program);
    }
    case 'back': return runs && !!client.before;
    case 'trials': return true;
    case 'buy': return !city.assets.includes(command.asset) && city.bank >= prices[command.asset].once && (command.asset === 'office' || city.assets.includes('office'));
    case 'sell': return city.assets.includes(command.asset);
    case 'leave': return runs || client?.status === 'building';
  }
}
const busy = (city: Pick<City, 'agents' | 'jobs'>, program: number) =>
  city.agents.some((one) => one.program === program) || city.jobs.some((job) => (job.kind === 'review' || job.kind === 'try') && job.program === program);

function startRepair(open: Open, id: number) {
  const { sources, notes } = lessonsOf(open as City, id);
  const program = open.programs.find((one) => one.id === id)!;
  const { no, knows } = program.version;
  const version: Version = {
    no: no + 1, knows: { ...knows, ...Object.fromEntries(sources.map((source) => [source, open.known[source]])) },
    notes: program.version.notes || notes, flaw: luck(open.seed, 4, id, no)() < REGRESSION,
  };
  open.agents.push({ what: 'repair', program: id, left: work.agents, version });
}

/* Time */

/** Plays some steps. Two calls give the same as one. */
export const advance = (city: City, steps: number): City => playWith(city, steps, steps, () => []);

/** Plays until something needs a decision, or at most so many steps. */
export function untilNews(city: City, most: number): City {
  const open = structuredClone(city) as Open;
  for (let i = 0; i < most; i++) {
    const told = open.news.at(-1);
    step(open);
    if (open.news.slice(told ? open.news.lastIndexOf(told) + 1 : 0).some(({ what }) => STOPS.includes(what))) break;
  }
  return open as City;
}

/** Plays with somebody who gives orders every so many steps. The same as `advance` and `order` in turns, only faster. */
export function playWith(city: City, steps: number, every: number, player: (city: City) => Iterable<Order>): City {
  const open = structuredClone(city) as Open;
  for (let i = 0; i < steps; i++) {
    if (i % every === 0) for (const command of player(open as City)) if (isPossible(open as City, command)) obey(open, command);
    step(open);
  }
  return open as City;
}

/** One step always has this order, also when several things fall on the same minute. */
function step(open: Open) {
  agentsWork(open);
  bringIn(open);
  yourStep(open);
  samStep(open);
  open.t++;
  deadlines(open);
  if (open.t % NOTICE === 0) notices(open);
  if (open.t % WEEK === 0) closeWeek(open);
  if (open.t % DAY === 0) startDay(open);
  ask(open);
}
const NOTICE = 10;
/** New requests come in only at these steps. */
const DELIVERY = 5;

const tell = (open: Open, news: Omit<News, 't'>) => {
  open.news.push({ t: open.t, ...news });
  if (open.news.length > 200) open.news.splice(0, 100);
};

function startDay(open: Open) {
  open.now.samToday = 0;
  for (const source of SOURCES) {
    const change = changeOn(open.seed, source, dayOf(open.t));
    if (change) open.changes[source].push({ ...change, t: open.t });
  }
  open.record = open.record.filter((one) => one.request.t > open.t - RECORD);
  tidy(open);
}

/** Nobody spends time on a request that is no longer on record, or that the client has already noticed. */
function tidy(open: Open) {
  const alive = new Set(open.record.filter((one) => !one.seen && !one.end).map(({ id }) => id));
  open.sampled = open.sampled.filter((id) => alive.has(id));
  for (const job of open.jobs) if (job.kind === 'search') job.cases = job.cases.filter((id) => alive.has(id));
  open.jobs = open.jobs.filter((job) => job.kind !== 'search' || job.cases.length > 0);
}

function ask(open: Open) {
  for (const shop of SHOPS) {
    const client = open.clients[shop];
    if (client.status !== 'away' || client.asksAt > open.t) continue;
    client.status = 'asks';
    tell(open, { what: 'asks', shop });
  }
}

function agentsWork(open: Open) {
  for (const one of open.agents) one.left--;
  for (const { what, program: id, shop, version } of open.agents.filter(({ left }) => left <= 0)) {
    if (what === 'build' && shop) {
      if (open.clients[shop].status === 'building') open.jobs.push({ id: `build:${shop}`, kind: 'build', shop, left: shopInfo[shop].build });
      continue;
    }
    open.programs.find((one) => one.id === id)!.pending = version;
    open.jobs.push({ id: `review:${id}`, kind: 'review', program: id, left: work.review });
    tell(open, { what: 'review', program: id });
  }
  open.agents = open.agents.filter(({ left }) => left > 0);
}

/** Must a person look before it leaves? */
export const waits = ({ request, sure }: Pick<Case, 'request' | 'sure'>, approve: Approval) =>
  'private' in request || approve === 'all' || (approve === 'unsure' && !sure);

function bringIn(open: Open) {
  if (open.t % DELIVERY) return;
  for (const shop of SHOPS) {
    const client = open.clients[shop];
    if (client.status !== 'runs') continue;
    const source = sourceOf(open, shop);
    const revision = open.changes[source].length;
    const version = runsAs(client, client.version!);
    const spared: number[] = [];
    for (const request of requestsOn(open.seed, shop, dayOf(open.t), GROWTH.volume ** client.grown)) {
      if (request.t !== open.t) continue;
      client.came++;
      const one: Draft<Case> = {
        id: open.nextCase++, request, shop, revision, version, ...answerTo(request, source, revision, isLoud(open, source), version), state: 'waits',
      };
      if (client.stopped) {
        // Nobody uses what it would have written, but the player may see it afterwards.
        open.record.push({ ...one, state: 'hand' });
        if (isWrong(one)) spared.push(one.id);
        continue;
      }
      if (client.large) client.onLarge++;
      if (waits(one as Case, client.approve)) open.waiting.push(one);
      else letGo(open, one);
    }
    if (spared.length) tell(open, { what: 'spared', shop, count: spared.length, case: spared[0]! });
  }
}
const isLoud = (open: Open, source: SourceId) => open.changes[source].at(-1)?.quiet === false;

/** The program of a shop, on the model that the shop has. */
const runsAs = ({ large }: Draft<Client>, version: Draft<Version>): Draft<Version> => (large ? { ...version, large: true } : version);

/** It leaves as the system wrote it. */
function letGo(open: Open, one: Draft<Case>) {
  const client = open.clients[one.shop];
  one.state = 'left';
  one.out = open.t;
  client.served++;
  if (isWrong(one)) open.now.wrongLeft++;
  if (one.request.draw < client.sample) open.sampled.push(one.id);
  open.record.push(one);
}

function yourStep(open: Open) {
  const job = deskOf(open as City)[0];
  if (job) {
    open.now.yours++;
    if (job.kind === 'check' || job.kind === 'search' || job.kind === 'sample') lookAt(open, job, 'you');
    else goOn(open, job);
  } else if (open.now.odd < ODD_STEPS * ODD) {
    open.now.odd += ODD;
    open.bank += ODD;
  }
  if (open.first && !deskOf(open as City).some(({ id }) => id === open.first)) open.first = null;
}

/** Sam reads and puts right. Building and trying stay with you. */
function samStep(open: Open) {
  if (!open.assets.includes('sam') || open.now.samToday >= SAM_STEPS) return;
  const job = deskOf(open as City).find(({ kind }) => kind === 'check' || kind === 'search' || kind === 'sample');
  if (!job) return;
  open.now.samToday++;
  open.now.sams++;
  lookAt(open, job, 'sam');
}

/** A person looks at one request. */
function lookAt(open: Open, { kind, shop }: DeskJob, by: Person) {
  if (kind === 'check') {
    const at = open.waiting.reduce((best, one, i) => (one.shop === shop && (best < 0 || one.request.due < open.waiting[best]!.request.due) ? i : best), -1);
    const [one] = open.waiting.splice(at, 1);
    one!.state = 'approved';
    one!.out = open.t;
    open.clients[shop!].served++;
    open.record.push(one!);
    see(open, one!, by);
    return;
  }
  const job = open.jobs.find((other) => other.id === `search:${shop}`);
  const cases = kind === 'search' && job?.kind === 'search' ? job.cases : open.sampled;
  const id = cases.shift();
  if (kind === 'search' && !cases.length) open.jobs = open.jobs.filter((other) => other !== job);
  const one = open.record.find((other) => other.id === id);
  if (!one || one.seen || one.end) return;
  see(open, one, by);
  if (isWrong(one)) Object.assign(one, { end: 'fixed', endAt: open.t });
}

function see(open: Open, one: Draft<Case>, by: Person) {
  const client = open.clients[one.shop];
  one.seen = { t: open.t, by };
  keep(client, { request: one.request, revision: one.revision, caught: isWrong(one) && causeOf(one as Case, sourceOf(open, one.shop)) !== 'slip' });
  if (client.version?.no === one.version.no && client.large === !!one.version.large) {
    const kind = kindOf(one.request, one.sure);
    const { seen, wrong, sureWrong } = client.proof[kind] ?? { seen: 0, wrong: 0, sureWrong: 0 };
    client.proof[kind] = { seen: seen + 1, wrong: wrong + Number(isWrong(one)), sureWrong: sureWrong + Number(isWrong(one) && one.sure) };
  }
  learn(open, one, 'found');
}

/** As many as the lab can replay. When there is no room, the oldest that was right goes first. */
function keep(client: Draft<Client>, example: Draft<Example>) {
  client.examples.push(example);
  if (client.examples.length > TRIAL.lab) client.examples.splice(Math.max(0, client.examples.findIndex(({ caught }) => !caught)), 1);
}

/** Whoever sees a wrong request also sees why. A system that stops at a new print or rule shows it too. */
function learn(open: Open, one: Draft<Case>, what: 'found' | 'noticed') {
  const source = sourceOf(open, one.shop);
  const client = open.clients[one.shop];
  const loud = !one.sure && one.revision > (one.version.knows[source] ?? 0) && open.changes[source][one.revision - 1]?.quiet === false;
  if (!isWrong(one) && !loud) return;
  const cause = loud ? 'changed' : causeOf(one as Case, source);
  if (cause === 'changed' && open.known[source] < one.revision) {
    open.known[source] = one.revision;
    tell(open, { what, shop: one.shop, source, cause, case: one.id });
  } else if (cause === 'note' && !client.knowsNotes) {
    client.knowsNotes = true;
    tell(open, { what, shop: one.shop, cause, case: one.id });
  } else if (cause === 'flaw') {
    const program = open.programs.find(({ id }) => id === client.program)!;
    if (!program.version.flaw || program.flawSeen) return;
    program.flawSeen = true;
    tell(open, { what, shop: one.shop, program: program.id, cause, case: one.id });
  }
}

function goOn(open: Open, { id }: DeskJob) {
  const job = open.jobs.find((one) => one.id === id)!;
  if (job.kind === 'search' || --job.left > 0) return;
  open.jobs = open.jobs.filter((one) => one !== job);
  if (job.kind === 'build') offer(open, open.clients[job.shop].program!);
  if (job.kind === 'review') {
    const program = open.programs.find((one) => one.id === job.program)!;
    program.version = program.pending!;
    delete program.pending;
    program.flawSeen = false;
    tell(open, { what: 'repaired', program: program.id });
    offer(open, program.id);
  }
  if (job.kind === 'try') tryAt(open, job.shop, job.program);
}

/** Takes the version of a program to every shop that does not have it yet. */
function offer(open: Open, id: number) {
  const { version } = open.programs.find((one) => one.id === id)!;
  for (const shop of SHOPS) {
    const client = open.clients[shop];
    if (open.jobs.some((job) => job.id === `try:${shop}`)) continue;
    const built = client.status === 'building' && !open.jobs.some((job) => job.id === `build:${shop}`) && !open.agents.some((one) => one.shop === shop);
    if (client.program !== id || !(built || (client.status === 'runs' && client.version!.no !== version.no))) continue;
    // A new client always gets a trial.
    if (built || open.trials) open.jobs.push({ id: `try:${shop}`, kind: 'try', shop, program: id, left: open.assets.includes('lab') ? work.labTrial : work.trial });
    else install(open, shop, version, 0);
  }
}

/** The deliveries that are on their way to a shop, today and in the next days. Every supplier says when the truck comes. */
export function comingTo(city: City, shop: ShopId, days = 2): readonly { readonly t: number; readonly count: number }[] {
  const all = Array.from({ length: days }, (_, i) => requestsOn(city.seed, shop, dayOf(city.t) + i, GROWTH.volume ** city.clients[shop].grown)).flat().filter(({ t }) => t >= city.t);
  return [...new Set(all.map(({ t }) => t))].map((t) => ({ t, count: all.filter((one) => one.t === t).length }));
}

/** What a new client can show: the papers of the last two days that have already come in. */
function papersOf(open: Open, shop: ShopId): Draft<Example>[] {
  const changes = open.changes[sourceOf(open, shop)];
  return [dayOf(open.t) - 1, dayOf(open.t)].filter((day) => day >= 0).flatMap((day) => requestsOn(open.seed, shop, day)).filter(({ t }) => t <= open.t)
    .map((request) => ({ request: request as Draft<Request>, revision: changes.filter(({ t }) => t <= request.t).length, caught: false }));
}

/** A trial replays what people have checked at this shop. It can only show a mistake for which there is an example. */
function tryAt(open: Open, shop: ShopId, id: number) {
  const program = open.programs.find((one) => one.id === id)!;
  const client = open.clients[shop];
  const version = runsAs(client, program.version);
  const source = sourceOf(open, shop);
  const most = open.assets.includes('lab') ? TRIAL.lab : TRIAL.desk;
  // An old print or rule proves nothing about a version that has learned the next one.
  const all = (client.status === 'runs' ? client.examples : papersOf(open, shop)).filter(({ revision }) => revision >= (program.version.knows[source] ?? 0));
  const examples = [...all.filter(({ caught }) => !caught), ...all.filter(({ caught }) => caught)].slice(-most);
  const failures = examples.flatMap((example) => {
    const { request, revision } = example as Example;
    const answer = answerTo(request, source, revision, false, version);
    if (!answer.sure || !isWrong(answer)) return [];
    const cause = causeOf({ request, revision, version, right: answer.right }, source);
    return cause === 'slip' ? [] : [{ cause, example }];
  });
  const causes = failures.map(({ cause }) => cause);
  if (!failures.length) return install(open, shop, program.version, examples.length);
  if (causes.includes('changed')) open.known[source] = Math.max(open.known[source], ...failures.map(({ example }) => example.revision));
  if (causes.includes('note')) client.knowsNotes = true;
  if (causes.includes('flaw')) program.flawSeen = true;
  open.jobs = open.jobs.filter((job) => !(job.kind === 'try' && job.program === id));
  tell(open, { what: 'failed', shop, program: id, ...failures[0]! });
  // A repair that is already on its way comes first, and the shop gets another trial after it.
  if (!busy(open as City, id)) startRepair(open, id);
}

function install(open: Open, shop: ShopId, version: Draft<Version>, tried: number) {
  const client = open.clients[shop];
  if (client.status === 'building') {
    client.status = 'runs';
    const money = shopInfo[shop].once / 2;
    open.bank += money;
    open.now.once += money;
    open.programs.find(({ id }) => id === client.program)!.built = true;
    tell(open, { what: 'starts', shop, money, count: tried });
  } else {
    client.before = client.version!;
    client.stopped = false;
    tell(open, { what: 'installed', shop, count: tried });
  }
  client.version = version;
  client.proof = {};
  client.tried = tried;
}

/** Requests in a normal week. */
export const weekly = (open: Pick<City, 'seed' | 'clients'>, shop: ShopId) => shopInfo[shop].volume * factsOf(open.seed).size * GROWTH.volume ** open.clients[shop].grown;

function deadlines(open: Open) {
  const late = open.waiting.filter((one) => one.request.due <= open.t);
  if (!late.length) return;
  open.waiting = open.waiting.filter((one) => one.request.due > open.t);
  const count: Partial<Record<ShopId, number>> = {};
  for (const one of late) {
    one.state = 'late';
    open.record.push(one);
    open.now.late++;
    open.clients[one.shop].trust -= LATE / weekly(open, one.shop);
    count[one.shop] = (count[one.shop] ?? 0) + 1;
  }
  for (const [shop, number] of Object.entries(count)) tell(open, { what: 'late', shop: shop as ShopId, count: number });
}
/** Trust that is lost when a week of requests would all be late, or all be noticed as wrong. */
const LATE = 60;
const NOTICED = 150;
const CALLED = 20;

function notices(open: Open) {
  let any = false;
  for (const one of open.record) {
    if (!isLoose(one as Case) || one.request.due + one.request.notice > open.t) continue;
    const client = open.clients[one.shop];
    any = true;
    Object.assign(one, { end: 'noticed', endAt: open.t });
    if (client.status !== 'runs') continue;
    // After a call, the rest of the same week belongs to the same trouble.
    if (!client.unpaid) client.trust -= NOTICED / weekly(open, one.shop);
    client.noticed = [...client.noticed.filter((t) => t > open.t - WEEK), open.t];
    learn(open, one, 'noticed');
    if (client.unpaid || client.noticed.length < callAt(weekly(open, one.shop))) continue;
    client.unpaid = true;
    client.calls++;
    client.trust -= CALLED;
    client.noticed = [];
    tell(open, { what: 'call', shop: one.shop, case: one.id });
  }
  if (any) tidy(open);
  for (const shop of running(open as City)) if (open.clients[shop].trust <= 0) lose(open, shop);
}

/** A shop that left never comes back, and the others hear of it. */
function lose(open: Open, shop: ShopId) {
  open.clients[shop].status = 'gone';
  open.waiting = open.waiting.filter((one) => one.shop !== shop);
  const gone = new Set(open.record.filter((one) => one.shop === shop).map(({ id }) => id));
  open.sampled = open.sampled.filter((id) => !gone.has(id));
  open.jobs = open.jobs.filter((job) => !('shop' in job && job.shop === shop));
  open.agents = open.agents.filter((one) => one.shop !== shop);
  // Half a program is no use to anybody.
  open.programs = open.programs.filter((one) => one.built || one.id !== open.clients[shop].program);
  for (const other of SHOPS) {
    const client = open.clients[other];
    if (client.status === 'away' && client.asksAt < Number.MAX_SAFE_INTEGER) client.asksAt = Math.max(client.asksAt, open.t) + 4 * WEEK;
    client.trust = Math.max(client.trust - 5, Math.min(client.trust, 5));
  }
  tell(open, { what: 'gone', shop });
}

function closeWeek(open: Open) {
  let models = 0;
  for (const shop of running(open as City)) {
    const client = open.clients[shop];
    const share = client.served / Math.max(1, client.came);
    // A shop that started in the middle of the week pays for the days since then.
    const days = Math.min(1, client.came / (weekly(open, shop) * 0.8));
    const money = client.unpaid ? 0 : Math.round(feeOf(open as City, shop) * share * days);
    open.bank += money;
    open.now.fees += money;
    if (client.unpaid || share < 0.5) {
      client.good = client.sinceGrown = 0;
      if (!client.unpaid) client.trust -= 8;
    } else {
      client.good++;
      client.sinceGrown++;
      client.trust = Math.min(100, client.trust + 6);
    }
    if (client.good >= GOOD_WEEKS && !client.halfPaid) {
      client.halfPaid = true;
      const half = shopInfo[shop].once / 2;
      open.bank += half;
      open.now.once += half;
      tell(open, { what: 'half', shop, money: half });
    }
    if (client.sinceGrown >= GROW_AFTER && client.trust >= 80 && client.grown < GROWTH.most) {
      client.grown++;
      client.sinceGrown = 0;
      tell(open, { what: 'grown', shop });
    }
    models += client.onLarge * LARGE_COST;
    Object.assign(client, { came: 0, served: 0, onLarge: 0, unpaid: false });
    if (client.trust <= 0) lose(open, shop);
  }
  // Nora rents the empty window next door when her shop does well.
  if (open.clients.nora.good >= 10 && open.clients.nora2.status === 'away') open.clients.nora2.asksAt = open.t;
  const owed = Math.round(models) + LIVING + open.assets.reduce((sum, asset) => sum + prices[asset].weekly, 0);
  const due = Math.min(open.bank, owed);
  // Sam takes what there is, and goes.
  if (open.assets.includes('sam') && due < owed) {
    open.assets = open.assets.filter((asset) => asset !== 'sam');
    tell(open, { what: 'quit' });
  }
  open.bank -= due;
  const paid = open.now.paid + due;
  const { samToday: _, ...now } = open.now;
  open.weeks.push({ week: weekOf(open.t - 1), ...now, paid, clients: running(open as City).length });
  tell(open, { what: 'week', money: now.fees + now.once + now.odd - paid });
  open.now = { ...EMPTY_WEEK };
}
