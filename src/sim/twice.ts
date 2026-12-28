import { SHOPS, type Shop } from './weeks';

/**
 * Build it twice? Frank wants the reader that already works at Nora's. It reads the slip that comes with a delivery.
 * Every week somebody asks for a change, and the player decides whose slips it touches. Nothing here knows whether a
 * line comes out right: `judge` reads it twice, with the rules the shop has and with the rules the shop needs.
 */

export const CHANGES = ['comma', 'pack', 'later', 'skip', 'net', 'date'] as const;
export type ChangeId = (typeof CHANGES)[number];
/** The same at every shop, or each shop in its own way. */
export type Kind = 'rule' | 'setting';
type Rules = Readonly<Record<ChangeId, boolean>>;

/** How each shop counts. */
export const needs: Readonly<Record<Shop, Rules>> = {
  nora: { comma: true, later: true, date: true, pack: true, net: true, skip: false },
  frank: { comma: true, later: true, date: true, pack: false, net: false, skip: true },
};

/** One line on a slip, as it is printed. */
export interface Line {
  readonly pieces: number;
  readonly what: string;
  readonly price: string;
  /** "3 x 2": the second number. */
  readonly each?: number;
  /** Percent off. */
  readonly off?: number;
  readonly back?: true;
  readonly later?: true;
  readonly newDate?: true;
}

const line = (pieces: number, what: string, price: string, more: Partial<Line> = {}): Line => ({ pieces, what, price, ...more });

/** Two lines for every change at every shop: the ones that it repairs or could break. */
export const slips: Readonly<Record<ChangeId, Readonly<Record<Shop, readonly Line[]>>>> = {
  comma: {
    nora: [line(4, 'Chain, 10 gears', '14,50'), line(6, 'Tube, 26 inch', '5,20')],
    frank: [line(2, 'Oil filter', '8,90'), line(1, 'Fan belt', '23,40')],
  },
  pack: {
    nora: [line(3, 'Brake pads', '9.00', { each: 2 }), line(5, 'Pedals', '18.00', { each: 2 })],
    frank: [line(3, 'Engine oil, litres', '31.00', { each: 5 }), line(2, 'Coolant, litres', '12.00', { each: 4 })],
  },
  later: {
    nora: [line(4, 'Saddle, wide', '22.00', { later: true }), line(2, 'Bell, loud', '6.00', { later: true })],
    frank: [line(4, 'Brake disc', '48.00', { later: true }), line(1, 'Clutch kit', '160.00', { later: true })],
  },
  skip: {
    nora: [line(2, 'Lock, 90 cm', '19.00', { back: true }), line(1, 'Pump, short', '11.00', { back: true })],
    frank: [line(2, 'Old battery', '15.00', { back: true }), line(1, 'Old starter', '40.00', { back: true })],
  },
  net: {
    nora: [line(10, 'Handlebar tape', '8.00', { off: 25 }), line(8, 'Grips, black', '6.00', { off: 50 })],
    frank: [line(4, 'Spark plug', '10.00', { off: 20 }), line(2, 'Wiper blade', '14.00', { off: 50 })],
  },
  date: {
    nora: [line(5, 'Spoke, 260 mm', '1.00', { newDate: true }), line(2, 'Kickstand', '16.00', { newDate: true })],
    frank: [line(1, 'Water pump', '75.00', { newDate: true }), line(3, 'Head lamp', '28.00', { newDate: true })],
  },
};

export interface Asked {
  readonly id: ChangeId;
  readonly asks: Shop;
  /** Only the slips of this shop change. */
  readonly only?: Shop;
}

export interface Season {
  readonly supplier: Readonly<Record<Shop, string>>;
  readonly asked: readonly Asked[];
}

export const seasons: readonly Season[] = [
  {
    supplier: { nora: 'North Wholesale', frank: 'North Wholesale' },
    asked: [{ id: 'comma', asks: 'nora' }, { id: 'pack', asks: 'nora' }, { id: 'later', asks: 'frank' }, { id: 'date', asks: 'nora' }],
  },
  {
    supplier: { nora: 'Velo Parts', frank: 'Motor Depot' },
    asked: [{ id: 'pack', asks: 'nora' }, { id: 'skip', asks: 'frank' }, { id: 'net', asks: 'nora' }, { id: 'date', asks: 'nora' }],
  },
  {
    supplier: { nora: 'Velo Parts', frank: 'Motor Depot' },
    asked: [{ id: 'comma', asks: 'nora' }, { id: 'later', asks: 'frank' }, { id: 'pack', asks: 'nora' }, { id: 'date', asks: 'nora', only: 'nora' }],
  },
];

export const seasonOf = (run: number): Season => seasons[run % seasons.length]!;

/** Four changes. The last one has to hold for three weeks. */
export const DECISIONS = 4;
export const LAST_WEEKS = 3;
export const PAID_WEEKS = DECISIONS - 1 + LAST_WEEKS;
export const HOURS = 24;
export const ODD_HOUR = 7;
/** What each shop pays in a week. */
export const FEE = 25;
/** A wrong line that somebody at the shop sees and writes by hand, and one that is found too late in the stock. */
export const BY_HAND = 7;
export const TOO_LATE = 13;
/** Something of Nora's that Frank gets to see. */
export const LEAK = 40;
/** What the smudged slip costs when nobody looks at it before it is written. */
export const SMUDGE = 30;
/** Frank's minutes for saying yes, in a week. */
export const SAYING_YES = 3;
export const costs = { share: 3, copy: 1, rule: 3, setting: 5, turn: 2, test: 1, repairOnly: 3, build: 3, takeOut: 1 } as const;

/** A one that the reader takes for a seven, whatever is installed. It comes in this week. */
export const smudged = { what: 'Radiator hose', price: '26.00', is: 1, read: 7, week: 2 } as const;

/* Reading a slip */

export interface Reading {
  readonly pieces: number;
  readonly price: number;
  /** Did it find the date? */
  readonly date: boolean;
}

export function read({ pieces, price, each, off, back, later, newDate }: Line, rules: Rules): Reading {
  const number = price.includes(',') ? (rules.comma ? Number(price.replace(',', '.')) : Number(price.replace(',', ''))) : Number(price);
  const counted = back ? (rules.skip ? 0 : -pieces) : later && rules.later ? 0 : each && rules.pack ? pieces * each : pieces;
  return { pieces: counted, price: off && rules.net ? number * (1 - off / 100) : number, date: !newDate || rules.date };
}

export const isSameReading = (a: Reading, b: Reading) => a.pieces === b.pieces && a.price === b.price && a.date === b.date;

/** What is built into the reader of one shop. */
export type Installed = Readonly<Partial<Record<ChangeId, Kind>>>;

/** A rule works everywhere, and a setting does what the shop needs. */
export const rulesAt = (shop: Shop, has: Installed) =>
  Object.fromEntries(CHANGES.map((id) => [id, has[id] === 'rule' || (has[id] === 'setting' && needs[shop][id])])) as Rules;

export interface SlipLine extends Line {
  readonly id: string;
  /** The change that this line is about. */
  readonly about: ChangeId;
}

/** What a change repairs comes in its week. What it could break was on the slips all the time. */
export const linesAt = (run: number, shop: Shop, week: number): readonly SlipLine[] =>
  seasonOf(run).asked.flatMap(({ id, only }, i) =>
    (only && only !== shop) || (needs[shop][id] && i > week) ? [] : slips[id][shop].map((one, n) => ({ ...one, id: `${id}-${n}`, about: id })));

export interface Judged {
  readonly got: Reading;
  readonly want: Reading;
  /** `missing`: the reader cannot do this yet, and the shop sees it. `spoiled`: a rule of the other shop changed a line that was right. */
  readonly wrong: 'missing' | 'spoiled' | null;
}

export function judge(shop: Shop, has: Installed, one: SlipLine): Judged {
  const rules = rulesAt(shop, has);
  const [got, want] = [read(one, rules), read(one, needs[shop])];
  return { got, want, wrong: isSameReading(got, want) ? null : rules[one.about] && !needs[shop][one.about] ? 'spoiled' : 'missing' };
}

/* The four weeks */

export type Goes = 'new' | 'keep' | 'repair';
/** With one reader a change is a rule or a setting. With two copies it is built at a shop, or taken out there again. */
export type Shape = Kind | Shop | 'both' | `out-${Shop}`;

/** Everything decided for one week. */
export interface Plan {
  readonly shapes: Readonly<Partial<Record<ChangeId, Shape>>>;
  readonly to: Readonly<Record<Shop, Goes>>;
  /** Split the one reader into two copies now. */
  readonly split: boolean;
}

export interface Opening {
  readonly split: boolean;
  /** Nora's old slips and her password, still in what Frank gets. */
  readonly slips: boolean;
  readonly password: boolean;
  /** May the reader write into Frank's sheet without asking? */
  readonly writes: boolean;
}

export type Step = { readonly do: 'open'; readonly opening: Opening } | { readonly do: 'week'; readonly plan: Plan };

interface ShopWeek {
  readonly byHand: number;
  readonly tooLate: number;
  /** Frank stopped the spoiled lines, because he looks at every slip. */
  readonly stopped: number;
  readonly cost: number;
}

export interface WeekLog {
  readonly week: number;
  readonly hours: number;
  readonly lost: number;
  readonly at: Readonly<Record<Shop, ShopWeek>>;
  /** The smudged slip came, and the reader wrote it down by itself. */
  readonly smudge: boolean;
}

interface Built {
  readonly split: boolean;
  /** The newest version of the shared reader, and what is in it. */
  readonly version: number;
  readonly code: Installed;
  readonly has: Readonly<Record<Shop, Installed>>;
  readonly at: Readonly<Record<Shop, number>>;
  /** Repairs that a shop got without the rest of the version. */
  readonly extra: Readonly<Record<Shop, readonly ChangeId[]>>;
}

export interface Job extends Built {
  readonly run: number;
  readonly opening: Opening | null;
  /** The week that is being decided now. */
  readonly week: number;
  readonly hours: number;
  readonly log: readonly WeekLog[];
}

export const startJob = (run: number): Job => ({
  run, opening: null, week: 0, hours: HOURS, log: [],
  split: false, version: 1, code: {}, has: { nora: {}, frank: {} }, at: { nora: 1, frank: 1 }, extra: { nora: [], frank: [] },
});

export const isOver = ({ week }: Job) => week >= DECISIONS;
/** The changes that somebody has asked for by now. */
export const askedSoFar = ({ run, week }: Job): readonly ChangeId[] => seasonOf(run).asked.slice(0, week + 1).map(({ id }) => id);
/** Settings that have to be tested again before the next version goes out. */
export const settingsIn = ({ code }: Pick<Built, 'code'>) => Object.values(code).filter((kind) => kind === 'setting').length;
export const nothing = (job: Job): Plan => ({ shapes: job.split ? {} : job.code, to: { nora: 'keep', frank: 'keep' }, split: false });

export interface Work extends Built {
  readonly hours: number;
}

/** What the plan of a week builds and costs. Null if it cannot be done. */
export function work(job: Job, { shapes, to, split: splitNow }: Plan): Work | null {
  if (splitNow && job.split) return null;
  const open = askedSoFar(job);
  return job.split || splitNow ? workOnCopies(job, open, shapes) : workOnOne(job, open, shapes, to);
}

function workOnCopies(job: Job, open: readonly ChangeId[], shapes: Plan['shapes']): Work | null {
  const has: Record<Shop, Partial<Record<ChangeId, Kind>>> = { nora: { ...job.has.nora }, frank: { ...job.has.frank } };
  const at = { ...job.at };
  let hours = 0;
  for (const id of open) {
    const shape = shapes[id];
    if (!shape) continue;
    if (shape === 'out-nora' || shape === 'out-frank') {
      const shop = shape === 'out-nora' ? 'nora' : 'frank';
      if (has[shop][id] !== 'rule') return null;
      delete has[shop][id];
      hours += costs.takeOut;
      at[shop] += 1;
    } else if (shape === 'rule' || shape === 'setting') {
      return null;
    } else {
      for (const shop of shape === 'both' ? SHOPS : [shape]) {
        if (has[shop][id]) return null;
        has[shop][id] = 'rule';
        hours += costs.build;
        at[shop] += 1;
      }
    }
  }
  return { split: true, version: job.version, code: job.code, has, at, extra: job.extra, hours };
}

function workOnOne(job: Job, open: readonly ChangeId[], shapes: Plan['shapes'], to: Plan['to']): Work | null {
  const code: Partial<Record<ChangeId, Kind>> = { ...job.code };
  const fresh: ChangeId[] = [];
  let hours = 0;
  for (const id of open) {
    const [shape, before] = [shapes[id], job.code[id]];
    if (!shape || shape === before) continue;
    if (before === 'rule' && shape === 'setting') hours += costs.turn;
    else if (!before && (shape === 'rule' || shape === 'setting')) {
      hours += costs[shape];
      fresh.push(id);
    } else return null;
    code[id] = shape;
  }
  const isNew = open.some((id) => code[id] !== job.code[id]);
  const version = job.version + (isNew ? 1 : 0);
  const [gets, repairs] = [SHOPS.filter((shop) => to[shop] === 'new'), SHOPS.filter((shop) => to[shop] === 'repair')];
  if (isNew && !gets.length) return null;
  if (gets.some((shop) => job.at[shop] === version)) return null;
  // The repair alone is only for a shop that stays behind while the other one goes on.
  if (repairs.length && (!fresh.length || gets.length !== 1 || job.at[repairs[0]!] === job.version)) return null;
  if (gets.length) hours += costs.test * settingsIn(job);
  hours += costs.repairOnly * fresh.length * repairs.length;
  const per = <T,>(make: (shop: Shop) => T): Record<Shop, T> => ({ nora: make('nora'), frank: make('frank') });
  return {
    split: false, version, code, hours,
    has: per((shop) => (gets.includes(shop) ? code : repairs.includes(shop) ? { ...job.has[shop], ...Object.fromEntries(fresh.map((id) => [id, code[id]!])) } : job.has[shop])),
    at: per((shop) => (gets.includes(shop) ? version : job.at[shop])),
    extra: per((shop) => (gets.includes(shop) ? [] : repairs.includes(shop) ? [...job.extra[shop], ...fresh] : job.extra[shop])),
  };
}

/** What the reader of a shop would do with this plan, also if the player has not said yet that the shop gets it. Nothing is installed. */
export function trial(job: Job, plan: Plan, shop: Shop): Installed {
  if (job.split || plan.split) return work(job, plan)?.has[shop] ?? job.has[shop];
  const shapes = Object.fromEntries(askedSoFar(job).flatMap((id) => (plan.shapes[id] ? [[id, plan.shapes[id]]] : []))) as Installed;
  if (plan.to[shop] !== 'repair') return { ...job.code, ...shapes };
  return { ...job.has[shop], ...Object.fromEntries(Object.entries(shapes).filter(([id]) => !job.code[id as ChangeId])) };
}

export const weeksIn = (week: number) => (week === DECISIONS - 1 ? LAST_WEEKS : 1);

function playWeek({ run, week, opening }: Job, built: Work): WeekLog {
  const weeks = weeksIn(week);
  const isWatched = (shop: Shop) => shop === 'frank' && !opening!.writes;
  const shopWeek = (shop: Shop): ShopWeek => {
    const wrong = linesAt(run, shop, week).map((one) => judge(shop, built.has[shop], one).wrong);
    const byHand = wrong.filter((one) => one === 'missing').length;
    const spoiled = wrong.filter((one) => one === 'spoiled').length;
    const [stopped, tooLate] = isWatched(shop) ? [spoiled, 0] : [0, spoiled];
    return { byHand, stopped, tooLate, cost: weeks * ((byHand + stopped) * BY_HAND + tooLate * TOO_LATE + (isWatched(shop) ? SAYING_YES : 0)) };
  };
  const at = { nora: shopWeek('nora'), frank: shopWeek('frank') };
  const smudge = week === smudged.week && opening!.writes;
  return { week, hours: built.hours, at, smudge, lost: at.nora.cost + at.frank.cost + (smudge ? SMUDGE : 0) };
}

/** The job after one more step, or null if that step is not possible now. */
export function apply(job: Job, step: Step): Job | null {
  if (step.do === 'open') {
    if (job.opening) return null;
    const { opening } = step;
    return { ...job, opening, split: opening.split, hours: job.hours - (opening.split ? costs.copy : costs.share) };
  }
  if (!job.opening || isOver(job)) return null;
  const built = work(job, step.plan);
  if (!built || built.hours > job.hours) return null;
  return { ...job, ...built, hours: job.hours - built.hours, week: job.week + 1, log: [...job.log, playWeek(job, built)] };
}

export const play = (run: number, steps: readonly Step[]): Job => steps.reduce((job, step) => apply(job, step) ?? job, startJob(run));

/* The end */

/** Up to this much, nobody checks the slips any more. Above the second, they count by hand again. */
const [CALM, BUSY] = [40, 110];

export interface Result {
  readonly fee: number;
  readonly lost: number;
  readonly leaks: number;
  readonly odd: number;
  readonly total: number;
  readonly end: 'leak' | 'calm' | 'busy' | 'hand';
}

export function endOf(job: Job): Result | null {
  if (!job.opening || !isOver(job)) return null;
  const fee = FEE * SHOPS.length * PAID_WEEKS;
  const lost = job.log.reduce((sum, one) => sum + one.lost, 0);
  const leaks = [job.opening.slips, job.opening.password].filter(Boolean).length * LEAK;
  const odd = job.hours * ODD_HOUR;
  return { fee, lost, leaks, odd, total: fee - lost - leaks + odd, end: leaks ? 'leak' : lost <= CALM ? 'calm' : lost <= BUSY ? 'busy' : 'hand' };
}
