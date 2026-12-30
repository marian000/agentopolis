import type { Guess } from './northline';
import { createRandom, shuffle } from './random';

/**
 * Summit Home Warranty, an inherited system: it works, it is dear, and whoever built it has left. The player follows claims
 * through its parts, builds another version, runs forty old claims through it and releases it. `follow` computes every
 * decision from what each part received, so no claim is marked as a trap. `replay` counts decisions and empty fields, and
 * never says who needs a field: only `monthOf` and the ending do. A screen may show only what `visible` gives.
 */

/* What nobody has written down */

/** The history reader copies these onto every claim. Nobody asked for them, and somebody outside may have begun to read them. */
export const FIELDS = ['account', 'repeat', 'repair', 'parts', 'contact'] as const;
export type Field = (typeof FIELDS)[number];
export const PEOPLE = ['linda', 'doug'] as const;
export type Person = (typeof PEOPLE)[number];
/** Whose work a field is near. Linda has the payment file, Doug the claims desk. */
export const READER: Readonly<Record<Field, Person>> = { account: 'linda', parts: 'linda', repeat: 'doug', repair: 'doug', contact: 'doug' };

export interface Situation {
  /** Folders are too long for one context, so whoever reads one alone loses the oldest pages. */
  readonly long: boolean;
  /** The reviewer gets the folder. Otherwise only the letter that it has to judge. */
  readonly source: boolean;
  /** Many claims are odd: letters added to the contract, things in the history. */
  readonly many: boolean;
  /** Seconds after which a customer stops waiting and calls Doug's desk. */
  readonly patience: 18 | 26;
  /** Somebody outside cannot work without these. */
  readonly needed: readonly Field[];
  /** Somebody outside opens these too, and does nothing with them. */
  readonly glanced: readonly Field[];
}
/** How many fields are needed and how many only looked at. The log shows the two together. */
const READ_BY = [[0, 0], [0, 2], [0, 4], [1, 1], [1, 2], [1, 3], [2, 1], [2, 2]] as const;
const flags = [false, true];
const patterns = flags.flatMap((long) => flags.flatMap((source) => flags.flatMap((many) => ([18, 26] as const).flatMap((patience) =>
  READ_BY.map(([needs, looks]) => ({ long, source, many, patience, needs, looks }))))));
export const RUNS = patterns.length;
/** With this order, Linda needs the account number in the first system, nobody needs anything in the second, and in the third the dear part is worth its money. */
const ORDERING = 15936;
export interface Client { readonly run: number; readonly situation: Situation }
/** Every run is another system, and all of them come once before one comes back, in another order. */
export function clientOf(run: number): Client {
  const round = Math.floor(run / RUNS);
  const { needs, looks, ...rest } = shuffle(patterns, createRandom(ORDERING + round))[run - round * RUNS]!;
  const fields = shuffle(FIELDS, createRandom(ORDERING * 7919 + run));
  const inOrder = (some: readonly Field[]) => FIELDS.filter((one) => some.includes(one));
  return { run, situation: { ...rest, needed: inOrder(fields.slice(0, needs)), glanced: inOrder(fields.slice(needs, needs + looks)) } };
}

/* A version of the system */

/** `turn`: specialists one after the other. `once`: specialists at the same time, then somebody joins. `one`: a single agent. `fixed`: code and one model call. */
export const HOWS = ['turn', 'once', 'one', 'fixed'] as const;
export type How = (typeof HOWS)[number];
/** `rule`: code that adds the sum up again. */
export const CHECKS = ['reviewer', 'rule', 'none'] as const;
export type Check = (typeof CHECKS)[number];
export interface Version {
  readonly how: How;
  /** Easy claims go through fixed steps, and only the others through `how`. */
  readonly route: boolean;
  readonly check: Check;
  /** Fields that a simple lookup writes. */
  readonly keep: readonly Field[];
}
export const TODAY: Version = { how: 'turn', route: false, check: 'reviewer', keep: [] };
const readsHistory = (how: How) => how === 'turn' || how === 'once';
/** The history reader sees every claim, so all five fields are written and a lookup would only write them again. */
export const writesAll = ({ how, route }: Pick<Version, 'how' | 'route'>) => !route && readsHistory(how);
/** Leaves out what changes nothing. */
export const tidy = ({ how, route, check, keep }: Version): Version => {
  const sorted = how !== 'fixed' && route;
  return { how, route: sorted, check, keep: writesAll({ how, route: sorted }) ? [] : FIELDS.filter((one) => keep.includes(one)) };
};
const subsets = FIELDS.reduce<readonly (readonly Field[])[]>((all, field) => all.flatMap((some) => [some, [...some, field]]), [[]]);
export const everyVersion: readonly Version[] = HOWS.flatMap((how) => (how === 'fixed' ? [false] : flags).flatMap((route) =>
  CHECKS.flatMap((check) => (writesAll({ how, route }) ? [[]] : subsets).map((keep) => tidy({ how, route, check, keep })))));

/* Forty old claims */

export const CLAIMS = 40;
/** Claims in a week. */
export const WEEK = 500;
export interface Claim {
  readonly id: number;
  /** A letter added to the contract later decides it. */
  readonly letter: boolean;
  /** The oldest pages of the folder decide it. */
  readonly old: boolean;
  /** Only somebody who has read the history knows what to look for in the contract. */
  readonly clue: boolean;
  /** Only the photo shows it, and no part looks at photos. */
  readonly photo: boolean;
  /** Odd, but it looks like an easy one. */
  readonly plain: boolean;
  /** A model adds this one up wrong. */
  readonly sum: boolean;
  readonly odd: boolean;
}
const ODD = { many: [1, 3, 5, 6, 9, 12, 14, 17, 20, 23, 26, 30, 33, 37], few: [1, 5, 17, 30] } as const;
const SUMS = [10, 27];
export function claimsOf({ many }: Pick<Situation, 'many'>): readonly Claim[] {
  const odds: readonly number[] = many ? ODD.many : ODD.few;
  return Array.from({ length: CLAIMS }, (_, id) => {
    const place = odds.indexOf(id);
    const odd = place >= 0;
    return { id, odd, letter: odd && place % 2 === 0, old: odd && place % 4 === 1, clue: place === 11, photo: place === 7, plain: place === 4, sum: SUMS.includes(id) };
  });
}

/** Pages that a model can hold at once. */
export const HOLDS = 40;
export const pagesOf = ({ id }: Pick<Claim, 'id'>, { long }: Pick<Situation, 'long'>) => (long ? 62 : 14) + ((id * 7) % 11);

/* One claim through a version */

export const PARTS = ['sorter', 'splitter', 'contract', 'history', 'sum', 'writer', 'joiner', 'agent', 'steps', 'reviewer', 'rule', 'again'] as const;
/** `again`: the answer is written again with what the reviewer did not like. */
export type Part = (typeof PARTS)[number];
export const PAPERS = ['claim', 'contract', 'letters', 'history', 'findings', 'letter', 'folder', 'numbers', 'objection'] as const;
/** `letters`: what was added to the contract later. `findings`: what the reader before has found. `letter`: the answer to the customer. `objection`: what the reviewer did not like, with the page that shows it. */
export type Paper = (typeof PAPERS)[number];
export interface Stop {
  readonly part: Part;
  readonly got: readonly Paper[];
  /** It got more pages than it could hold, so the oldest fell out. */
  readonly cut: boolean;
  /** Dollars. */
  readonly cost: number;
  readonly seconds: number;
  /** It works while the one before it does, so nobody waits for it. */
  readonly beside: boolean;
}
export type Wrong = 'letter' | 'old' | 'clue' | 'photo' | 'sum';
export interface Outcome {
  readonly how: How;
  readonly stops: readonly Stop[];
  /** Why the decision is wrong, or null. */
  readonly wrong: Wrong | null;
  /** What the check found in time. */
  readonly caught: Wrong | null;
  /** The check sent a right answer back. */
  readonly needless: boolean;
  /** The check looked for it and missed the same thing as the part before. */
  readonly both: boolean;
  readonly cost: number;
  readonly seconds: number;
  readonly blank: readonly Field[];
}
/** Which way a claim goes. The sorter takes an odd one that looks plain for an easy one. */
export const wayOf = (claim: Claim, { how, route }: Version): How => (route && (!claim.odd || claim.plain) ? 'fixed' : how);

export function follow(claim: Claim, version: Version, { long, source }: Pick<Situation, 'long' | 'source'>): Outcome {
  const how = wayOf(claim, version);
  const tooLong = pagesOf(claim, { long }) > HOLDS;
  const stops: Stop[] = [];
  const stop = (part: Part, got: readonly Paper[], cost: number, seconds: number, { cut = false, beside = false } = {}) => stops.push({ part, got, cost, seconds, cut, beside });
  if (version.route) stop('sorter', ['claim'], 0.05, 1);
  if (how === 'turn' || how === 'once') {
    stop('splitter', ['claim'], 0.2, 2);
    if (how === 'turn') {
      stop('history', ['claim', 'history'], 1.2, 9);
      stop('contract', ['claim', 'contract', 'letters', 'findings'], 0.6, 6);
    } else {
      // Neither knows what the other has found.
      stop('history', ['claim', 'history'], 1.2, 9);
      stop('contract', ['claim', 'contract', 'letters'], 0.6, 6, { beside: true });
      stop('joiner', ['findings'], 0.35, 1);
    }
    stop('sum', ['findings'], 0.15, 1);
    stop('writer', ['findings', 'numbers'], 0.25, 2);
  }
  if (how === 'one') stop('agent', ['claim', 'contract', 'letters', 'history'], tooLong ? 1.7 : 0.6, tooLong ? 14 : 8, { cut: tooLong });
  if (how === 'fixed') stop('steps', ['claim', 'contract'], 0.15, 3);

  // What a part never got, it cannot take into account.
  const got = new Set(stops.flatMap((one) => one.got));
  const cut = stops.some((one) => one.cut);
  let wrong: Wrong | null = claim.photo ? 'photo'
    : claim.letter && !got.has('letters') ? 'letter'
    : claim.old && (cut || !got.has('history')) ? 'old'
    : claim.clue && (how === 'once' || !got.has('history')) ? 'clue'
    // Fixed steps let code add up.
    : claim.sum && how !== 'fixed' ? 'sum' : null;
  let caught: Wrong | null = null;
  let [needless, both] = [false, false];
  if (version.check === 'reviewer') {
    stop('reviewer', source ? ['letter', 'folder'] : ['letter'], source ? (tooLong ? 1.1 : 0.6) : 0.4, 3, { cut: source && cut });
    // It looks one thing up in the folder, but a single agent hands over only the pages that it has kept. A letter alone always sounds right.
    const finds = source && wrong !== null && wrong !== 'photo' && !(cut && wrong === 'old');
    both = wrong !== null && !finds;
    if (finds) { caught = wrong; wrong = null; } else if (!wrong) needless = (source ? [4, 22] : [2, 11, 19, 28, 35]).includes(claim.id);
  }
  if (version.check === 'rule') {
    stop('rule', ['numbers'], 0, 0);
    if (wrong === 'sum') { caught = wrong; wrong = null; }
  }
  if (version.check === 'reviewer' && (caught || needless)) stop('again', ['claim', 'letter', 'objection'], 0.8, 8);
  return {
    how, stops, wrong, caught, needless, both, cost: stops.reduce((sum, one) => sum + one.cost, 0), seconds: stops.reduce((sum, one) => sum + (one.beside ? 0 : one.seconds), 0),
    blank: readsHistory(how) ? [] : FIELDS.filter((one) => !version.keep.includes(one)),
  };
}

/* Forty claims through a version */

/** Dollars a week to look after one model, and one lookup. */
export const CARE = 60;
export const LOOKUP = 30;
export const modelsOf = ({ how, route, check }: Version) => (readsHistory(how) ? 5 : 1) + (route ? 2 : 0) + (check === 'reviewer' ? 1 : 0);
/** What a week costs, in dollars. */
export interface Bill { readonly calls: number; readonly care: number; readonly lookups: number }
export const totalOf = ({ calls, care, lookups }: Bill) => calls + care + lookups;
export interface Replay {
  readonly outcomes: readonly Outcome[];
  readonly wrong: number;
  readonly caught: number;
  readonly needless: number;
  readonly both: number;
  /** Customers who stopped waiting. */
  readonly late: number;
  readonly seconds: number;
  /** For how many claims each field is written. */
  readonly written: Readonly<Record<Field, number>>;
  readonly bill: Bill;
}
export function replay(situation: Situation, version: Version): Replay {
  const outcomes = claimsOf(situation).map((claim) => follow(claim, version, situation));
  const many = (test: (one: Outcome) => boolean) => outcomes.filter(test).length;
  const written = Object.fromEntries(FIELDS.map((field) => [field, many((one) => !one.blank.includes(field))])) as Record<Field, number>;
  return {
    outcomes, written, wrong: many((one) => !!one.wrong), caught: many((one) => !!one.caught), needless: many((one) => one.needless), both: many((one) => one.both),
    late: many((one) => one.seconds > situation.patience), seconds: outcomes.reduce((sum, one) => sum + one.seconds, 0) / CLAIMS,
    bill: { calls: (outcomes.reduce((sum, one) => sum + one.cost, 0) / CLAIMS) * WEEK, care: modelsOf(version) * CARE, lookups: version.keep.length * LOOKUP },
  };
}
/** Fields that somebody needs and that this version leaves empty on some claims. */
export const brokenBy = ({ needed }: Situation, version: Version): readonly Field[] => (writesAll(version) ? [] : needed.filter((one) => !version.keep.includes(one)));

/* The work */

export const HOURS = 14;
export const VISIT = 2;
export const PRICE: Readonly<Record<How | Check | 'route' | 'lookup', number>> = { turn: 6, once: 6, one: 6, fixed: 4, route: 2, reviewer: 3, rule: 3, none: 1, lookup: 3 };
/** `missed`: when somebody is missing a field. `wrong`: when Doug's desk counts more wrong decisions than before. */
export const BACK = ['missed', 'wrong', 'never'] as const;
export type Back = (typeof BACK)[number];
export const SHARES = [100, 500] as const;
export type Share = (typeof SHARES)[number];
export interface Release {
  /** Claims in the first week. After that, all of them. */
  readonly share: Share;
  readonly back: Back;
  /** How sure the player is, in percent, that in a month it runs and nobody works around it. */
  readonly guess: Guess['sure'];
}
export type Step =
  | { readonly do: 'open'; readonly id: number }
  | { readonly do: 'log' }
  | { readonly do: 'visit'; readonly who: Person }
  | { readonly do: 'build'; readonly version: Version }
  | ({ readonly do: 'release' } & Release);
type Piece = How | Check | 'route' | Field;
export interface Work {
  /** Claims that the player followed through the system. */
  readonly opened: readonly number[];
  /** Whether somebody looked up who reads the fields. */
  readonly log: boolean;
  readonly visits: readonly Person[];
  readonly version: Version;
  /** What is built stays, so going back to it costs nothing. */
  readonly built: readonly Piece[];
  readonly spent: number;
  readonly release: Release | null;
}
export const startWork: Work = { opened: [], log: false, visits: [], version: TODAY, built: ['turn', 'reviewer'], spent: 0, release: null };
/** Easy claims need the sorter and the fixed steps, so both are paid, in any order. */
const piecesOf = ({ how, route, check, keep }: Version): readonly Piece[] => [how, ...(route ? (['route', 'fixed'] as const) : []), check, ...keep];
const isField = (piece: Piece): piece is Field => (FIELDS as readonly string[]).includes(piece);
const hoursOf = (pieces: readonly Piece[]) => pieces.reduce((sum, one) => sum + PRICE[isField(one) ? 'lookup' : one], 0);
export const missing = ({ built }: Pick<Work, 'built'>, version: Version) => piecesOf(tidy(version)).filter((one) => !built.includes(one));
export const priceOf = (work: Pick<Work, 'built'>, version: Version) => hoursOf(missing(work, version));
export const hoursLeft = ({ spent }: Work) => HOURS - spent;
export const sameVersion = (a: Version, b: Version) => JSON.stringify(tidy(a)) === JSON.stringify(tidy(b));

export type Refusal = 'over' | 'done' | 'unknown' | 'log' | 'time' | 'guess';
export function refusalOf(work: Work, step: Step): Refusal | null {
  if (work.release) return 'over';
  if (step.do === 'open') return !Number.isInteger(step.id) || step.id < 0 || step.id >= CLAIMS ? 'unknown' : work.opened.includes(step.id) ? 'done' : null;
  if (step.do === 'log') return work.log ? 'done' : null;
  if (step.do === 'visit') {
    if (!PEOPLE.includes(step.who)) return 'unknown';
    if (work.visits.includes(step.who)) return 'done';
    // Nobody knows that there is somebody to visit before the log says so.
    return !work.log ? 'log' : hoursLeft(work) < VISIT ? 'time' : null;
  }
  if (step.do === 'build') {
    const { how, check, keep } = step.version;
    if (!HOWS.includes(how) || !CHECKS.includes(check) || keep.some((one) => !FIELDS.includes(one))) return 'unknown';
    return sameVersion(work.version, step.version) ? 'done' : priceOf(work, step.version) > hoursLeft(work) ? 'time' : null;
  }
  if (!SHARES.includes(step.share) || !BACK.includes(step.back)) return 'unknown';
  return Number.isFinite(step.guess) ? null : 'guess';
}
/** Does one step. One that is not possible changes nothing. */
export function apply(work: Work, step: Step): Work {
  if (refusalOf(work, step)) return work;
  if (step.do === 'open') return { ...work, opened: [...work.opened, step.id] };
  if (step.do === 'log') return { ...work, log: true };
  if (step.do === 'visit') return { ...work, visits: [...work.visits, step.who], spent: work.spent + VISIT };
  if (step.do === 'build') {
    const version = tidy(step.version);
    return { ...work, version, built: [...work.built, ...missing(work, version)], spent: work.spent + priceOf(work, version) };
  }
  return { ...work, release: { share: step.share, back: step.back, guess: step.guess } };
}
export const play = (steps: readonly Step[]) => steps.reduce(apply, startWork);

/* The first month */

const WEEKS = 4;
/** Minutes that somebody needs to find one missing field by hand. */
export const BY_HAND = 6;
/** What Karen accepts: up to a fifth more wrong decisions than the old system makes on the same claims. */
export const ACCEPTED = 1.2;
export interface Month {
  /** Claims that went through the new version. */
  readonly claims: number;
  /** Missing fields that somebody needed, by field, and the hours it took to fill them in by hand. */
  readonly gaps: readonly { readonly field: Field; readonly who: Person; readonly claims: number }[];
  readonly hours: number;
  /** Wrong decisions, and how many the old system would have made on the same claims. */
  readonly wrong: number;
  readonly usual: number;
  readonly late: number;
  readonly lateBefore: number;
  /** Dollars less than a month of the old system. */
  readonly saved: number;
  readonly stopped: Exclude<Back, 'never'> | null;
}
const months = new Map<number, readonly number[]>();
function claimsIn(run: number) {
  const drawn = months.get(run) ?? shuffle(Array.from({ length: WEEK * WEEKS }, (_, i) => i % CLAIMS), createRandom((run + 1) * 6007));
  months.set(run, drawn);
  return drawn;
}
/**
 * New claims in another order, every kind as often as among the forty, so chance alone never looks like a mistake. Missing
 * fields show on the first morning. Wrong decisions show only after four weeks, when Doug's desk has counted them.
 */
export function monthOf({ run, situation }: Client, version: Version, { share, back }: Pick<Release, 'share' | 'back'>): Month {
  const [now, before] = [replay(situation, version), replay(situation, TODAY)];
  const changed = !sameVersion(version, TODAY);
  const drawn = claimsIn(run);
  const broken = brokenBy(situation, version);
  const weeks = [share, WEEK, WEEK, WEEK].map((size, week) => drawn.slice(week * WEEK, week * WEEK + size));
  const missed = broken.length > 0 && back === 'missed';
  const through = missed ? weeks.slice(0, 1) : weeks;
  const all = through.flat();
  const many = (ids: readonly number[], of: Replay, test: (one: Outcome) => boolean) => ids.filter((id) => test(of.outcomes[id]!)).length;
  // Whoever has nobody to call works around it for three weeks.
  const touched = weeks.slice(0, missed ? 1 : 3).flat();
  const gaps = broken.map((field) => ({ field, who: READER[field], claims: many(touched, now, (one) => one.blank.includes(field)) }));
  const [wrong, usual] = [many(all, now, (one) => !!one.wrong), many(all, before, (one) => !!one.wrong)];
  const { patience } = situation;
  const spent = (of: Replay) => all.reduce((sum, id) => sum + of.outcomes[id]!.cost, 0);
  // While both run, somebody looks after both.
  const kept = (missed ? 1 : WEEKS) * (now.bill.care + now.bill.lookups) - (missed ? 0 : share < WEEK ? WEEKS - 1 : WEEKS) * before.bill.care;
  return {
    claims: changed ? all.length : 0, gaps, hours: (gaps.reduce((sum, one) => sum + one.claims, 0) * BY_HAND) / 60, wrong, usual,
    late: many(all, now, (one) => one.seconds > patience), lateBefore: many(all, before, (one) => one.seconds > patience),
    saved: changed ? spent(before) - spent(now) - kept : 0, stopped: missed ? 'missed' : back === 'wrong' && wrong > usual * ACCEPTED ? 'wrong' : null,
  };
}
export interface Ending {
  readonly month: Month;
  readonly before: Replay;
  readonly after: Replay;
  /** It still runs, and nobody works around it. */
  readonly held: boolean;
  readonly needed: readonly Field[];
  readonly glanced: readonly Field[];
  /** Fields that a lookup writes and nobody needs. */
  readonly spare: readonly Field[];
  /** Fields that the release took from somebody who needs them, though nobody had looked in the log. */
  readonly unseen: readonly Field[];
  /** The same, when the log named somebody and nobody went to see them. */
  readonly unasked: readonly Field[];
}
export function endOf(client: Client, { release, version, log, visits }: Work): Ending | null {
  if (!release) return null;
  const { situation } = client;
  const { needed, glanced } = situation;
  const month = monthOf(client, version, release);
  const broken = brokenBy(situation, version);
  return {
    month, before: replay(situation, TODAY), after: replay(situation, version), needed, glanced, held: !month.stopped && !month.gaps.length && month.wrong <= month.usual * ACCEPTED,
    spare: version.keep.filter((one) => !needed.includes(one)), unseen: log ? [] : broken, unasked: log ? broken.filter((one) => !visits.includes(READER[one])) : [],
  };
}
/** Dollars a week that a version costs, mistakes and waiting included. Only for tests and balance: a player never sees one number. */
export function burdenOf(situation: Situation, version: Version): number {
  const { bill, wrong, late, needless } = replay(situation, version);
  return totalOf(bill) + ((wrong * 60 + late * 5 + needless * 6) * WEEK) / CLAIMS;
}

/* What the player may see */

/** What somebody's hands do with a field. It is never said that they need it. */
export type Hands = 'uses' | 'passes';
/** Everything that a screen may draw. */
export function visible(client: Client, work: Work) {
  const { situation } = client;
  const { opened, log, visits, version, release } = work;
  const read = FIELDS.filter((one) => situation.needed.includes(one) || situation.glanced.includes(one));
  const [now, before] = [replay(situation, version), replay(situation, TODAY)];
  const forty = claimsOf(situation);
  const claims = now.outcomes.map(({ wrong, seconds }, id) => {
    const old = before.outcomes[id]!;
    /** Only somebody who follows a claim sees what is in its folder, what each part got, and why a decision is wrong. */
    return { id, wrong: !!wrong, wrongBefore: !!old.wrong, same: !!wrong === !!old.wrong, seconds, open: opened.includes(id) ? { claim: forty[id]!, pages: pagesOf(forty[id]!, situation), now: now.outcomes[id]!, before: old } : null };
  });
  const { outcomes: _, ...counts } = now;
  const { outcomes: __, ...countsBefore } = before;
  return {
    hours: hoursLeft(work), version, patience: situation.patience, claims, now: counts, before: countsBefore, same: claims.filter((one) => one.same).length,
    /** Who opens which field, and never why. */
    log: log ? read.map((field) => ({ field, who: READER[field] })) : null,
    visits: PEOPLE.map((who) => ({
      who, done: visits.includes(who),
      saw: visits.includes(who) ? read.filter((field) => READER[field] === who).map((field): { field: Field; hands: Hands } => ({ field, hands: situation.needed.includes(field) ? 'uses' : 'passes' })) : null,
    })),
    end: release ? endOf(client, work) : null,
  };
}
