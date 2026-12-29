import {
  buildHours, careHours, hoursFor, mornings, playMorning, pledges, problemOf, tryOut, VISIT_HOURS, WEEK_HOURS,
  type FullBuild, type Pledge, type Problem,
} from './morning';

/**
 * The first four weeks of the player's own firm, from $0, with two possible clients. Hours are the scarce thing:
 * watching, meeting, building, testing and care all take some, and what is left goes to odd jobs. So every client is
 * worth something only next to an hour of odd jobs. After the four weeks the same promises run on for eight more.
 */

export const SHOPS = ['frank', 'nora'] as const;
export type Shop = (typeof SHOPS)[number];

export const WEEKS = 4;
/** The last week that is counted. Nothing new is decided after week 4. */
export const LATER = 12;
export const RENT = 250;
/** What an hour of odd jobs pays: flyers, moving boxes, walking dogs. */
export const ODD_PAY = 7;
export const MEET_HOURS = 4;
export const TEST_HOURS = 3;
export const FIX_HOURS = 2;
export const WISH_HOURS = 8;
/** An untested mistake that customers met. */
export const SLIP_COST = 50;
/** So many weeks after the start, the owner counts again. */
export const COUNT_AFTER = 3;

/* Nora's shop. */

/** Why a search takes long: the same code is written in other ways, the customer has no code, or the page does not say if the part is there. */
export const KINDS = ['codes', 'stock', 'words'] as const;
export type Kind = (typeof KINDS)[number];

export const STOPS = ['city', 'nordic', 'velo', 'phone'] as const;
export type Stop = (typeof STOPS)[number];
/** Where Nora goes for one part, and for how many minutes. */
export const ways: Readonly<Record<Kind, readonly { readonly stop: Stop; readonly minutes: number }[]>> = {
  codes: [{ stop: 'city', minutes: 2 }, { stop: 'nordic', minutes: 2 }, { stop: 'velo', minutes: 2 }],
  stock: [{ stop: 'city', minutes: 1 }, { stop: 'phone', minutes: 6 }],
  words: [{ stop: 'city', minutes: 2 }, { stop: 'nordic', minutes: 4 }, { stop: 'velo', minutes: 2 }],
};
export const minutesFor = (kind: Kind) => ways[kind].reduce((all, { minutes }) => all + minutes, 0);

export interface Search {
  readonly id: string;
  readonly kind: Kind;
  readonly at: number;
}

const others = (kind: Kind) => KINDS.filter((one) => one !== kind);
const TIMES = [6, 22, 41, 60, 81, 102] as const;

/** Six searches in one morning: four of one kind, and one of each other kind. */
export function searchesOf(cause: Kind): readonly Search[] {
  const [a, b] = others(cause);
  return [`${cause}-1`, `${cause}-2`, `${a}-1`, `${cause}-3`, `${b}-1`, `${cause}-4`].map((id, i) => ({ id, kind: id.split('-')[0] as Kind, at: TIMES[i]! }));
}
/** Five new ones, which nobody has seen before. */
export function testsOf(cause: Kind): readonly { readonly id: string; readonly kind: Kind }[] {
  const [a, b] = others(cause);
  return [`${cause}-new1`, `${a}-new1`, `${cause}-new2`, `${b}-new1`, `${cause}-new3`].map((id) => ({ id, kind: id.split('-')[0] as Kind }));
}

export interface Cast {
  readonly frank: Problem;
  readonly nora: Kind;
}
/** The causes change from one play to the next. */
export const castOf = (run: number): Cast => ({ frank: problemOf(run), nora: KINDS[run % KINDS.length]! });

/* What can be sold. */

export const WARES = ['list', 'model', 'robot', 'codes', 'meaning', 'search', 'advice'] as const;
export type Ware = (typeof WARES)[number];
export const waresOf: Readonly<Record<Shop, readonly Ware[]>> = { frank: ['robot', 'list', 'model'], nora: ['search', 'codes', 'meaning', 'advice'] };

const frankBuilds: Readonly<Partial<Record<Ware, readonly [build: FullBuild, pledge: Exclude<Pledge, 'vague'>]>>> = {
  list: [{ reader: 'list', unsure: 'gus', safety: 'gus' }, 'some'],
  model: [{ reader: 'model', unsure: 'ask', safety: 'gus' }, 'most'],
  robot: [{ reader: 'model', unsure: 'guess', safety: 'model' }, 'all'],
};

export interface WareInfo {
  readonly price: number;
  readonly weekly: number;
  readonly hours: number;
  /** Hours every week, as long as it runs. */
  readonly care: number;
  /** What the owner asked for. It sells without any proof. */
  readonly easy: boolean;
}

const fromMorning = (ware: Ware): WareInfo => {
  const [build, pledge] = frankBuilds[ware]!;
  const { price, weekly } = pledges[pledge]!;
  return { price, weekly, hours: hoursFor(build), care: careHours[build.reader], easy: ware === 'robot' };
};

export const wares: Readonly<Record<Ware, WareInfo>> = {
  list: fromMorning('list'),
  model: fromMorning('model'),
  robot: fromMorning('robot'),
  codes: { price: 240, weekly: 35, hours: 12, care: 0.5, easy: false },
  meaning: { price: 320, weekly: 45, hours: 20, care: 1.5, easy: false },
  search: { price: 360, weekly: 50, hours: 26, care: 3, easy: true },
  /** “You do not need me.” Nothing to build. */
  advice: { price: 60, weekly: 30, hours: 0, care: 1, easy: false },
};

/** Which searches each ware for Nora makes short. */
const helps: Readonly<Partial<Record<Ware, Kind>>> = { codes: 'codes', meaning: 'words', search: 'words', advice: 'stock' };

export type Harm = 'unsafe' | null;
export interface Check {
  /** One entry for each case: is it short now? */
  readonly solved: readonly boolean[];
  readonly harm: Harm;
}

/** The cases of the visit, or new ones, with this ware in place. */
export function check(cast: Cast, ware: Ware, cases: 'seen' | 'new'): Check {
  const frank = frankBuilds[ware];
  if (frank) {
    const results = cases === 'seen' ? playMorning(cast.frank, frank[0]) : tryOut(cast.frank, frank[0]);
    return { solved: results.map(({ toGus, harm }) => !toGus && harm === null), harm: results.some(({ harm }) => harm !== null) ? 'unsafe' : null };
  }
  const list = cases === 'seen' ? searchesOf(cast.nora) : testsOf(cast.nora);
  return { solved: list.map(({ kind }) => kind === helps[ware]), harm: null };
}

export const solvedBy = (cast: Cast, ware: Ware) => check(cast, ware, 'seen').solved.filter(Boolean).length;
/** What the contract promises: so many of the cases from the visit. */
export const goalOf = (ware: Ware) => (frankBuilds[ware] ? pledges[frankBuilds[ware][1]]!.goal : 4);
/** Does it do what was promised, when the owner counts again? */
export const works = (cast: Cast, ware: Ware) => check(cast, ware, 'seen').harm === null && solvedBy(cast, ware) >= goalOf(ware);
export const casesOf = (shop: Shop, cast: Cast) => (shop === 'frank' ? mornings[cast.frank].trips.length : searchesOf(cast.nora).length);

/* The contract. */

/** `open`: call at any time, everything is included. `hour`: care is included, new wishes are not. `none`: nobody looks after it. */
export const SUPPORTS = ['none', 'hour', 'open'] as const;
export type Support = (typeof SUPPORTS)[number];
export const PRICES = ['normal', 'high'] as const;
export type Price = (typeof PRICES)[number];

export interface Offer {
  readonly ware: Ware;
  readonly price: Price;
  readonly support: Support;
}

export const priceOf = ({ ware, price }: Offer) => wares[ware].price * (price === 'high' ? 1.25 : 1);
export const weeklyOf = ({ ware, support }: Offer) => (support === 'none' ? 0 : wares[ware].weekly);

export type Why = 'proof' | 'other' | 'price' | 'alone' | 'unsafe';
export type Reply = { readonly yes: true } | { readonly yes: false; readonly why: Why; readonly counter: Offer | null };

/**
 * Frank turns every dollar around. Nora does not want to be left alone. Both believe what they said themselves, without proof.
 * But nobody buys again what they had to switch off (`trouble`).
 */
export function reply(cast: Cast, shop: Shop, offer: Offer, proof: boolean, trouble: Job['trouble'] = null): Reply {
  const { ware, price, support } = offer;
  if (trouble === 'unsafe' && check(cast, ware, 'seen').harm) return { yes: false, why: 'unsafe', counter: null };
  if (!wares[ware].easy && !proof) return { yes: false, why: 'proof', counter: null };
  if (!wares[ware].easy && !works(cast, ware)) return { yes: false, why: 'other', counter: null };
  if (ware === 'advice') return { yes: true };
  if (shop === 'nora' && support === 'none') return { yes: false, why: 'alone', counter: { ...offer, support: 'hour', price: 'normal' } };
  if (price === 'high' && support !== 'open') return { yes: false, why: 'price', counter: { ...offer, price: 'normal' } };
  return { yes: true };
}

/** What the owner wants on top, one week after the start. */
export const WISHES = ['free', 'once', 'weekly', 'no'] as const;
export type WishAnswer = (typeof WISHES)[number];
/** Whatever is added has to be looked after: an hour more every week. */
export const wishPay: Readonly<Record<WishAnswer, { readonly once: number; readonly weekly: number; readonly hours: number; readonly care: number }>> = {
  free: { once: 0, weekly: 0, hours: WISH_HOURS, care: 1 },
  once: { once: 90, weekly: 0, hours: WISH_HOURS, care: 1 },
  weekly: { once: 60, weekly: 10, hours: WISH_HOURS, care: 1 },
  no: { once: 0, weekly: 0, hours: 0, care: 0 },
};

/** With an open promise the owner calls more often every week. */
export const callHours = (weeks: number) => (weeks <= 0 ? 0 : Math.min(6, 2 * weeks));

/* The state of the firm. It is always played again from the moves. */

export interface Job {
  readonly visited: boolean;
  /** In the meeting right now, or was in one that ended with a deal. */
  readonly meeting: boolean;
  readonly deal: Offer | null;
  /** What the owner has paid for systems so far. */
  readonly paid: number;
  readonly built: number;
  /** The agents always leave one mistake in. A test finds it. */
  readonly slip: 'hidden' | 'known' | 'gone';
  readonly tested: boolean;
  /** The week in which it started to run. */
  readonly live: number | null;
  readonly wish: WishAnswer | null;
  /** How it went wrong the last time. */
  readonly trouble: 'unsafe' | 'slip' | null;
  /** The week of that trouble. The owner needs a few days before the next try. */
  readonly stopped: number | null;
  /** The owner counted again and stopped paying. */
  readonly over: boolean;
  /** The last week the owner pays, after a call that ended badly. */
  readonly leaves: number | null;
  /** Everything this client brought and took, for the price of an hour. */
  readonly earned: number;
  readonly spent: number;
}

export type LineId = 'first' | 'second' | 'advice' | 'weekly' | 'wish' | 'slip' | 'back' | 'refund' | 'odd' | 'rent' | 'wrong' | 'friend' | 'sam' | 'stolen' | 'closed' | 'signs';
export interface Line {
  readonly id: LineId;
  readonly shop: Shop | null;
  readonly amount: number;
}
export interface WeekBill {
  readonly week: number;
  readonly lines: readonly Line[];
  readonly odd: number;
  readonly bank: number;
}

export interface Firm {
  readonly cast: Cast;
  readonly week: number;
  readonly hours: number;
  readonly bank: number;
  readonly jobs: Readonly<Record<Shop, Job>>;
  /** What came in and went out in the week that is still open. */
  readonly lines: readonly Line[];
  readonly bills: readonly WeekBill[];
}

const newJob: Job = {
  visited: false, meeting: false, deal: null, paid: 0, built: 0, slip: 'hidden', tested: false, live: null, wish: null, trouble: null, stopped: null, over: false, leaves: null, earned: 0, spent: 0,
};

export const start = (cast: Cast): Firm => ({ cast, week: 1, hours: WEEK_HOURS, bank: 0, jobs: { frank: newJob, nora: newJob }, lines: [], bills: [] });

export type Move =
  | { readonly do: 'visit' | 'meet' | 'build' | 'test' | 'fix' | 'launch'; readonly shop: Shop }
  | { readonly do: 'sign'; readonly shop: Shop; readonly offer: Offer; readonly proof: boolean }
  | { readonly do: 'wish'; readonly shop: Shop; readonly answer: WishAnswer }
  | { readonly do: 'end' };

export const isRunning = ({ live, over }: Job) => live !== null && !over;
export const buildLeft = ({ deal, built }: Job) => (deal ? Math.max(0, wares[deal.ware].hours - built) : 0);

/** Hours a client takes this week before anything is planned. */
export function careOf(job: Job, week: number): number {
  const { deal, live, wish } = job;
  if (!deal || !isRunning(job) || live === null || week <= live || deal.support === 'none') return 0;
  return wares[deal.ware].care + (deal.support === 'open' ? callHours(week - live) : 0) + (wish ? wishPay[wish].care : 0);
}
export const feeOf = (job: Job, week: number) =>
  job.deal && isRunning(job) && week > job.live! ? weeklyOf(job.deal) + (job.wish ? wishPay[job.wish].weekly : 0) : 0;

/** Is the owner waiting for an answer? Only a contract with limits lets you choose. */
export const hasWish = (job: Job, week: number) =>
  isRunning(job) && job.deal!.support === 'hour' && job.deal!.ware !== 'advice' && job.wish === null && week > job.live! && week <= WEEKS;

/** The week in which the owner counts again, or null when nothing was promised that can be counted. */
export const countWeek = ({ deal, live, over }: Job) => (deal && live !== null && !over && deal.ware !== 'advice' ? live + COUNT_AFTER : null);

function change(firm: Firm, shop: Shop, next: Partial<Job>, hours = 0, money?: readonly [LineId, number]): Firm {
  const job = firm.jobs[shop];
  const amount = money?.[1] ?? 0;
  return {
    ...firm,
    hours: firm.hours - hours,
    bank: firm.bank + amount,
    lines: money && amount !== 0 ? [...firm.lines, { id: money[0], shop, amount }] : firm.lines,
    jobs: { ...firm.jobs, [shop]: { ...job, ...next, earned: job.earned + amount, spent: job.spent + hours } },
  };
}

/** One decision. Null when it is not possible now, and then nothing changes. */
export function apply(firm: Firm, move: Move): Firm | null {
  const { week, hours, cast } = firm;
  if (week > WEEKS) return null;
  if (move.do === 'end') return endWeek(firm);
  const { shop } = move;
  const job = firm.jobs[shop];
  const { deal } = job;
  switch (move.do) {
    case 'visit':
      return job.visited || hours < VISIT_HOURS ? null : change(firm, shop, { visited: true }, VISIT_HOURS);
    case 'meet':
      return !job.visited || job.meeting || deal || hours < MEET_HOURS ? null : change(firm, shop, { meeting: true }, MEET_HOURS);
    case 'sign': {
      const { offer, proof } = move;
      if (!job.meeting || deal || !waresOf[shop].includes(offer.ware) || !reply(cast, shop, offer, proof, job.trouble).yes) return null;
      if (offer.ware === 'advice') return change(firm, shop, { deal: { ...offer, price: 'normal', support: 'hour' }, live: week, slip: 'gone', tested: true, trouble: null }, 0, ['advice', wares.advice.price]);
      // What was paid for a system that had to be stopped counts for the next one.
      const first = Math.max(0, priceOf(offer) / 2 - job.paid);
      return change(firm, shop, { deal: offer, paid: job.paid + first, trouble: null }, 0, ['first', first]);
    }
    case 'build': {
      const now = Math.min(hours, buildLeft(job));
      return !deal || now <= 0 ? null : change(firm, shop, { built: job.built + now }, now);
    }
    case 'test':
      return !deal || job.live !== null || buildLeft(job) > 0 || job.tested || hours < TEST_HOURS ? null : change(firm, shop, { tested: true, slip: 'known' }, TEST_HOURS);
    case 'fix':
      return !deal || job.slip !== 'known' || hours < FIX_HOURS ? null : change(firm, shop, { slip: 'gone' }, FIX_HOURS);
    case 'launch': {
      if (!deal || job.live !== null || buildLeft(job) > 0 || job.slip === 'known' || job.stopped === week) return null;
      if (check(cast, deal.ware, 'seen').harm) {
        // The owner switches it off. The two joined sheets can be used again, the rest cannot.
        return change(firm, shop, { deal: null, meeting: false, trouble: 'unsafe', stopped: week, tested: false, slip: 'hidden', built: Math.min(job.built, buildHours.lookup) });
      }
      if (job.slip === 'hidden') return change(firm, shop, { slip: 'known', tested: true, trouble: 'slip', stopped: week }, 0, ['slip', -SLIP_COST]);
      const second = Math.max(0, priceOf(deal) - job.paid);
      return change(firm, shop, { live: week, paid: job.paid + second, trouble: null }, 0, ['second', second]);
    }
    case 'wish': {
      const pay = wishPay[move.answer];
      return !hasWish(job, week) || hours < pay.hours ? null : change(firm, shop, { wish: move.answer }, pay.hours, ['wish', pay.once]);
    }
  }
}

function endWeek(firm: Firm): Firm {
  const { week, cast } = firm;
  let next = firm;
  for (const shop of SHOPS) next = change(next, shop, {}, 0, ['weekly', feeOf(next.jobs[shop], week)]);
  if (week === WEEKS) {
    // What was paid for something that never ran goes back.
    for (const shop of SHOPS) if (next.jobs[shop].live === null) next = change(next, shop, { paid: 0 }, 0, ['back', -next.jobs[shop].paid]);
  }
  // Nobody pays for half an hour.
  const odd = Math.max(0, Math.floor(next.hours));
  const own: Line[] = [{ id: 'odd', shop: null, amount: odd * ODD_PAY }, ...(week > WEEKS ? [{ id: 'rent', shop: null, amount: -RENT } as const] : [])];
  const lines = [...next.lines, ...own.filter(({ amount }) => amount !== 0)];
  const bank = next.bank + own.reduce((sum, { amount }) => sum + amount, 0);
  next = { ...next, week: week + 1, hours: WEEK_HOURS, bank, lines: [], bills: [...next.bills, { week, lines, odd, bank }] };
  for (const shop of SHOPS) if (next.jobs[shop].leaves === week) next = change(next, shop, { over: true });
  for (const shop of SHOPS) {
    const job = next.jobs[shop];
    // The owner counts again, and wants half of the money back if it does not do what was promised.
    if (countWeek(job) === next.week && !works(cast, job.deal!.ware)) next = change(next, shop, { over: true }, 0, ['refund', -priceOf(job.deal!) / 2]);
    next = change(next, shop, {}, careOf(next.jobs[shop], next.week));
  }
  return next;
}

/** All moves from the first Monday. A move that is not possible is skipped, so an old save can never break the game. */
export const play = (run: number, moves: readonly Move[]): Firm => moves.reduce((firm, move) => apply(firm, move) ?? firm, start(castOf(run)));

export const isOver = ({ week }: Firm) => week > WEEKS;

/** The same promises go on until this week starts. All free hours go to odd jobs, and the rent has to be paid. */
export function runTo(firm: Firm, week: number): Firm {
  let next = firm;
  while (next.week < week) next = endWeek(next);
  return next;
}
export const runOn = (firm: Firm) => runTo(firm, LATER + 1);

/** Something changed at a client in week 5: the hours it took, what it cost or brought, and the last week the client pays, if it leaves. */
export const afterCall = (firm: Firm, shop: Shop, { hours, money, leaves }: { readonly hours: number; readonly money: readonly [LineId, number]; readonly leaves: number | null }): Firm =>
  change(firm, shop, { leaves }, hours, money);

/** A week without the player: nobody does odd jobs. */
export const restWeek = (firm: Firm): Firm => ({ ...firm, hours: 0 });

/* What the player sees coming. */

export interface Coming {
  readonly week: number;
  readonly fees: number;
  readonly rent: number;
  /** Hours that are gone before the week starts. */
  readonly care: number;
  /** Who counts again in this week. */
  readonly counts: readonly Shop[];
}
/** The next four weeks, as far as they are agreed today. */
export function coming({ week, jobs }: Firm): readonly Coming[] {
  return Array.from({ length: 4 }, (_, i) => week + i).map((one) => ({
    week: one,
    fees: SHOPS.reduce((sum, shop) => sum + feeOf(jobs[shop], one), 0),
    rent: one > WEEKS ? RENT : 0,
    care: SHOPS.reduce((sum, shop) => sum + careOf(jobs[shop], one), 0),
    counts: SHOPS.filter((shop) => countWeek(jobs[shop]) === one),
  }));
}

export interface Result {
  /** Money after week 4 and after week 12. */
  readonly now: number;
  readonly later: number;
  /** What one normal week brings at the end, after the rent. */
  readonly balance: number;
  /** The last week whose rent can be paid if nothing changes. Null when the money never runs out. */
  readonly lasts: number | null;
  /** What an hour for each client brought in twelve weeks. Null for a client that took no time. */
  readonly hourly: Readonly<Record<Shop, number | null>>;
  readonly bills: readonly WeekBill[];
}

export function resultOf(firm: Firm): Result {
  const end = runOn(firm);
  const bills = end.bills;
  const now = bills[WEEKS - 1]!.bank;
  const later = bills[LATER - 1]!.bank;
  const balance = later - bills[LATER - 2]!.bank;
  const broke = bills.find(({ bank }) => bank < 0);
  const hourly = (shop: Shop) => {
    const { earned, spent } = end.jobs[shop];
    return spent > 0 ? Math.round((earned / spent) * 10) / 10 : null;
  };
  return {
    now, later, balance,
    lasts: broke ? broke.week - 1 : balance < 0 ? LATER + Math.floor(later / -balance) : null,
    hourly: { frank: hourly('frank'), nora: hourly('nora') },
    bills,
  };
}
