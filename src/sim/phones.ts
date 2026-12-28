/**
 * Both phones ring. A hotel, Frank and Nora need the player on the same Friday afternoon, and there are fewer hours
 * than jobs. Every guest who writes to the hotel passes the model first and the front desk second, so a queue can
 * stand in either place. Nothing here knows which job is right: `friday` and `nextFriday` follow every guest, every
 * price and the truck to the end, and count what was lost.
 */

export const JOBS = ['tell', 'easy', 'cache', 'stop', 'patch', 'order', 'repair', 'repairFrank', 'repairNora'] as const;
export type JobId = (typeof JOBS)[number];
export type Client = 'hotel' | 'frank' | 'nora';
export type Cause = 'desk' | 'model' | 'burst';

/** Friday from 13:00 to 17:00, in half hours, and what is left of Monday. */
export const HALF_HOUR = 1800;
export const FRIDAY = 8;
export const MONDAY = 4;
export const CLOSING = FRIDAY * HALF_HOUR;
/** The first guests wrote at 12:35, before anybody called. */
export const OPENED = -1500;

/** What a calm half hour on Monday brings when nobody needs it. */
export const ODD_JOB = 5;
export const GUEST_LEFT = 8;
export const ANSWER_LATE = 3;
export const WRONG_PRICE = 5;
export const PRICE_BY_HAND = 3;
export const ORDER_LOST = 100;
/** How long a guest stays in line, and how long after a message that says when the answer comes. */
export const PATIENCE = 50 * 60;
export const PATIENCE_TOLD = 300 * 60;
/** The next Friday brings two more guests in every ten. */
export const MORE_GUESTS = 1.2;

/** Half hours of work. */
export const halfHours: Readonly<Record<JobId, number>> = {
  tell: 1, easy: 2, cache: 2, stop: 1, patch: 2, order: 1, repair: 4, repairFrank: 3, repairNora: 3,
};
export const clientOf: Readonly<Record<JobId, Client>> = {
  tell: 'hotel', easy: 'hotel', cache: 'hotel', stop: 'frank', patch: 'frank', repair: 'frank', repairFrank: 'frank', order: 'nora', repairNora: 'nora',
};
/** Only these are still there on the next Friday. */
export const LASTING: readonly JobId[] = ['easy', 'cache', 'repair', 'repairFrank', 'repairNora'];

export interface Hotel {
  /** Emails that came before 13:00, and in every half hour after it. */
  readonly before: number;
  readonly perHalfHour: number;
  /** Seconds for one email. */
  readonly model: number;
  readonly modelCached: number;
  readonly desk: number;
}

export const hotels: Readonly<Record<Cause, Hotel>> = {
  desk: { before: 20, perHalfHour: 12, model: 60, modelCached: 45, desk: 225 },
  model: { before: 20, perHalfHour: 12, model: 200, modelCached: 115, desk: 100 },
  burst: { before: 28, perHalfHour: 5, model: 60, modelCached: 45, desk: 140 },
};

/** Four facts that do not depend on each other. The player learns them from the papers. */
export interface Facts {
  readonly hotel: Cause;
  /** Nora's truck leaves after this many half hours. */
  readonly truck: number;
  /** Do Frank and Nora use the same reader? */
  readonly shared: boolean;
  /** Prices that Frank gives in a half hour. */
  readonly prices: number;
}

const everyFacts: readonly Facts[] = (['desk', 'model', 'burst'] as const).flatMap((hotel) => [7, 1].flatMap((truck) => [true, false].flatMap((shared) => [9, 1].map((prices) => ({ hotel, truck, shared, prices })))));
/** Eleven steps at a time, so that two Fridays in a row differ in more than one fact. */
export const fridays: readonly Facts[] = everyFacts.map((_, i) => everyFacts[(i * 11) % everyFacts.length]!);
export const factsOf = (run: number): Facts => fridays[run % fridays.length]!;

/** One reader is repaired once. Two readers are repaired one by one. */
export const isPossible = (facts: Facts, job: JobId): boolean => (facts.shared ? job !== 'repairFrank' && job !== 'repairNora' : job !== 'repair');

/** The half hour in which a job was finished. A job that is missing here was not done. */
export type Done = Partial<Readonly<Record<JobId, number>>>;
/** On Friday a job can be to wait and watch. */
export type Slot = JobId | 'watch';

export const spent = (slots: readonly Slot[]): number => slots.reduce((sum, slot) => sum + (slot === 'watch' ? 1 : halfHours[slot]), 0);

/** When each job was finished. A job counts from its end, never from its start. */
export function doneAt(slots: readonly Slot[]): Done {
  const done: Partial<Record<JobId, number>> = {};
  let clock = 0;
  for (const slot of slots) {
    clock += spent([slot]);
    if (slot !== 'watch') done[slot] ??= clock;
  }
  return done;
}

/** Everything that happened to one email. Times are seconds after 13:00. */
export interface Guest {
  readonly number: number;
  readonly came: number;
  /** Parking, breakfast, opening hours: three emails in five. */
  readonly easy: boolean;
  readonly modelStarts?: number;
  readonly written?: number;
  readonly deskOpens?: number;
  readonly sent?: number;
  /** Sent without the front desk. */
  readonly direct?: true;
  /** Gave up. The model still finishes an answer that it has begun, so `written` can come after this. */
  readonly left?: number;
}

const remembered = new Map<string, readonly Guest[]>();
/**
 * The hotel's afternoon, followed until the last guest has an answer or is gone, also after closing.
 * The model and the desk both take one email at a time, in the order in which they came.
 */
export function guestsOf(cause: Cause, done: Done, more = 1): readonly Guest[] {
  const key = [cause, done.tell, done.easy, done.cache, more].join();
  const before = remembered.get(key);
  if (before) return before;
  const hotel = hotels[cause];
  const from = (job: JobId) => (done[job] ?? Infinity) * HALF_HOUR;
  const waiting = Math.round(hotel.before * more);
  const coming = Math.round(hotel.perHalfHour * FRIDAY * more);
  const arrivals = [
    ...Array.from({ length: waiting }, (_, i) => OPENED - (OPENED * i) / waiting),
    ...Array.from({ length: coming }, (_, i) => (CLOSING * i) / coming),
  ];
  let modelFree = OPENED;
  let deskFree = OPENED;
  /** The first email after the change still takes the full time: it fills the cache. */
  let isCacheFilled = false;
  const guests = arrivals.map((came, number): Guest => {
    const easy = number % 5 < 3;
    const until = came + (from('tell') <= came + PATIENCE ? PATIENCE_TOLD : PATIENCE);
    const modelStarts = Math.max(came, modelFree);
    if (modelStarts > until) return { number, came, easy, left: until };
    const isCacheOn = from('cache') <= modelStarts;
    const written = modelStarts + (isCacheOn && isCacheFilled ? hotel.modelCached : hotel.model);
    isCacheFilled ||= isCacheOn;
    modelFree = written;
    if (easy && from('easy') <= written) return { number, came, easy, modelStarts, written, sent: written, direct: true };
    const deskOpens = Math.max(written, deskFree);
    if (deskOpens > until) return { number, came, easy, modelStarts, written, left: until };
    deskFree = deskOpens + hotel.desk;
    return { number, came, easy, modelStarts, written, deskOpens, sent: deskFree };
  });
  remembered.set(key, guests);
  return guests;
}

/** What has already happened at this second. The screen may show nothing else: the rest is still to come. */
export function knownAt(guests: readonly Guest[], now: number): readonly Guest[] {
  const seen = (time?: number) => time !== undefined && time <= now;
  return guests.filter((guest) => guest.came <= now).map(({ number, came, easy, modelStarts, written, deskOpens, sent, direct, left }) => ({
    number, came, easy,
    ...(seen(modelStarts) && { modelStarts }), ...(seen(written) && { written }), ...(seen(deskOpens) && { deskOpens }),
    ...(seen(sent) && { sent, ...(direct && { direct }) }), ...(seen(left) && { left }),
  }));
}

export type Place = 'model' | 'desk' | 'answered' | 'left';
/** Where a guest stands, from what is known. Waiting for the model and being read by it are one place. */
export const placeOf = (guest: Guest): Place => (guest.left !== undefined ? 'left' : guest.sent !== undefined ? 'answered' : guest.written !== undefined ? 'desk' : 'model');

export interface HotelBill {
  readonly answered: number;
  readonly left: number;
  readonly late: number;
  /** Minutes until the answer, only for guests who got one. */
  readonly usualWait: number;
  readonly longestWait: number;
  readonly lost: number;
}

/** What the hotel lost by this second. With no second given: when everybody has an answer or is gone. */
export function hotelBill(guests: readonly Guest[], now = Infinity): HotelBill {
  const known = knownAt(guests, now);
  const waits = known.flatMap(({ sent, came }) => (sent === undefined ? [] : [sent - came])).sort((a, b) => a - b);
  const left = known.filter((guest) => guest.left !== undefined).length;
  const late = known.filter((guest) => guest.sent !== undefined && guest.sent > CLOSING).length;
  const minutes = (seconds = 0) => Math.round(seconds / 60);
  return {
    answered: waits.length, left, late,
    usualWait: minutes(waits[Math.floor(waits.length / 2)]), longestWait: minutes(waits.at(-1)),
    lost: left * GUEST_LEFT + late * ANSWER_LATE,
  };
}

export interface FrankBill { readonly wrong: number; readonly byHand: number; readonly lost: number }

/** Prices go wrong until the reader is right, or until Frank looks them up himself, which costs him time. */
export function frankBill(facts: Facts, done: Done, until = FRIDAY): FrankBill {
  const right = Math.min(done.patch ?? Infinity, done.repair ?? Infinity, done.repairFrank ?? Infinity);
  let wrong = 0;
  let byHand = 0;
  for (let slot = 0; slot < Math.min(until, right); slot++) {
    if ((done.stop ?? Infinity) <= slot) byHand += facts.prices;
    else wrong += facts.prices;
  }
  return { wrong, byHand, lost: wrong * WRONG_PRICE + byHand * PRICE_BY_HAND };
}

export interface NoraBill { readonly isOnTruck: boolean; readonly lost: number }

/** The order goes out by phone, or by itself once her reader is right. After the truck it is too late. */
export function noraBill(facts: Facts, done: Done, until = Infinity): NoraBill {
  const sent = Math.min(done.order ?? Infinity, done.repair ?? Infinity, done.repairNora ?? Infinity);
  const isOnTruck = sent <= facts.truck;
  return { isOnTruck, lost: !isOnTruck && until >= facts.truck ? ORDER_LOST : 0 };
}

export interface Afternoon {
  readonly done: Done;
  readonly guests: readonly Guest[];
  readonly hotel: HotelBill;
  readonly frank: FrankBill;
  readonly nora: NoraBill;
  readonly lost: number;
}

function afternoon(facts: Facts, done: Done, more: number): Afternoon {
  const guests = guestsOf(facts.hotel, done, more);
  const hotel = hotelBill(guests);
  const frank = frankBill(facts, done);
  const nora = noraBill(facts, done);
  return { done, guests, hotel, frank, nora, lost: hotel.lost + frank.lost + nora.lost };
}

export const friday = (facts: Facts, slots: readonly Slot[]): Afternoon => afternoon(facts, doneAt(slots), 1);

/** The player is away. The price file has one more column, so the patch looks in the wrong place again. */
export const nextFriday = (facts: Facts, jobs: readonly Slot[]): Afternoon =>
  afternoon(facts, Object.fromEntries(LASTING.filter((job) => jobs.includes(job)).map((job) => [job, 0])), MORE_GUESTS);

export type Step =
  | { readonly do: 'work'; readonly slot: Slot }
  | { readonly do: 'monday'; readonly jobs: readonly JobId[] };

export interface Phones {
  readonly run: number;
  readonly facts: Facts;
  readonly slots: readonly Slot[];
  /** Missing until the player has decided what Monday is for. */
  readonly monday?: readonly JobId[];
}

export const startPhones = (run: number): Phones => ({ run, facts: factsOf(run), slots: [] });
export const clockOf = (phones: Phones): number => spent(phones.slots);

/** The jobs that can still be started now and end in time. */
export function canStart({ facts, slots, monday }: Phones, job: JobId): boolean {
  if (monday || !isPossible(facts, job) || slots.includes(job)) return false;
  const isFriday = spent(slots) < FRIDAY;
  return isFriday ? spent([...slots, job]) <= FRIDAY : LASTING.includes(job) && halfHours[job] <= MONDAY;
}

/** The next state, or nothing when the step is not possible. */
export function apply(phones: Phones, step: Step): Phones | undefined {
  if (phones.monday) return undefined;
  const isFriday = clockOf(phones) < FRIDAY;
  if (step.do === 'work') {
    if (!isFriday || (step.slot !== 'watch' && !canStart(phones, step.slot))) return undefined;
    return { ...phones, slots: [...phones.slots, step.slot] };
  }
  const isPlanned = new Set(step.jobs).size === step.jobs.length && spent(step.jobs) <= MONDAY && step.jobs.every((job) => canStart(phones, job));
  return !isFriday && isPlanned ? { ...phones, monday: step.jobs } : undefined;
}

/** The saved steps, played again. A step that is no longer possible is skipped. */
export const play = (run: number, steps: readonly Step[]): Phones => steps.reduce((phones, step) => apply(phones, step) ?? phones, startPhones(run));

export interface PhonesEnd {
  readonly friday: Afternoon;
  readonly next: Afternoon;
  /** Money from odd jobs that repairs on Monday took away. */
  readonly monday: number;
  readonly lost: number;
}

export function endOf({ facts, slots, monday }: Phones): PhonesEnd | undefined {
  if (!monday) return undefined;
  const now = friday(facts, slots);
  const next = nextFriday(facts, [...slots, ...monday]);
  const given = spent(monday) * ODD_JOB;
  return { friday: now, next, monday: given, lost: now.lost + next.lost + given };
}
