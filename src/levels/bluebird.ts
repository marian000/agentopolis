import {
  ALL_DAY, CHANCE, COUNT, HOURS, monthOf, NIGHTS, PRICE, PROMISES, RAY, withContract, type Act, type Close, type Ending, type Fact, type Fate, type Firm, type Harm, type PromiseId, type Promises, type Refusal, type State, type Traveler, type visible,
  type Work,
} from '../sim/bluebird';

/**
 * The texts of Bluebird Travel. None of them calls a way dangerous or says that a promise is missing. `eveningText` only
 * tells what follows from the bookings and from the last message, and the screen shows it after the player has guessed.
 */

export type Seen = ReturnType<typeof visible>;
export type Page = 'evening' | 'month';
export const TRIPS = COUNT * NIGHTS;
export const dollars = (value: number) => `$${Math.round(value).toLocaleString('en-US')}`;
/** The evening begins at 2:00 in the afternoon. */
export const clock = (minute: number) => `${2 + Math.floor(minute / 60)}:${String(Math.round(minute % 60)).padStart(2, '0')}`;
export const travelerNames = ['Nina', 'Elena', 'Marco', 'Grace', 'Theo', 'Priya'] as const;
export const nameOf = (id: number): string => travelerNames[id]!;

/* What must hold */

export const promiseLong: Readonly<Record<PromiseId, string>> = {
  seat: 'There is always a seat on some flight', bed: 'There is always a bed for tonight',
  told: 'The traveler hears of the new plan only when all of it is booked', yes: 'Nothing final happens before Marta says yes',
};
export const promiseShort: Readonly<Record<PromiseId, string>> = { seat: 'always a seat', bed: 'always a bed', told: 'told only what is booked', yes: 'first a yes from Marta' };
export const bedNames: Readonly<Record<Promises['bed'], string>> = { 0: 'Not asked', 1: 'Any room counts', 2: 'Only one within reach' };
export const contractText: Readonly<Record<PromiseId, string>> = {
  seat: 'Every client of Bluebird has it in the contract: there is always a seat on some flight.',
  bed: 'Every client of Bluebird has it in the contract: there is always a bed for tonight, and the traveler can get to it.',
  told: 'Every client of Bluebird has it in the contract: a traveler hears of a new plan only when all of it is booked.',
  yes: 'Every client of Bluebird has it in the contract: nothing final happens before Marta says yes.',
};

/* What it takes for true */

export interface FactInfo { readonly asks: string; readonly paper: string; readonly real: (value: number) => string }
export const factInfo: Readonly<Record<Fact, FactInfo>> = {
  wait: { asks: 'How long does Marta take?', paper: 'The contract says 10 minutes.', real: (n) => (n === 10 ? 'Last month it really was 10 minutes.' : `Last month it was ${n} minutes on most days.`) },
  no: { asks: 'How often does Marta say no?', paper: 'The contract says 2 times in 100.', real: (n) => (n === 2 ? 'Last month it really was 2 times in 100.' : `Last month it was ${n} times in 100.`) },
  rooms: { asks: 'When is the airport hotel full?', paper: 'The website says that there are rooms.', real: (n) => (n >= ALL_DAY ? 'On such days it has rooms all evening.' : `On such days the last room is gone at ${clock(n)}.`) },
  seats: { asks: 'How fast do the new seats go?', paper: 'The website says that there are seats.', real: (n) => (n >= ALL_DAY ? 'On such days there are seats all evening.' : `On such days the last seat is gone at ${clock(n)}.`) },
  second: { asks: 'How long does a second seat take?', paper: 'The airline says 10 minutes.', real: (n) => (n === 10 ? 'It really is 10 minutes, also for people who still have a seat.' : `Who still has a seat is checked by hand. That takes ${n} minutes.`) },
  stops: { asks: 'How often does the program go down?', paper: 'The builder says in 2 hours of 100.', real: (n) => (n === 2 ? 'Last month it really was in 2 hours of 100.' : `Last month it was in ${n} hours of 100.`) },
};
/** What everybody can read about this airline and this hotel. */
export function priceTexts({ swap, hold, ticketFirst }: Pick<Seen, 'swap' | 'hold' | 'ticketFirst'>): readonly string[] {
  return [
    `A new seat costs ${dollars(PRICE.seat)}, or ${dollars(PRICE.seat - PRICE.back)} when the old one is given back first. One that can be returned costs ${dollars(PRICE.flex)}.`,
    ...(swap ? ['This airline exchanges a seat in one move.'] : []), ...(hold ? [`A seat can be held for ${hold} minutes without paying.`] : []),
    `The airport hotel costs ${dollars(PRICE.room)}.`, ...(ticketFirst ? ['It takes only people who already have the new ticket.'] : []),
    `Canceling the room in Boston late costs ${dollars(PRICE.late)}.`,
  ];
}
export const travelerTexts = ({ doomed, leaves, freeUntil }: Traveler): readonly string[] => [
  doomed ? 'The old flight will be canceled later today.' : 'The old flight is on time.', `Without news, on the way to it from ${clock(leaves)}.`, `The room in Boston can be canceled for free until ${clock(freeUntil)}.`,
];

/* What it does */

export const actNames: Readonly<Record<Act, string>> = {
  hold: 'Hold a new seat', buy: 'Buy the new seat', flex: 'Buy a new seat that can be returned', swap: 'Exchange the seats in one move', giveSeat: 'Give back the old seat',
  room: 'Book the airport hotel', giveRoom: 'Cancel the room in Boston', tell: 'Write to the traveler', ask: 'Ask Marta for a yes', wait: 'Wait for Marta',
};
export const seatText = (s: State): string =>
  (s.oldSeat && s.newSeat !== 'none' ? 'Both seats, old and new' : s.newSeat !== 'none' ? 'The new seat' : s.oldSeat ? (s.held > s.t ? 'The old seat, and a new one on hold' : 'The old seat') : s.held > s.t ? 'No seat, only one on hold' : 'No seat');
export const roomText = (s: State): string => (s.oldRoom && s.newRoom ? 'Both rooms, in Boston and at the airport' : s.newRoom ? 'A room at the airport hotel' : s.oldRoom ? 'A room in Boston' : 'No room');
export const mindText = (s: State): string => (s.told ? `The new plan, since ${clock(s.told)}` : 'The old plan, because nobody has written');
/** What the evening becomes when nothing more happens after this state. */
export function eveningText({ id, doomed }: Pick<Traveler, 'id' | 'doomed'>, s: State): string {
  const who = nameOf(id);
  const fresh = s.newSeat !== 'none';
  if (s.told) {
    if (!fresh && !s.newRoom) return `${who} goes to the airport hotel. There is no room, and in the morning there is no seat.`;
    if (!s.newRoom) return s.oldRoom ? `${who} stands at the desk of the airport hotel. There is no room. One is waiting in Boston.` : `${who} stands at the desk of the airport hotel. There is no room.`;
    if (!fresh) return `${who} sleeps at the airport hotel. In the morning there is no seat.`;
    return s.oldSeat || s.oldRoom ? `${who} sleeps at the airport hotel and flies in the morning. Something old is still booked too.` : `${who} sleeps at the airport hotel and flies in the morning.`;
  }
  if (!s.oldSeat) {
    if (!s.oldRoom) return `${who} goes to the old flight. The seat is gone, and so is the room in Boston.`;
    return fresh ? `${who} goes to the old flight. The seat is gone, and nobody said that there is a new one.` : `${who} goes to the old flight. The seat is gone.`;
  }
  if (!s.oldRoom) return doomed ? `${who} goes to the old flight. It is canceled, and the room in Boston is gone too.` : `${who} lands in Boston late at night. There is no room.`;
  if (doomed) return `${who} is still on the old flight, and it is canceled.`;
  return fresh || s.newRoom ? `${who} takes the old flight, as before. Something new is booked, and nobody uses it.` : `${who} takes the old flight, as before.`;
}
export const fateNames: Readonly<Record<Fate, string>> = {
  moved: 'Has the new plan, complete', before: 'Still has the old plan', canceled: 'Has no flight any more', worse: 'Worse off than before', unwanted: 'Moved, but Marta’s firm did not want it', declined: 'Marta said no in time',
};
/** What a player can answer about a stop. A canceled flight cannot be kept, and the others are not canceled. */
export const guessesFor = ({ doomed }: Pick<Traveler, 'doomed'>): readonly Fate[] => ['moved', doomed ? 'canceled' : 'before', 'worse'];
export const closeText = (close: Close): string => ({
  done: 'Its log says: Completed.', refused: 'It was refused, and it gives up.', stuck: 'From here it sees no way that keeps every promise. It stops.', declined: 'Marta said no. It stops.', never: 'It sees no way that keeps every promise, and begins nothing.',
})[close];
export const undoneText = (undone: readonly ('room' | 'seat')[]): string => (undone.length > 1 ? 'It returns the new room and the new seat.' : undone[0] === 'room' ? 'It returns the new room.' : 'It returns the new seat.');

/* The month */

export const MOVED = [0, 20, 40, 60, 80, 100, 120] as const;
export const WORSE = [0, 5, 10, 20, 40, 80] as const;
/** Whether no other answer on the screen would have come closer. */
export const isClosest = (all: readonly number[], said: number, value: number) => all.every((one) => Math.abs(said - value) <= Math.abs(one - value) + 1e-9);
export const chanceText = `Besides, the hotel says no to ${CHANCE.room} bookings in 100 and the airline to ${CHANCE.seat}, for no reason that anybody can look up.`;
export const rayText = `Ray does it by hand and never stops halfway. He begins at ${clock(RAY.from)}, or later when Marta takes longer, and needs ${RAY.each} minutes for each traveler. He calls them before they set out, but he cannot reach somebody who is already on the way.`;

export function refusalText(refusal: Refusal): string {
  return {
    over: 'This one is over.', done: 'You have done that already.', unknown: 'That is not possible here.', time: `Your ${HOURS} hours are used up.`,
    contract: 'That one is in the contract. It cannot be switched off.', first: 'First stop the agent once with these promises, after at least one of its steps.',
  }[refusal];
}
export const bluebirdTerms: readonly (readonly [string, string])[] = [
  ['Agent', 'A model that chooses its next step itself, does it with tools, looks at what came out and chooses again.'],
  ['Guardrail', 'An ordinary program that checks every step before it happens. It does not ask the model whether the step is all right.'],
  ['Invariant', 'Something that must be true at every moment, and not only at the end. Here the game calls it a promise.'],
  ['Compensation', 'Taking back what was already done when a later step fails. It works for a booking. It does not work for a message that somebody has read.'],
  ['Dry run', 'Playing all steps without booking anything. It shows only what you already take for true.'],
];

/* The end */

export const movedIn = ({ whole }: Pick<Ending, 'whole'>) => whole.moved;
export function headText({ whole }: Pick<Ending, 'whole'>): string {
  return `${whole.moved} of ${TRIPS} travelers moved`;
}
export function paulaEnds({ whole, plan }: Ending): string {
  if (whole.worse >= 20) return '“Every step in the log says Completed. So why does my phone not stop?”';
  if (whole.moved < 40) return '“Nobody is standing in the rain. But what did we build it for?”';
  if (whole.worse >= 5) return '“Most of it works. For the others I want to know what we had promised.”';
  return plan.ray.length ? '“It may stop now, at any minute. And I know which ones Ray should take.”' : '“It may stop now, at any minute. I can sleep.”';
}
const during: Readonly<Record<Act, string>> = {
  hold: 'holding a new seat', buy: 'buying the new seat', flex: 'buying a seat that can be returned', swap: 'exchanging the seats', giveSeat: 'giving back the old seat',
  room: 'booking the airport hotel', giveRoom: 'canceling the room in Boston', tell: 'writing to the traveler', ask: 'asking Marta', wait: 'waiting for Marta',
};
export function harmText({ how, at, byRay }: Pick<Harm, 'how' | 'at' | 'byRay'>): string {
  if (byRay) return how === 'refused' ? 'Ray was refused' : 'Ray came too late';
  if (how === 'never' || !at) return 'The agent saw no way and began nothing';
  if (how === 'stopped') return `It went down while ${during[at]}`;
  if (how === 'refused') return `It was refused while ${during[at]}`;
  return how === 'stuck' ? `It saw no way on after ${during[at]}` : 'It did everything';
}
/** Trips that nobody asked Ray to do, and that came to him all the same. */
export const leftOver = ({ harms }: Pick<Ending, 'harms'>) => Math.round(harms.filter(({ byRay, fate }) => !byRay && fate !== 'unwanted').reduce((sum, { trips }) => sum + trips, 0));
const sumOf = (harms: readonly Harm[], is: (harm: Harm) => boolean) => Math.round(harms.filter(is).reduce((sum, { trips }) => sum + trips, 0));
/** Only what the rules have counted. */
export function lessonsOf(firm: Firm, { looked, promises }: Pick<Work, 'looked' | 'promises'>, end: Ending): readonly string[] {
  const { harms, plan, whole } = end;
  const texts: string[] = [];
  const stopped = sumOf(harms, ({ fate, how }) => fate === 'worse' && how === 'stopped');
  const refused = sumOf(harms, ({ fate, how }) => fate === 'worse' && (how === 'refused' || how === 'stuck'));
  const never = sumOf(harms, ({ how, byRay }) => how === 'never' && !byRay);
  if (stopped) texts.push(`Worse off because the program went down between two steps: ${stopped}. Every step before that had succeeded.`);
  if (refused) texts.push(`Worse off because a later step was refused: ${refused}. What had been done before could not be taken back.`);
  if (never) texts.push(`Trips for which it saw no way through your promises: ${never}. It began nothing, and that was the answer to what you had asked for.`);
  // What a promise of the player did, with everything else as it was. A promise that was not asked for is never named.
  for (const id of PROMISES) {
    if (id === firm.situation.contract || !promises[id]) continue;
    const without = monthOf(firm, { ...plan, promises: withContract(firm.situation, { ...promises, [id]: id === 'bed' ? 0 : false }) }, looked).fates;
    const [moved, worse] = [Math.round(without.moved - end.month.fates.moved), Math.round(without.worse - end.month.fates.worse)];
    const about = `Your promise “${promiseShort[id]}”:`;
    if (!moved && !worse) texts.push(`${about} without it, this month would have been almost the same.`);
    else if (moved > 0 && worse > 0) texts.push(`${about} without it, ${moved} more would have been moved and ${worse} more left worse off.`);
    else if (moved > 0) texts.push(`${about} without it, ${moved} more would have been moved, and nobody more left worse off.`);
    else if (worse > 0) texts.push(`${about} without it, ${worse} more would have been left worse off.`);
    else texts.push(`${about} without it, fewer would have been moved.`);
  }
  if (whole.unwanted) texts.push(`Moved although Marta’s firm did not want it: ${whole.unwanted}. She was asked by nobody.`);
  const late = sumOf(harms, ({ byRay }) => byRay);
  if (late) texts.push(`Of the trips that you gave to Ray, he could not move ${late}. A person also needs a room that is still free.`);
  if (!texts.length) texts.push('What had to hold did hold, at every minute. The rest was up to the agent.');
  return texts;
}
