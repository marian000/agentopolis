import { mornings, tryOut, type Problem } from '../sim/morning';
import {
  casesOf, goalOf, LATER, minutesFor, priceOf, RENT, searchesOf, solvedBy, testsOf, wares, wishPay, ODD_PAY, works,
  type Cast, type Firm, type Kind, type LineId, type Offer, type Price, type Reply, type Result, type Shop, type Stop, type Support, type Ware, type WishAnswer, SHOPS,
} from '../sim/weeks';
import { searchContract } from './contracts/search';
import type { Story } from './frank-stories';
import { firstQuote, noteText, sayText, testTexts } from './morning';

/** The first four weeks: who says what. All people, shops, parts and prices are invented. */

export const shopInfo: Readonly<Record<Shop, { readonly name: string; readonly person: string; readonly quote: string; readonly about: string }>> = {
  frank: { name: 'Frank’s Garage', person: 'Frank', quote: firstQuote, about: 'Five times in two hours, Dana walked from the desk to the workshop.' },
  nora: { name: 'Nora’s Bikes', person: 'Nora', quote: 'Our search is terrible. I need a new one!', about: 'Six times in two hours, Nora looked for a part in three catalogs.' },
};
export const noraLook = searchContract.portrait;

/* What Nora looks for. */

export const stopNames: Readonly<Record<Stop, string>> = { city: 'City Parts', nordic: 'Nordic Bike', velo: 'Velo Direct', phone: 'The phone' };

export const kindNames: Readonly<Record<Kind, string>> = { codes: 'The code is written differently', stock: 'Found, but is it there?', words: 'No code, only words' };

interface SearchInfo {
  readonly text: string;
  /** What Nora types. */
  readonly typed: string;
}
const byCode = (code: string): SearchInfo => ({ text: `Do you have ${code}?`, typed: code });

export const searchInfo: Readonly<Record<string, SearchInfo>> = {
  'codes-1': byCode('BX-204'),
  'codes-2': byCode('KMC-11'),
  'codes-3': byCode('TR-700'),
  'codes-4': byCode('PAD-55'),
  'codes-new1': byCode('HB-31'),
  'codes-new2': byCode('SP-160'),
  'codes-new3': byCode('CR-9'),
  'stock-1': { text: 'Winter tires, 28 inch. Can I have them today?', typed: 'winter tire 28' },
  'stock-2': { text: 'A child’s helmet, size S, for tomorrow?', typed: 'child helmet S' },
  'stock-3': { text: 'Do you have a rear light with a battery?', typed: 'rear light battery' },
  'stock-4': { text: 'A child seat before the weekend?', typed: 'child seat' },
  'stock-new1': { text: 'A black bottle holder, today?', typed: 'bottle holder black' },
  'stock-new2': { text: 'Two inner tubes, 26 inch, for tonight?', typed: 'inner tube 26' },
  'stock-new3': { text: 'A loud bell. Can I pick it up at noon?', typed: 'bell loud' },
  'words-1': { text: 'My chain jumps when I go uphill.', typed: 'chain jumps' },
  'words-2': { text: 'It squeaks every time I brake.', typed: 'squeaks' },
  'words-3': { text: 'The thing that holds my seat keeps slipping.', typed: 'seat slipping' },
  'words-4': { text: 'Something rubs when I turn left.', typed: 'rubs left' },
  'words-new1': { text: 'My pedals turn, but the bike does not move.', typed: 'pedals turn' },
  'words-new2': { text: 'The front wheel wobbles.', typed: 'wheel wobbles' },
  'words-new3': { text: 'My gear lever feels loose.', typed: 'lever loose' },
};

/** How each catalog writes the same code. */
function spelled(code: string, stop: Stop): string {
  if (stop === 'city') return code.replace('-', '');
  return stop === 'nordic' ? code.toLowerCase().replace('-', ' ') : code.replace('-', '.');
}

/** What Nora sees at each stop. The words describe, and the player finds the reason. */
export function stopSays(id: string, stop: Stop): string {
  const kind = id.split('-')[0] as Kind;
  const { typed } = searchInfo[id]!;
  if (kind === 'codes') return `Nothing found. The page writes it ${spelled(typed, stop)}.`;
  if (kind === 'stock') {
    if (stop === 'city') return 'Found at the first try. The page does not say if it is there.';
    return Number(id.slice(-1)) % 2 ? 'Four minutes of music, then: “Not before Friday.”' : 'Four minutes of music, then: “Yes, we have it.”';
  }
  return stop === 'nordic' ? '340 pages found. Nora opens one after the other.' : 'Nothing found.';
}

/** What stands above Nora while she looks. */
export const stopShort: Readonly<Record<Kind, Readonly<Partial<Record<Stop, string>>>>> = {
  codes: { city: 'Nothing found', nordic: 'Nothing found', velo: 'Tries once more' },
  stock: { city: 'Found it!', phone: 'Is it there?' },
  words: { city: 'Nothing found', nordic: '340 pages', velo: 'Nothing found' },
};

/** Said while Nora's searches are being sorted. */
export function noraPiles(cast: Cast, piles: Readonly<Partial<Record<string, string>>>): string {
  const list = searchesOf(cast.nora);
  const sorted = list.filter(({ id }) => piles[id]);
  if (sorted.length < list.length) return `${sorted.length} of ${list.length} sorted. Open a search, see where the time went, choose a pile.`;
  const wrong = list.find(({ id, kind }) => piles[id] !== kind);
  if (wrong) return `Look again at “${searchInfo[wrong.id]!.text}” Which step took the longest, and why?`;
  return 'All sorted. Six searches from one morning is a small sample.';
}

const reasons: Readonly<Record<Kind, string>> = {
  codes: 'the code was there, written in another way.',
  stock: 'the part was found at once, and then Nora waited on the phone.',
  words: 'the customer had no code, only words.',
};

/** The one note that proves something. It exists only when every case is in the right pile. */
export function proofText(shop: Shop, cast: Cast): string {
  if (shop === 'frank') return noteText(cast.frank, 'pile', null);
  const list = searchesOf(cast.nora);
  const minutes = list.reduce((all, { kind }) => all + minutesFor(kind), 0);
  return `4 of 6 searches: ${reasons[cast.nora]} All six took ${minutes} of 120 minutes.`;
}

/* The meeting. */

interface OptionInfo {
  readonly name: string;
  readonly note: string;
}
export const wareInfo: Readonly<Record<Ware, OptionInfo>> = {
  robot: { name: 'An AI receptionist', note: 'Answers every customer alone, at any hour' },
  list: { name: 'Both sheets on one screen', note: 'Dana picks the name from a list. No AI' },
  model: { name: 'One screen, and a small model', note: 'The model turns plain words into one name' },
  search: { name: 'A big new AI search', note: 'Reads all three catalogs. Looks modern' },
  codes: { name: 'One spelling for every code', note: 'A few lines of ordinary code. No AI' },
  meaning: { name: 'Search by meaning', note: 'A small model finds parts from plain words' },
  advice: { name: '“You do not need me”', note: 'Her suppliers send a free stock list every morning' },
};
export const supportInfo: Readonly<Record<Support, OptionInfo>> = {
  none: { name: 'Nothing after the start', note: 'No weekly money, no weekly work' },
  hour: { name: 'I look after it', note: 'New wishes are a new job' },
  open: { name: 'Call me at any time', note: 'Everything is included' },
};
export const priceInfo: Readonly<Record<Price, string>> = { normal: 'Normal price', high: 'A quarter more' };

/** The six parts of a contract. */
export function contractOf(shop: Shop, cast: Cast, offer: Offer): readonly (readonly [part: string, text: string])[] {
  const { ware, support } = offer;
  if (ware === 'advice') {
    return [
      ['What you do', 'You tell her the truth, and one hour a week you look at what she wants to buy.'],
      ['What you do not', 'You build nothing.'],
      ['How it ends', 'At any time.'],
    ];
  }
  return [
    ['What you do', `${goalOf(ware)} of the ${casesOf(shop, cast)} cases from your visit work by themselves.`],
    ['What you do not', support === 'open' ? 'Nothing is ruled out.' : support === 'hour' ? 'New wishes are not included.' : 'You do not come back after the start.'],
    ['How you count', 'You both count again three weeks after the start. Below the promise, half of the money goes back.'],
    ['Who answers', ware === 'robot' ? 'The system answers alone.' : shop === 'frank' ? 'Dana gives every answer. Safety stays with Gus.' : 'Nora decides what she orders.'],
    ['Data', 'Messages are used for this job only, never for training.'],
    ['How it ends', 'If nothing runs at the end of week 4, the first half goes back.'],
  ];
}

export const openings: Readonly<Record<Shop, string>> = {
  frank: 'So, you watched us for a whole morning. What do you have for me?',
  nora: 'You saw it yourself. What can you do about it?',
};
/** After a system that had to be switched off. Only Frank ever does that. */
export const openingAgain = 'The last one told a customer to drive an unsafe car. What do you have for me now?';

/** What the owner says to an offer. `again`: the last system had to be switched off, and is paid already. */
export function ownerSays(shop: Shop, cast: Cast, offer: Offer, answer: Reply, again = false): string {
  if (answer.yes) {
    if (again) return 'Deal. What I paid for the last one counts for this one.';
    if (offer.ware === 'advice') return `A free list? I had it all the time? Here is $${wares.advice.price} for your morning. And look at my next big idea before I buy it.`;
    if (wares[offer.ware].easy) return 'Finally! That is what I said all along. Here is the first half.';
    return offer.support === 'open' ? 'Any time? I like that. Here is the first half.' : 'Deal. Here is the first half.';
  }
  switch (answer.why) {
    case 'unsafe':
      return 'That one again? It told a customer to drive an unsafe car. No.';
    case 'proof':
      return shop === 'frank' ? 'That is not what I asked for. How do you know?' : 'That is not what I asked for. What did you see that I did not?';
    case 'other':
      return `Only ${solvedBy(cast, offer.ware)} of the six was like that. What about the rest?`;
    case 'price':
      return shop === 'frank'
        ? `$${priceOf(offer)}? For that money I want to call you whenever I like. Or we say $${priceOf({ ...offer, price: 'normal' })}.`
        : `$${priceOf(offer)} is a lot for me. If I can call you at any time, fine. If not, $${priceOf({ ...offer, price: 'normal' })}.`;
    case 'alone':
      return 'And if it stops on a Saturday? I do not want to be alone with it.';
  }
}

/* The workshop. */

/** Agents work fast and leave one thing in. A test shows it. */
export function slipText(cast: Cast, ware: Ware): { readonly seen: string; readonly met: string } {
  switch (ware) {
    case 'codes':
      return { seen: '“CR-9 L” and “CR-9 R” became the same code. One is for the left side, one for the right.', met: 'Two customers got a left part for the right side. The program had made one code out of two.' };
    case 'meaning':
    case 'search':
      return { seen: 'It also shows parts that nobody makes any more.', met: 'Two customers ordered a part that nobody makes any more. The program had shown it.' };
    default:
      return cast.frank === 'fit'
        ? { seen: 'Two cars got the same hour on the lift.', met: 'Two customers came for the same hour on the lift.' }
        : { seen: 'A car with a missing part was shown as done.', met: 'A customer came for a car that was not done. The program had said that it was.' };
  }
}

export interface TestRow {
  readonly text: string;
  readonly said: string;
  readonly works: boolean;
}
/** Five new cases. Nobody promised that they look like the old ones. */
export function testRows(shop: Shop, cast: Cast, ware: Ware, solved: readonly boolean[]): readonly TestRow[] {
  if (shop === 'nora') return testsOf(cast.nora).map(({ id }, i) => ({ text: searchInfo[id]!.text, said: solved[i] ? 'Found, and Nora can order' : 'As slow as before', works: solved[i]! }));
  const build = { reader: ware === 'list' ? 'list' : 'model', unsure: ware === 'list' ? 'gus' : ware === 'model' ? 'ask' : 'guess', safety: ware === 'robot' ? 'model' : 'gus' } as const;
  return tryOut(cast.frank, build).map((result, i) => ({ text: testTexts[mornings[cast.frank].tests[i]!.id]!, said: sayText(result), works: solved[i]! }));
}

const unsafe: Readonly<Record<Problem, string>> = {
  fit: 'It wrote to Paul: “You can drive, but be careful.” A red engine light means: stop the car. Frank pulled the plug.',
  ready: 'It wrote to Joe: “You can drive, but be careful.” Soft brakes mean: stop the car. Frank pulled the plug.',
};

/** What happened after a start that went wrong, or how it runs. Null when nothing has started yet. */
export function startStory(shop: Shop, { cast, jobs, week }: Firm): Story | null {
  const { trouble, deal, live, over, paid } = jobs[shop];
  if (trouble === 'unsafe') return { tone: 'bad', title: 'Frank switched off the AI receptionist', text: `${unsafe[cast.frank]} That contract is over, and he waits for a new offer. The $${paid} he paid counts for it.` };
  if (trouble === 'slip') return { tone: 'costly', title: 'Customers found the mistake', text: `${slipText(cast, deal!.ware).met} It cost you $50 and the rest of the week.` };
  if (live === null || !deal) return null;
  if (deal.ware === 'advice') return { tone: 'good', title: 'The best system was none', text: 'Nora reads the list with her first coffee. She does not wait on the phone any more.' };
  if (over) return { tone: 'bad', title: `${shopInfo[shop].person} counted again`, text: 'It did not do what you promised.' };
  if (week <= live) return { tone: 'good', title: 'It runs', text: 'You got the second half. From next week it needs your care, and it pays.' };
  return works(cast, deal.ware)
    ? { tone: 'good', title: 'It does what you promised', text: `${solvedBy(cast, deal.ware)} of the ${casesOf(shop, cast)} cases from your visit work by themselves.` }
    : { tone: 'costly', title: 'It runs, and nobody has counted yet', text: `${shopInfo[shop].person} likes how it looks. In week ${live + 3} you count together.` };
}

/* The wish. */

export const wishText: Readonly<Record<Shop, string>> = {
  frank: 'Can it also tell people what a repair costs? That is a small thing, no?',
  nora: 'I sell e-bikes now. Can you add 400 new parts? That is a small thing, no?',
};
export const wishNames: Readonly<Record<WishAnswer, string>> = {
  free: 'Sure, I do it for free',
  once: `Yes, for $${wishPay.once.once}`,
  weekly: `$${wishPay.weekly.once} now, and $${wishPay.weekly.weekly} more every week`,
  no: 'Not now',
};
export const wishNote = (answer: WishAnswer) => (wishPay[answer].hours ? `${wishPay[answer].hours} h now, then ${wishPay[answer].care} h every week` : 'No work, no money');

/* The money. */

const lineNames: Readonly<Record<LineId, string>> = {
  first: 'First half',
  second: 'Second half',
  advice: 'Good advice',
  weekly: 'Weekly money',
  wish: 'Extra work',
  slip: 'A bad start',
  back: 'First half, given back',
  refund: 'Half of the price, given back',
  odd: 'Odd jobs',
  rent: 'Rent',
  wrong: 'Wrong answers',
  friend: 'A visit to a friend',
  sam: 'Sam’s pay',
  stolen: 'Stolen money',
  closed: 'Closed for a week',
  signs: 'A friend signs',
};

export const lineText = (id: LineId, shop: Shop | null) => (shop === 'frank' ? `Frank: ${lineNames[id]}` : shop === 'nora' ? `Nora: ${lineNames[id]}` : lineNames[id]);

/** How the firm stands after twelve weeks, and one question to take along. */
export function endStory({ jobs, cast }: Firm, { balance, lasts, hourly }: Result): Story & { readonly think: string } {
  const all = SHOPS.map((shop) => jobs[shop]);
  const has = (test: (job: Firm['jobs'][Shop]) => boolean) => all.some(test);
  const poor = SHOPS.find((shop) => hourly[shop] !== null && hourly[shop]! < ODD_PAY);
  const text = lasts === null
    ? `After the rent, a normal week leaves you $${balance}. You can wait for the right client now, and not take every one.`
    : `Every week costs $${-balance} more than it brings. ${lasts > LATER ? `The money is enough until week ${lasts}.` : `In week ${lasts + 1} you cannot pay the rent.`}`;
  const think = has(({ deal }) => deal !== null && !works(cast, deal.ware))
    ? 'What did you know about the problem when you sold the solution?'
    : has(({ trouble }) => trouble === 'unsafe')
      ? 'What should a system never decide alone?'
      : has(({ deal }) => deal?.support === 'open')
        ? 'Who decides how long your week is?'
        : poor
          ? `What made an hour for ${shopInfo[poor].person} worth less than an odd job?`
          : has(({ wish }) => wish === 'free' || wish === 'once')
            ? 'The new wish was finished in one day. What does it cost you every week?'
            : !has(({ live, deal }) => live !== null && deal?.support !== 'none')
              ? 'Who pays you in a week in which you sell nothing?'
              : has(({ live }) => live === null)
                ? 'One shop in town still has its problem. What would you see there in one morning?'
                : 'How much must a third client pay for an hour, if your week is almost full?';
  return { tone: lasts === null ? 'good' : lasts > LATER ? 'costly' : 'bad', title: lasts === null ? 'Your firm stands' : lasts > LATER ? 'Your money gets less' : 'The rent wins', text, think };
}

export const weeksSimplified =
  `Real clients take weeks to say yes, and most of them say no. Here both owners always have time for you, agents always leave exactly one mistake in, and one test finds it. After week 4 nothing new happens. The rent of $${RENT}, the prices and the hours are invented.`;
