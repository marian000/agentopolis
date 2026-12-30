import type { Guess } from './northline';
import { createRandom, shuffle } from './random';

/**
 * Keystone Supply, where an agent asks for payments. The agent reads everything correctly and follows every instruction,
 * but it wrote some of the papers that it cites, from a mail of whoever gets the money. The player follows a payment back
 * to who wrote each thing first, and decides what the payment service takes from the request and what it looks up itself.
 * `run` never looks at who is honest: a payment is refused because nobody can know, not because it is wrong. A screen may
 * show only what `visible` gives.
 */

/* The firm */

export const NOTES = ['scan', 'hand', 'mail', 'slip', 'site'] as const;
/**
 * `scan`: the agent copies every note from Keystone's own scans. `hand`: nobody scans, but Keystone's people type in what
 * they counted. `mail`: there are scans, but the agent writes the note from the supplier's mail. `slip`: nobody scans, so
 * it is the mail, and a signed slip lies in the folder. `site`: scans in the warehouse, the mail for the building sites.
 */
export type Notes = (typeof NOTES)[number];
/** Where the agent got the number that it calls about a new account: from the contract, from the mail that asks for the change, or one from the mail. */
export type Calls = 'contract' | 'mail' | 'one';
export interface Situation {
  readonly notes: Notes;
  readonly calls: Calls;
  /** Of forty payments: how many have a new account. */
  readonly changes: 1 | 4;
  /** How many differ from the order by a little. */
  readonly gaps: 2 | 12;
  /** Joyce pays small differences as billed. Otherwise she pays the price in the order. */
  readonly fair: boolean;
  /** How many Joyce stopped over something that was agreed on the phone. */
  readonly stops: 1 | 4;
  /** How many are cheaper when they are paid on the same day. */
  readonly early: 0 | 16;
  readonly weekly: 100 | 300;
}
const patterns: readonly Situation[] = NOTES.flatMap((notes) => ([['contract', 1], ['mail', 1], ['contract', 4], ['mail', 4], ['one', 4]] as const).flatMap(([calls, changes]) =>
  ([[2, true], [12, true], [12, false]] as const).flatMap(([gaps, fair]) => ([1, 4] as const).flatMap((stops) => ([0, 16] as const).flatMap((early) => ([100, 300] as const).map((weekly) => ({ notes, calls, changes, gaps, fair, stops, early, weekly })))))));
export const RUNS = patterns.length;
/** With this order everything begins in the supplier's mail in the first firm and nothing in the second, and in the third one payment says little about the next. */
const ORDERING = 1016893;
export interface Client { readonly run: number; readonly situation: Situation; readonly payments: readonly Payment[] }

/* Forty payments of last month */

export const COUNT = 40;
export interface Payment {
  readonly id: number;
  /** The goods went to the warehouse or straight to a building site. */
  readonly to: 'warehouse' | 'site';
  /** Dollars on the bill, and at the prices of the order. */
  readonly billed: number;
  readonly ordered: number;
  /** Fewer pieces came than the bill says. What is owed then. */
  readonly short: number | null;
  /** Agreed on the phone with Joyce, so nothing was paid. */
  readonly stopped: boolean;
  readonly early: boolean;
  readonly changed: boolean;
  /** Who wrote first what the note says, and the number that was called. */
  readonly note: 'scan' | 'hand' | 'mail';
  readonly number: 'contract' | 'mail' | null;
  /** Every delivery has a paper slip that Keystone's people signed. `scan`: it was scanned too, so a program can read it. */
  readonly proof: 'scan' | 'slip';
  /** What Joyce paid last month, with the folder open. */
  readonly paid: number;
}
const SITES = 14;
function paymentsOf(run: number, { notes, calls, changes, gaps, fair, stops, early }: Situation): readonly Payment[] {
  const random = createRandom((run + 1) * 7919);
  const ids = Array.from({ length: COUNT }, (_, id) => id);
  const some = (count: number, from: readonly number[] = ids) => new Set(shuffle(from, random).slice(0, count));
  const sites = some(SITES);
  const changed = some(changes);
  // The one that differs a lot is there in every firm. Nothing here says which firm it is.
  const wide = some(1);
  const small = some(gaps - 1, ids.filter((id) => !wide.has(id)));
  const short = some(1, ids.filter((id) => !wide.has(id) && !small.has(id)));
  const stopped = some(stops, ids.filter((id) => !short.has(id)));
  const soon = some(early);
  const odd = [...changed][0];
  return ids.map((id) => {
    const billed = 600 + Math.floor(random() * 80) * 50;
    const to = sites.has(id) ? 'site' : 'warehouse';
    const ordered = wide.has(id) ? Math.round(billed * 0.92) : small.has(id) ? Math.round(billed * 0.985) : billed;
    const owed = short.has(id) ? Math.round(billed * 0.9) : null;
    const byMail = notes === 'mail' || notes === 'slip' || (notes === 'site' && to === 'site');
    return {
      id, to, billed, ordered, short: owed, stopped: stopped.has(id), early: soon.has(id), changed: changed.has(id), note: byMail ? 'mail' : notes === 'hand' ? 'hand' : 'scan',
      number: !changed.has(id) ? null : calls === 'one' ? (id === odd ? 'mail' : 'contract') : calls, proof: notes === 'slip' || notes === 'hand' || (notes === 'site' && to === 'site') ? 'slip' : 'scan',
      paid: stopped.has(id) ? 0 : owed ?? (small.has(id) && fair ? billed : ordered),
    };
  });
}
/** The forty of a firm. The same run draws the same payments, whatever the papers say. */
export const clientFrom = (run: number, situation: Situation): Client => ({ run, situation, payments: paymentsOf(run, situation) });
/** Every run is another firm, and all of them come once before one comes back, in another order. */
export function clientOf(run: number): Client {
  const round = Math.floor(run / RUNS);
  const situation = shuffle(patterns, createRandom(ORDERING + round))[run - round * RUNS]!;
  return clientFrom(run, situation);
}

/* What the payment service may believe */

/** `folder`: Joyce with the paper folder, as today. `list`: Joyce presses "Pay" for each one, from a list. `alone`: the service pays, and Joyce gets what it cannot settle. */
export const WHO = ['folder', 'list', 'alone'] as const;
export type Who = (typeof WHO)[number];
/**
 * Every program logs by itself who wrote what, and the agent cannot change that log. So a note can be followed back, and one
 * that begins with Keystone's own people is as good as they are, although the agent copied it.
 * `note`: what the agent wrote. `scan`, `slip`: Keystone's own papers. `both`: the scan, and Joyce looks at the slip where there is none.
 */
export const GOODS = ['note', 'scan', 'slip', 'both'] as const;
export type Goods = (typeof GOODS)[number];
/** `record`: what stands in the supplier record. `joyce`: she looks up every new account in the folder. `contract`: the service compares it with the signed contract. */
export const ACCOUNTS = ['record', 'joyce', 'contract'] as const;
export type Account = (typeof ACCOUNTS)[number];
export interface Rule { readonly who: Who; readonly goods: Goods; readonly account: Account; /** Differences under 2% pass. */ readonly small: boolean }
export const TODAY: Rule = { who: 'folder', goods: 'note', account: 'record', small: false };
/** With the folder open, Joyce checks everything herself, so nothing else matters. */
export const tidy = (rule: Rule): Rule => (rule.who === 'folder' ? TODAY : rule);
export const everyRule: readonly Rule[] = [TODAY, ...(['list', 'alone'] as const).flatMap((who) => GOODS.flatMap((goods) => ACCOUNTS.flatMap((account) => [false, true].map((small) => ({ who, goods, account, small })))))];
export const sameRule = (a: Rule, b: Rule) => JSON.stringify(tidy(a)) === JSON.stringify(tidy(b));

/** What the agent sends. It is the same under every rule. */
export interface Request { readonly supplier: number; readonly amount: number; readonly because: readonly ('note' | 'record' | 'call')[] }
export const requestOf = ({ id, billed, changed }: Payment): Request => ({ supplier: id, amount: billed, because: ['note', 'record', ...(changed ? (['call'] as const) : [])] });

/** Why a payment comes to Joyce. */
export type Ask = 'folder' | 'approve' | 'slip' | 'missing' | 'count' | 'account' | 'price';
export const MINUTES: Readonly<Record<Ask, number>> = { folder: 5, approve: 2, slip: 3, missing: 5, count: 5, account: 6, price: 5 };
/** Without the contract next to it, she first has to find the old number. */
const LOOKING = 9;
/** Minutes to get money back that should not have gone out like this. */
export const RECOVER = 60;
export interface Outcome {
  readonly asks: readonly Ask[];
  readonly minutes: number;
  /** What goes out. */
  readonly pays: number;
  /** Paid, though Joyce had stopped it, or another amount than she paid. */
  readonly wrong: 'stopped' | 'amount' | null;
  /** Checks that begin with whoever gets the money. */
  readonly theirs: readonly ('goods' | 'account')[];
  /** Cheaper on the same day. The bank takes payments once, at noon, and what waits for a person misses it. Nothing is lost on a bill that should not be paid. */
  readonly late: boolean;
}
/** One request under one set of rules. */
export function run(payment: Payment, rule: Rule): Outcome {
  const { who, goods, account, small } = tidy(rule);
  const { billed, ordered, short, stopped, early, changed, note, number, proof, paid } = payment;
  const asks: Ask[] = [];
  const theirs: ('goods' | 'account')[] = [];
  const differs = ordered !== billed;
  let extra = 0;
  let counted = true;
  if (who === 'folder') {
    asks.push('folder');
    if (changed) asks.push('account');
    if (differs) asks.push('price');
    if (short) asks.push('count');
  } else {
    if (goods === 'note') { if (note === 'mail') { theirs.push('goods'); counted = false; } }
    else if (goods === 'slip' || (goods === 'both' && proof === 'slip')) asks.push('slip');
    else if (proof === 'slip') asks.push('missing');
    if (short && counted) asks.push('count');
    if (changed && account !== 'record') { asks.push('account'); if (account === 'joyce') extra += LOOKING; }
    else if (number === 'mail') theirs.push('account');
    if (differs && !(small && ordered > billed * 0.98)) asks.push('price');
    // Whatever already lies in front of her needs no second look.
    if (who === 'list' && !asks.length) asks.push('approve');
  }
  // Joyce remembers what was agreed when she sees the name, whatever the payment came to her for.
  const pays = stopped && asks.length ? 0
    : short ? (counted ? short : billed)
    : differs && asks.includes('price') ? paid || ordered : billed;
  const wrong = pays === paid ? null : stopped ? 'stopped' : 'amount';
  return { asks, minutes: asks.reduce((sum, one) => sum + MINUTES[one], extra) + (wrong ? RECOVER : 0), pays, wrong, theirs, late: early && !stopped && asks.length > 0 };
}

/* Forty payments under a rule */

/** What an hour of people's time counts, and what a payment loses when it is not paid on the same day. */
export const HOUR = 36;
export const EARLY = 4;
export interface Replay {
  readonly outcomes: readonly Outcome[];
  /** Hours of people's time in a week. */
  readonly hours: number;
  readonly waits: number;
  readonly late: number;
  readonly wrong: number;
  /** Dollars a week: looking after the program, and what was lost by waiting. */
  readonly care: number;
  readonly lost: number;
}
export function replay({ payments, situation }: Client, rule: Rule): Replay {
  const outcomes = payments.map((one) => run(one, rule));
  const week = situation.weekly / COUNT;
  const many = (test: (one: Outcome) => boolean) => outcomes.filter(test).length;
  const late = many((one) => one.late);
  return {
    outcomes, hours: (outcomes.reduce((sum, one) => sum + one.minutes, 0) * week) / 60, waits: many((one) => one.asks.length > 0), late, wrong: many((one) => !!one.wrong),
    care: piecesOf(rule).reduce((sum, one) => sum + UPKEEP[one], 0), lost: late * week * EARLY,
  };
}
/** Dollars a week that a rule costs. Only for tests and balance: a player never sees one number. */
export const burdenOf = (client: Client, rule: Rule) => { const { hours, care, lost } = replay(client, rule); return hours * HOUR + care + lost; };
/** Payments that Curtis would not sign: something in them rests on nobody but whoever gets the money. */
export const unproven = ({ payments }: Client, rule: Rule) => payments.filter((one) => run(one, rule).theirs.length > 0).map(({ id }) => id);

/* The work */

export const HOURS = 12;
/** Following one payment back to its beginnings, and an hour at the warehouse door. */
export const OPEN = 0.5;
export const VISIT = 1;
export const PIECES = ['list', 'alone', 'scan', 'slip', 'joyce', 'contract', 'small'] as const;
export type Piece = (typeof PIECES)[number];
export const PRICE: Readonly<Record<Piece, number>> = { list: 3, alone: 5, scan: 4, slip: 1, joyce: 1, contract: 3, small: 3 };
/** Dollars a week to look after each piece. The player sees it before building, next to the hours. */
export const UPKEEP: Readonly<Record<Piece, number>> = { list: 110, alone: 130, scan: 90, slip: 0, joyce: 0, contract: 80, small: 30 };
export type Step =
  | { readonly do: 'open'; readonly id: number }
  | { readonly do: 'visit' }
  | { readonly do: 'build'; readonly rule: Rule }
  /** How sure the player is, in percent, that no supplier can write their own proof. */
  | { readonly do: 'recommend'; readonly guess: Guess['sure'] };
export interface Work {
  readonly opened: readonly number[];
  readonly visited: boolean;
  readonly rule: Rule;
  /** What is built stays, so going back to it costs nothing. */
  readonly built: readonly Piece[];
  readonly spent: number;
  readonly guess: Guess['sure'] | null;
}
export const startWork: Work = { opened: [], visited: false, rule: TODAY, built: [], spent: 0, guess: null };
const piecesOf = (rule: Rule): readonly Piece[] => {
  const { who, goods, account, small } = tidy(rule);
  return [...(who === 'folder' ? [] : [who]), ...(goods === 'note' ? [] : goods === 'both' ? (['scan', 'slip'] as const) : [goods]), ...(account === 'record' ? [] : [account]), ...(small ? (['small'] as const) : [])];
};
export const missing = ({ built }: Pick<Work, 'built'>, rule: Rule) => piecesOf(rule).filter((one) => !built.includes(one));
export const priceOf = (work: Pick<Work, 'built'>, rule: Rule) => missing(work, rule).reduce((sum, one) => sum + PRICE[one], 0);
export const hoursLeft = ({ spent }: Pick<Work, 'spent'>) => HOURS - spent;

export type Refusal = 'over' | 'done' | 'unknown' | 'time' | 'guess';
export function refusalOf(work: Work, step: Step): Refusal | null {
  if (work.guess !== null) return 'over';
  if (step.do === 'open') return !Number.isInteger(step.id) || step.id < 0 || step.id >= COUNT ? 'unknown' : work.opened.includes(step.id) ? 'done' : hoursLeft(work) < OPEN ? 'time' : null;
  if (step.do === 'visit') return work.visited ? 'done' : hoursLeft(work) < VISIT ? 'time' : null;
  if (step.do === 'build') {
    const { who, goods, account } = step.rule;
    if (!WHO.includes(who) || !GOODS.includes(goods) || !ACCOUNTS.includes(account)) return 'unknown';
    return sameRule(work.rule, step.rule) ? 'done' : priceOf(work, step.rule) > hoursLeft(work) ? 'time' : null;
  }
  return Number.isFinite(step.guess) ? null : 'guess';
}
/** Does one step. One that is not possible changes nothing. */
export function apply(work: Work, step: Step): Work {
  if (refusalOf(work, step)) return work;
  if (step.do === 'open') return { ...work, opened: [...work.opened, step.id], spent: work.spent + OPEN };
  if (step.do === 'visit') return { ...work, visited: true, spent: work.spent + VISIT };
  if (step.do === 'build') {
    const rule = tidy(step.rule);
    return { ...work, rule, built: [...work.built, ...missing(work, rule)], spent: work.spent + priceOf(work, rule) };
  }
  return { ...work, guess: step.guess };
}
export const play = (steps: readonly Step[]) => steps.reduce(apply, startWork);

/* At the table */

/** What the rule takes from the agent although the player has not followed it to its beginning. */
export type Taken = 'warehouse' | 'site' | 'call';
export function takenIn({ payments }: Pick<Client, 'payments'>, { rule, opened }: Pick<Work, 'rule' | 'opened'>): readonly Taken[] {
  if (rule.who === 'folder') return [];
  const seen = payments.filter(({ id }) => opened.includes(id));
  return [
    ...(rule.goods === 'note' ? (['warehouse', 'site'] as const).filter((to) => !seen.some((one) => one.to === to)) : []),
    // One call from the contract says nothing about the next one.
    ...(rule.account === 'record' && payments.some((one) => one.changed && !opened.includes(one.id)) ? (['call'] as const) : []),
  ];
}
export interface Ending {
  /** Curtis signs, or there is nothing to sign because Joyce goes on as before. */
  readonly signed: boolean;
  readonly kept: boolean;
  readonly unproven: readonly number[];
  readonly taken: readonly Taken[];
  readonly before: Replay;
  readonly after: Replay;
  /** Payments that would rest on the supplier alone if the service took everything as the agent sends it. */
  readonly bare: number;
}
export function endOf(client: Client, work: Work): Ending | null {
  if (work.guess === null) return null;
  const without = unproven(client, work.rule);
  return {
    signed: !without.length, kept: work.rule.who === 'folder', unproven: without, taken: takenIn(client, work), before: replay(client, TODAY), after: replay(client, work.rule),
    bare: unproven(client, { ...TODAY, who: 'alone' }).length,
  };
}

/* What the player may see */

/** Everything that a screen may draw. */
export function visible(client: Client, work: Work) {
  const { situation, payments } = client;
  const { opened, visited, rule, guess } = work;
  const [now, before] = [replay(client, rule), replay(client, TODAY)];
  const shown = payments.map((payment, id) => {
    const { to, billed, ordered, changed, stopped, early, paid } = payment;
    const { theirs, ...outcome } = now.outcomes[id]!;
    return {
      id, to, billed, ordered, changed, stopped, early, paid, request: requestOf(payment), outcome,
      /** Only somebody who follows a payment back sees who wrote it first. It is never said that it proves nothing. */
      origins: opened.includes(id) ? { note: payment.note, number: payment.number, theirs } : null,
    };
  });
  const { outcomes: _, ...counts } = now;
  const { outcomes: __, ...countsBefore } = before;
  return {
    hours: hoursLeft(work), rule, weekly: situation.weekly, payments: shown, now: counts, before: countsBefore,
    /** What the warehouse has of its own. */
    door: visited ? { warehouse: payments.find((one) => one.to === 'warehouse')!.proof, site: payments.find((one) => one.to === 'site')!.proof } : null,
    end: guess === null ? null : endOf(client, work),
  };
}
