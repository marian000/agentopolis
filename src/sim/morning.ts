/**
 * One morning in a garage, minute by minute, from 8:00 to 10:00. The front desk walks to the workshop with every
 * question it cannot answer. The player watches, finds out which question it is, and builds something that answers it.
 * The same morning is then played again with what was built.
 */

/** What the front desk cannot see: whether a repair fits in the week, or whether a car is ready. */
export const PROBLEMS = ['fit', 'ready'] as const;
export type Problem = (typeof PROBLEMS)[number];
/** `car`: a question that only a mechanic can answer. */
export const PILES = ['fit', 'ready', 'car'] as const;
export type Pile = (typeof PILES)[number];

/** Minutes. */
export const END = 120;
const WALK = 1;

export interface Message {
  /** The repair or the car it is about. Null when it is about safety. */
  readonly about: string | null;
  /** What the words can mean, the most likely first. Empty when the customer says the name. */
  readonly couldBe: readonly string[];
}

export interface Trip extends Message {
  readonly id: string;
  /** When Dana leaves the desk, how long Gus lets her wait, and how long they talk. */
  readonly at: number;
  readonly wait: number;
  readonly talk: number;
}

/** Somebody who gives up after a while when the desk is empty. */
export interface Visitor {
  readonly from: number;
  readonly to: number;
  readonly how: 'desk' | 'phone';
}

interface Morning {
  readonly trips: readonly Trip[];
  readonly visitors: readonly Visitor[];
  /** Messages that nobody has seen before. */
  readonly tests: readonly (Message & { readonly id: string })[];
}

export const mornings: Readonly<Record<Problem, Morning>> = {
  fit: {
    trips: [
      { id: 'oil', at: 10, wait: 7, talk: 2, about: 'oil', couldBe: [] },
      { id: 'gear', at: 31, wait: 8, talk: 2, about: 'clutch', couldBe: ['cable', 'clutch'] },
      { id: 'tires', at: 52, wait: 6, talk: 2, about: 'tires', couldBe: [] },
      { id: 'light', at: 74, wait: 5, talk: 5, about: null, couldBe: [] },
      { id: 'squeal', at: 96, wait: 9, talk: 2, about: 'brakes', couldBe: ['brakes'] },
    ],
    visitors: [{ from: 33, to: 41, how: 'desk' }, { from: 98, to: 105, how: 'phone' }],
    tests: [
      { id: 'winter', about: 'tires', couldBe: [] },
      { id: 'clutch', about: 'clutch', couldBe: [] },
      { id: 'puddle', about: 'leak', couldBe: ['leak'] },
      { id: 'hum', about: 'steering', couldBe: ['bearing', 'steering'] },
      { id: 'brake-light', about: null, couldBe: [] },
    ],
  },
  ready: {
    trips: [
      { id: 'blue', at: 8, wait: 6, talk: 2, about: 'sedan', couldBe: [] },
      { id: 'silver', at: 27, wait: 9, talk: 2, about: 'coupe', couldBe: ['wagon', 'coupe'] },
      { id: 'soft', at: 49, wait: 5, talk: 5, about: null, couldBe: [] },
      { id: 'white', at: 70, wait: 8, talk: 2, about: 'van', couldBe: [] },
      { id: 'red', at: 95, wait: 9, talk: 2, about: 'hatch', couldBe: ['hatch'] },
    ],
    visitors: [{ from: 28, to: 36, how: 'phone' }, { from: 73, to: 80, how: 'desk' }],
    tests: [
      { id: 'pickup', about: 'pickup', couldBe: [] },
      { id: 'hatchback', about: 'hatch', couldBe: [] },
      { id: 'family', about: 'sedan', couldBe: ['sedan'] },
      { id: 'black', about: 'estate', couldBe: ['pickup', 'estate'] },
      { id: 'smoke', about: null, couldBe: [] },
    ],
  },
};

export const problemOf = (run: number): Problem => PROBLEMS[run % PROBLEMS.length]!;
export const pileOf = (problem: Problem, { about }: Message): Pile => (about === null ? 'car' : problem);

/* The two sheets. On a "fit" morning they are about next Thursday, on a "ready" morning about the cars in the garage. */

export const jobs: Readonly<Record<string, { readonly hours: number; readonly lift: boolean }>> = {
  oil: { hours: 1, lift: true },
  tires: { hours: 1, lift: false },
  brakes: { hours: 1, lift: true },
  cable: { hours: 2, lift: true },
  bearing: { hours: 2, lift: true },
  leak: { hours: 3, lift: true },
  steering: { hours: 4, lift: true },
  clutch: { hours: 5, lift: true },
};
export const THURSDAY = [9, 10, 11, 12, 13, 14, 15, 16] as const;
/** What the calendar at the desk shows. */
export const FREE: readonly number[] = [9, 11, 14, 15, 16];
/** What only the sheet in the workshop shows. */
export const LIFT_BUSY: readonly number[] = [11, 14];

export type CarState = 'done' | 'part' | 'work';
/** `promised` is in the calendar, `state` is on the list in the workshop. */
export const cars: Readonly<Record<string, { readonly promised: string; readonly state: CarState }>> = {
  sedan: { promised: '8:30', state: 'done' },
  wagon: { promised: '9:00', state: 'done' },
  coupe: { promised: '9:00', state: 'part' },
  van: { promised: '9:30', state: 'work' },
  hatch: { promised: '9:30', state: 'part' },
  pickup: { promised: '10:00', state: 'done' },
  estate: { promised: '10:00', state: 'work' },
};

const hoursFrom = (start: number, count: number) => Array.from({ length: count }, (_, i) => start + i);

/** The first hour on Thursday at which a repair fits, or null. */
export function slotFor(job: string, taken: readonly number[] = []): number | null {
  const { hours, lift } = jobs[job]!;
  const isOpen = (hour: number) => FREE.includes(hour) && !taken.includes(hour) && !(lift && LIFT_BUSY.includes(hour));
  return FREE.find((start) => hoursFrom(start, hours).every(isOpen)) ?? null;
}

/** An hour on Thursday, no room, or how far a car is. */
export type Answer = number | 'full' | CarState;

const lookUp = (problem: Problem, about: string, taken: readonly number[] = []): Answer =>
  problem === 'ready' ? cars[about]!.state : (slotFor(about, taken) ?? 'full');

/** Does the sheet in the workshop say something else than the calendar at the desk? */
export const isSurprise = (problem: Problem, about: string) =>
  problem === 'ready' ? cars[about]!.state !== 'done' : slotFor(about) === null;

/* What the player builds. */

/** Who finds out what a message is about. */
export type Reader = 'list' | 'model';
/** What happens when a message can mean two things. */
export type Unsure = 'guess' | 'ask' | 'gus';
/** Who answers “is it safe to drive?” */
export type Safety = 'gus' | 'model';

export interface Build {
  readonly reader: Reader | null;
  readonly unsure: Unsure | null;
  readonly safety: Safety | null;
}
export interface FullBuild {
  readonly reader: Reader;
  readonly unsure: Unsure;
  readonly safety: Safety;
}

/** With a list there is nothing to decide about unclear messages: they are not on it. */
export function complete({ reader, unsure, safety }: Build): FullBuild | null {
  const real = reader === 'list' ? 'gus' : unsure;
  return reader && real && safety && { reader, unsure: real, safety };
}

/** `wrong`: the customer comes for nothing. `unsafe`: nobody checked a dangerous car. */
export type Harm = 'wrong' | 'unsafe';

export interface Handled {
  /** Does Dana still walk to the workshop? */
  readonly toGus: boolean;
  /** What the message was taken for. More than one when that stayed open. */
  readonly read: readonly string[];
  readonly asked: boolean;
  readonly answer: Answer | null;
  readonly harm: Harm | null;
}

function handle(problem: Problem, { about, couldBe }: Message, build: FullBuild, taken: readonly number[]): Handled {
  const gus = (read: readonly string[]): Handled => ({ toGus: true, read, asked: false, answer: null, harm: null });
  const answered = (read: readonly string[], item: string, asked = false): Handled =>
    ({ toGus: false, read, asked, answer: lookUp(problem, item, taken), harm: item === about ? null : 'wrong' });

  if (about === null) return build.safety === 'gus' ? gus([]) : { toGus: false, read: [], asked: false, answer: null, harm: 'unsafe' };
  if (couldBe.length === 0) return answered([about], about);
  if (build.reader === 'list') return gus([]);
  if (couldBe.length === 1) return answered(couldBe, couldBe[0]!);
  if (build.unsure === 'gus') return gus(couldBe);
  return build.unsure === 'ask' ? answered(couldBe, about, true) : answered(couldBe.slice(0, 1), couldBe[0]!);
}

/** The hours a booking takes away from the next customer. */
const hoursOf = (problem: Problem, item: string, start: Answer) => (problem === 'fit' && typeof start === 'number' ? hoursFrom(start, jobs[item]!.hours) : []);

/** The five questions of the morning, one after the other, so two cars never get the same hour. */
export function playMorning(problem: Problem, build: FullBuild): readonly Handled[] {
  let taken: readonly number[] = [];
  return mornings[problem].trips.map((trip) => {
    const result = handle(problem, trip, build, taken);
    const item = result.toGus || result.asked ? trip.about : (result.read[0] ?? null);
    if (item !== null) taken = [...taken, ...hoursOf(problem, item, lookUp(problem, item, taken))];
    return result;
  });
}

/** What Gus answers to each question on the first morning. Null when it is not about time. */
export function gusAnswers(problem: Problem): readonly (Answer | null)[] {
  let taken: readonly number[] = [];
  return mornings[problem].trips.map(({ about }) => {
    if (about === null) return null;
    const answer = lookUp(problem, about, taken);
    taken = [...taken, ...hoursOf(problem, about, answer)];
    return answer;
  });
}

/** New messages, each one for another day. */
export const tryOut = (problem: Problem, build: FullBuild) => mornings[problem].tests.map((test) => handle(problem, test, build, []));

/** The questions that still go to the workshop. */
export function tripsLeft(problem: Problem, build: FullBuild): readonly Trip[] {
  const results = playMorning(problem, build);
  return mornings[problem].trips.filter((_, i) => results[i]!.toGus);
}

/* Minutes, counted from the trips. */

export const PEOPLE = ['dana', 'gus', 'customers'] as const;
export type Person = (typeof PEOPLE)[number];
/** `rest` is the good part of a morning: at the desk, at work, or nobody waiting. */
export type Doing = 'rest' | 'walk' | 'wait' | 'talk';
export interface Part {
  readonly from: number;
  readonly to: number;
  readonly doing: Doing;
}

export const backAt = ({ at, wait, talk }: Trip) => at + 2 * WALK + wait + talk;

/** Visitors that meet an empty desk until they give up. */
export const lostVisitors = (problem: Problem, trips: readonly Trip[]) =>
  mornings[problem].visitors.filter(({ from, to }) => trips.some((trip) => from >= trip.at && to < backAt(trip)));

/** Everything one person does in these two hours, apart from the good part. */
export function partsOf(person: Person, problem: Problem, trips: readonly Trip[]): readonly Part[] {
  if (person === 'customers') return lostVisitors(problem, trips).map(({ from, to }) => ({ from, to, doing: 'wait' }));
  return trips.flatMap((trip): Part[] => {
    const arrives = trip.at + WALK;
    const talks = arrives + trip.wait;
    const leaves = talks + trip.talk;
    if (person === 'gus') return [{ from: talks, to: leaves, doing: 'talk' }];
    return [
      { from: trip.at, to: arrives, doing: 'walk' },
      { from: arrives, to: talks, doing: 'wait' },
      { from: talks, to: leaves, doing: 'talk' },
      { from: leaves, to: leaves + WALK, doing: 'walk' },
    ];
  });
}

/** Whole minutes of one kind until this time. */
export function minutesOf(parts: readonly Part[], doing: Doing, until = END): number {
  const sum = (some: readonly Part[]) => Math.round(some.reduce((all, { from, to }) => all + Math.max(0, Math.min(to, until) - from), 0));
  return doing === 'rest' ? Math.round(until) - (['walk', 'wait', 'talk'] as const).reduce((all, one) => all + minutesOf(parts, one, until), 0) : sum(parts.filter((part) => part.doing === doing));
}

export const awayOf = (parts: readonly Part[]) => END - minutesOf(parts, 'rest');

/* The deal with Frank. */

export const PLEDGES = ['all', 'most', 'some', 'vague'] as const;
export type Pledge = (typeof PLEDGES)[number];
/** Questions that stop, of five, and what Frank pays for it: once, and then every week. A promise without a number is no deal. */
export const pledges: Readonly<Record<Pledge, { readonly goal: number; readonly price: number; readonly weekly: number } | null>> = {
  all: { goal: 5, price: 400, weekly: 55 },
  most: { goal: 4, price: 300, weekly: 40 },
  some: { goal: 2, price: 200, weekly: 25 },
  vague: null,
};

export const WEEK_HOURS = 30;
export const VISIT_HOURS = 4;
export const buildHours = {
  /** Joining the two sheets. Everybody needs this part. */
  lookup: 12,
  reader: { list: 0, model: 6 },
  unsure: { guess: 0, ask: 3, gus: 1 },
  safety: { gus: 0, model: 2 },
} as const;
/** A model has to be checked every week, a list hardly ever. */
export const careHours: Readonly<Record<Reader, number>> = { list: 0.5, model: 1.5 };
/** A morning that went wrong makes the second half smaller. */
export const BAD_MORNING = 50;
export const WEEKS = 10;

export function hoursFor({ reader, unsure, safety }: Build): number {
  return buildHours.lookup + (reader ? buildHours.reader[reader] : 0) + (reader !== 'list' && unsure ? buildHours.unsure[unsure] : 0) + (safety ? buildHours.safety[safety] : 0);
}

export interface Proof {
  /** Questions that no longer stop Gus. */
  readonly gone: number;
  readonly harm: Harm | null;
  readonly kept: boolean;
  readonly first: number;
  readonly second: number;
  readonly weekly: number;
  readonly care: number;
}

/** The next morning, counted the same way as the first one. */
export function prove(problem: Problem, build: FullBuild, pledge: Exclude<Pledge, 'vague'>, badMornings = 0): Proof {
  const results = playMorning(problem, build);
  const { goal, price, weekly } = pledges[pledge]!;
  const gone = results.filter(({ toGus }) => !toGus).length;
  const harms = results.map(({ harm }) => harm);
  const harm = harms.includes('unsafe') ? 'unsafe' : harms.includes('wrong') ? 'wrong' : null;
  const kept = harm === null && gone >= goal;
  return {
    gone, harm, kept,
    first: price / 2,
    second: kept ? Math.max(0, price / 2 - badMornings * BAD_MORNING) : 0,
    weekly: kept ? weekly : 0,
    care: kept ? careHours[build.reader] : 0,
  };
}

/** What a client is worth is money and hours together. One system earns more, another leaves more time for the next client. */
export function afterWeeks(build: FullBuild, { first, second, weekly, care }: Proof) {
  const money = first + second + WEEKS * weekly;
  const hours = VISIT_HOURS + hoursFor(build) + WEEKS * care;
  return { money, hours, hourly: Math.round(money / hours) };
}
