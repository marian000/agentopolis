import { createRandom } from './random';

/**
 * A system fails while people use it. Four quarters of an hour, and in each one two decisions:
 * what the team does, and what the hotel does with its guests meanwhile.
 * Time moves only when the player decides. The cause comes from the seed.
 */

export const CAUSES = ['version', 'model', 'calendar'] as const;
export type Cause = (typeof CAUSES)[number];
export const FIXES = ['rollback', 'backup', 'repair'] as const;
export type Fix = (typeof FIXES)[number];
export type TeamMove = 'look' | Fix;
export const TEAM_MOVES: readonly TeamMove[] = ['look', ...FIXES];
export const HOTEL_MOVES = ['open', 'desk', 'stop'] as const;
export type HotelMove = (typeof HOTEL_MOVES)[number];

export type Odds = Readonly<Record<Cause, number>>;

export interface Night {
  /** Bookings in a quarter of an hour. */
  readonly guests: number;
  readonly odds: Odds;
}

export interface Move {
  /** Null while the team is still busy with the repair it started. */
  readonly team: TeamMove | null;
  readonly hotel: HotelMove;
}

/** Free tests. The first is the kind of booking that failed, the second one is an easy one. */
export type TestId = 'failed' | 'easy';

export const QUARTERS = 4;
export const UNDO = 40;
export const DESK = { cost: 30, guests: 12 } as const;
export const SENT_AWAY = 6;

/** Share of the bookings that fail, and what one of them costs the hotel. */
export const causes: Readonly<Record<Cause, { readonly fix: Fix; readonly share: number; readonly harm: number }>> = {
  version: { fix: 'rollback', share: 0.3, harm: 10 },
  model: { fix: 'backup', share: 1, harm: 10 },
  calendar: { fix: 'repair', share: 0.5, harm: 25 },
};

/** Quarters until a change works. Going back is quick, everything else has to be connected first. */
export const fixQuarters = (fix: Fix) => (fix === 'rollback' ? 1 : 2);

export function drawCause({ odds }: Night, seed: number): Cause {
  let left = createRandom(seed)();
  for (const cause of CAUSES) {
    left -= odds[cause];
    if (left < 0) return cause;
  }
  return 'calendar';
}

/** What one quarter costs. A closed door costs the same whether the system works or not. */
export function quarterLoss(guests: number, cause: Cause | null, hotel: HotelMove): number {
  if (hotel === 'stop') return guests * SENT_AWAY;
  const online = hotel === 'desk' ? Math.max(0, guests - DESK.guests) : guests;
  const failed = cause ? online * causes[cause].share * causes[cause].harm : 0;
  return failed + (hotel === 'desk' ? DESK.cost : 0);
}

export interface QuarterReport {
  readonly move: Move;
  readonly guests: number;
  /** What the guests cost, and what the team paid to take back a wrong change. */
  readonly loss: number;
  readonly undo: number;
  /** Did the system work in this quarter? */
  readonly works: boolean;
}

export interface Incident {
  readonly cause: Cause;
  readonly reports: readonly QuarterReport[];
  /** The team has compared a booking that failed with one that worked. */
  readonly seen: boolean;
  /** The last change that is finished. It can be tested. */
  readonly changed: Fix | null;
  /** A repair that needs one more quarter. */
  readonly busy: Fix | null;
  readonly works: boolean;
  readonly over: boolean;
  /** The player said it was over. */
  readonly called: boolean;
  readonly loss: number;
}

export const startIncident = (cause: Cause, alarm = false): Incident => ({
  cause, reports: [], seen: alarm, changed: null, busy: null, works: false, over: false, called: false, loss: 0,
});

export function playQuarter(incident: Incident, guests: number, move: Move): Incident {
  if (incident.over) return incident;
  const team = incident.busy ? null : move.team;
  const working = incident.busy ?? (team === 'look' ? null : team);
  const isDone = working !== null && (incident.busy !== null || fixQuarters(working) === 1);
  const isRight = working === causes[incident.cause].fix;
  const works = incident.works || (isDone && isRight);
  const undo = isDone && !isRight ? UNDO : 0;
  const loss = quarterLoss(guests, works ? null : incident.cause, move.hotel);
  const reports = [...incident.reports, { move: { team, hotel: move.hotel }, guests, loss, undo, works }];
  return {
    ...incident,
    reports,
    seen: incident.seen || team === 'look',
    changed: isDone ? working : incident.changed,
    busy: isDone ? null : working,
    works,
    over: reports.length === QUARTERS,
    loss: incident.loss + loss + undo,
  };
}

/** The player says it is over and the hotel opens again. If it is not, the rest of the hour is lost with the doors open. Nobody can say so in the middle of a repair. */
export function callIt(incident: Incident, guests: number): Incident {
  if (incident.over || incident.busy) return incident;
  let now = incident;
  while (now.reports.length < QUARTERS) now = playIdle(now, guests);
  return { ...now, over: true, called: true };
}

function playIdle(incident: Incident, guests: number): Incident {
  const loss = quarterLoss(guests, incident.works ? null : incident.cause, 'open');
  const reports = [...incident.reports, { move: { team: null, hotel: 'open' } as const, guests, loss, undo: 0, works: incident.works }];
  return { ...incident, reports, loss: incident.loss + loss };
}

/** Is the test booking in the calendar, on the right day? */
export const testPasses = ({ works, cause }: Incident, test: TestId) => works || (test === 'easy' && cause !== 'model');

/** The causes that are still possible, how likely each one is, and what would be going on. */
type Belief = readonly (readonly [odds: number, incident: Incident])[];

const oddsOf = (belief: Belief) => belief.reduce((sum, [odds]) => sum + odds, 0);

/**
 * Everything the player can tell apart at this point: the two bookings, both free tests, and how many guests
 * had no room while the door was open. Causes that look the same stay possible together.
 */
function seenBy(incident: Incident): string {
  const { cause, seen, changed, reports } = incident;
  const last = reports.at(-1);
  const calls = !last || last.move.hotel === 'stop' ? '' : last.works ? 'none' : cause;
  return [seen ? cause : '', changed ? testPasses(incident, 'failed') : '', changed ? testPasses(incident, 'easy') : '', calls].join('|');
}

function groups(belief: Belief): readonly Belief[] {
  const found = new Map<string, (readonly [number, Incident])[]>();
  for (const one of belief) {
    const key = seenBy(one[1]);
    found.set(key, [...(found.get(key) ?? []), one]);
  }
  return [...found.values()];
}

/** The least the rest of the hour can cost, times the odds of getting here. */
function playWell(belief: Belief, guests: number): number {
  const [, first] = belief[0]!;
  if (first.over || belief.every(([, { works }]) => works)) return 0;
  const teams = first.busy ? [null] : TEAM_MOVES;
  return Math.min(...HOTEL_MOVES.flatMap((hotel) => teams.map((team) => costOf(belief, guests, { team, hotel }))));
}

function costOf(belief: Belief, guests: number, move: Move): number {
  const next = belief.map(([odds, incident]) => [odds, playQuarter(incident, guests, move)] as const);
  const now = next.reduce((sum, [odds, { loss }], i) => sum + odds * (loss - belief[i]![1].loss), 0);
  return now + groups(next).reduce((sum, group) => sum + playWell(group, guests), 0);
}

const beliefOf = ({ odds }: Night, alarm = false): Belief => CAUSES.filter((cause) => odds[cause] > 0).map((cause) => [odds[cause], startIncident(cause, alarm)]);

/** What this first move costs on average with these clues, if everything after it is played well. */
export const averageLoss = (night: Night, move: Move) => costOf(beliefOf(night), night.guests, move);

export const firstMoves = (night: Night) =>
  TEAM_MOVES.flatMap((team) => HOTEL_MOVES.map((hotel) => ({ move: { team, hotel } as Move, cost: averageLoss(night, { team, hotel }) }))).sort((a, b) => a.cost - b.cost);

/** What can be done afterwards, so that the next time is smaller. */
export const GUARDS = ['alarm', 'slow', 'nightly', 'switch'] as const;
export type Guard = (typeof GUARDS)[number];
export const GUARD_HOURS = 2;
export const guardHours: Readonly<Record<Guard, number>> = { alarm: 1, slow: 1, nightly: 1, switch: 2 };
/** The cause that hardly hurts any more, and what it still costs. */
export const guardStops: Readonly<Partial<Record<Guard, Cause>>> = { slow: 'version', nightly: 'calendar', switch: 'model' };
export const SMALL_LOSS = 5;

export const guardHoursLeft = (guards: readonly Guard[]) => guards.reduce((left, guard) => left - guardHours[guard], GUARD_HOURS);
export const isStopped = (guards: readonly Guard[], cause: Cause) => guards.some((guard) => guardStops[guard] === cause);

/** What a night costs on average after these preparations, if it is played well. */
export function averageNight(night: Night, guards: readonly Guard[]): number {
  const belief = beliefOf(night, guards.includes('alarm'));
  const rings = belief.filter(([, { cause }]) => !isStopped(guards, cause));
  const small = (oddsOf(belief) - oddsOf(rings)) * SMALL_LOSS;
  return small + groups(rings).reduce((sum, group) => sum + playWell(group, night.guests), 0);
}
