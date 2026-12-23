import type { Cause, Fix, Guard, HotelMove, Incident, Night, QuarterReport, TeamMove, TestId } from '../sim/incident';
import { drawCause } from '../sim/incident';
import { capacityContract } from './contracts/capacity';
import type { Story } from './frank-stories';
import type { Place } from './place';

/** Harbor Hotel, live. All numbers and people are invented. */

export type NightId = 'yesterday' | 'fresh' | 'status' | 'tuesday';
export type ForecastId = 'busy' | 'moving';

export interface NightInfo extends Night {
  readonly title: string;
  readonly quote: string;
  /** What everybody knows when the phone rings. Clues, not proof. */
  readonly clues: readonly string[];
  /** The version that was still running at 11:35, if it was another one. */
  readonly earlier?: string;
}

export const nights: Readonly<Record<NightId, NightInfo>> = {
  yesterday: {
    title: 'Saturday, 12:00',
    quote: 'Guests say “I booked!” and I have nothing. Do I stop online bookings?',
    guests: 20,
    odds: { version: 0.2, model: 0.4, calendar: 0.4 },
    clues: ['Your version 8 went live yesterday morning. It worked all day.', 'The company behind the model reports no problems.', '20 bookings come in every quarter of an hour.'],
  },
  fresh: {
    title: 'Saturday, 12:00',
    quote: 'It was fine at lunch! Now guests say they booked, and I have nothing.',
    guests: 20,
    odds: { version: 0.8, model: 0.1, calendar: 0.1 },
    earlier: 'Version 7',
    clues: ['Your version 8 went live five minutes ago.', 'The first guest called four minutes ago.', '20 bookings come in every quarter of an hour.'],
  },
  status: {
    title: 'Saturday, 12:00',
    quote: 'Not one booking for twenty minutes, on a Saturday! What is going on?',
    guests: 20,
    odds: { version: 0.1, model: 0.8, calendar: 0.1 },
    clues: ['Your version 8 went live last week.', 'The company behind the model writes: “Some customers see slow answers.”', '20 bookings come in every quarter of an hour.'],
  },
  tuesday: {
    title: 'Tuesday, 12:00',
    quote: 'A guest says he booked, and I have nothing. It is quiet today, but still.',
    guests: 4,
    odds: { version: 0.2, model: 0.4, calendar: 0.4 },
    clues: ['Your version 8 went live yesterday morning. It worked all day.', 'The company behind the model reports no problems.', 'Only 4 bookings come in every quarter of an hour.'],
  },
};

export const forecasts: Readonly<Record<ForecastId, NightInfo>> = {
  busy: {
    title: 'Holiday Saturday, 12:00',
    quote: 'It is happening again. Tell me what to do with the guests!',
    guests: 20,
    odds: { version: 0.2, model: 0.7, calendar: 0.1 },
    clues: ['Next month is the holiday weekend. The company behind the model warns: “We expect to be very busy.”', 'Your version 9 goes live in the same week.', '20 bookings will come in every quarter of an hour.'],
  },
  moving: {
    title: 'Saturday, 12:00',
    quote: 'It is happening again. Tell me what to do with the guests!',
    guests: 20,
    odds: { version: 0.3, model: 0.1, calendar: 0.6 },
    clues: ['Next month the calendar company moves to a new system. It happens in one night.', 'Your version 9 goes live in the same week.', '20 bookings will come in every quarter of an hour.'],
  },
};

const order: readonly (readonly [NightId, ForecastId])[] = [
  ['yesterday', 'busy'],
  ['fresh', 'moving'],
  ['tuesday', 'moving'],
  ['status', 'busy'],
];

export interface Run {
  readonly night: NightInfo;
  readonly forecast: NightInfo;
  readonly first: Cause;
  readonly second: Cause;
}

/** Every new call is another situation, and the same number always gives the same one. */
export function runOf(run: number): Run {
  const [night, forecast] = order[run % order.length]!;
  return { night: nights[night], forecast: forecasts[forecast], first: drawCause(nights[night], 7919 * run + 1), second: drawCause(forecasts[forecast], 7919 * run + 55) };
}

export const incidentPlace: Place = {
  client: 'Harbor Hotel',
  portrait: capacityContract.portrait,
  buildings: [
    { name: 'Your program', look: 'booth', about: 'Your code. It takes the booking, asks the model, then writes into the calendar.' },
    { name: 'Model', look: 'large', about: 'Runs at another company. It turns “the first weekend in August” into two dates.' },
    { name: 'Calendar', look: 'store', about: 'The hotel’s list of rooms, from a third company. What is not in here did not happen.' },
    { name: 'Backup model', look: 'small', about: 'A second model. Nobody has connected it yet, so that takes half an hour.' },
  ],
  shop: { name: 'Harbor Hotel', about: 'Real people with suitcases stand here. Every lost booking costs the hotel money, and a wrong date costs more.' },
  office: { name: 'Front desk', about: 'Two people with a phone and a paper list. They manage 12 bookings in a quarter of an hour.' },
};

export const teamMoves: Readonly<Record<TeamMove, { readonly name: string; readonly note: string }>> = {
  look: { name: 'Compare two bookings', note: 'One that failed, one that worked' },
  rollback: { name: 'Go back to the old version', note: 'The version before this one' },
  backup: { name: 'Switch to the backup model', note: 'Connect it, then send bookings there' },
  repair: { name: 'Rewrite the calendar call', note: 'How dates are sent to the calendar' },
};

export const hotelMoves: Readonly<Record<HotelMove, { readonly name: string; readonly note: string }>> = {
  open: { name: 'Keep bookings open', note: 'Each failed one costs money' },
  desk: { name: 'Use the front desk', note: '30 credits for 12 guests, others online' },
  stop: { name: 'Stop bookings', note: '6 credits per guest sent away' },
};

export const tests: Readonly<Record<TestId, { readonly name: string; readonly booking: string; readonly day: string }>> = {
  failed: { name: 'Free test: the room that failed', booking: 'A room for nine, 5 August', day: '5 August' },
  easy: { name: 'Free test: a simple room', booking: 'A room for two, 25 August', day: '25 August' },
};

export interface Trace {
  readonly guests: string;
  readonly time: string;
  readonly version: string;
  readonly model: string;
  readonly calendar: string;
}

/** Two bookings next to each other. Nothing in here says what the cause is. */
export function traces(cause: Cause, version: string, earlier = version): readonly [failed: Trace, worked: Trace] {
  const failed = { guests: 'Nine, 5 August', time: '11:58', version, model: 'Took 2 seconds', calendar: 'Was never asked' };
  const worked = { guests: 'Two, 25 August', time: '11:59', version, model: 'Took 2 seconds', calendar: 'Wrote 25 August' };
  if (cause === 'model') return [{ ...failed, model: 'Silent for 40 seconds' }, { ...worked, time: '11:35', version: earlier }];
  if (cause === 'calendar') return [{ ...failed, calendar: 'Wrote 8 May' }, worked];
  return [failed, worked];
}

export const guards: Readonly<Record<Guard, { readonly name: string; readonly note: string }>> = {
  alarm: { name: 'Alarm', note: 'Rings at the first failure and shows two bookings' },
  slow: { name: 'New versions for 1 in 10', note: 'Before everybody gets them' },
  nightly: { name: 'A test booking every night', note: 'Reads the date back from the calendar' },
  switch: { name: 'Backup model, ready to go', note: 'Connected and tested, takes over by itself' },
};

const changes: Readonly<Record<Fix, string>> = { rollback: 'The old version is back', backup: 'Bookings go to the backup model', repair: 'The calendar call is rewritten' };

/** What can be seen after a quarter. With the doors closed, nobody knows. */
export function quarterStory(incident: Incident): Story {
  const last = incident.reports.at(-1)!;
  const before = incident.reports.at(-2)?.works ?? false;
  const title = last.move.team === 'look' ? 'Two bookings to compare' : incident.busy ? 'Still working on it' : incident.changed && (last.move.team !== null || last.undo > 0 || (last.works && !before)) ? changes[incident.changed] : 'Fifteen minutes later';
  const calls = callsIn(last, incident.cause);
  const seen = last.move.hotel === 'stop'
    ? 'Nobody can book online, so nobody can see whether it works.'
    : calls === 0 ? 'No new complaints from people who booked online.' : `${calls} more ${calls === 1 ? 'guest has' : 'guests have'} no room in the calendar.`;
  return { tone: calls > 0 ? 'bad' : last.move.hotel === 'open' ? 'good' : 'costly', title, text: `${seen} This quarter cost ${last.loss + last.undo} credits${last.undo ? `, ${last.undo} of them to take your change back` : ''}.` };
}

const share: Readonly<Record<Cause, number>> = { version: 0.3, model: 1, calendar: 0.5 };
export const callsIn = ({ move, guests, works }: QuarterReport, cause: Cause) =>
  works || move.hotel === 'stop' ? 0 : Math.round((move.hotel === 'desk' ? Math.max(0, guests - 12) : guests) * share[cause]);

export const causeStories: Readonly<Record<Cause, { readonly title: string; readonly text: string }>> = {
  version: { title: 'It was your new version', text: 'It could not count past eight guests, so big groups fell out before the calendar was asked.' },
  model: { title: 'It was the model', text: 'The other company had a bad hour. Your program waited, said “thank you” to the guest and gave up quietly.' },
  calendar: { title: 'It was the calendar', text: 'It started to read dates the American way, so 5/8 became 8 May. Days after the 12th still worked, because there is no 13th month.' },
};

export const smallStories: Readonly<Record<Cause, { readonly title: string; readonly text: string }>> = {
  version: { title: 'The phone did not ring', text: 'Version 9 broke for groups. Only one guest in ten had it, so you took it back over coffee.' },
  model: { title: 'The phone did not ring', text: 'The model stopped answering at noon. The backup took over by itself, and no guest noticed.' },
  calendar: { title: 'The phone did not ring', text: 'The test booking came back with the wrong day at three in the night. It was repaired before breakfast.' },
};

export const incidentQuestion = 'The system fails on a Saturday. What do you do in the first 15 minutes, and what do you tell the client?';
export const incidentSimplified = 'Real incidents have more than three possible causes, sometimes two at once, and finding one can take days. Here a change always works or fails cleanly, and the averages assume that you play every later quarter well.';
