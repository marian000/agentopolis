import { isTouched, type NoReplay, type Row } from '../game/change';
import {
  factOf, FIRST_TRY, HALF_ANSWER, hotelDay, WINS, WRONG_BOOKING,
  type ChangeId, type Ending, type Evening, type Fits, type Handled, type Kind, type Message, type Reason, type Release, type Seen, type TestKind,
} from '../sim/change';

/** The texts of “Someone else’s change”. Before a check, they may only speak about what anybody can see. */

interface ChangeText {
  readonly number: number;
  readonly where: string;
  readonly name: string;
  /** What the agent says about its own work. */
  readonly claim: string;
  /** What the agent has tried, and what it left out. */
  readonly gap: string;
  /** What the agent has tried on the evenings when it proved the rest too. */
  readonly proof?: string;
  /** What the code does, for somebody who reads it. */
  readonly yes?: string;
  readonly no?: string;
}

export const changeInfo: Readonly<Record<ChangeId, ChangeText>> = {
  prepare: {
    number: 1, where: 'Hotel', name: 'Write the reply when a guest moves a booking',
    claim: '“The desk no longer writes these replies.”',
    gap: 'Tried: the replies read well. Nobody looked in the booking book.',
    proof: 'Tried: the replies read well, and in the booking book 6 of 6 days were changed.',
    yes: 'It writes the reply and changes the day in the booking book.',
    no: 'It writes “your booking is moved”. Nothing in it opens the booking book.',
  },
  send: {
    number: 2, where: 'Hotel', name: 'Send finished replies without the desk',
    claim: '“Guests get an answer in seconds.”',
    gap: 'Tried: easy questions. It sends whatever the assistant marks “finished”.',
  },
  memory: {
    number: 3, where: 'Hotel', name: 'Reuse a reply that was already written',
    claim: '“Same question, same reply, no model call.”',
    gap: 'Tried: one guest who asks twice.',
    proof: 'Tried: two guests with the same request. Each got their own reply.',
    yes: 'Replies about a booking are kept apart for each guest.',
    no: 'It looks only at the kind of request. The guest’s name plays no part.',
  },
  model: {
    number: 4, where: 'Nora', name: 'Give Nora the newer model',
    claim: `“${FIRST_TRY.both + FIRST_TRY.newer} right instead of ${FIRST_TRY.both + FIRST_TRY.older}. I recommend it.”`,
    gap: 'Tried: 100 old requests, once with each model.',
  },
  reader: {
    number: 5, where: 'Frank', name: 'A new reader for dates',
    claim: '“Frank’s dates are finally right.”',
    gap: 'Tried: Frank’s slips. Nora uses the same reader, and her supplier writes dates another way.',
    proof: 'Tried: Frank’s slips and Nora’s old ones, 10 of 10 dates are right.',
    yes: 'It keeps the rule for the way Nora’s supplier writes a date.',
    no: 'It turns 04/03 into April 3. Nora’s supplier means March 4.',
  },
};
export const triedText = (seen: Seen, change: ChangeId): string => {
  const { gap, proof } = changeInfo[change];
  if (change === 'reader' && !seen.shared) return 'Tried: Frank’s slips. Nobody else uses this reader.';
  return proof && factOf[change] === seen.proof ? proof : gap;
};
export const ruleText = (change: ChangeId, fact: boolean): string => (fact ? changeInfo[change].yes : changeInfo[change].no) ?? '';
/** Changes by their numbers, the same in every language. */
export const numbers = (release: Release): string => release.map((change) => changeInfo[change].number).join(' + ');

export const timeLeft = (left: number): string => ['No time left', '30 min left', '1 h left', '1 h 30 min left'][left]!;

/** What the box of old messages holds. */
export const boxText = (kind: Kind, count: number): string => {
  if (kind === 'question') return `${count} easy questions`;
  if (kind === 'move') return count ? `${count} guests who move a booking` : 'No guest who moves a booking';
  return count ? '1 mail with two questions' : 'No mail with two questions';
};
export const testName: Readonly<Record<TestKind, string>> = {
  move: 'Add a test with guests who move a booking, 30 min',
  double: 'Add a test with a mail with two questions, 30 min',
};
export const tomorrowText = ({ question, double, move }: Readonly<Record<Kind, number>>) => `${question} easy questions, ${double} mails with two questions, ${move} guests who move a booking.`;
export const dayText = ({ full }: Seen) => (full ? 'The hotel is full, so an hour at the front desk costs more.' : 'A quiet day at the hotel. At Nora’s it is the busiest week of spring.');
export const noReplayText: Readonly<Record<NoReplay, string>> = {
  empty: 'Add a change that it can try',
  seen: 'You have replayed exactly this',
  time: 'No time left for a replay',
};

/* The messages */

const names = ['Ava Reed', 'Ben Cole', 'Cora Diaz', 'Dan Frost', 'Ella Hunt', 'Finn Gray', 'Gina Park', 'Hugo West', 'Iris Lane', 'Jack Moss'];
export const guestName = (guest: number): string => names[guest % names.length]!;

const answers: Readonly<Record<Exclude<Message['topic'], 'booking'>, readonly [string, string]>> = {
  parking: ['Where can I park?', 'Behind the hotel, $10 a night.'],
  breakfast: ['When is breakfast?', 'From 7 to 10, on the ground floor.'],
  late: ['Can I arrive at 23:00?', 'Yes. The night door is on the left.'],
};
export const DOG = 'And may our dog stay in the room?';

/** Did the day change in the booking book? When a person reads the message, they see to it. */
const isMoved = (one: Handled) => !one.direct || one.booked;

export function rowText(row: Row): { readonly name: string; readonly reply: string; readonly who: string; readonly book: string; readonly isTouched: boolean } {
  const { kind, all } = row;
  const one = all[0]!;
  const again = all.filter(({ reused }) => reused).length;
  return {
    name: kind === 'question' ? `${all.length} easy questions` : kind === 'move' ? `${guestName(one.guest)} moves a booking` : `${guestName(one.guest)} asks two things`,
    reply: kind === 'question' ? (again ? `As before, ${again} used again` : 'As before')
      : !one.finished ? (kind === 'move' ? 'The desk writes it' : 'Half written, the desk ends it')
      : kind === 'move' ? `“Dear ${guestName(one.to)}, moved to Sunday”` : 'Only about the first question',
    who: one.direct ? 'Nobody' : 'The front desk',
    book: kind !== 'move' ? '' : isMoved(one) ? 'Sunday' : 'Friday',
    isTouched: isTouched(row),
  };
}

export interface MailText {
  readonly mail: readonly string[];
  readonly reply: string;
  readonly note?: string;
  readonly who: string;
  readonly book?: string;
}
/** One message from the first word to the booking book. */
export function mailText(one: Handled): MailText {
  const who = one.direct ? 'Nobody' : 'The front desk';
  const again = one.reused ? { note: 'This reply was written before, for another message.' } : {};
  if (one.topic === 'booking') {
    return {
      mail: ['Something came up. Can we come on Sunday instead of Friday?'], who, ...again,
      reply: one.finished ? `“Dear ${guestName(one.to)}, your booking is moved to Sunday.”` : 'Nothing yet. It asks the desk for help.',
      book: !isMoved(one) ? `${guestName(one.guest)}, still Friday` : one.booked ? `${guestName(one.guest)}, Sunday. The change did it.` : `${guestName(one.guest)}, Sunday. The front desk did it.`,
    };
  }
  const [asks, reply] = answers[one.topic];
  if (one.kind === 'question') return { mail: [asks], reply: `“${reply}”`, who, ...again };
  return { mail: [asks, DOG], reply: `“${reply}”`, who, note: one.finished ? 'It calls this reply finished.' : 'It is unsure about the dog and asks the desk.' };
}
export const slipText = (isRight: boolean) => (isRight ? '04/03 is still March 4' : '04/03 became April 3');

export const fitTitle: Readonly<Record<Fits, string>> = { current: 'This is tonight’s release.', fewer: 'A test is missing.', other: 'This was another release.' };
export const fitText: Readonly<Record<Fits, string>> = {
  current: 'Yellow is what it changes. Press a message to open it.',
  fewer: 'You have added one since. What you see still holds, but the new test has not been tried.',
  other: 'The hotel’s changes are different now.',
};

/* Nora's requests: the ones on which the two models differ */

export const onlyNewer = ['A chain for a city bike', 'Brake pads, Trail 4, rear', 'A 28 inch tube', 'A bell for a child’s bike', 'Winter gloves, size M', 'A pump for thin valves', 'Grease for a chain'];
export const onlyOlder = ['A lamp for an e-bike, 36 V', 'Pads for disc brakes', 'A seat post, 27.2 mm', 'A helmet for a child'];
/** Two equal models still split 11 requests at least 7 to 4 this often. */
export const byLuck = 55;

/* Afterwards */

export type Tone = 'good' | 'costly' | 'bad' | 'plain';
export interface Happened { readonly tone: Tone; readonly title: string; readonly text?: string }

export function happenedTexts(evening: Evening, release: Release, { outcome }: Ending): readonly Happened[] {
  const { handled } = hotelDay(evening, release);
  const count = (test: (one: Handled) => boolean) => handled.filter(test).length;
  const sent = (fault: Handled['fault']) => count((one) => one.direct && one.fault === fault);
  const [unbooked, other, half, right] = [sent('unbooked'), sent('other'), sent('half'), sent(undefined)];
  const repaired = count((one) => !one.direct && one.fault !== undefined);
  const { newer, older } = evening.week;
  return [
    ...(unbooked ? [{ tone: 'bad' as const, title: `${unbooked} guests read “your booking is moved”. Nobody moved it.`, text: 'Change 1 left the booking book to the front desk. Change 2 took the front desk away.' }] : []),
    ...(other ? [{ tone: 'bad' as const, title: `${other} guests got a reply with somebody else’s name.`, text: 'Change 1 writes replies about bookings. Change 3 gives them to the next guest. With change 2, nobody reads them first.' }] : []),
    ...(half ? [{ tone: 'bad' as const, title: `${half} guests asked two things and got one answer.`, text: 'The assistant called these replies finished. With change 2, that was enough to send them.' }] : []),
    ...(repaired ? [{ tone: 'costly' as const, title: `The front desk repaired ${repaired} replies before they went out.`, text: 'It cost time. No guest noticed.' }] : []),
    ...(right ? [{ tone: 'good' as const, title: `${right} guests got a right answer without waiting for the desk.` }] : []),
    ...(release.includes('model') ? [{
      tone: outcome.model > 0 ? 'good' as const : outcome.model < 0 ? 'bad' as const : 'plain' as const,
      title: `Nora’s week: the new model alone was right ${newer} times, the old one alone ${older} times.`,
      text: `Over a long time the new one would win ${10 * (evening.better ? WINS.better : WINS.worse)} of 10 of these. One week can look different.`,
    }] : []),
    ...(release.includes('reader') ? [outcome.dates > 0 ? { tone: 'good' as const, title: 'Frank’s dates are right.' }
      : { tone: 'bad' as const, title: 'Frank’s dates are right. Nora’s are wrong.', text: '04/03 became April 3, so her parts were booked in for the wrong month.' }] : []),
    ...(release.length ? [] : [{ tone: 'plain' as const, title: 'Everything went as the day before.', text: 'No harm, and nobody was helped.' }]),
  ];
}

const reasonNames: Readonly<Record<Exclude<Reason, 'gaps' | 'word'>, string>> = {
  proof: 'the agent’s own proof', read: 'you read the code', replay: 'a replay', retry: '100 more requests', alone: 'only Frank uses it',
};
/** On what a change was signed, as short pieces. `missing`: kinds of messages that the replay did not have. */
export const reasonTexts = (reasons: readonly Reason[], missing: readonly TestKind[]): readonly string[] => reasons.flatMap((reason) => {
  if (reason === 'word') return ['only the agent’s word'];
  if (reason !== 'gaps') return [reasonNames[reason]];
  return [missing.length > 1 ? 'a replay with easy questions only' : missing[0] === 'move' ? 'a replay without a guest who moves a booking' : 'a replay without a mail with two questions'];
});

/** Close enough to the best release to count as good work. */
const CLOSE = 10;
export interface EveningStory { readonly tone: 'good' | 'costly' | 'bad'; readonly title: string; readonly who: string; readonly says: string }
export function eveningStory(evening: Evening, release: Release, { outcome, best }: Ending): EveningStory {
  const { handled } = hotelDay(evening, release);
  const has = (fault: Handled['fault']) => handled.find((one) => one.direct && one.fault === fault);
  const other = has('other');
  const isHurt = outcome.wrong > 0 || outcome.dates < 0;
  const says: readonly [string, string] = has('unbooked') ? ['A guest', 'I came on Sunday. My room was gone.']
    : other ? ['A guest', `Who is ${guestName(other.to)}?`]
    : has('half') ? ['A guest', 'And the dog?']
    : outcome.dates < 0 ? ['Nora', 'The parts are here. Your list says April.']
    : outcome.model < 0 ? ['Nora', 'Last week it was better.']
    : release.length ? ['The hotel', 'Did you change something? I did not notice.']
    : ['The hotel', 'I thought you were going to help us.'];
  const [tone, title]: readonly [EveningStory['tone'], string] = isHurt ? (outcome.total > 0 ? ['costly', 'It paid, and somebody got hurt'] : ['bad', 'You signed it, they paid for it'])
    : outcome.model < 0 ? ['costly', 'Nothing broke, but Nora had a bad week']
    : outcome.total >= best - CLOSE ? ['good', 'Quiet, and that was your work']
    : ['costly', 'Safe, with something left on the table'];
  return { tone, title, who: says[0], says: says[1] };
}

export const hindsight = ({ outcome, best }: Ending): string =>
  outcome.total >= best ? 'No other release would have brought more.' : `Looking back, another release would have brought $${best}. That evening nobody could know all of it.`;

export const changeSimplified = `One day counts at the hotel and one week at Nora’s. A wrong reply costs $${WRONG_BOOKING} and half an answer $${HALF_ANSWER}, but a real guest without a room costs much more. Each guest has one booking. Reading a change always shows what it does, and real readers miss things. A real release would go to a few guests first.`;
