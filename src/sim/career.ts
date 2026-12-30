import { createRandom } from './random';

/**
 * The career: one engineer, a month at a time, without a last month. New firms ask for help, and what was left at the
 * old ones goes on. What comes in depends only on the seed and the month, so no decision moves the luck.
 */

/* What a firm is */

/** Documents that somebody types in, or requests that somebody answers. A piece of one kind is no use for the other. */
export const KINDS = ['read', 'answer'] as const;
export type Kind = (typeof KINDS)[number];
/** The programs in which the firms keep their work. Each one writes in one of four ways, and may change it. */
export const SOFTWARE = ['Halden', 'Pinecrest', 'Orbit', 'Lumen'] as const;
export type Software = (typeof SOFTWARE)[number];
/** Two habits, each yes or no: an empty field means “as last time”, and the month stands before the day. */
export type Way = 0 | 1 | 2 | 3;

/** What the letter does not say. Each fact flips another decision. */
export interface Facts {
  /** The register is behind what really happened. */
  readonly behind: boolean;
  /** Many cases are unusual. */
  readonly odd: boolean;
  /** The time goes on waiting, not on work. */
  readonly waits: boolean;
  /** A mistake cannot be taken back. */
  readonly final: boolean;
  /** Somebody there has the time to look after it. */
  readonly keeper: boolean;
}
export const FACTS = ['waits', 'behind', 'odd', 'final', 'keeper'] as const satisfies readonly (keyof Facts)[];
export type Fact = (typeof FACTS)[number];
export interface Firm {
  readonly id: number;
  /** Which name and trade it has. */
  readonly face: number;
  readonly kind: Kind;
  readonly software: Software;
  /** What the problem costs the firm, in dollars a month. */
  readonly loses: number;
  /** Cases a month. */
  readonly cases: number;
  readonly facts: Facts;
  /** Sent by a firm that is happy with the work. */
  readonly sent: boolean;
}

/* What the player builds */

/** Every case alone; only the ordinary ones; a draft that a person approves; or no program, another way of working. */
export const SCOPES = ['all', 'usual', 'draft', 'flow'] as const;
export type Scope = (typeof SCOPES)[number];
/** Go away; teach somebody there; or look after it every month. */
export const KEEPS = ['leave', 'teach', 'support'] as const;
export type Keep = (typeof KEEPS)[number];
/** Something the player owns and can use again. `ways` are the ways of writing that it reads right. */
export interface Piece { readonly id: number; readonly kind: Kind; readonly ways: readonly Way[] }
/** Build a new piece; use one as it is; change it for the new firm; teach it both ways; or work on a copy. */
export const BASES = ['new', 'as', 'change', 'both', 'copy'] as const;
export type Base = (typeof BASES)[number];
export interface Offer { readonly scope: Scope; readonly check: boolean; readonly base: Base | null; readonly piece: number | null; readonly keep: Keep }
export interface Job {
  readonly firm: Firm;
  readonly since: number;
  readonly scope: Scope;
  readonly check: boolean;
  readonly keep: Keep;
  /** The piece that it shares with others while the player looks after it. */
  readonly piece: number | null;
  /** What the firm's own copy reads, once the player is gone. */
  readonly ways: readonly Way[];
  /** It helps the firm. A firm that is let down sends nobody. */
  readonly stands: boolean;
  /** Whether somebody there still has time for it. */
  readonly keeper: boolean;
  readonly sure: number | null;
  /** What it brought the firm in its first month. */
  readonly saved: number | null;
  /** The month in which it stopped, while somebody may still ask for the money back. */
  readonly stopped: number | null;
  /** What the player had looked at before the offer. */
  readonly looked: readonly Fact[];
  /** Whether the player knew how the firm’s program writes. */
  readonly tried: boolean;
  /** Whether the system read the records right in its first month. */
  readonly read: boolean | null;
  /** The person who was taught has got other work. */
  readonly busy: boolean;
}

/* Hours and money */

export const HOURS = 160;
/** Hours that can be bought, when the month is too short. */
export const EXTRA = 40;
export const EXTRA_COST = 75;
/** What a free hour earns, sold to an agency. */
export const SPARE = 40;
export const LIVING = 5000;
export const LOOK = 6;
export const BUILD: Readonly<Record<Base, number>> = { new: 60, as: 12, change: 22, both: 36, copy: 30 };
/** For every firm that shares the piece and has to be tried again. */
export const RETRY = 3;
export const FLOW = 44;
export const SCOPE_HOURS: Readonly<Record<Scope, number>> = { all: 0, usual: 30, draft: 8, flow: 0 };
export const CHECK = 16;
export const TEACH = 14;
/** Hours a month for every piece in use, for every way beyond the first that it reads, and for every firm on it. */
export const SUPPORT = { piece: 9, way: 5, hours: 2, fee: 450 } as const;
export const upkeep = (ways: readonly Way[]) => SUPPORT.piece + SUPPORT.way * (ways.length - 1);
export const ADAPT = 24;
/** Nobody has looked at it since, so it takes longer than a change that was seen coming. */
export const MEND = 30;
/** Months in which a firm may ask for money back, and how much, as a share of what the problem costs in a month. */
export const GUARANTEE = 12;
export const BACK = 2;
/** The first payment, as a share of what the problem costs in a month, and the months of real savings after it. */
export const FIRST = 0.8;
export const MONTHS = 2;
const WRONG = { back: 8, final: 60 } as const;

/* What comes in */

const seedOf = (...parts: readonly number[]) => parts.reduce((sum, one) => Math.imul(sum ^ (one + 0x9e3779b9), 0x85ebca6b) ^ (sum >>> 13), 0x1b873593) >>> 0;
/** The ways in which the programs write in this month. Every third month or so one of them changes. */
const waysKept = new Map<string, Readonly<Record<Software, Way>>>();
export function waysAt(seed: number, month: number): Readonly<Record<Software, Way>> {
  const key = `${seed} ${month}`;
  const kept = waysKept.get(key);
  if (kept) return kept;
  let ways: Readonly<Record<Software, Way>>;
  if (month <= 0) {
    const random = createRandom(seedOf(seed, 1));
    ways = Object.fromEntries(SOFTWARE.map((one) => [one, Math.floor(random() * 4)])) as Record<Software, Way>;
  } else {
    ways = waysAt(seed, month - 1);
    const change = changeAt(seed, month);
    if (change) ways = { ...ways, [change.software]: ways[change.software] ^ change.flip };
  }
  waysKept.set(key, ways);
  return ways;
}
/** The change that takes effect at the start of this month. It is announced one month earlier. */
export function changeAt(seed: number, month: number): { readonly software: Software; readonly flip: 1 | 2 } | null {
  if (month < 3) return null;
  const at = Math.floor((month - 3) / 3);
  const random = createRandom(seedOf(seed, 2, at));
  if ((month - 3) % 3 !== Math.floor(random() * 3)) return null;
  return { software: SOFTWARE[Math.floor(random() * 4)]!, flip: random() < 0.5 ? 1 : 2 };
}
export const FACES = 24;
function firmOf(seed: number, month: number, place: number, sent: boolean): Firm {
  const random = createRandom(seedOf(seed, 3, month, place));
  const yes = (share: number) => random() < share;
  const id = month * 10 + place;
  const loses = Math.round((1800 + 2600 * random()) * (sent ? 1.5 : 1) / 100) * 100;
  return {
    id, face: Math.floor(random() * FACES), kind: KINDS[Math.floor(random() * 2)]!, software: SOFTWARE[Math.floor(random() * 4)]!,
    loses, cases: Math.round(loses / (3 + 2 * random()) / 10) * 10, sent,
    facts: { waits: yes(0.35), behind: yes(0.45), odd: yes(0.5), final: yes(0.5), keeper: yes(0.5) },
  };
}

/* What a system brings */

/** Dollars that the firm saves in a month. */
export function savesOf(firm: Firm, { scope, check }: Pick<Offer, 'scope' | 'check'>, reads: boolean, keeper = firm.facts.keeper, { waits, odd, behind, final }: Omit<Facts, 'keeper'> = firm.facts): number {
  const strange = odd ? 0.35 : 0.04;
  // What the program leaves to people needs somebody who has the time.
  const left = keeper ? strange : 2 * strange;
  const share = waits ? { all: 0.25, usual: 0.2, draft: 0.1, flow: 0.8 }[scope] : { all: 1, usual: 1 - left, draft: keeper ? 0.85 : 0.6, flow: 0.1 }[scope];
  if (scope === 'flow') return firm.loses * share;
  // A person who has no time approves everything, so a draft is then no safer than a program that acts alone.
  const passes = scope === 'draft' && keeper ? 0.1 : 1;
  const wrong = (scope === 'usual' ? 0.03 : 0.5) * strange + (behind && !check ? 0.2 : 0) + (reads ? 0 : 0.2);
  return firm.loses * share - firm.cases * wrong * passes * (final ? WRONG.final : WRONG.back);
}

/* The state */

export interface State {
  readonly seed: number;
  readonly month: number;
  readonly money: number;
  readonly used: number;
  readonly offers: readonly Firm[];
  /** The facts that the player has looked at, by firm. */
  readonly looked: Readonly<Record<number, readonly Fact[]>>;
  /** Programs whose way of writing is known, from a trial or a notice. */
  readonly known: readonly Software[];
  readonly pieces: readonly Piece[];
  readonly jobs: readonly Job[];
  readonly nextPiece: number;
  /** What happened when the last month ended. */
  readonly news: readonly News[];
  readonly books: readonly Book[];
}
export type News =
  | { readonly kind: 'paid'; readonly firm: number; readonly first: number; readonly rest: number; readonly saved: number }
  | { readonly kind: 'changed'; readonly software: Software }
  | { readonly kind: 'stopped'; readonly firm: number; readonly why: 'way' | 'keeper' }
  | { readonly kind: 'busy'; readonly firm: number }
  | { readonly kind: 'back'; readonly firm: number; readonly money: number };
export interface Book { readonly month: number; readonly money: number; readonly earned: number; readonly back: number; readonly support: number; readonly spare: number; readonly bought: number; readonly standing: number; readonly free: number }

/** A firm that got its money back tells others, so one letter fewer comes in the month after. */
const offersAt = (seed: number, month: number, standing: number, told = false): Firm[] => {
  const all = told ? [firmOf(seed, month, 0, false)] : [firmOf(seed, month, 0, false), firmOf(seed, month, 1, false)];
  // A firm that is happy sends another one. The more there are, the more often.
  if (createRandom(seedOf(seed, 4, month))() < Math.min(0.9, standing * 0.15)) all.push(firmOf(seed, month, 2, true));
  return all;
};
export const start = (seed: number): State => ({ seed, month: 0, money: 0, used: 0, offers: offersAt(seed, 0, 0), looked: {}, known: [], pieces: [], jobs: [], nextPiece: 0, news: [], books: [] });
export const standingOf = ({ jobs }: Pick<State, 'jobs'>) => jobs.filter(({ stands }) => stands).length;
export const supported = ({ jobs }: Pick<State, 'jobs'>) => jobs.filter(({ keep, stands }) => keep === 'support' && stands);
export const sharing = (state: Pick<State, 'jobs'>, piece: number) => supported(state).filter((job) => job.piece === piece);
/** Hours that are promised before the month begins. */
export function promised(state: Pick<State, 'jobs' | 'pieces'>): number {
  const all = supported(state);
  return all.length * SUPPORT.hours + state.pieces.filter(({ id }) => all.some(({ piece }) => piece === id)).reduce((sum, { ways }) => sum + upkeep(ways), 0);
}
/** Nobody sells hours on credit. */
export const extra = ({ money }: Pick<State, 'money'>) => (money > 0 ? EXTRA : 0);
export const hoursLeft = (state: State) => HOURS + extra(state) - promised(state) - state.used;

export function hoursOf(state: State, offer: Offer): number {
  const keep = offer.keep === 'teach' ? TEACH : 0;
  if (offer.scope === 'flow') return FLOW + keep;
  const again = offer.base === 'both' || offer.base === 'change' ? sharing(state, offer.piece!).length * RETRY : 0;
  return BUILD[offer.base!] + again + SCOPE_HOURS[offer.scope] + (offer.check ? CHECK : 0) + keep;
}

export type Step =
  | { readonly do: 'look'; readonly firm: number; readonly fact: Fact }
  | { readonly do: 'try'; readonly firm: number }
  | { readonly do: 'take'; readonly firm: number; readonly offer: Offer; readonly sure: number }
  | { readonly do: 'adapt'; readonly piece: number }
  | { readonly do: 'mend'; readonly firm: number }
  | { readonly do: 'hand'; readonly firm: number }
  | { readonly do: 'end'; readonly firm: number }
  /** Takes a way out of a piece that nobody on it needs any more. */
  | { readonly do: 'drop'; readonly piece: number; readonly way: Way }
  | { readonly do: 'next' };
export type Refusal = 'gone' | 'done' | 'hours' | 'offer' | 'needless' | 'used';
export const SURE = [10, 30, 50, 70, 90] as const;

const wayOf = (state: State, firm: Firm) => waysAt(state.seed, state.month)[firm.software];
/** What a program will write after the change that has been announced. */
export const soon = ({ seed, month }: Pick<State, 'seed' | 'month'>) => changeAt(seed, month + 1);
/** It helped until its records changed. A system that never helped is not worth mending. */
export const mendable = ({ stands, scope, saved, firm }: Job) => !stands && scope !== 'flow' && saved !== null && saved >= firm.loses * HELPS;
const cost = (state: State, step: Step): number => {
  switch (step.do) {
    case 'look': case 'try': return LOOK;
    case 'take': return hoursOf(state, step.offer);
    case 'adapt': return ADAPT + sharing(state, step.piece).length * RETRY;
    case 'mend': return MEND;
    case 'hand': return TEACH;
    default: return 0;
  }
};
export const costOf = cost;
export function validOffer(state: State, firm: Firm, { scope, base, piece, check }: Offer): boolean {
  if (scope === 'flow') return base === null && piece === null && !check;
  if (base === null) return false;
  if (base === 'new') return piece === null;
  const mine = state.pieces.find(({ id }) => id === piece);
  return mine?.kind === firm.kind;
}
export function refusalOf(state: State, step: Step): Refusal | null {
  const offer = 'firm' in step ? state.offers.find(({ id }) => id === step.firm) : undefined;
  const job = 'firm' in step ? state.jobs.find(({ firm }) => firm.id === step.firm) : undefined;
  switch (step.do) {
    case 'next': return null;
    case 'look': if (!offer) return 'gone'; if (state.looked[step.firm]?.includes(step.fact)) return 'done'; break;
    case 'try': if (!offer) return 'gone'; if (state.known.includes(offer.software)) return 'done'; break;
    case 'take': if (!offer) return 'gone'; if (!validOffer(state, offer, step.offer) || !SURE.some((one) => one === step.sure)) return 'offer'; break;
    case 'adapt': {
      const piece = state.pieces.find(({ id }) => id === step.piece);
      const change = soon(state);
      if (!piece) return 'gone';
      if (!change || piece.ways.includes(waysAt(state.seed, state.month + 1)[change.software])) return 'needless';
      break;
    }
    case 'mend': if (!job || !mendable(job)) return 'gone'; break;
    case 'hand': if (!job || !job.stands || job.scope === 'flow') return 'gone'; if (job.keep === 'teach' && job.keeper) return 'done'; break;
    case 'end': if (!job || job.keep !== 'support' || !job.stands) return 'gone'; break;
  }
  if (step.do === 'drop') {
    const piece = state.pieces.find(({ id }) => id === step.piece);
    if (!piece?.ways.includes(step.way) || piece.ways.length < 2) return 'gone';
    if (sharing(state, step.piece).some(({ firm }) => wayOf(state, firm) === step.way)) return 'used';
    return null;
  }
  return needOf(state, step) > hoursLeft(state) ? 'hours' : null;
}
/** The hours of this month that a step takes: its own, and those that it promises from now on. */
export function needOf(state: State, step: Step): number {
  if (step.do === 'next') return 0;
  const after = changed(state, step);
  return after.used + promised(after) - state.used - promised(state);
}
const swap = <T,>(all: readonly T[], is: (one: T) => boolean, by: (one: T) => T) => all.map((one) => (is(one) ? by(one) : one));
export const readsOf = (state: Pick<State, 'pieces'>, job: Pick<Job, 'piece' | 'ways'>) => state.pieces.find(({ id }) => id === job.piece)?.ways ?? job.ways;

export const act = (state: State, step: Step): State => (refusalOf(state, step) ? state : step.do === 'next' ? next(state) : changed(state, step));
function changed(state: State, step: Exclude<Step, { do: 'next' }>): State {
  const spent = { ...state, used: state.used + cost(state, step) };
  switch (step.do) {
    case 'look': return { ...spent, looked: { ...state.looked, [step.firm]: [...(state.looked[step.firm] ?? []), step.fact] } };
    case 'try': return { ...spent, known: [...state.known, state.offers.find(({ id }) => id === step.firm)!.software] };
    case 'adapt': {
      const way = waysAt(state.seed, state.month + 1)[soon(state)!.software];
      return { ...spent, pieces: swap(state.pieces, ({ id }) => id === step.piece, (one) => ({ ...one, ways: [...one.ways, way] })) };
    }
    case 'mend': return { ...spent, jobs: swap(state.jobs, ({ firm }) => firm.id === step.firm, (job) => ({ ...job, stands: true, stopped: null, ways: [...new Set([...readsOf(state, job), wayOf(state, job.firm)])], piece: null, keep: job.keep === 'support' ? 'leave' : job.keep })) };
    case 'hand': return { ...spent, jobs: swap(state.jobs, ({ firm }) => firm.id === step.firm, (job) => ({ ...job, keep: 'teach', ways: readsOf(state, job), piece: null, keeper: job.firm.facts.keeper, busy: false })) };
    case 'end': return { ...spent, jobs: swap(state.jobs, ({ firm }) => firm.id === step.firm, (job) => ({ ...job, keep: 'leave', ways: readsOf(state, job), piece: null })) };
    case 'take': return take(spent, state.offers.find(({ id }) => id === step.firm)!, step.offer, step.sure);
    case 'drop': return { ...spent, pieces: swap(state.pieces, ({ id }) => id === step.piece, (one) => ({ ...one, ways: one.ways.filter((way) => way !== step.way) })) };
  }
}
function take(state: State, firm: Firm, { scope, check, base, piece, keep }: Offer, sure: number): State {
  const way = wayOf(state, firm);
  let { pieces, nextPiece } = state;
  let mine: number | null = piece;
  const old = pieces.find(({ id }) => id === piece);
  if (base === 'new') { mine = nextPiece++; pieces = [...pieces, { id: mine, kind: firm.kind, ways: [way] }]; }
  if (base === 'copy') { mine = nextPiece++; pieces = [...pieces, { id: mine, kind: firm.kind, ways: [way] }]; }
  // A changed piece reads the new firm's way and forgets the others.
  if (base === 'change') pieces = swap(pieces, ({ id }) => id === piece, (one) => ({ ...one, ways: [way] }));
  if (base === 'both') pieces = swap(pieces, ({ id }) => id === piece, (one) => ({ ...one, ways: [...new Set([...one.ways, way])] }));
  const ways = scope === 'flow' ? [] : base === 'as' ? old!.ways : pieces.find(({ id }) => id === mine)!.ways;
  const known = scope === 'flow' || base === 'as' || state.known.includes(firm.software) ? state.known : [...state.known, firm.software];
  const job: Job = { firm, since: state.month, scope, check, keep: scope === 'flow' && keep === 'support' ? 'leave' : keep, piece: keep === 'support' && scope !== 'flow' ? mine : null, ways, stands: true, keeper: firm.facts.keeper, sure, saved: null, stopped: null, looked: state.looked[firm.id] ?? [], tried: state.known.includes(firm.software) || (base !== null && base !== 'as'), read: null, busy: false };
  return { ...state, pieces, nextPiece, known, offers: state.offers.filter(({ id }) => id !== firm.id), jobs: [...state.jobs, job], money: state.money + Math.round(firm.loses * FIRST) };
}
/** Below this share of what the problem costs, the firm does not call it help. */
export const HELPS = 0.5;
/** What is paid after the first month: a share of what was really saved, or the first payment goes back. */
export const restOf = (firm: Firm, saved: number) => (saved >= firm.loses * HELPS ? Math.round(saved * MONTHS) : -Math.round(firm.loses * FIRST));
function next(state: State): State {
  const { seed, month } = state;
  const news: News[] = [];
  const now = waysAt(seed, month);
  let earned = 0;
  let back = 0;
  // A system that stopped a month ago, and that nobody mended, costs money while it is new.
  const waited = state.jobs.map((job): Job => {
    if (job.stopped === null) return job;
    if (job.stopped - job.since <= GUARANTEE) {
      const money = Math.round(job.firm.loses * BACK);
      back += money;
      news.push({ kind: 'back', firm: job.firm.id, money });
    }
    return { ...job, stopped: null };
  });
  // The new systems run for the first time, and shared pieces may have been changed under the old ones.
  let jobs = waited.map((job): Job => {
    if (!job.stands || job.scope === 'flow' && job.saved !== null) return job;
    const reads = readsOf(state, job).includes(now[job.firm.software]);
    if (job.saved !== null) {
      if (reads) return job;
      news.push({ kind: 'stopped', firm: job.firm.id, why: 'way' });
      return { ...job, stands: false, stopped: month + 1 };
    }
    const saved = Math.round(savesOf(job.firm, job, reads));
    const first = Math.round(job.firm.loses * FIRST);
    const rest = restOf(job.firm, saved);
    earned += rest;
    news.push({ kind: 'paid', firm: job.firm.id, first, rest, saved });
    return { ...job, saved, read: job.scope === 'flow' || reads, stands: saved >= job.firm.loses * HELPS };
  });
  const support = supported({ jobs }).length * SUPPORT.fee;
  const hours = promised(state) + state.used;
  const bought = Math.max(0, hours - HOURS);
  const spare = Math.max(0, HOURS - hours);
  const money = state.money + earned - back + support + spare * SPARE - bought * EXTRA_COST - LIVING;
  // A new month begins. What was announced happens.
  const change = changeAt(seed, month + 1);
  if (change) {
    news.push({ kind: 'changed', software: change.software });
    const way = waysAt(seed, month + 1)[change.software];
    jobs = jobs.map((job) => {
      if (!job.stands || job.scope === 'flow' || job.firm.software !== change.software || readsOf(state, job).includes(way)) return job;
      // Somebody who was taught and has time changes the firm's own copy.
      if (job.keep === 'teach' && job.keeper) return { ...job, ways: [...job.ways, way] };
      news.push({ kind: 'stopped', firm: job.firm.id, why: 'way' });
      return { ...job, stands: false, stopped: month + 1 };
    });
  } else {
    // In a month without such a change, the person who looks after one of the systems may get other work.
    const random = createRandom(seedOf(seed, 5, month));
    const taught = jobs.filter((job) => job.keep === 'teach' && job.keeper && job.stands && job.scope !== 'flow');
    if (taught.length && random() < 0.25) {
      const one = taught[Math.floor(random() * taught.length)]!;
      news.push({ kind: 'busy', firm: one.firm.id });
      jobs = swap(jobs, (job) => job === one, (job) => ({ ...job, keeper: false, busy: true }));
    }
  }
  const free = jobs.filter(({ stands, keep }) => stands && keep !== 'support').length;
  const after = { ...state, jobs, money, month: month + 1, used: 0, looked: {}, news, books: [...state.books, { month, money, earned, back, support, spare, bought, standing: standingOf({ jobs }), free }] };
  // A program that has changed was announced with a sample, so its new way is known.
  return { ...after, known: change && !state.known.includes(change.software) ? [...state.known, change.software] : state.known, offers: offersAt(seed, month + 1, standingOf({ jobs }), back > 0 || news.some((one) => one.kind === 'paid' && one.rest < 0)) };
}

/* What the player may know */

export type SeenFirm = Omit<Firm, 'facts'> & { readonly facts: Partial<Facts> };
export interface SeenJob extends Omit<Job, 'firm' | 'keeper'> { readonly firm: SeenFirm; readonly keeper: boolean | null }
const only = (firm: Firm, facts: readonly Fact[]): SeenFirm => ({ ...firm, facts: Object.fromEntries(facts.map((one) => [one, firm.facts[one]])) });
/** A screen may draw only this. A system that has run for a month has shown everything about its firm. */
export function visible(state: State) {
  const ways = waysAt(state.seed, state.month);
  const change = soon(state);
  return {
    month: state.month, money: state.money, left: hoursLeft(state), own: Math.max(0, HOURS - promised(state) - state.used), used: state.used, promised: promised(state), news: state.news, books: state.books, pieces: state.pieces,
    offers: state.offers.map((firm) => only(firm, state.looked[firm.id] ?? [])),
    ways: Object.fromEntries(state.known.map((one) => [one, ways[one]])) as Partial<Record<Software, Way>>,
    soon: change && { software: change.software, from: ways[change.software], to: waysAt(state.seed, state.month + 1)[change.software] },
    jobs: state.jobs.map(({ keeper, ...job }): SeenJob => ({ ...job, firm: only(job.firm, job.saved === null ? job.looked : FACTS), keeper: job.busy ? false : job.saved === null && !job.looked.includes('keeper') ? null : keeper })),
  };
}
export type Seen = ReturnType<typeof visible>;

/** What kept a system from bringing more, the dearest first: how much more the firm would have saved without it. */
export type Blame = Fact | 'way';
export function blameOf(job: Pick<Job, 'firm' | 'scope' | 'check' | 'saved' | 'read'>): readonly { readonly fact: Blame; readonly money: number }[] {
  const { firm, saved } = job;
  if (saved === null) return [];
  const easy: Facts = { waits: job.scope === 'flow', behind: false, odd: false, final: false, keeper: true };
  const read = job.read !== false;
  const now = savesOf(firm, job, read);
  const way = { fact: 'way' as Blame, money: Math.round(savesOf(firm, job, true) - now) };
  return [way, ...FACTS.map((fact): { fact: Blame; money: number } => { const facts = { ...firm.facts, [fact]: easy[fact] }; return { fact, money: Math.round(savesOf(firm, job, read, facts.keeper, facts) - now) }; })]
    .filter(({ money }) => money > firm.loses * 0.1).sort((a, b) => b.money - a.money);
}
/** How often the player was right, by how sure they said they were. */
export const guessesOf = ({ jobs }: Pick<State, 'jobs'>) => SURE.map((sure) => {
  const said = jobs.filter((job) => job.sure === sure && job.saved !== null);
  return { sure, said: said.length, right: said.filter(({ firm, saved }) => saved! >= firm.loses * HELPS).length };
});
export const knew = (job: Pick<Job, 'looked' | 'tried'>, fact: Blame) => (fact === 'way' ? job.tried : job.looked.includes(fact));
/** In the systems that did not help: what decided it, and whether the player had looked. */
export function missedOf({ jobs }: Pick<State, 'jobs'>): readonly { readonly fact: Blame; readonly times: number }[] {
  const failed = jobs.filter(({ firm, saved }) => saved !== null && saved < firm.loses * HELPS);
  return ([...FACTS, 'way'] as const).map((fact) => ({ fact, times: failed.filter((job) => blameOf(job)[0]?.fact === fact && !knew(job, fact)).length })).filter(({ times }) => times).sort((a, b) => b.times - a.times);
}
/** Whether the piece reads the records right, for the new firm and for all who share it: now, and after the change. Null when nobody has tried. */
export function trialOf(seen: Pick<Seen, 'offers' | 'ways' | 'pieces' | 'jobs'>, id: number, base: Base, piece: number) {
  const mine = seen.pieces.find((one) => one.id === piece);
  const firm = seen.offers.find((one) => one.id === id);
  if (!mine || !firm) return [];
  const way = seen.ways[firm.software] ?? null;
  const after = way === null || base === 'as' || base === 'copy' ? mine.ways : base === 'change' ? [way] : [...mine.ways, way];
  const others = seen.jobs.filter((job) => job.keep === 'support' && job.stands && job.piece === piece).map((job) => {
    const theirs = seen.ways[job.firm.software]!;
    return { firm: job.firm as SeenFirm, now: mine.ways.includes(theirs), after: base === 'change' && way === null ? null : after.includes(theirs) };
  });
  return [{ firm, now: way === null ? null : mine.ways.includes(way), after: way === null ? null : base !== 'as' || mine.ways.includes(way) }, ...others];
}
