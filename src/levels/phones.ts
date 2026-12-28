import { callers, idleLoss, lastAnswer, type Again, type PaperId, type Pick3 } from '../game/phones';
import {
  canStart, clockOf, FRIDAY, GUEST_LEFT, ANSWER_LATE, HALF_HOUR, hotels, isPossible, JOBS, MONDAY, ODD_JOB, ORDER_LOST, PATIENCE, PRICE_BY_HAND, spent, WRONG_PRICE,
  type Afternoon, type Client, type Facts, type Guest, type JobId, type Phones, type PhonesEnd, type Slot,
} from '../sim/phones';

/** The texts of “Both phones ring”. Every number in them comes from the rules. */

export const clientName: Readonly<Record<Client, string>> = { hotel: 'Harbor Hotel', frank: 'Frank’s Garage', nora: 'Nora’s Bikes' };
export const calls: Readonly<Record<Client, string>> = {
  hotel: 'We are full, and your AI is slow!',
  frank: 'It gives me the wrong prices!',
  nora: 'My order did not go out!',
};

export interface JobText {
  readonly name: string;
  /** For the line of time. */
  readonly short: string;
  readonly note: string;
}
export const jobInfo: Readonly<Record<JobId, JobText>> = {
  tell: { name: 'Tell guests when they get an answer', short: 'Tell guests', note: '“You will hear from us today.” Then they wait until the evening. Only for today.' },
  easy: { name: 'Send easy answers without the front desk', short: 'Easy answers', note: 'Parking, breakfast, opening hours: 3 of 5 emails. Works next Friday too.' },
  cache: { name: 'Reuse what the model reads each time', short: 'Prompt cache', note: 'Prompt cache: the same pages are read once. Works next Friday too.' },
  stop: { name: 'Frank looks prices up by hand', short: 'By hand', note: `It costs him $${PRICE_BY_HAND} a price instead of $${WRONG_PRICE}. Only for today.` },
  patch: { name: 'Patch it: the price is in column 4', short: 'Patch', note: 'Fits today’s file, and no other.' },
  order: { name: 'Read the order to the supplier', short: 'Phone order', note: 'By phone, once.' },
  repair: { name: 'Repair the shared reader', short: 'Shared reader', note: 'It finds the price by the name of the column, for Frank and Nora. Works next Friday too.' },
  repairFrank: { name: 'Repair Frank’s reader', short: 'Frank’s reader', note: 'It finds the price by the name of the column. Works next Friday too.' },
  repairNora: { name: 'Repair Nora’s reader', short: 'Nora’s reader', note: 'It finds the price by the name of the column. Works next Friday too.' },
};
export const shortName = (slot: Slot) => (slot === 'watch' ? 'Watch' : jobInfo[slot].short);
export const jobsFor = (facts: Facts, among: readonly JobId[] = JOBS) => among.filter((job) => isPossible(facts, job));

/** 1 is half an hour. */
export const duration = (halfHours: number) => (halfHours === 1 ? '30 min' : halfHours % 2 ? `${(halfHours - 1) / 2} h 30 min` : `${halfHours / 2} h`);
/** Seconds after 13:00 as a time of day. */
export function clock(seconds: number): string {
  const minutes = Math.floor(seconds / 60) + 13 * 60;
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}
const count = (number: number, one: string, many: string) => `${number} ${number === 1 ? one : many}`;

export const paperInfo: Readonly<Record<PaperId, { readonly tab: string; readonly title: string }>> = {
  hotel: { tab: 'Hotel', title: 'The hotel’s numbers' },
  guest: { tab: 'Guest', title: 'One guest’s email' },
  frank: { tab: 'Frank', title: 'Frank’s wrong price' },
  nora: { tab: 'Nora', title: 'Nora’s order' },
  letter: { tab: 'Letter', title: 'The supplier’s letter' },
};

/** What each paper says about this Friday. Together they hold everything that decides who gets the next hour. */
export function paperText({ hotel, truck, shared, prices }: Facts, paper: PaperId, isCached = false): readonly string[] {
  const { model, modelCached, desk, before } = hotels[hotel];
  const reader = shared ? 'Frank and Nora use the same reader. One repair is for both.' : 'Frank and Nora each have their own reader. A repair is done twice.';
  switch (paper) {
    case 'hotel':
      return [
        `For one email the model needs ${isCached ? modelCached : model} s, the front desk ${desk} s. Both take them one at a time.`,
        hotel === 'model' ? 'With each email the model reads the guide of the conference again, all 40 pages.' : 'With each email the model reads two pages about the hotel.',
        hotel === 'burst' ? `A coach with ${before} guests arrived at 12:35. No other coach is booked today.` : 'The conference goes on until 17:00.',
        `A guest who is still in line after ${PATIENCE / 60} minutes gives up, and the hotel loses $${GUEST_LEFT}. An answer after 17:00 costs $${ANSWER_LATE}.`,
      ];
    case 'guest':
      return [];
    case 'frank':
      return [
        'The reader takes the third column. Since this morning that is how many come in a pack.',
        `Frank gives ${count(prices, 'price', 'prices')} every half hour. A wrong one costs him about $${WRONG_PRICE}.`,
        reader,
      ];
    case 'nora':
      return [`The truck leaves at ${clock(truck * HALF_HOUR)}. Without the parts Nora loses a weekend of repairs, $${ORDER_LOST}.`, 'The supplier also takes an order by phone.', reader];
    case 'letter':
      return [
        hotel === 'burst' ? 'Next Friday two more guests in every ten are expected at the hotel, and again one coach.' : 'Next Friday the hotel has the same conference, with two more guests in every ten.',
        'You are away next Friday. What you did only for today will be gone by then.',
      ];
  }
}

/** The same line of the price file on three days. Printed, so it stays as it is. */
export const priceFile = {
  yesterday: ['name;code;price;pack', 'oil filter;OF-20;17.00;12'],
  today: ['name;code;pack;price', 'oil filter;OF-20;12;17.00'],
  next: ['name;code;tax;pack;price'],
} as const;
export const noraOrder = [[4, 'BP-41', 'brake pads'], [2, 'CH-09', 'chain'], [6, 'TU-27', 'tube']] as const;

export const pickName: Readonly<Record<Pick3, string>> = { waits: 'Waits longest', sent: 'Answered last', left: 'Gave up last' };
export const guestMail = ({ easy }: Guest) => (easy ? 'Hello, where can I park tomorrow? And when is breakfast?' : 'We are nine people. Can we move two of the rooms to Sunday?');
export const guestKind = ({ easy }: Guest) => (easy ? 'An easy one: the answer is in the hotel’s guide.' : 'This one changes a booking, so a person has to look at it.');

export interface Moment { readonly time: string; readonly what: string }
/** The way of one email, as far as it is known now. */
export function guestStory({ came, modelStarts, written, deskOpens, sent, direct, left }: Guest, now: number): readonly Moment[] {
  const at = (seconds: number | undefined, what: string): readonly Moment[] => (seconds === undefined ? [] : [{ time: clock(seconds), what }]);
  const waitsFor = deskOpens !== undefined ? 'The front desk is reading it' : written !== undefined ? 'Still waits for the front desk' : modelStarts !== undefined ? 'The model is reading it' : 'Still waits for the model';
  // The model may finish an answer after the guest has given up. Nobody reads that one.
  const isInTime = written !== undefined && (left === undefined || written <= left);
  return [
    ...at(came, 'Email arrives'),
    ...at(modelStarts, 'Model starts to read'),
    ...(isInTime ? at(written, 'Answer is written') : []),
    ...at(deskOpens, 'Front desk opens it'),
    ...at(sent, direct ? 'Answer goes out, nobody had to look' : 'Answer goes out'),
    ...at(left, 'Guest gives up'),
    ...(sent === undefined && left === undefined ? at(now, waitsFor) : []),
  ];
}

const minutes = (from: number, to: number) => `${Math.round((to - from) / 60)} min`;
/** One column of the comparison: where the time of this guest went, and what happened to all the others. */
export function againColumn({ guest, answered, left: gone }: Again, now: number): readonly string[] {
  const { came, modelStarts, written, deskOpens, sent, direct, left } = guest;
  const end = left ?? now;
  return [
    minutes(came, modelStarts ?? end),
    written !== undefined && modelStarts !== undefined ? `${written - modelStarts} s` : 'not yet',
    direct ? 'nobody has to look' : written === undefined || written > end ? 'not yet' : minutes(written, deskOpens ?? end),
    sent !== undefined ? `Sent at ${clock(sent)}` : left !== undefined ? `Gave up at ${clock(left)}` : 'No answer yet',
    String(answered), String(gone),
  ];
}
export const againRows = ['Waited for the model', 'The model needed', 'Waited for the front desk', 'This guest', 'All guests: answered', 'All guests: gave up'] as const;
export const changeName = { cache: 'Reuse the guide', easy: 'Easy ones skip the desk' } as const;

/** One line under each client's name, only with what the player has already read or can see. */
export function stateOf(client: Client, { facts }: Phones, { done }: Afternoon, slot: number, waiting: number, isOpen: boolean): string {
  if (client === 'hotel') return waiting === 1 ? '1 waits' : `${waiting} wait`;
  const by = (...jobs: readonly JobId[]) => jobs.some((job) => (done[job] ?? Infinity) <= slot);
  if (client === 'frank') return by('patch', 'repair', 'repairFrank') ? 'Prices right' : by('stop') ? 'By hand' : 'Wrong prices';
  // An order that was ready after the truck did not help.
  const sent = Math.min(done.order ?? Infinity, done.repair ?? Infinity, done.repairNora ?? Infinity);
  if (sent <= Math.min(slot, facts.truck)) return 'Order sent';
  if (slot >= facts.truck) return 'Truck gone';
  return isOpen ? `Truck at ${clock(facts.truck * HALF_HOUR)}` : 'Order stuck';
}

/** Why a job cannot be started, or nothing when it can. `state` is the line under the client's name. */
export function refusal(phones: Phones, job: JobId, state: string, isMoving: boolean): string | null {
  const { slots } = phones;
  if (slots.includes(job)) return isMoving && slots.at(-1) === job ? 'You are on it' : 'Done';
  if ((job === 'stop' || job === 'patch') && state === 'Prices right') return 'Not needed';
  if (job === 'order' && state === 'Order sent') return 'Not needed';
  if (job === 'order' && state === 'Truck gone') return 'The truck is gone';
  return canStart(phones, job) ? null : `Only ${duration(FRIDAY - clockOf(phones))} left`;
}

/** Three rows about one afternoon. */
export function dayRows({ guests, hotel, frank, nora, done }: Afternoon, isNext: boolean, slots: readonly Slot[]): readonly { readonly client: Client; readonly text: string; readonly more: string; readonly lost: number }[] {
  const { answered, left, late, usualWait, longestWait } = hotel;
  const isRepaired = done.repair !== undefined || done.repairFrank !== undefined;
  const prices = [...(frank.wrong ? [count(frank.wrong, 'wrong price', 'wrong prices')] : []), ...(frank.byHand ? [`${count(frank.byHand, 'price', 'prices')} by hand`] : [])];
  return [
    {
      client: 'hotel', lost: hotel.lost,
      text: `${count(left, 'guest', 'guests')} gave up, ${count(late, 'answer', 'answers')} went out after 17:00.`,
      more: [
        `${count(answered, 'guest', 'guests')} got an answer.`, `The usual wait was ${usualWait} min, the longest ${longestWait} min.`,
        ...(left ? ['Those who gave up are in neither number.'] : []),
        ...(late && !isNext ? [`The front desk stayed until ${clock(lastAnswer(guests))}.`] : []),
      ].join(' '),
    },
    {
      client: 'frank', lost: frank.lost,
      text: prices.length ? `${prices.join(', ')}.` : 'Every price was right.',
      more: !isNext ? '' : isRepaired ? 'The file had one more column. The reader looked for the word “price” and found it.'
        : slots.includes('patch') ? 'The patch looked for the price in column 4. The new file has it in column 5.' : '',
    },
    { client: 'nora', lost: nora.lost, text: nora.isOnTruck ? 'The order was on the truck.' : 'The order missed the truck.', more: '' },
  ];
}

export interface Ending {
  readonly tone: 'good' | 'costly' | 'bad';
  readonly title: string;
  readonly who: Client;
  readonly says: string;
}
/** How it ends depends on who has to call again when the player is away. */
export function phonesStory({ next }: PhonesEnd): Ending {
  const again = callers(next);
  const who = again[0];
  if (!who) return { tone: 'good', title: 'Nobody had to call you', who: 'frank', says: 'Was it a new file today? I did not notice.' };
  return {
    tone: again.length === 1 ? 'costly' : 'bad',
    title: again.length === 1 ? 'One phone rings again' : 'The phones ring again',
    who,
    says: { hotel: 'The guests are gone again. What did you change?', frank: 'New file, same mess. I thought you fixed it?', nora: 'My order stayed here again.' }[who],
  };
}

export const savedText = (facts: Facts, { lost }: PhonesEnd) => {
  const saved = idleLoss(facts) - lost;
  return saved >= 0 ? `Your work saved $${saved.toLocaleString('en-US')}.` : `Doing nothing would have cost $${-saved} less.`;
};
export const beforeText = (before: number) => `Before your first decision you opened ${count(before, 'paper', 'papers')} of 5.`;
export const mondayText = (jobs: readonly JobId[]) => {
  const left = MONDAY - spent(jobs);
  return left ? `${duration(left)} free: odd jobs for $${left * ODD_JOB}.` : 'Monday is full.';
};
export const fridayLeft = (used: number) => `${duration(FRIDAY - used)} left. A job runs to its end once it starts.`;
export const phonesSimplified = 'The model takes one email at a time here. A real one answers many at once, up to a limit. Guests come at even steps, and all of them give up after the same time. Prompt cache makes reading shorter, not writing, and it only works while the first part of the text stays the same. Answers that go out without a person need tests first.';
