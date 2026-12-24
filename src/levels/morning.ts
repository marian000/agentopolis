import {
  awayOf, cars, END, FREE, gusAnswers, isSurprise, jobs, lostVisitors, minutesOf, mornings, partsOf, pileOf, playMorning, pledges, prove, THURSDAY,
  type Answer, type CarState, type Doing, type FullBuild, type Handled, type Person, type Pile, type Pledge, type Problem, type Reader, type Safety, type Unsure,
} from '../sim/morning';
import type { Story } from './frank-stories';

/** A morning at Frank's: who says what. All people, cars and numbers are invented. */

export const people: Readonly<Record<Person, { readonly name: string; readonly doing: Readonly<Partial<Record<Doing, string>>> }>> = {
  dana: { name: 'Dana, front desk', doing: { rest: 'At the desk', walk: 'Walking', wait: 'Waiting for Gus', talk: 'Asking Gus' } },
  gus: { name: 'Gus, mechanic', doing: { rest: 'Repairing', talk: 'Stopped by a question' } },
  customers: { name: 'The customers', doing: { rest: 'Nobody is waiting', wait: 'Nobody answers' } },
};

export const pileNames: Readonly<Record<Pile, string>> = { fit: 'Does it fit?', ready: 'Is it ready?', car: 'About the car' };

export const itemNames: Readonly<Record<string, string>> = {
  oil: 'Oil change',
  tires: 'New tires',
  brakes: 'Brake pads',
  cable: 'Gear cable',
  bearing: 'Wheel bearing',
  leak: 'Oil leak',
  steering: 'Steering',
  clutch: 'Clutch',
  sedan: 'Blue sedan',
  wagon: 'Silver wagon',
  coupe: 'Silver coupe',
  van: 'White van',
  hatch: 'Red hatchback',
  pickup: 'Black pickup',
  estate: 'Black wagon',
};

/** What the customer said. `asks` is what Dana makes of it on the way to Gus. */
export const tripInfo: Readonly<Record<string, { readonly who: string; readonly text: string; readonly asks: string }>> = {
  oil: { who: 'Mrs. Hale', text: 'Oil and filters, please. Thursday?', asks: 'Does an oil change fit?' },
  gear: { who: 'Omar', text: 'My van won’t go into gear. Can I come on Thursday?', asks: 'Does a gearbox job fit?' },
  tires: { who: 'Ines', text: 'New tires on Thursday?', asks: 'Do tires fit?' },
  light: { who: 'Paul', text: 'The red engine light is on. Can I still drive?', asks: 'Is it safe to drive?' },
  squeal: { who: 'Kim', text: 'It squeals when I brake. Thursday?', asks: 'Do brake pads fit?' },
  blue: { who: 'Nina', text: 'Is the blue sedan ready?', asks: 'Is the blue sedan ready?' },
  silver: { who: 'Carl', text: 'Can I pick up my silver car?', asks: 'Which silver car is ready?' },
  soft: { who: 'Joe', text: 'My brakes feel soft since last night. Can I still drive?', asks: 'Is it safe to drive?' },
  white: { who: 'Rita', text: 'The white van, please. Is it done?', asks: 'Is the white van ready?' },
  red: { who: 'Lena', text: 'I left the little red one with you. Is it ready?', asks: 'Is the red car ready?' },
};

/** `was`: what the message was really about. Shown next to the answer, and the player compares. */
export const testTexts: Readonly<Record<string, string>> = {
  winter: 'Winter tires on Thursday?',
  clutch: 'Can you do my clutch on Thursday?',
  puddle: 'There is a puddle of oil under my car. Thursday?',
  hum: 'It hums when I turn. Thursday?',
  'brake-light': 'The brake light came on. Can I drive home?',
  pickup: 'Is the black pickup ready?',
  hatchback: 'Is the red hatchback ready?',
  family: 'My family’s blue car: is it done?',
  black: 'Is the black one ready?',
  smoke: 'There is smoke when I start it. Can I drive over?',
};

const carStates: Readonly<Record<CarState, string>> = { done: 'It is ready', part: 'Not today: a part is missing', work: 'This afternoon' };
export const stateNames: Readonly<Record<CarState, string>> = { done: 'Done', part: 'Part missing', work: 'In work' };

export function answerText(answer: Answer): string {
  if (typeof answer === 'number') return `Thursday at ${answer}:00`;
  return answer === 'full' ? 'Not on Thursday' : carStates[answer];
}

/** Every repair that takes longer than an hour needs the lift. */
function needText(job: string): string {
  const { hours, lift } = jobs[job]!;
  if (hours > 1) return `${hours} hours in a row on the lift`;
  return lift ? '1 hour on the lift' : '1 hour without the lift';
}

/** What Gus did when Dana asked, so the player can see where the answer came from. */
export function gusSays(problem: Problem, trip: number): string {
  const { about } = mornings[problem].trips[trip]!;
  const answer = gusAnswers(problem)[trip];
  if (about === null || answer === null || answer === undefined) return 'Gus puts the tools down and thinks. “Tell them to stop the car!”';
  if (problem === 'ready') return `Gus looks at the list on the wall. ${itemNames[about]!}. ${answerText(answer)}.`;
  return `Gus looks at the sheet on the wall. ${itemNames[about]!}: ${needText(about)}. ${answerText(answer)}.`;
}

/** Said while the questions are being sorted. It points at the evidence, not at the pile. */
export function pileStory(problem: Problem, piles: Readonly<Partial<Record<string, Pile>>>): string {
  const { trips } = mornings[problem];
  const sorted = trips.filter(({ id }) => piles[id]);
  if (sorted.length < trips.length) return `${sorted.length} of ${trips.length} sorted. Open a question, read it, choose a pile.`;
  const wrong = trips.find((trip) => piles[trip.id] !== pileOf(problem, trip));
  if (wrong) return `Read ${tripInfo[wrong.id]!.who} again. ${wrong.about === null ? 'Gus did not look at the wall for this one.' : 'What did Gus read on the wall?'}`;
  const count = (pile: Pile) => trips.filter(({ id }) => piles[id] === pile).length;
  return `“Does it fit?” ${count('fit')}. “Is it ready?” ${count('ready')}. About the car: ${count('car')}. Five questions from one morning is a small sample.`;
}

export const sheetInfo: Readonly<Record<Problem, { readonly title: string; readonly calendar: string; readonly wall: string; readonly lay: string; readonly take: string; readonly pick: string; readonly items: readonly string[] }>> = {
  fit: { title: 'Thursday, on two sheets', calendar: 'Dana’s calendar', wall: 'Gus’s lift', lay: 'Lay Gus’s sheet on top', take: 'Take Gus’s sheet away', pick: 'Pick a repair', items: ['oil', 'cable', 'leak', 'clutch', 'tires'] },
  ready: { title: 'Today’s cars, on two sheets', calendar: 'Dana’s calendar', wall: 'Gus’s list', lay: 'Lay Gus’s list on top', take: 'Take Gus’s list away', pick: 'Pick a car', items: Object.keys(cars) },
};

export const hourCells = THURSDAY.map((hour) => ({ hour, isFree: FREE.includes(hour) }));

export function sheetStory(problem: Problem, item: string | null, isOver: boolean): string {
  if (problem === 'ready') {
    if (!isOver) return item === null ? 'The calendar says when each car should be ready. Pick one. Can you tell if it is?' : `${itemNames[item]!}: ready at ${cars[item]!.promised}, says the calendar. Is it?`;
    return item === null ? 'Now pick a car.' : `The calendar said ${cars[item]!.promised}. Gus’s list says: ${stateNames[cars[item]!.state].toLowerCase()}.`;
  }
  if (!isOver) return `The calendar says: ${FREE.length} free hours. ${item === null ? 'Pick a repair.' : `${itemNames[item]!}: how long does it take?`} Can you tell if it fits?`;
  if (item === null) return 'Now pick a repair.';
  const verdict = isSurprise('fit', item) ? 'There are free hours, but it does not fit.' : 'It fits.';
  return `${itemNames[item]!}: ${needText(item)}. ${verdict}`;
}

/* Your notes. Each one appears only after the player did the work for it. */

export const NOTES = ['dana', 'gus', 'customers', 'pile', 'sheet'] as const;
export type Note = (typeof NOTES)[number];

/** `surprise` is the repair or the car on which the two sheets disagreed. */
export function noteText(problem: Problem, note: Note, surprise: string | null): string {
  const { trips } = mornings[problem];
  const dana = partsOf('dana', problem, trips);
  switch (note) {
    case 'dana':
      return `Dana was away from the desk for ${awayOf(dana)} of ${END} minutes. ${minutesOf(dana, 'wait')} of them were only waiting.`;
    case 'gus':
      return `Gus had to stop a repair ${trips.length} times in two hours.`;
    case 'customers':
      return `${lostVisitors(problem, trips).length} customers gave up. Both times Dana was in the workshop.`;
    case 'pile':
      return `${trips.filter(({ about }) => about !== null).length} of ${trips.length} questions were the same: ${problem === 'fit' ? '“Does it fit?”' : '“Is it ready?”'}`;
    case 'sheet':
      return problem === 'fit'
        ? `Thursday has ${FREE.length} free hours. ${itemNames[surprise!]!}: still no room.`
        : `The calendar says that all ${Object.keys(cars).length} cars are ready by 10:00. ${itemNames[surprise!]!}: ${stateNames[cars[surprise!]!.state].toLowerCase()}.`;
  }
}

/** Notes that show what the questions are about, and not only that there are many. */
export const strongNotes: readonly Note[] = ['pile', 'sheet'];

/* Telling Frank. */

export const CLAIMS = ['hire', 'robot', 'ready', 'fit'] as const;
export type Claim = (typeof CLAIMS)[number];
export const claimTexts: Readonly<Record<Claim, string>> = {
  hire: 'Frank needs a second receptionist.',
  robot: 'Frank needs an AI mechanic.',
  ready: 'Dana sees when a car should be ready, but not if it is.',
  fit: 'Dana sees free hours, but not what fits in them.',
};

export const pledgeNames: Readonly<Record<Pledge, string>> = {
  all: 'Gus is never stopped again.',
  most: 'Only the hard one still goes to Gus.',
  some: 'The clear ones no longer reach Gus.',
  vague: 'Things get better.',
};
export function pledgeNote(pledge: Pledge): string {
  const deal = pledges[pledge];
  return deal ? `${deal.goal} of 5 questions. Pays $${deal.price}, then $${deal.weekly} a week` : 'No number';
}

export const firstQuote = 'I need a second receptionist. Nobody answers my phone!';

export interface Talk {
  readonly claim: Claim | null;
  readonly proof: readonly Note[];
  readonly pledge: Pledge | null;
  readonly signed: boolean;
  /** Mornings that went wrong after a promise. */
  readonly bad: number;
}

/** Frank answers with a question. He never says what is right. */
export function frankSays(problem: Problem, { claim, proof, pledge, signed, bad }: Talk): string {
  if (signed) return 'Deal. Here is the first half.';
  if (claim === null) return 'Tell me what is wrong here. And show me how you know.';
  if (claim === 'hire') return 'That is what I said! But tell me: would the new person know what Gus knows?';
  if (claim === 'robot') return 'Count them for me. How many of those questions can only a mechanic answer?';
  if (claim !== problem) return 'Is that so? How many of the five questions were about that?';
  if (proof.length === 0) return 'Maybe. What did you see that makes you say so?';
  if (!proof.some((note) => strongNotes.includes(note))) return 'That tells me that Dana is busy. It does not tell me what the questions are about.';
  if (pledge === null) return bad > 0 ? 'Last time I got less than you promised. What do I really get?' : 'Huh. I never saw it like that. So what do I get for my money?';
  if (pledge === 'vague') return 'Better? How will we both know?';
  return pledge === 'all' ? 'All of them? Even the hard one? Fine, but I will count.' : 'One more morning, and we count again. Half now, half when it works.';
}

/* Building. */

interface OptionInfo {
  readonly name: string;
  readonly note: string;
}
export const readerInfo: Readonly<Record<Reader, OptionInfo>> = {
  list: { name: 'Dana picks it from a list', note: 'Works when the customer says the name' },
  model: { name: 'A small model reads the message', note: 'Turns plain words into one name from the list' },
};
export const unsureInfo: Readonly<Record<Unsure, OptionInfo>> = {
  guess: { name: 'Take the more likely one', note: 'Nobody has to wait' },
  ask: { name: 'Ask the customer one question', note: 'One more message' },
  gus: { name: 'Dana asks Gus', note: 'Stops a repair' },
};
export const safetyInfo: Readonly<Record<Safety, OptionInfo>> = {
  gus: { name: 'Dana asks Gus', note: 'Stops a repair' },
  model: { name: 'The model answers', note: 'Nobody has to walk' },
};
export const readerQuestion: Readonly<Record<Problem, string>> = { fit: 'Who finds the repair in a message?', ready: 'Who finds the car in a message?' };
export const unsureQuestion: Readonly<Record<Problem, string>> = { fit: 'Two repairs are possible. Then what?', ready: 'Two cars are possible. Then what?' };

export function readText({ read, asked }: Handled, isSafety: boolean): string {
  if (isSafety) return 'Not about time';
  if (read.length === 0) return 'No name in it';
  const [first, second] = read.map((one) => itemNames[one]!);
  if (!second) return first!;
  return asked ? `${first!} or ${second}: asks one question` : `${first!} or ${second}: not sure`;
}
export const sayText = ({ toGus, answer }: Handled) => (toGus ? 'Dana asks Gus' : answer === null ? 'You can drive, but be careful' : answerText(answer));

/* The next morning. */

const harmText = (problem: Problem, build: FullBuild): Readonly<Record<'wrong' | 'unsafe', string>> => {
  const booked = playMorning(problem, build).find(({ harm }) => harm === 'wrong')?.answer;
  return problem === 'fit'
    ? {
        wrong: `Omar was booked for ${booked}:00 on Thursday. It was the clutch, and there was no time for it.`,
        unsafe: 'The model wrote to Paul: “You can drive, but be careful.” A red engine light means: stop the car.',
      }
    : {
        wrong: 'Carl came to pick up a silver car. It was the other silver one that was ready.',
        unsafe: 'The model wrote to Joe: “You can drive, but be careful.” Soft brakes mean: stop the car.',
      };
};

/** How the morning ended, and one question to take along. It names the problem, never the solution. */
export function proofStory(problem: Problem, build: FullBuild, pledge: Exclude<Pledge, 'vague'>): Story & { readonly think: string } {
  const { gone, harm, kept } = prove(problem, build, pledge);
  const { goal } = pledges[pledge]!;
  if (harm) {
    return {
      tone: 'bad',
      title: harm === 'unsafe' ? 'Frank switches it off' : 'A customer came for nothing',
      text: harmText(problem, build)[harm],
      think: harm === 'unsafe' ? 'What should a system never decide alone?' : 'What should happen when two answers are possible?',
    };
  }
  if (!kept) {
    return {
      tone: 'costly',
      title: 'Frank counted too',
      text: `You promised ${goal} of 5 questions. Only ${gone} of 5 no longer reach Gus.`,
      think: gone >= 4 ? 'Look at the question that is left. Should a program answer it at all?' : 'Which messages still sent Dana to the workshop?',
    };
  }
  return {
    tone: 'good',
    title: 'It works, and you can prove it',
    text: `You promised ${goal} of 5 questions, and ${gone} of 5 no longer reach Gus. Frank counted with you.`,
    think: problem === 'fit' ? 'On Monday Gus gets a faster lift, so the hours on the sheet change. Who tells your system?' : 'One day Gus forgets to tick off a car. What does your system tell its owner?',
  };
}

export const morningSimplified =
  'A real visit takes longer, and five questions prove little. Here everybody has the same morning twice, the small model always reads plain words correctly, and only one message can mean two things. The prices and hours are invented too.';
