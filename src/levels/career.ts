import { createRandom } from '../sim/random';
import { ADAPT, BUILD, CHECK, EXTRA_COST, FIRST, GUARANTEE, LOOK, SUPPORT, TEACH, type Base, type Blame, type Fact, type Facts, type Job, type Keep, type Piece, type Refusal, type Scope, type SeenFirm, type Way } from '../sim/career';

/** All texts of the career. The rules are in `sim/career.ts`. Every paper is made from the facts, and none of them says the fact. */

export const moneyText = (money: number) => `${money < 0 ? '−' : ''}$${Math.abs(Math.round(money)).toLocaleString('en-US')}`;

/* The firms */

interface Trade {
  readonly name: string;
  readonly is: string;
  readonly asks: string;
  /** What one case is. */
  readonly one: string;
  readonly usual: readonly [string, string, string];
  readonly odd: readonly [string, string, string];
  /** What the register says, and what happened when it is behind. */
  readonly says: string;
  readonly but: string;
  /** The last mistake: one that was put right, and one that could not be. */
  readonly back: string;
  readonly final: string;
}
const trades: Readonly<Record<SeenFirm['kind'], readonly Trade[]>> = {
  read: [
    { name: 'Dental', is: 'A dental practice with four chairs', asks: '“We type insurance claims all evening. Can an AI do that?”', one: 'An insurance claim, typed in from a form', usual: ['Cleaning, one visit', 'Filling, one tooth', 'Checkup with an X-ray'], odd: ['Crown, split between two insurers', 'Work begun by another dentist', 'A claim in the name of a parent'], says: 'Insured', but: 'The insurance ended in spring', back: 'A claim went out with the wrong code. The insurer sent it back and the office sent it again.', final: 'A claim went out with the wrong code. It was refused, and a claim can be sent only once.' },
    { name: 'Freight', is: 'A small trucking company', asks: '“Delivery notes pile up on my desk. I want an AI that reads them.”', one: 'A delivery note, typed in from paper', usual: ['Two pallets, signed', 'One crate, signed', 'Six boxes, signed'], odd: ['Half of the load refused', 'Two notes for one truck', 'Signed for by the shop next door'], says: 'Delivered', but: 'Still at the depot', back: 'A wrong weight went into an invoice. The customer called and got a new one.', final: 'A wrong address went to the driver. The truck was four hours away when somebody saw it.' },
    { name: 'Produce', is: 'A fruit and vegetable wholesaler', asks: '“Every supplier sends another kind of invoice. An AI should type them in.”', one: 'A supplier’s invoice, typed in', usual: ['40 crates of apples', '12 sacks of onions', '25 crates of lettuce'], odd: ['Price agreed on the phone', 'Credit for spoiled peaches', 'One invoice for three weeks'], says: 'Received in full', but: 'Six crates were missing', back: 'An invoice was typed in twice. The bank payment had not left yet, so it was taken out.', final: 'An invoice was typed in twice and paid twice. The supplier has closed since.' },
    { name: 'Property', is: 'A company that looks after apartment buildings', asks: '“We drown in repair bills. Give us an AI for that.”', one: 'A repair bill, put on the right building', usual: ['Leaking tap, one visit', 'New lock, front door', 'Yearly boiler check'], odd: ['Damage shared by two owners', 'A repair under guarantee', 'A bill for a building sold in May'], says: 'Repaired', but: 'The plumber never came', back: 'A bill was put on the wrong building. It was moved the next morning.', final: 'A bill was put on the wrong building. The owners had already voted on the yearly accounts.' },
    { name: 'Labs', is: 'A laboratory that tests water and soil', asks: '“Our order forms are typed in by hand. Surely an AI can do it.”', one: 'An order form for a test', usual: ['Drinking water, standard', 'Garden soil, standard', 'Pool water, standard'], odd: ['Two samples in one bottle', 'A test that we stopped offering', 'A sample without a place'], says: 'Sample in the fridge', but: 'The sample was thrown away', back: 'The wrong test was started. There was enough water left to run the right one.', final: 'The wrong test was started. It used up the whole sample.' },
    { name: 'Metalworks', is: 'A workshop that cuts and bends steel', asks: '“Orders arrive as PDFs and we copy them line by line. AI, please.”', one: 'An order, copied from a PDF', usual: ['50 brackets, as before', '20 plates, 4 mm', '100 hooks, as before'], odd: ['A drawing with a note by hand', 'Sizes in inches and millimeters', '“Like last time, but stronger”'], says: 'In stock', but: 'The steel was used last week', back: 'An order had the wrong length. The office noticed before anything was cut.', final: 'An order had the wrong length. Two hundred pieces were cut before anybody noticed.' },
  ],
  answer: [
    { name: 'Veterinary', is: 'An animal clinic', asks: '“The phone never stops. Build us an AI that answers people.”', one: 'A question from an owner', usual: ['Can I come on Friday?', 'What does a vaccine cost?', 'Are you open on Saturday?'], odd: ['He ate something, is that bad?', 'My other vet says something else', 'Can you see a parrot?'], says: 'Free at 10:30', but: 'The doctor is in surgery then', back: 'Somebody got the wrong hour. The clinic wrote again before lunch.', final: 'Somebody was told to wait until Monday. The dog should have come in at once.' },
    { name: 'Rentals', is: 'A shop that rents out tools', asks: '“People ask the same things all day. An AI could answer them.”', one: 'A request to rent something', usual: ['A drill for the weekend', 'A ladder for two days', 'A floor sander tomorrow'], odd: ['Can you deliver to an island?', 'Three machines, one on another day', 'I broke it, what now?'], says: 'On the shelf', but: 'Rented until Tuesday', back: 'Somebody got the wrong price. The shop wrote again, and they paid the right one.', final: 'Somebody got the wrong price in writing. The shop had to rent it out for that.' },
    { name: 'Academy', is: 'An evening school for adults', asks: '“New students wait too long for an answer. We need a chatbot.”', one: 'A question about a course', usual: ['When does Spanish start?', 'What does the course cost?', 'Is there a class on Monday?'], odd: ['Can my employer pay half?', 'I missed four weeks, can I go on?', 'Do you accept my old certificate?'], says: '3 places left', but: 'The course is full', back: 'A student got the wrong room. A note on the door was enough.', final: 'A student was told that the exam was a week later. It is held once a year.' },
    { name: 'Heating', is: 'A company that repairs heating', asks: '“In winter we cannot keep up with messages. AI should answer them.”', one: 'A message about a repair', usual: ['The radiator is cold', 'When is my yearly check?', 'What does a visit cost?'], odd: ['It smells odd since you were here', 'The house has two owners', 'A boiler that nobody makes now'], says: 'Technician free on Tuesday', but: 'He is ill this week', back: 'A visit was booked for the wrong day. It was moved with one call.', final: 'Somebody was told to switch the boiler on again. The kitchen was flooded.' },
    { name: 'Travel', is: 'A travel agency', asks: '“Everybody wants to change something. Let an AI reply.”', one: 'A request to change a trip', usual: ['Can I add a suitcase?', 'What time is the flight?', 'A room with two beds, please'], odd: ['Two of us travel, one stays', 'My name changed since I booked', 'Can I pay with an old voucher?'], says: 'Room available', but: 'The hotel closed for repairs', back: 'The wrong date was put in. The hotel changed it for nothing.', final: 'The wrong date was put in. The tickets could be neither changed nor paid back.' },
    { name: 'Storage', is: 'A company that rents out storage rooms', asks: '“My people only write emails. An AI should do that.”', one: 'An email from a customer', usual: ['How much is a small room?', 'Can I come in at night?', 'I want to leave next month'], odd: ['My brother has the only key', 'Something is wet in there', 'The room is in my late aunt’s name'], says: 'Paid until June', but: 'Nobody has paid since March', back: 'Somebody got the wrong door code. They called and got the right one.', final: 'A room was marked as left. It was cleared before the customer came back.' },
  ],
};
const towns = ['Maple', 'Harbor', 'Granite', 'Willow', 'Summit', 'Prairie', 'Lakeside', 'Cedar', 'Beacon', 'Juniper', 'Copper', 'Meadow', 'Sterling', 'Birch', 'Canyon', 'Orchard', 'Pioneer', 'Raven', 'Clover', 'Sierra', 'Magnolia', 'Frontier', 'Aspen', 'Bayview', 'Hickory', 'Union', 'Falcon', 'Redstone', 'Valley', 'Heron', 'Bluff'] as const;
const askers = ['Carol', 'Wes', 'Joyce', 'Hank', 'Rita', 'Doug', 'Marlene', 'Curtis', 'Paige', 'Glenn', 'Tess', 'Warren', 'Opal'] as const;
const helpers = ['Erin', 'Boyd', 'Kayla', 'Milton', 'Jodie', 'Trent', 'Simone', 'Dale', 'Abby', 'Lyle', 'Nadine'] as const;
export const tradeOf = ({ kind, face }: Pick<SeenFirm, 'kind' | 'face'>) => trades[kind][face % trades[kind].length]!;
export const nameOf = (firm: Pick<SeenFirm, 'kind' | 'face' | 'id'>) => `${towns[(firm.id * 7 + firm.face) % towns.length]!} ${tradeOf(firm).name}`;
export const askerOf = ({ id }: Pick<SeenFirm, 'id'>) => askers[(id * 5) % askers.length]!;
export const helperOf = ({ id }: Pick<SeenFirm, 'id'>) => helpers[(id * 3) % helpers.length]!;

/* The papers */

export const factNames: Readonly<Record<Fact, readonly [name: string, note: string]>> = {
  waits: ['Follow five cases', 'When each came in, was begun and was done'],
  behind: ['Compare the register', 'What it says, and what really happened'],
  odd: ['Read a pile of cases', 'The last eight, in the words of the people'],
  final: ['Ask about the last mistake', 'What it was, and how it ended'],
  keeper: ['Look at a calendar', 'The week of the person who would look after it'],
};
export type Paper =
  | { readonly kind: 'waits'; readonly rows: readonly { readonly came: Moment; readonly begun: Moment; readonly done: Moment }[] }
  | { readonly kind: 'behind'; readonly rows: readonly { readonly number: string; readonly says: string; readonly was: string }[] }
  | { readonly kind: 'odd'; readonly rows: readonly string[] }
  | { readonly kind: 'final'; readonly text: string }
  | { readonly kind: 'keeper'; readonly rows: readonly { readonly day: string; readonly hours: number }[] };
export interface Moment { readonly day: string; readonly clock: string }
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;
const momentOf = (day: number, minute: number): Moment => ({ day: days[day]!, clock: `${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, '0')}` });
/** The paper that belongs to a fact. It shows what somebody would really see, and leaves the counting to the player. */
export function paperOf(firm: Pick<SeenFirm, 'id' | 'kind' | 'face'>, fact: Fact, value: Facts[Fact]): Paper {
  const random = createRandom(firm.id * 31 + 7);
  const from = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));
  const trade = tradeOf(firm);
  switch (fact) {
    case 'waits': return { kind: 'waits', rows: [0, 1, 2, 0, 1].map((day, i) => {
      const came = 8 * 60 + from(5, 170) + (i > 2 ? 200 : 0);
      const [start, begun] = value ? [day + 2, 8 * 60 + from(10, 420)] : [day, came + from(2, 9)];
      return { came: momentOf(day, came), begun: momentOf(start, begun), done: momentOf(start, begun + (value ? from(4, 9) : from(35, 70))) };
    }) };
    case 'behind': {
      const wrong = value ? [from(0, 3), from(4, 7)] : [];
      return { kind: 'behind', rows: Array.from({ length: 8 }, (_, i) => ({ number: String(1200 + (firm.id % 97) * 40 + i * 3), says: trade.says, was: wrong.includes(i) ? trade.but : 'The same' })) };
    }
    case 'odd': {
      const at = value ? [from(0, 1), from(2, 4), from(5, 7)] : firm.id % 3 ? [] : [from(0, 7)];
      const shift = from(0, 2);
      return { kind: 'odd', rows: Array.from({ length: 8 }, (_, i) => (at.includes(i) ? trade.odd[(at.indexOf(i) + shift) % 3]! : trade.usual[(i + shift) % 3]!)) };
    }
    case 'final': return { kind: 'final', text: value ? trade.final : trade.back };
    case 'keeper': return { kind: 'keeper', rows: days.map((day) => ({ day, hours: value ? from(4, 6) : from(8, 9) })) };
  }
}

/* What the player builds */

const scopeInfo: Readonly<Record<SeenFirm['kind'], Readonly<Record<Scope, readonly [name: string, note: string]>>>> = {
  read: {
    all: ['It types in everything', 'Every case, with nobody in between'],
    usual: ['Only the ordinary cases', 'The rest goes to a person'],
    draft: ['It fills in, a person approves', 'Nothing counts before somebody has read it'],
    flow: ['No program, another way of working', 'Work is begun when it comes in, not when somebody gets to it'],
  },
  answer: {
    all: ['It answers everything', 'Every case, with nobody in between'],
    usual: ['Only the ordinary cases', 'The rest goes to a person'],
    draft: ['It writes, a person sends', 'Nothing leaves before somebody has read it'],
    flow: ['No program, another way of working', 'Work is begun when it comes in, not when somebody gets to it'],
  },
};
export const scopeOf = (kind: SeenFirm['kind'], scope: Scope) => scopeInfo[kind][scope];
export const checkInfo: readonly [string, string] = ['Compare the register with the papers first', `${CHECK} h. Cases that do not agree go to a person`];
export const keepInfo: Readonly<Record<Keep, readonly [name: string, note: string]>> = {
  leave: ['You hand it over and leave', 'No more hours'],
  teach: ['You teach somebody there', `${TEACH} h now. They change it when something changes, if they have the time`],
  support: ['You look after it', `$${SUPPORT.fee} a month. ${SUPPORT.hours} h a month, and ${SUPPORT.piece} h or more for every program that you keep running`],
};
export const baseInfo: Readonly<Record<Exclude<Base, 'new'>, readonly [name: string, note: string]>> = {
  as: ['Use it as it is', `${BUILD.as} h to connect it`],
  change: ['Change it for this firm', `${BUILD.change} h, and it forgets the other ways`],
  both: ['Teach it this way too', `${BUILD.both} h, and it keeps the other ways`],
  copy: ['Work on a copy', `${BUILD.copy} h, and you have one more program`],
};
export const pieceName = ({ kind, id }: Pick<Piece, 'kind' | 'id'>) => (kind === 'read' ? `Reader ${id + 1}` : `Assistant ${id + 1}`);
/** How a firm’s program writes: what an empty field means, and which way round a date goes. */
export const wayText = (way: Way): readonly [empty: string, date: string] => [way & 1 ? 'Empty means “as in the line above”' : 'Empty means that nobody knows', way & 2 ? '05/04 is May 4' : '05/04 is April 5'];
export const scoreText = (reads: boolean | null) => (reads === null ? 'Nobody knows yet' : reads ? 'Reads it right' : 'Reads it wrong');
export const refusalText = (refusal: Refusal): string => ({
  gone: 'That is no longer possible.',
  done: 'You know that already.',
  hours: 'There are not enough hours left this month.',
  offer: 'Something is missing in the offer.',
  needless: 'That program already reads it.',
  used: 'A firm on it still writes that way.',
})[refusal];

/* What happened */

/** Why the system did not bring more. It says what decided it, never what to build. */
export function blameText(fact: Blame, scope: Scope): string {
  if (fact === 'way') return 'The program reads their records wrong. Their program writes in another way.';
  if (fact === 'waits') return scope === 'flow' ? 'Nothing waits there. People really are busy with the work itself.' : 'Cases wait there for days, and the work takes minutes. The program saved the minutes.';
  if (fact === 'behind') return 'The register is behind, so the program goes by things that are no longer true.';
  if (fact === 'odd') return scope === 'usual' ? 'Many cases are unusual, so much of the work stays with the people.' : 'Many cases are unusual, and the program treats them like the others.';
  if (fact === 'final') return 'A mistake there cannot be taken back, so every one is expensive.';
  return scope === 'draft' ? 'The person who should read everything has no time, and approves all of it.' : 'Nobody there has time for the cases that the program leaves.';
}
export const missedNames: Readonly<Record<Blame, string>> = {
  way: 'How their program writes',
  waits: 'Where the time goes', behind: 'Whether the register is right', odd: 'How many cases are unusual', final: 'What a mistake costs', keeper: 'Whether somebody has the time',
};
export const stateText = (job: Pick<Job, 'stands' | 'saved' | 'stopped' | 'keep' | 'busy'> & { readonly keeper: boolean | null }): string => {
  if (job.saved === null) return 'Starts when this month ends';
  if (!job.stands) return job.stopped === null ? 'Not in use' : 'Stopped';
  if (job.keep === 'support') return 'You look after it';
  if (job.keep === 'teach') return job.busy ? 'The person you taught has other work now' : job.keeper === false ? 'You taught somebody, but they have no time for it' : 'Somebody there looks after it';
  return 'Nobody looks after it';
};
export const guaranteeText = `In the first ${GUARANTEE} months a firm whose system stops gets back twice what its problem costs in a month, unless you mend it within a month.`;
export const priceText = `A firm pays ${Math.round(FIRST * 100)}% of its monthly loss when you begin, and twice the first month’s savings after it. If the system saves less than half of the loss, the first payment goes back, and one firm fewer writes next month.`;
export const hoursNote = `Hours above 160 are bought, for $${EXTRA_COST} each.`;
export const adaptNote = `${ADAPT} h, and 3 h for every firm on it`;
export const lookNote = `${LOOK} h`;
export const careerTerms: readonly (readonly [string, string])[] = [
  ['Regression', 'Something that worked and stops working because of a change made for somebody else. People find it by trying the old cases again.'],
  ['Technical debt', 'Work that you save today and pay for later, every month. A copy of a program is the usual example.'],
  ['Retainer', 'A fixed amount that a client pays every month, so that you are there when something happens.'],
  ['Integration', 'The part that connects your system with a program that the client already has. It breaks when that program changes.'],
  ['Handover', 'The moment when somebody else takes over the system. It is finished when they can change it without you.'],
];
