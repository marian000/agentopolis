/**
 * Someone else's change. Agents wrote five changes, every test is green, and one release goes out tonight. The player
 * has three half hours to find out what the changes do, alone and together. Nothing here knows that two changes do not
 * go together: `hotelDay` sends every message through the assistant and then to the front desk or straight out, and
 * counts what happened.
 */
import { createRandom, type Random } from './random';

export const CHANGES = ['prepare', 'send', 'memory', 'model', 'reader'] as const;
export type ChangeId = (typeof CHANGES)[number];
export type Release = readonly ChangeId[];

/** Half hours to check in, and what one brings when it is not needed. */
export const HALF_HOURS = 3;
export const ODD_JOB = 5;

/** What a wrong reply costs: about a booking, and one that answers only half of a mail. */
export const WRONG_BOOKING = 25;
export const HALF_ANSWER = 25;
/** What a new reply of the model costs. */
export const MODEL_CALL = 1;
/** Work of the front desk for one message, and what a unit of it costs on a full and on a quiet day. */
export const DESK = { check: 1, repair: 2.5, write: 3, full: 4, quiet: 3 } as const;
/** Right dates at Frank's, and wrong ones at Nora's. */
export const DATES_RIGHT = 45;
export const DATES_WRONG = -45;
/** A wrong part at Nora's. */
export const WRONG_PART = 15;

/** What the code of the changes really does. The player finds out, or does not. */
export interface Truth {
  /** Does `prepare` also change the day in the booking book, or only write that it did? */
  readonly books: boolean;
  /** Does `memory` keep replies about bookings apart for each guest? */
  readonly own: boolean;
  /** Does the assistant ask for help when a mail has two questions? This is how the model behaves, not a line of code. */
  readonly asks: boolean;
  /** Does `reader` still know how Nora's supplier writes a date? */
  readonly keeps: boolean;
  /** Is the new model really better at Nora's? */
  readonly better: boolean;
}
/** Truths that an agent can prove, and that can be read in the code. */
export type Fact = 'books' | 'own' | 'keeps';
export const factOf: Readonly<Partial<Record<ChangeId, Fact>>> = { prepare: 'books', memory: 'own', reader: 'keeps' };

export type Kind = 'question' | 'move' | 'double';
export type TestKind = Exclude<Kind, 'question'>;

/** What anybody can see before the first check. */
export interface Seen {
  /** A full hotel, or a quiet one. When the hotel is quiet, Nora is busy. */
  readonly full: boolean;
  /** Does Nora use the same date reader as Frank? */
  readonly shared: boolean;
  /** What the box of old messages holds besides easy questions. */
  readonly box: TestKind | 'none';
  /** What an agent has already proved. It is always true. */
  readonly proof: Fact | 'none';
}

/** Requests on which only one of the two models was right. */
export interface Split { readonly newer: number; readonly older: number }

export interface Evening extends Seen, Truth {
  /** Another 100 requests, if the player asks for them. */
  readonly retry: Split;
  /** The week after the release at Nora's. It is a sample of its own, so a better model can have a bad week. */
  readonly week: Split;
}

/** The agent's 100 requests: 87 against 84. An agent only recommends a model that looked better. */
export const FIRST_TRY = { both: 80, none: 9, newer: 7, older: 4 } as const;
/** How often the new model wins when the two differ. It is better only a little more often than not, because few new
 * models are better at a job that the old one was chosen for, and seven wins to four can be luck. */
export const WINS = { better: 0.6, worse: 0.4 } as const;
export const BETTER = 0.6;
export const RETRY_SPLITS = FIRST_TRY.newer + FIRST_TRY.older;
export const weekSplits = (seen: Seen): number => (seen.full ? 6 : 20);

export const everySeen: readonly Seen[] = [true, false].flatMap((full) => [true, false].flatMap((shared) => (['none', 'move', 'double'] as const).flatMap((box) => (['none', 'books', 'own', 'keeps'] as const)
  .filter((proof) => shared || proof !== 'keeps')
  .map((proof) => ({ full, shared, box, proof })))));

function split(count: number, better: boolean, random: Random): Split {
  let newer = 0;
  for (let i = 0; i < count; i++) if (random() < (better ? WINS.better : WINS.worse)) newer++;
  return { newer, older: count - newer };
}

/** On the first evening the two good changes break a booking, and the old messages do not show it. */
const first: Seen & Truth = { full: true, shared: true, box: 'double', proof: 'own', books: false, own: true, asks: true, keeps: false, better: false };

/** What can be seen is drawn first and the truth after it, so that the one tells nothing about the other. */
export function eveningOf(run: number): Evening {
  const random = createRandom(run * 7919 + 16);
  const half = () => random() < 0.5;
  const seen = everySeen[Math.floor(random() * everySeen.length)]!;
  const truth: Truth = { books: half(), own: half(), asks: half(), keeps: half(), better: random() < BETTER };
  const facts = run === 0 ? first : { ...seen, ...truth, ...(seen.proof === 'none' ? {} : { [seen.proof]: true }) };
  return { ...facts, retry: split(RETRY_SPLITS, facts.better, random), week: split(weekSplits(facts), facts.better, random) };
}

/* The messages */

export const TOPICS = ['parking', 'breakfast', 'late'] as const;
export interface Message {
  readonly kind: Kind;
  /** Guests are numbered in the order they write. No guest writes twice. */
  readonly guest: number;
  readonly topic: (typeof TOPICS)[number] | 'booking';
}

const messages = (counts: Readonly<Record<Kind, number>>): readonly Message[] => (['question', 'move', 'double'] as const)
  .flatMap((kind) => Array.from({ length: counts[kind] }, (_, i) => ({ kind, topic: kind === 'move' ? ('booking' as const) : TOPICS[i % TOPICS.length]! })))
  .map((message, guest) => ({ ...message, guest }));

/** The day after the release. */
export const dayCounts = (seen: Seen): Readonly<Record<Kind, number>> => (seen.full ? { question: 24, move: 10, double: 6 } : { question: 14, move: 6, double: 4 });
/** The old messages. Two guests who move a booking are one test: the second shows what the first left behind. */
export const boxCounts = (seen: Seen, tests: readonly TestKind[] = []): Readonly<Record<Kind, number>> => {
  const has = (kind: TestKind) => seen.box === kind || tests.includes(kind);
  return { question: 5, move: has('move') ? 2 : 0, double: has('double') ? 1 : 0 };
};

/** Half an answer, a reply made for another guest, or a move that nobody wrote into the booking book. */
export type Fault = 'half' | 'other' | 'unbooked';
export interface Handled extends Message {
  /** Did the assistant write a whole reply, or what it takes for one? If not, the desk writes it. */
  readonly finished: boolean;
  /** The guest whose name is in the reply. */
  readonly to: number;
  /** Did the assistant change the booking itself? */
  readonly booked: boolean;
  readonly reused: boolean;
  readonly fault?: Fault;
  /** Sent without the front desk. */
  readonly direct: boolean;
}

/** One message after the other through the assistant, and then to the desk or straight to the guest. */
export function handle(truth: Truth, release: Release, list: readonly Message[]): readonly Handled[] {
  const has = (change: ChangeId) => release.includes(change);
  const memory = new Map<string, number>();
  return list.map((message) => {
    const { kind, guest, topic } = message;
    const finished = kind === 'question' || (kind === 'move' ? has('prepare') : !truth.asks);
    if (!finished) return { ...message, finished, to: guest, booked: false, reused: false, direct: false };
    const key = kind === 'move' && truth.own ? `${topic} ${guest}` : topic;
    const before = has('memory') ? memory.get(key) : undefined;
    if (before === undefined) memory.set(key, guest);
    // Only a reply about a booking carries a name.
    const to = kind === 'move' ? before ?? guest : guest;
    const booked = kind === 'move' && truth.books && to === guest;
    const fault: Fault | undefined = kind === 'double' ? 'half' : kind !== 'move' ? undefined : to !== guest ? 'other' : booked ? undefined : 'unbooked';
    return { ...message, finished, to, booked, reused: before !== undefined, ...(fault && { fault }), direct: has('send') };
  });
}

export const isWrong = (one: Handled): boolean => one.direct && one.fault !== undefined;

export interface HotelDay {
  readonly handled: readonly Handled[];
  /** Model calls and the work of the front desk. */
  readonly work: number;
  /** What the wrong replies cost. */
  readonly wrong: number;
}

export function hotelDay(evening: Seen & Truth, release: Release): HotelDay {
  const handled = handle(evening, release, messages(dayCounts(evening)));
  const calls = handled.filter((one) => one.finished && !one.reused).length * MODEL_CALL;
  const desk = handled.reduce((sum, one) => sum + (one.direct ? 0 : !one.finished ? DESK.write : one.fault ? DESK.repair : DESK.check), 0);
  const wrong = handled.filter(isWrong).reduce((sum, one) => sum + (one.fault === 'half' ? HALF_ANSWER : WRONG_BOOKING), 0);
  return { handled, work: calls + desk * (evening.full ? DESK.full : DESK.quiet), wrong };
}

/* What a release brings, against a day without it */

export interface Outcome {
  readonly saved: number;
  readonly wrong: number;
  readonly model: number;
  readonly dates: number;
  readonly total: number;
}

/** What the hotel and the dates bring. This part has no chance in it. */
export function outcomeAt(evening: Seen & Truth, release: Release): Omit<Outcome, 'model'> {
  const day = hotelDay(evening, release);
  const saved = Math.round(hotelDay(evening, []).work - day.work);
  const dates = !release.includes('reader') ? 0 : evening.shared && !evening.keeps ? DATES_WRONG : DATES_RIGHT;
  return { saved, wrong: day.wrong, dates, total: saved - day.wrong + dates };
}

export function outcomeOf(evening: Evening, release: Release): Outcome {
  const rest = outcomeAt(evening, release);
  const model = release.includes('model') ? (evening.week.newer - evening.week.older) * WRONG_PART : 0;
  return { ...rest, model, total: rest.total + model };
}

export const everyRelease: readonly Release[] = Array.from({ length: 2 ** CHANGES.length }, (_, i) => CHANGES.filter((_, bit) => (i >> bit) & 1));
/** The best release, looking back. On the evening nobody could know all of it. */
export const bestRelease = (evening: Evening): Release => everyRelease.reduce((best, release) => (outcomeOf(evening, release).total > outcomeOf(evening, best).total ? release : best));

/* The evening, step by step */

export type Step =
  | { readonly do: 'read'; readonly change: ChangeId }
  | { readonly do: 'test'; readonly kind: TestKind }
  | { readonly do: 'replay'; readonly release: Release }
  | { readonly do: 'retry' }
  | { readonly do: 'sign'; readonly release: Release };

export interface Replay {
  readonly release: Release;
  /** Tests that were in the box at that time, besides the old messages. */
  readonly tests: readonly TestKind[];
}

export interface Checked {
  readonly run: number;
  readonly left: number;
  readonly read: readonly ChangeId[];
  readonly tests: readonly TestKind[];
  readonly replays: readonly Replay[];
  readonly retried: boolean;
  readonly signed?: Release;
}

export const startChecks = (run: number): Checked => ({ run, left: HALF_HOURS, read: [], tests: [], replays: [], retried: false });

const HOTEL: readonly ChangeId[] = ['prepare', 'send', 'memory'];
const inOrder = (release: Release): Release => CHANGES.filter((change) => release.includes(change));
const same = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((one) => b.includes(one));
const hotelPart = (release: Release): Release => release.filter((change) => HOTEL.includes(change));

/** Reading shows a line of code. How the assistant behaves, and how good a model is, only a try can show. */
export const isReadable = (seen: Seen, change: ChangeId): boolean => {
  const fact = factOf[change];
  return fact !== undefined && fact !== seen.proof && (change !== 'reader' || seen.shared);
};
/** The replay also reads Nora's old slips, when she uses the reader too. */
const readsSlips = (seen: Seen, release: Release) => seen.shared && release.includes('reader');

/** Would this replay show something that no earlier one has shown? */
export function isNewReplay(checked: Checked, release: Release): boolean {
  const seen = eveningOf(checked.run);
  const slips = readsSlips(seen, release) && !checked.replays.some((one) => readsSlips(seen, one.release));
  return slips || (hotelPart(release).length > 0 && !checked.replays.some((one) => same(hotelPart(one.release), hotelPart(release)) && same(one.tests, checked.tests)));
}

export function canDo(checked: Checked, step: Step): boolean {
  if (checked.signed) return false;
  if (step.do === 'sign') return true;
  if (checked.left < 1) return false;
  const seen = eveningOf(checked.run);
  switch (step.do) {
    case 'read': return isReadable(seen, step.change) && !checked.read.includes(step.change);
    case 'test': return boxCounts(seen, checked.tests)[step.kind] === 0;
    case 'replay': return isNewReplay(checked, step.release);
    case 'retry': return !checked.retried;
  }
}

/** A step that is not possible changes nothing. */
export function apply(checked: Checked, step: Step): Checked {
  if (!canDo(checked, step)) return checked;
  const left = checked.left - 1;
  switch (step.do) {
    case 'read': return { ...checked, left, read: [...checked.read, step.change] };
    case 'test': return { ...checked, left, tests: [...checked.tests, step.kind] };
    case 'replay': return { ...checked, left, replays: [...checked.replays, { release: inOrder(step.release), tests: checked.tests }] };
    case 'retry': return { ...checked, left, retried: true };
    case 'sign': return { ...checked, signed: inOrder(step.release) };
  }
}

export const play = (run: number, steps: readonly Step[]): Checked => steps.reduce(apply, startChecks(run));

/* What the checks show */

/** What a change does, for somebody who read it or saw the agent's proof. */
export function factShown(checked: Checked, change: ChangeId): boolean | undefined {
  const evening = eveningOf(checked.run);
  const fact = factOf[change];
  return fact && (checked.read.includes(change) || evening.proof === fact) ? evening[fact] : undefined;
}

export interface Replayed {
  readonly handled: readonly Handled[];
  /** Were Nora's old slips read right? Missing when they were not read. */
  readonly slips?: boolean;
}

export function replayed(evening: Seen & Truth, { release, tests }: Replay): Replayed {
  return { handled: handle(evening, release, messages(boxCounts(evening, tests))), ...(readsSlips(evening, release) && { slips: evening.keeps }) };
}

/** `current`: this release with these tests. `fewer`: a test was added since. `other`: the hotel had other changes. */
export type Fits = 'current' | 'fewer' | 'other';
/** A replay speaks about the hotel changes it was made with. A change at Nora's or Frank's does not touch it. */
export const fitsOf = (checked: Checked, replay: Replay, release: Release): Fits =>
  !same(hotelPart(replay.release), hotelPart(release)) ? 'other' : same(replay.tests, checked.tests) ? 'current' : 'fewer';

export type Reason = 'word' | 'proof' | 'read' | 'replay' | 'gaps' | 'retry' | 'alone';
/** What somebody knew about a change when they signed for it. `gaps`: the replay had a kind of message missing. */
export function reasonsFor(checked: Checked, release: Release, change: ChangeId): readonly Reason[] {
  const seen = eveningOf(checked.run);
  const reasons: Reason[] = [];
  if (factOf[change] && factOf[change] === seen.proof) reasons.push('proof');
  if (checked.read.includes(change)) reasons.push('read');
  if (change === 'model' && checked.retried) reasons.push('retry');
  if (change === 'reader') {
    if (!seen.shared) reasons.push('alone');
    else if (checked.replays.some((one) => readsSlips(seen, one.release))) reasons.push('replay');
  }
  if (HOTEL.includes(change)) {
    const last = checked.replays.filter((one) => fitsOf(checked, one, release) !== 'other').at(-1);
    if (last) reasons.push(Object.values(boxCounts(seen, last.tests)).includes(0) ? 'gaps' : 'replay');
  }
  return reasons.length ? reasons : ['word'];
}

export interface Ending {
  readonly outcome: Outcome;
  readonly free: number;
  readonly earned: number;
  /** The most that any release would have brought, without the free half hours. */
  readonly best: number;
}
export function endOf(checked: Checked): Ending | undefined {
  if (!checked.signed) return undefined;
  const evening = eveningOf(checked.run);
  const outcome = outcomeOf(evening, checked.signed);
  const free = checked.left * ODD_JOB;
  return { outcome, free, earned: outcome.total + free, best: outcomeOf(evening, bestRelease(evening)).total };
}
