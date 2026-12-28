import {
  clientOf, CLOSING, clockOf, doneAt, friday, frankBill, guestsOf, HALF_HOUR, hotelBill, knownAt, LASTING, MONDAY, nextFriday, noraBill, ODD_JOB, OPENED, placeOf, play,
  type Afternoon, type Client, type Facts, type Guest, type JobId, type Phones,
} from '../sim/phones';
import type { PhonesWork } from './store';

/** What follows from the saved steps of “Both phones ring”. */

export const phonesOf = ({ run, steps }: Pick<PhonesWork, 'run' | 'steps'>): Phones => play(run, steps);

/** The papers that the player can open. Reading stops the clock. */
export const PAPERS = ['hotel', 'guest', 'frank', 'nora', 'letter'] as const;
export type PaperId = (typeof PAPERS)[number];

const QUICK: readonly JobId[] = ['tell', 'stop', 'order'];
/** What the player tries, in the words of the hints. */
export function phonesIdeas({ slots, monday = [] }: Pick<Phones, 'slots' | 'monday'>): readonly string[] {
  const jobs = slots.filter((slot) => slot !== 'watch');
  return [
    ...(jobs.length && ![...jobs, ...monday].some((job) => LASTING.includes(job)) ? ['today'] : []),
    ...(QUICK.every((job) => jobs.slice(0, QUICK.length).includes(job)) ? ['fires'] : []),
    ...(jobs.length > 1 && new Set(jobs.map((job) => clientOf[job])).size === 1 ? ['one'] : []),
  ];
}

/** Money lost until this second, with nothing that is still to come. */
export function lostBy({ facts, slots }: Phones, now: number): Readonly<Record<Client, number>> {
  const { done, guests } = friday(facts, slots);
  const slot = Math.floor(now / HALF_HOUR);
  return { hotel: hotelBill(guests, now).lost, frank: frankBill(facts, done, slot).lost, nora: noraBill(facts, done, slot).lost };
}

export interface Row {
  readonly from: number;
  readonly to: number;
  readonly came: number;
  readonly written: number;
  readonly sent: number;
  readonly left: number;
}

/** The hotel's emails, half hour by half hour, until now. An email that comes at 13:30 belongs to the half hour that begins then. */
export function rowsOf(guests: readonly Guest[], now: number): readonly Row[] {
  const starts = [OPENED, ...Array.from({ length: Math.floor(now / HALF_HOUR) }, (_, i) => i * HALF_HOUR)];
  return starts.map((from) => {
    const to = from === OPENED ? 0 : from + HALF_HOUR;
    const count = (time: (guest: Guest) => number | undefined) => guests.filter((guest) => {
      const at = time(guest);
      return at !== undefined && (from === OPENED || at > from) && at <= to;
    }).length;
    return { from, to, came: guests.filter(({ came }) => came >= from && came < to).length, written: count((guest) => guest.written), sent: count((guest) => guest.sent), left: count((guest) => guest.left) };
  });
}

export type Pick3 = 'waits' | 'sent' | 'left';
/** Three emails that can be opened: the one that waits longest, the last answer, and the last guest who gave up. */
export function pickedGuests(guests: readonly Guest[], now: number): Readonly<Partial<Record<Pick3, Guest>>> {
  const known = knownAt(guests, now);
  const last = (time: 'sent' | 'left') => known.filter((guest) => guest[time] !== undefined).sort((a, b) => b[time]! - a[time]!)[0];
  const [waits, sent, left] = [known.find((guest) => ['model', 'desk'].includes(placeOf(guest))), last('sent'), last('left')];
  return { ...(waits && { waits }), ...(sent && { sent }), ...(left && { left }) };
}

export interface Again {
  readonly guest: Guest;
  readonly answered: number;
  readonly left: number;
}
/** The same guest and the same minute, once as it is, and once as if some changes had worked since the first email. */
export function replayed(facts: Facts, phones: Phones, changes: readonly JobId[], number: number, now: number): { readonly real: Again; readonly then: Again } {
  const done = doneAt(phones.slots);
  const told = (guests: readonly Guest[]): Again => {
    const known = knownAt(guests, now);
    const { answered, left } = hotelBill(guests, now);
    return { guest: known.find((guest) => guest.number === number)!, answered, left };
  };
  const always = Object.fromEntries(changes.map((job) => [job, OPENED / HALF_HOUR]));
  return { real: told(guestsOf(facts.hotel, done)), then: told(guestsOf(facts.hotel, { ...done, ...always })) };
}

/** Who has a reason to call again on the next Friday. The hotel can live with a guest here and there. */
export function callers({ guests, hotel, frank, nora }: Afternoon): readonly Client[] {
  return [
    ...(hotel.left * 10 > guests.length ? ['hotel' as const] : []),
    ...(frank.wrong > 0 ? ['frank' as const] : []),
    ...(nora.isOnTruck ? [] : ['nora' as const]),
  ];
}

/** What the two Fridays cost when nobody does anything. The free Monday brings its odd jobs. */
export const idleLoss = (facts: Facts) => friday(facts, []).lost + nextFriday(facts, []).lost;
export const oddJobs = (halfHoursLeft: number) => halfHoursLeft * ODD_JOB;
export const mondayLeft = (used: number) => MONDAY - used;
/** The last answer of the day, when it went out after closing. */
export const lastAnswer = (guests: readonly Guest[]) => Math.max(CLOSING, ...guests.map(({ sent }) => sent ?? 0));
export const nowOf = (phones: Phones) => clockOf(phones) * HALF_HOUR;
