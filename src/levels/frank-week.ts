import type { CustomerId, Customer, RuleId } from '../sim/desk';
import type { FixId, TestId } from '../sim/release';
import type { QuestionId, ToolId, Traffic } from '../sim/bill';

/** The three days at Frank's. All people, prices and numbers are invented. */

export const DAYS = [1, 2, 3] as const;
export type Day = (typeof DAYS)[number];

export const money = {
  start: 400,
  /** An hour the agent does not need goes to another client. */
  freeHour: 100,
  waiting: -10,
  sentAway: -25,
  frankCheck: -5,
} as const;

export interface DayInfo {
  readonly title: string;
  readonly quote: string;
  readonly hours: number;
  readonly concept: string;
  readonly learned: string;
}

export const dayInfo: Readonly<Record<Day, DayInfo>> = {
  1: {
    title: 'The spec',
    quote: 'Emily cancelled Tuesday. Now three bookings are gone!',
    hours: 4,
    concept: 'Acceptance criteria',
    learned: 'Each rule you gave can be checked with a yes or a no. Engineers call them acceptance criteria.',
  },
  2: {
    title: 'Review the change',
    quote: 'Two cars came for the same slot. Your agent said it was done!',
    hours: 6,
    concept: 'Code review',
    learned: 'The tests passed because the agent made a test easier. When code and its test change together, read the test first.',
  },
  3: {
    title: 'The bill',
    quote: 'The radio ad worked! But why is the bill ten times bigger?',
    hours: 4,
    concept: 'Cost control',
    learned: 'Look at what people really ask before you buy a cheaper model. Repeated questions and easy questions are two different savings.',
  },
};

/* Day 1 */

export const bookings = [
  { when: 'Tue 9:00', name: 'Emily' },
  { when: 'Tue 11:00', name: 'Mark' },
  { when: 'Tue 15:00', name: 'Mark' },
  { when: 'Wed 10:00', name: 'Rosa' },
  { when: 'Wed 12:00', name: 'Leo' },
  { when: 'Thu 9:00', name: 'Cab 7' },
] as const;

export const customers: Readonly<Record<CustomerId, Customer>> = {
  emily: { finds: [0, 1, 2], owns: [0], wants: 0, hasNumber: true, sharesCar: false, fleet: false, perDay: 16 },
  mark: { finds: [0, 1, 2], owns: [1, 2], wants: 1, hasNumber: false, sharesCar: false, fleet: false, perDay: 6 },
  rosa: { finds: [3, 4], owns: [3], wants: 3, hasNumber: false, sharesCar: true, fleet: false, perDay: 6 },
  sam: { finds: [5], owns: [], wants: 5, hasNumber: true, sharesCar: false, fleet: true, perDay: 12 },
};

export const customerInfo: Readonly<Record<CustomerId, { name: string; note: string }>> = {
  emily: { name: 'Emily', note: '“Cancel Tuesday, please.”' },
  mark: { name: 'Mark', note: 'Two bookings on Tuesday, lost his receipt' },
  rosa: { name: 'Rosa', note: 'Shares a car with Leo, no receipt' },
  sam: { name: 'Sam', note: 'Cancels for his taxi drivers' },
};

export const ruleInfo: Readonly<Record<RuleId, { text: string; hours: number }>> = {
  own: { text: 'Only the customer’s own bookings', hours: 1 },
  ask: { text: 'Ask which one if several match', hours: 1 },
  frank: { text: 'Send unclear cases to Frank', hours: 2 },
  car: { text: 'Cancel every booking for that car', hours: 1 },
  number: { text: 'Require the booking number', hours: 1 },
  confirm: { text: 'Always ask “Are you sure?”', hours: 1 },
  fleet: { text: 'Taxi firms may cancel for their drivers', hours: 2 },
};

/** New rehearsals on days 1 and 3. Watching an old one again is free. */
export const TESTS_PER_DAY = 3;

/* Day 2 */

export const REPLAY_HOURS = 1;
export const quietWeek = { lostReplies: 10, days: 5 } as const;
export const snowWeek = { lostReplies: 60, days: 5 } as const;

export const fixInfo: Readonly<Record<FixId, { name: string; note: string; hours: number }>> = {
  number: { name: 'One number per booking', note: 'Frank’s list refuses the same number twice', hours: 5 },
  look: { name: 'Look first, then retry', note: 'Unclear cases go to Frank, 5 credits each', hours: 3 },
  none: { name: 'Release it as it is', note: 'The agent says it is done', hours: 0 },
};

/** Where a line of code matters in the city. */
export type Place = 'assistant' | 'list' | 'garage' | 'office';

export interface CodeLine {
  readonly code: string;
  readonly means: string;
  readonly place: Place;
}

const book: CodeLine = { code: '  def book(name, slot):', means: 'The part of the program that makes a booking.', place: 'assistant' };
const oneMoreTry: CodeLine = {
  code: '+     for attempt in range(2):',
  means: 'New: if something goes wrong, try the booking a second time.',
  place: 'assistant',
};

export const fixCode: Readonly<Record<FixId, readonly CodeLine[]>> = {
  none: [
    book,
    oneMoreTry,
    { code: '+         try: return garage.save(name, slot)', means: 'Sends the booking to Frank’s list and waits for a “yes”.', place: 'list' },
    { code: '+         except Timeout: continue', means: 'No answer in time? Send it again. But maybe the first one did arrive.', place: 'garage' },
  ],
  number: [
    book,
    { code: '+     number = new_number()', means: 'One number for this booking. Both tries use the same one.', place: 'assistant' },
    oneMoreTry,
    { code: '+         try: return garage.save(number, name, slot)', means: 'The list knows the number already? Then it does not save the booking twice.', place: 'list' },
    { code: '+         except Timeout: continue', means: 'Sending it again is safe now.', place: 'garage' },
  ],
  look: [
    book,
    { code: '+     try: return garage.save(name, slot)', means: 'Sends the booking to Frank’s list and waits for a “yes”.', place: 'list' },
    { code: '+     except Timeout:', means: 'No answer in time. Do not send it again yet.', place: 'assistant' },
    { code: '+         if garage.find(name, slot): return "booked"', means: 'Looks in the list first. If the booking is there, nothing else to do.', place: 'list' },
    { code: '+         return ask_frank(name, slot)', means: 'Still not sure? Frank decides.', place: 'office' },
  ],
};

export const testCode: Readonly<Record<TestId, readonly CodeLine[]>> = {
  new: [
    { code: '  def test_retry():', means: 'A test. It plays the bad moment on purpose.', place: 'list' },
    { code: '      garage.lose_next_reply()', means: 'The list saves the booking, but its “yes” gets lost.', place: 'list' },
    { code: '-     assert count("Emily") == 1', means: 'Taken out: the old test wanted exactly one booking for Emily.', place: 'garage' },
    { code: '+     assert count("Emily") >= 1', means: 'Put in: the new test is happy with one booking or more.', place: 'garage' },
  ],
  old: [
    { code: '  def test_retry():', means: 'A test. It plays the bad moment on purpose.', place: 'list' },
    { code: '      garage.lose_next_reply()', means: 'The list saves the booking, but its “yes” gets lost.', place: 'list' },
    { code: '      assert count("Emily") == 1', means: 'The old test is back. It wants exactly one booking for Emily.', place: 'garage' },
  ],
};

/* Day 3 */

export const goal = { maxCost: 300, minRight: 98 } as const;
export const adDay: Traffic = { prices: 80, different: 4, changed: 1, askChanged: 10, hard: 20 };
/** Frank adds 20 winter services, so people ask many different things. */
export const snowDay: Traffic = { prices: 80, different: 24, changed: 6, askChanged: 20, hard: 20 };

export const toolInfo: Readonly<Record<ToolId, { name: string; note: string; hours: number }>> = {
  cache: { name: 'Cache', note: 'Keeps an answer and gives it again', hours: 2 },
  fresh: { name: 'Refresh at noon', note: 'Empties the cache when prices change', hours: 1 },
  router: { name: 'Router', note: 'Price questions go to the small model', hours: 3 },
  cap: { name: 'Spending limit', note: 'Stops everything at 300 credits', hours: 1 },
  night: { name: 'Overnight batch', note: 'Half the price, answers tomorrow', hours: 1 },
};

export const questionInfo: Readonly<Record<QuestionId, { name: string; note: string }>> = {
  first: { name: 'Oil change?', note: 'First person to ask today' },
  again: { name: 'Oil change?', note: 'Asked 19 times already' },
  noon: { name: 'Winter tires?', note: 'Just after the price change' },
  hard: { name: 'My car shakes', note: 'Nobody asked this before' },
};

export const simplified = [
  'All numbers are made up: hours, credits, how many people come and how patient they are.',
  'A real agent does not follow a list of rules this exactly. It can misread them or skip one.',
  'A real change touches many files, and real lost replies are harder to repeat.',
  'A real cache must also know who is asking, or one customer gets another customer’s answer.',
] as const;
