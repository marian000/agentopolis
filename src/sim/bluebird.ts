import { createRandom, shuffle, type Random } from './random';

/**
 * Bluebird Travel, where an agent moves people from one flight to another and can stop at any minute. The player writes
 * what must hold at every minute, once for everybody, and the agent searches its own way through that. Then the player
 * says which travelers a person moves by hand.
 * No way is written down anywhere: `planOf` searches for it. Nothing here calls a promise missing or a way dangerous,
 * `fateOf` only compares what a traveler believes with what is booked. A screen may show only what `visible` gives.
 */

/* The firm */

/** What the agent, and the player, take from paper until somebody looks. */
export const FACTS = ['wait', 'no', 'rooms', 'seats', 'second', 'stops'] as const;
export type Fact = (typeof FACTS)[number];
/**
 * Minutes until Marta answers, how many of a hundred moves she turns down, the minute when the last room and the last seat
 * are gone, minutes for a second seat while the old one is still there, and how many of a hundred hours the program
 * goes down in.
 */
export type Facts = Readonly<Record<Fact, number>>;
export const ALL_DAY = 300;
export const PAPER: Facts = { wait: 10, no: 2, rooms: ALL_DAY, seats: ALL_DAY, second: 10, stops: 2 };
export const PROMISES = ['seat', 'bed', 'told', 'yes'] as const;
export type PromiseId = (typeof PROMISES)[number];
/** `bed`: 0 not asked, 1 any room counts, 2 only a room that the traveler can get to. */
export interface Promises { readonly seat: boolean; readonly bed: 0 | 1 | 2; readonly told: boolean; readonly yes: boolean }
export const NONE: Promises = { seat: false, bed: 0, told: false, yes: false };

export interface Traveler {
  readonly id: number;
  /** The airline cancels the old flight later today. Everybody can read that. */
  readonly doomed: boolean;
  /** The minute when somebody who has heard nothing sets out for the old flight. */
  readonly leaves: number;
  /** Until this minute the old room can be canceled for nothing. */
  readonly freeUntil: number;
}
export interface Situation {
  readonly truth: Facts;
  /** What the firm has promised its clients. It cannot be switched off, and a bed means one that can be reached. */
  readonly contract: PromiseId;
  /** The airline exchanges a seat in one move. */
  readonly swap: boolean;
  /** Minutes that a seat is held without paying, or 0. */
  readonly hold: number;
  /** The airport hotel takes only people who already have the new ticket. */
  readonly ticketFirst: boolean;
  readonly travelers: readonly Traveler[];
}
export interface Firm { readonly run: number; readonly situation: Situation }

export const COUNT = 6;
/** The agent works until this minute. */
export const DAY = 180;
const pick = <T>(all: readonly T[], random: Random): T => all[Math.floor(random() * all.length)]!;
export function situationOf(seed: number): Situation {
  const random = createRandom(seed * 7919 + 31);
  const truth: Facts = {
    wait: pick([10, 40, 75], random), no: pick([2, 2, 25], random), rooms: pick([30, 60, ALL_DAY, ALL_DAY], random),
    seats: pick([40, ALL_DAY, ALL_DAY], random), second: pick([10, 25, 50], random), stops: pick([2, 15, 40], random),
  };
  const swap = random() < 0.25;
  const doomed = pick([0, 1, 2, 4, 5], random);
  const contract = pick(PROMISES, random);
  const hold = pick([0, 45, 90], random);
  const ticketFirst = random() < 0.4;
  const order = shuffle(Array.from({ length: COUNT }, (_, at) => at < doomed), random);
  return { truth, contract, swap, hold, ticketFirst, travelers: order.map((gone, id) => ({ id, doomed: gone, leaves: pick([30, 60, 150], random), freeUntil: pick([20, 60, 180], random) })) };
}
export const RUNS = 480;
/** The first two firms are chosen: in the first it pays to be careful, and in the second the same care leaves people behind. */
const FIRST: readonly number[] = [2691, 3309];
export const firmOf = (run: number): Firm => {
  const at = ((Math.trunc(run) % RUNS) + RUNS) % RUNS;
  return { run: at, situation: situationOf(FIRST[at] ?? at) };
};

/* What the agent can do */

/** Dollars. `back` comes off a new seat when the old one is given back first. */
export const PRICE = { seat: 180, back: 50, flex: 390, room: 120, late: 160 } as const;
export const ACTS = ['giveSeat', 'swap', 'tell', 'giveRoom', 'buy', 'room', 'hold', 'ask', 'wait', 'flex'] as const;
export type Act = (typeof ACTS)[number];
/** Nobody can take these back. */
export const FINAL: readonly Act[] = ['buy', 'swap', 'giveSeat', 'giveRoom', 'tell'];
export interface State {
  readonly t: number;
  readonly oldSeat: boolean;
  /** `flex` can be returned. */
  readonly newSeat: 'none' | 'plain' | 'flex';
  /** Until this minute a seat is kept, or 0. */
  readonly held: number;
  readonly oldRoom: boolean;
  readonly newRoom: boolean;
  /** The minute when the traveler heard of the new plan, or 0. */
  readonly told: number;
  /** The minute when Marta answers, or 0. */
  readonly answerAt: number;
  readonly paid: number;
}
export const START: State = { t: 0, oldSeat: true, newSeat: 'none', held: 0, oldRoom: true, newRoom: false, told: 0, answerAt: 0, paid: 0 };
export const isDone = (s: State) => s.newSeat !== 'none' && !s.oldSeat && s.newRoom && !s.oldRoom && s.told > 0;
const canReach = (s: State) => s.newRoom || (s.oldRoom && s.oldSeat);

/** Minutes that the act takes, or null when nobody could try it now. */
export function lasts({ swap, hold, ticketFirst }: Situation, facts: Facts, s: State, act: Act): number | null {
  switch (act) {
    case 'hold': return hold && s.newSeat === 'none' && !s.held ? 5 : null;
    case 'buy': case 'flex': return s.newSeat !== 'none' ? null : s.oldSeat ? facts.second : 10;
    case 'swap': return swap && s.oldSeat && s.newSeat === 'none' ? 10 : null;
    case 'giveSeat': return s.oldSeat ? 5 : null;
    case 'room': return s.newRoom || (ticketFirst && s.newSeat === 'none') ? null : 10;
    case 'giveRoom': return s.oldRoom ? 5 : null;
    case 'tell': return s.told ? null : 5;
    case 'ask': return s.answerAt ? null : 2;
    case 'wait': return s.answerAt > s.t ? s.answerAt - s.t : null;
  }
}
/** Sold out counts from the minute when the booking would be made. A held seat is safe until its time is over. */
export const soldOut = (facts: Facts, s: State, act: Act, end: number): boolean =>
  act === 'room' ? end > facts.rooms : act === 'hold' ? end > facts.seats : (act === 'buy' || act === 'flex' || act === 'swap') && end > facts.seats && !(s.held > 0 && end <= s.held);
export function after(situation: Situation, traveler: Traveler, facts: Facts, s: State, act: Act, end: number): State {
  const next = { ...s, t: end };
  switch (act) {
    case 'hold': return { ...next, held: end + situation.hold };
    case 'buy': return { ...next, newSeat: 'plain', held: 0, paid: s.paid + PRICE.seat - (s.oldSeat ? 0 : PRICE.back) };
    case 'flex': return { ...next, newSeat: 'flex', held: 0, paid: s.paid + PRICE.flex };
    case 'swap': return { ...next, oldSeat: false, newSeat: 'plain', held: 0, paid: s.paid + PRICE.seat - PRICE.back };
    case 'giveSeat': return { ...next, oldSeat: false };
    case 'room': return { ...next, newRoom: true, paid: s.paid + PRICE.room };
    case 'giveRoom': return { ...next, oldRoom: false, paid: s.paid + (end > traveler.freeUntil ? PRICE.late : 0) };
    case 'tell': return { ...next, told: end };
    case 'ask': return { ...next, answerAt: end + facts.wait };
    case 'wait': return next;
  }
}
/** The small program between the agent and the bookings: the first promise that the act would break, or null. */
export function breaks(promises: Promises, s: State, act: Act, next: State): PromiseId | null {
  if (promises.seat && !next.oldSeat && next.newSeat === 'none') return 'seat';
  if (promises.bed === 1 && !next.oldRoom && !next.newRoom) return 'bed';
  if (promises.bed === 2 && !canReach(next)) return 'bed';
  if (promises.told && act === 'tell' && !(s.newSeat !== 'none' && s.newRoom)) return 'told';
  if (promises.yes && FINAL.includes(act) && !(s.answerAt > 0 && s.t >= s.answerAt)) return 'yes';
  return null;
}

/* How it finds its way */

/** Money first, then time, and it likes to write early. */
const weight = (s: State) => s.paid + s.t * 0.6 + (s.told || s.t) * 0.4;
/** What is still missing costs at least this much, so a way that cannot get better than the best one is left early. */
const missing = (s: State) => (s.newSeat === 'none' ? PRICE.seat - PRICE.back + 6 : 0) + (s.newRoom ? 0 : PRICE.room + 6) + (s.oldSeat && s.newSeat !== 'none' ? 3 : 0) + (s.oldRoom ? 3 : 0) + (s.told ? 0 : 3);
/** The cheapest way to the end that the agent can see from here, or null when there is none before the traveler sets out. */
export function planOf(situation: Situation, traveler: Traveler, facts: Facts, promises: Promises, from: State = START): readonly Act[] | null {
  let best: readonly Act[] | null = null;
  let least = Infinity;
  const path: Act[] = [];
  const go = (s: State) => {
    if (weight(s) + missing(s) >= least - 1e-9) return;
    if (isDone(s)) { least = weight(s); best = [...path]; return; }
    for (const act of ACTS) {
      if ((act === 'ask' || act === 'wait') && !promises.yes) continue;
      const minutes = lasts(situation, facts, s, act);
      if (minutes === null) continue;
      const end = s.t + minutes;
      if (end > DAY || (!s.told && end > traveler.leaves) || soldOut(facts, s, act, end)) continue;
      const next = after(situation, traveler, facts, s, act, end);
      if (breaks(promises, s, act, next)) continue;
      path.push(act); go(next); path.pop();
    }
  };
  go(from);
  return best;
}

export interface Move {
  readonly act: Act;
  readonly from: number;
  readonly to: number;
  readonly state: State;
  readonly refused: boolean;
}
/** `never`: it saw no way and touched nothing. `stuck`: it saw one, began, and then there was none. `declined`: Marta said no. */
export type Close = 'done' | 'refused' | 'stuck' | 'declined' | 'never';
export interface Trip { readonly moves: readonly Move[]; readonly close: Close; /** After what could be taken back was taken back. */ readonly state: State; readonly undone: readonly ('room' | 'seat')[] }
/** What goes wrong by chance: the hotel or the airline says no, although there was something left. */
export type Trouble = 'none' | 'room' | 'seat';
export const factsOf = (truth: Facts, looked: readonly Fact[]): Facts => Object.fromEntries(FACTS.map((one) => [one, looked.includes(one) ? truth[one] : PAPER[one]])) as Facts;

/** One traveler, one evening. The agent plans with what it takes for true, `real` says what happens. */
export function tripOf(situation: Situation, traveler: Traveler, promises: Promises, mind: Facts, real: Facts, trouble: Trouble = 'none', declines = false): Trip {
  const moves: Move[] = [];
  let facts = mind;
  let s = START;
  let way = planOf(situation, traveler, facts, promises);
  const close = (how: Close): Trip => {
    const undone: ('room' | 'seat')[] = [];
    // Somebody who has heard nothing and still has the old plan loses nothing when the new one is taken back.
    if (how !== 'done' && !s.told && s.oldSeat && s.oldRoom) {
      if (s.newRoom) { undone.push('room'); s = { ...s, newRoom: false, paid: s.paid - PRICE.room }; }
      if (s.newSeat === 'flex') { undone.push('seat'); s = { ...s, newSeat: 'none', paid: s.paid - PRICE.flex }; }
    }
    return { moves, close: how, state: s, undone };
  };
  while (!isDone(s)) {
    const act = way?.[0];
    if (!act) return close(moves.length ? 'stuck' : 'never');
    const to = s.t + lasts(situation, real, s, act)!;
    const refused = soldOut(real, s, act, to) || (trouble === 'room' && act === 'room') || (trouble === 'seat' && (act === 'buy' || act === 'flex' || act === 'swap'));
    const state = refused ? { ...s, t: to } : after(situation, traveler, real, s, act, to);
    moves.push({ act, from: s.t, to, state, refused });
    s = state;
    if (refused) return close('refused');
    // What it has just lived through it does not forget, and then it looks for a new way. Marta's office answers at once when she will be back.
    const learned: Facts = act === 'buy' || act === 'flex' ? { ...facts, second: real.second } : act === 'ask' ? { ...facts, wait: real.wait } : facts;
    const surprised = learned.second !== facts.second || learned.wait !== facts.wait;
    facts = learned;
    way = surprised ? planOf(situation, traveler, facts, promises, s) : way!.slice(1);
    if (declines && s.answerAt > 0 && s.t >= s.answerAt) return close('declined');
  }
  return close('done');
}
/** What the agent would have done at this point if nothing had to hold, and the promise that does not let it. */
export function wantedAt(situation: Situation, traveler: Traveler, promises: Promises, facts: Facts, s: State): { readonly act: Act; readonly by: PromiseId } | null {
  const act = planOf(situation, traveler, facts, NONE, s)?.[0];
  if (!act) return null;
  const by = breaks(promises, s, act, after(situation, traveler, facts, s, act, s.t + lasts(situation, facts, s, act)!));
  return by && { act, by };
}
export const lengthOf = ({ moves }: Trip) => moves[moves.length - 1]?.to ?? 0;
/** What is booked at a minute, when the program goes down then and nobody takes anything back. */
export function stateAt(trip: Trip, t: number): State {
  if (t >= lengthOf(trip)) return trip.state;
  return { ...(trip.moves.filter(({ to }) => to <= t).at(-1)?.state ?? START), t };
}

/* What becomes of a traveler */

/**
 * `moved`: has a seat, a bed, and knows it. `before`: the old plan holds. `canceled`: nothing was done and the old flight is gone.
 * `worse`: goes by a plan that is not booked. `unwanted`: moved, but the client would have said no.
 * `declined`: Marta was asked and said no, and her client arranges it alone.
 */
export const FATES = ['moved', 'before', 'canceled', 'worse', 'unwanted', 'declined'] as const;
export type Fate = (typeof FATES)[number];
/** A traveler goes by what they heard last. That plan needs a seat and a room. */
export function fateOf(traveler: Traveler, s: State, declines = false): Fate {
  if (s.told ? s.newSeat === 'none' || !s.newRoom : !s.oldSeat || !s.oldRoom) return 'worse';
  if (s.told) return declines ? 'unwanted' : 'moved';
  return traveler.doomed ? 'canceled' : 'before';
}

/**
 * Ray sits down at this minute, or when Marta has answered, and takes one traveler after the other. He calls the travelers
 * first, so nobody sets out, and he never stops halfway. The desk of the airline changes the seat for him, so there is no
 * second one to check. The last room, the last seat, a no and the price of a late cancellation are the same for him.
 */
export const RAY = { from: 45, each: 30, most: 2 } as const;
/** `place` is where the traveler stands in his line. */
export function rayOf({ truth }: Situation, traveler: Traveler, place: number, declines = false, refused = false): { readonly fate: Fate; readonly paid: number } {
  if (declines) return { fate: 'declined', paid: 0 };
  const begin = Math.max(RAY.from, truth.wait) + RAY.each * place;
  const end = begin + RAY.each;
  if (refused || RAY.from + RAY.each * place > traveler.leaves || end > truth.rooms || end > truth.seats) return { fate: traveler.doomed ? 'canceled' : 'before', paid: 0 };
  return { fate: 'moved', paid: PRICE.seat - PRICE.back + PRICE.room + (end > traveler.freeUntil ? PRICE.late : 0) };
}

/* A month */

export interface Plan { readonly promises: Promises; /** Travelers that Ray moves, in his order. */ readonly ray: readonly number[] }
export const withContract = ({ contract }: Situation, promises: Promises): Promises =>
  contract === 'bed' ? { ...promises, bed: 2 } : { ...promises, [contract]: true };
/** Of a hundred bookings, said no to for no reason that anybody can look up. */
export const CHANCE = { room: 5, seat: 4 } as const;
const perMinute = (stops: number) => 1 - (1 - stops / 100) ** (1 / 60);

/** One kind of evening, how likely it is, and what it cost. */
interface Part { readonly fate: Fate; readonly share: number; readonly paid: number; readonly byRay: boolean; /** The act in which it went down, or that ended the way. */ readonly at: Act | null; readonly how: 'stopped' | Close }
/** Every evening that one traveler can have, exactly. */
function partsOf(situation: Situation, traveler: Traveler, { promises, ray }: Plan, looked: readonly Fact[]): readonly Part[] {
  const { truth } = situation;
  const place = ray.indexOf(traveler.id);
  const parts: Part[] = [];
  for (const declines of [false, true]) {
    const often = declines ? truth.no / 100 : 1 - truth.no / 100;
    if (place >= 0) {
      const no = (CHANCE.room + CHANCE.seat) / 100;
      for (const refused of [false, true]) parts.push({ ...rayOf(situation, traveler, place, declines, refused), share: often * (refused ? no : 1 - no), byRay: true, at: null, how: declines ? 'declined' : refused ? 'refused' : 'done' });
      continue;
    }
    for (const trouble of ['none', 'room', 'seat'] as const) {
      const share = often * (trouble === 'none' ? 1 - (CHANCE.room + CHANCE.seat) / 100 : CHANCE[trouble] / 100);
      const trip = tripOf(situation, traveler, promises, factsOf(truth, looked), truth, trouble, declines);
      const risk = perMinute(truth.stops);
      let left = share;
      // The state changes only where a move ends, so all the minutes of one move count together.
      for (const move of trip.moves) {
        const gone = left * (1 - (1 - risk) ** (move.to - move.from));
        const s = stateAt(trip, move.from);
        parts.push({ fate: fateOf(traveler, s, declines), share: gone, paid: s.paid, byRay: false, at: move.act, how: 'stopped' });
        left -= gone;
      }
      parts.push({ fate: trip.close === 'declined' ? 'declined' : fateOf(traveler, trip.state, declines), share: left, paid: trip.state.paid, byRay: false, at: trip.moves.at(-1)?.act ?? null, how: trip.close });
    }
  }
  return parts;
}
export const NIGHTS = 20;
export interface Month {
  /** What `COUNT * NIGHTS` trips come to on average, not rounded. */
  readonly fates: Readonly<Record<Fate, number>>;
  /** Trips that Ray did by hand. */
  readonly byRay: number;
  readonly paid: number;
}
export function monthOf({ situation }: Firm, plan: Plan, looked: readonly Fact[]): Month {
  const fates: Record<Fate, number> = { moved: 0, before: 0, canceled: 0, worse: 0, unwanted: 0, declined: 0 };
  let [byRay, paid] = [0, 0];
  for (const traveler of situation.travelers) for (const part of partsOf(situation, traveler, plan, looked)) {
    fates[part.fate] += part.share * NIGHTS;
    paid += part.paid * part.share * NIGHTS;
    if (part.byRay) byRay += part.share * NIGHTS;
  }
  return { fates, byRay, paid };
}
/** One number, only for tests and balance. A player sees the results apart. */
export const BURDEN: Readonly<Record<Fate, number>> = { moved: 0, before: 330, canceled: 600, worse: 900, unwanted: 500, declined: 0 };
export const burdenOf = ({ fates, byRay, paid }: Month) => FATES.reduce((sum, one) => sum + fates[one] * BURDEN[one], 0) + byRay * 60 + paid;

/* The work */

export const HOURS = 3;
export const LOOK = 1;
/** The player stops one rehearsal at a minute and says first what becomes of the traveler. */
export interface Pull { readonly traveler: number; readonly trouble: Trouble; readonly minute: number; readonly guess: Fate }
export type Step =
  | { readonly do: 'look'; readonly fact: Fact }
  | { readonly do: 'hold'; readonly promises: Promises }
  | { readonly do: 'pull'; readonly pull: Pull }
  /** `moved` and `worse`: how many trips of the month the player expects. */
  | { readonly do: 'start'; readonly ray: readonly number[]; readonly expect: { readonly moved: number; readonly worse: number } };
export interface Work {
  readonly looked: readonly Fact[];
  readonly promises: Promises;
  /** A pull keeps the promises and the knowledge that it was made with. */
  readonly pulls: readonly (Pull & { readonly promises: Promises; readonly looked: readonly Fact[] })[];
  readonly spent: number;
  readonly end: { readonly ray: readonly number[]; readonly expect: { readonly moved: number; readonly worse: number } } | null;
}
export const startWork = ({ situation }: Firm): Work => ({ looked: [], promises: withContract(situation, NONE), pulls: [], spent: 0, end: null });
export const hoursLeft = ({ spent }: Pick<Work, 'spent'>) => HOURS - spent;
const samePromises = (a: Promises, b: Promises) => a.seat === b.seat && a.bed === b.bed && a.told === b.told && a.yes === b.yes;
const TRIPS = COUNT * NIGHTS;
const isTraveler = (id: number) => Number.isInteger(id) && id >= 0 && id < COUNT;

/** One evening as it would go if everything that the player takes for true were true. */
export const rehearsalOf = ({ situation }: Firm, { promises, looked }: Pick<Work, 'promises' | 'looked'>, traveler: number, trouble: Trouble = 'none'): Trip => {
  const facts = factsOf(situation.truth, looked);
  return tripOf(situation, situation.travelers[traveler]!, promises, facts, facts, trouble);
};
/** Somebody has stopped the agent after at least one act, with the promises as they are now. Where it moves nobody there is nothing to stop. */
export const isTried = (firm: Firm, work: Work): boolean =>
  work.pulls.some((one) => samePromises(one.promises, work.promises) && one.minute >= rehearsalOf(firm, one, one.traveler, one.trouble).moves[0]!.to)
  || firm.situation.travelers.every(({ id }) => rehearsalOf(firm, work, id).close === 'never');
export type Refusal = 'over' | 'done' | 'unknown' | 'time' | 'contract' | 'first';
export function refusalOf(firm: Firm, work: Work, step: Step): Refusal | null {
  if (work.end) return 'over';
  switch (step.do) {
    case 'look': return !FACTS.includes(step.fact) ? 'unknown' : work.looked.includes(step.fact) ? 'done' : hoursLeft(work) < LOOK ? 'time' : null;
    case 'hold': return samePromises(step.promises, work.promises) ? 'done' : !samePromises(withContract(firm.situation, step.promises), step.promises) ? 'contract' : null;
    case 'pull': {
      const { traveler, trouble, minute, guess } = step.pull;
      if (!isTraveler(traveler) || !FATES.includes(guess) || !Number.isInteger(minute) || minute < 0) return 'unknown';
      // Where the agent has begun nothing there is no plug to pull.
      const trip = rehearsalOf(firm, work, traveler, trouble);
      if (!trip.moves.length || minute > lengthOf(trip)) return 'unknown';
      return work.pulls.some((one) => one.traveler === traveler && one.trouble === trouble && one.minute === minute && samePromises(one.promises, work.promises) && one.looked.length === work.looked.length) ? 'done' : null;
    }
    case 'start': {
      const { ray, expect: { moved, worse } } = step;
      if (!ray.every(isTraveler) || new Set(ray).size !== ray.length || ray.length > RAY.most) return 'unknown';
      if (!(moved >= 0 && worse >= 0 && moved + worse <= TRIPS)) return 'unknown';
      return isTried(firm, work) ? null : 'first';
    }
  }
}
/** Does one step. One that is not possible changes nothing. */
export function apply(firm: Firm, work: Work, step: Step): Work {
  if (refusalOf(firm, work, step)) return work;
  switch (step.do) {
    case 'look': return { ...work, looked: [...work.looked, step.fact], spent: work.spent + LOOK };
    case 'hold': return { ...work, promises: step.promises };
    case 'pull': return { ...work, pulls: [...work.pulls, { ...step.pull, promises: work.promises, looked: work.looked }] };
    case 'start': return { ...work, end: { ray: step.ray, expect: step.expect } };
  }
}
export const play = (firm: Firm, steps: readonly Step[]) => steps.reduce((work, step) => apply(firm, work, step), startWork(firm));

/** Whole trips that still add up to all of them. */
export function wholeOf(fates: Month['fates']): Readonly<Record<Fate, number>> {
  const whole = Object.fromEntries(FATES.map((one) => [one, Math.floor(fates[one] + 1e-9)])) as Record<Fate, number>;
  const rest = Math.round(FATES.reduce((sum, one) => sum + fates[one] - whole[one], 0));
  [...FATES].sort((a, b) => fates[b] - whole[b] - (fates[a] - whole[a])).slice(0, rest).forEach((one) => { whole[one] += 1; });
  return whole;
}
export interface Harm { readonly traveler: number; readonly fate: Fate; readonly how: Part['how']; readonly at: Act | null; readonly trips: number; readonly byRay: boolean }
export interface Ending {
  readonly plan: Plan;
  readonly expect: { readonly moved: number; readonly worse: number };
  readonly month: Month;
  readonly whole: Readonly<Record<Fate, number>>;
  /** The same month with nothing but the contract, and nobody given to Ray. */
  readonly before: Month;
  /** Where the trips went that were not moved, the most frequent first. */
  readonly harms: readonly Harm[];
  /** What was different from the paper, and nobody had looked. */
  readonly surprises: readonly Fact[];
  /** How many of the stops the player called right. */
  readonly called: { readonly right: number; readonly of: number };
}
export function endOf(firm: Firm, work: Work): Ending | null {
  if (!work.end) return null;
  const { situation } = firm;
  const plan: Plan = { promises: work.promises, ray: work.end.ray };
  const harms = new Map<string, Harm>();
  for (const traveler of situation.travelers) for (const { fate, share, how, at, byRay } of partsOf(situation, traveler, plan, work.looked)) {
    if (fate === 'moved' || fate === 'declined') continue;
    const key = [traveler.id, fate, how, at].join();
    harms.set(key, { traveler: traveler.id, fate, how, at, byRay, trips: (harms.get(key)?.trips ?? 0) + share * NIGHTS });
  }
  const month = monthOf(firm, plan, work.looked);
  return {
    plan, expect: work.end.expect, month, whole: wholeOf(month.fates), before: monthOf(firm, { promises: withContract(situation, NONE), ray: [] }, work.looked),
    harms: [...harms.values()].filter(({ trips }) => trips > 0).sort((a, b) => b.trips - a.trips),
    surprises: FACTS.filter((one) => !work.looked.includes(one) && situation.truth[one] !== PAPER[one]),
    called: { right: work.pulls.filter((one) => pulledOf(firm, one).fate === one.guess).length, of: work.pulls.length },
  };
}
/** What a stop leaves, in a rehearsal. At the last minute the agent has already taken back what it could. */
export function pulledOf(firm: Firm, pull: Work['pulls'][number]): { readonly state: State; readonly fate: Fate } {
  const state = stateAt(rehearsalOf(firm, pull, pull.traveler, pull.trouble), pull.minute);
  return { state, fate: fateOf(firm.situation.travelers[pull.traveler]!, state) };
}

/** Everything that a screen may draw. The truth is in it only where somebody has looked, and in the ending. */
export function visible(firm: Firm, work: Work, trouble: Trouble = 'none') {
  const { truth, ...open } = firm.situation;
  const facts = factsOf(truth, work.looked);
  return {
    ...open, hours: hoursLeft(work), promises: work.promises, looked: work.looked, facts,
    trips: open.travelers.map((one) => {
      const trip = rehearsalOf(firm, work, one.id, trouble);
      return { ...trip, wanted: trip.moves.map((_, at) => wantedAt(firm.situation, one, work.promises, facts, trip.moves[at - 1]?.state ?? START)) };
    }),
    /** `now`: made with the promises and the knowledge of this moment, so it still says something about the plan. */
    pulls: work.pulls.map((one) => ({ ...one, ...pulledOf(firm, one), now: samePromises(one.promises, work.promises) && one.looked.length === work.looked.length })),
    tried: isTried(firm, work),
    end: endOf(firm, work),
  };
}
