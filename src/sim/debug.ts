import type { Stop } from './contracts/contract';

/**
 * Three small Python programs with one mistake each. A repair replaces one line.
 * Every message then goes through the program as it is now, and its end is compared with what was true.
 */

export const BUGS = ['pages', 'date', 'quiet'] as const;
export type BugId = (typeof BUGS)[number];

/** `later`: the front desk calls the owner. `stuck`: no answer and no error. `silent`: the owner reads something wrong. */
export const OUTCOMES = ['right', 'later', 'crash', 'stuck', 'silent'] as const;
export type Outcome = (typeof OUTCOMES)[number];

export interface Run<Says extends string = string> {
  readonly outcome: Outcome;
  /** What the owner reads, or the name of the error. */
  readonly says: Says;
  /** The line where the program ended early, counted from 1. */
  readonly line: number | null;
  /** Is there an error in the log? */
  readonly logged: boolean;
  readonly stops: readonly Stop[];
}

const [PROGRAM, MODEL, CALENDAR, LOG] = [0, 1, 2, 3] as const;
/** A small change is easier to check. */
export const MAX_CHANGES = 2;

const done = <Says extends string>(says: Says, isTrue: boolean): Run<Says> => ({
  outcome: isTrue ? 'right' : 'silent',
  says,
  line: null,
  logged: false,
  stops: [PROGRAM, MODEL, CALENDAR],
});
const crash = <Says extends string>(says: Says, line: number, stops: readonly Stop[]): Run<Says> => ({ outcome: 'crash', says, line, logged: true, stops: [...stops, LOG] });
const later = <Says extends string>(says: Says, stops: readonly Stop[]): Run<Says> => ({ outcome: 'later', says, line: null, logged: false, stops: [...stops, 'person'] });

type Has<Fix extends string> = (fix: Fix) => boolean;

export type PagesFix = 'retry' | 'second' | 'every' | 'none' | 'full';
/** Free times on each page of the calendar’s answer. */
const freeOnPage = { monday: [2, 1], wednesday: [0, 1], saturday: [0], holiday: [0, 0, 1] } as const;
export type PagesMessage = keyof typeof freeOnPage;

function pages(has: Has<PagesFix>, message: PagesMessage): Run<'booked' | 'full' | 'none' | 'index'> {
  const free: readonly number[] = freeOnPage[message];
  const sum = (list: readonly number[]) => list.reduce((all, one) => all + one, 0);
  const read = has('every') ? free : has('second') ? free.slice(0, 2) : free.slice(0, 1);
  if (sum(read) > 0) return done('booked', true);
  if (has('full')) return done('full', sum(free) === 0);
  if (has('none')) return done('none', false);
  return crash('index', 5, [PROGRAM, MODEL, CALENDAR]);
}

export type DateFix = 'prompt' | 'schema' | 'real' | 'open' | 'pass';
/** What the model makes of each message. Only some of it is a day on which the clinic is open. */
const wishes = {
  rex: { day: 'open', isChatty: false },
  milo: { day: 'impossible', isChatty: false },
  luna: { day: 'open', isChatty: true },
  sunday: { day: 'closed', isChatty: false },
  noday: { day: 'missing', isChatty: false },
} as const;
export type DateMessage = keyof typeof wishes;

function date(has: Has<DateFix>, message: DateMessage): Run<'booked' | 'moved' | 'which' | 'json'> {
  const { day, isChatty } = wishes[message];
  if (isChatty && !has('schema')) return crash('json', 3, [PROGRAM, MODEL]);
  // Told to write only real dates, the model writes one. It is not the one the owner meant.
  const isMoved = day === 'impossible' && has('prompt');
  const asks = day === 'missing' || (day === 'impossible' && !isMoved && (has('real') || has('open'))) || (day === 'closed' && has('open'));
  if (asks) return later('which', [PROGRAM, MODEL]);
  return done(isMoved ? 'moved' : 'booked', day === 'open');
}

export type QuietFix = 'five' | 'forever' | 'write' | 'call' | 'maybe';
/** How long the calendar needs, in seconds, and whether there is room. */
const days = {
  afternoon: { seconds: 0.4, room: true },
  morning: { seconds: 3, room: true },
  friday: { seconds: 0.4, room: false },
  down: { seconds: Infinity, room: true },
} as const;
export type QuietMessage = keyof typeof days;

function quiet(has: Has<QuietFix>, message: QuietMessage): Run<'booked' | 'full' | 'maybe' | 'call' | 'waiting'> {
  const { seconds, room } = days[message];
  const limit = has('forever') ? Infinity : has('five') ? 5 : 1;
  // Waiting is not an error, so nothing is written down.
  if (seconds === Infinity && limit === Infinity) return { outcome: 'stuck', says: 'waiting', line: 3, logged: false, stops: [PROGRAM, MODEL, CALENDAR] };
  const isAnswered = seconds <= limit;
  if (!isAnswered && has('call')) return later('call', [PROGRAM, MODEL, CALENDAR]);
  if (isAnswered && room) return done('booked', true);
  const answer = done(has('maybe') ? 'maybe' : 'full', !room);
  return !isAnswered && has('write') ? { ...answer, logged: true, stops: [...answer.stops, LOG] } : answer;
}

interface Rules {
  /** Messages of each kind on a day. */
  readonly messages: Readonly<Record<string, number>>;
  /** The line that each repair replaces. */
  readonly fixes: Readonly<Record<string, number>>;
  readonly run: (has: Has<string>, message: string) => Run;
}

const rules = <Fix extends string, Message extends string>(all: {
  readonly messages: Readonly<Record<Message, number>>;
  readonly fixes: Readonly<Record<Fix, number>>;
  readonly run: (has: Has<Fix>, message: Message) => Run;
}) => all as unknown as Rules;

export const bugRules: Readonly<Record<BugId, Rules>> = {
  pages: rules<PagesFix, PagesMessage>({
    messages: { monday: 3, wednesday: 2, saturday: 2, holiday: 1 },
    fixes: { retry: 3, second: 4, every: 4, none: 5, full: 5 },
    run: pages,
  }),
  date: rules<DateFix, DateMessage>({
    messages: { rex: 3, milo: 1, luna: 2, sunday: 1, noday: 1 },
    fixes: { prompt: 2, schema: 2, real: 4, open: 4, pass: 5 },
    run: date,
  }),
  quiet: rules<QuietFix, QuietMessage>({
    messages: { afternoon: 4, morning: 2, friday: 1, down: 1 },
    fixes: { five: 3, forever: 3, write: 4, call: 4, maybe: 5 },
    run: quiet,
  }),
};

export const runMessage = (bug: BugId, fixes: readonly string[], message: string) => bugRules[bug].run((fix) => fixes.includes(fix), message);

/** Picks a repair, puts the old line back, or swaps two repairs of the same line. */
export function repair(bug: BugId, fixes: readonly string[], fix: string): readonly string[] {
  if (fixes.includes(fix)) return fixes.filter((one) => one !== fix);
  const lines = bugRules[bug].fixes;
  const next = [...fixes.filter((one) => lines[one] !== lines[fix]), fix];
  return next.length > MAX_CHANGES ? fixes : next;
}

export type Count = Readonly<Record<Outcome, number>>;

/** A whole day with the program as it is now. */
export function countDay(bug: BugId, fixes: readonly string[]): Count {
  const count = { right: 0, later: 0, crash: 0, stuck: 0, silent: 0 };
  for (const [message, many] of Object.entries(bugRules[bug].messages)) count[runMessage(bug, fixes, message).outcome] += many;
  return count;
}

/** Nobody read anything wrong, and nothing stopped. */
export const isRepaired = (bug: BugId, fixes: readonly string[]) => {
  const { crash: stopped, stuck, silent } = countDay(bug, fixes);
  return stopped + stuck + silent === 0;
};

/** A wrong answer costs most: nobody knows about it until an owner stands at a closed door. */
export const worth: Count = { right: 40, later: 20, crash: -20, stuck: -40, silent: -60 };
export const BAD_DAY = -100;

export const debugCredits = (bug: BugId, fixes: readonly string[], badDays: number) => {
  const count = countDay(bug, fixes);
  return OUTCOMES.reduce((sum, outcome) => sum + count[outcome] * worth[outcome], badDays * BAD_DAY);
};
