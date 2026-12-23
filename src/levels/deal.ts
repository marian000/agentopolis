import { expectedRight, keepsPromise, KINDS, taken, type Director, type Kind, type Offer, type Question, type Reason } from '../sim/deal';
import type { PortraitInfo } from './contracts/contract';
import type { Story } from './frank-stories';
import type { Place } from './place';

/** Sky Travel wants everything. All numbers and people are invented. */

export interface DirectorInfo {
  readonly name: string;
  readonly role: string;
  readonly portrait: PortraitInfo;
  readonly quote: string;
  readonly hint: string;
  readonly answers: Readonly<Record<Question, string>>;
  readonly yes: string;
}

export const directors: Readonly<Record<Director, DirectorInfo>> = {
  storm: {
    name: 'Walter',
    role: 'Head of the phone team',
    portrait: { back: '#BFE3FF', shirt: '#17805A', skin: '#F0C29B', hair: '#8A8FA8', style: 'bald' },
    quote: 'Everything by Friday, and 98 of 100 right! My people are already working double shifts.',
    hint: 'He keeps looking at the sky.',
    answers: {
      why: '“There is a storm on Friday. Half of our flights will not leave.”',
      people: '“On a day like that? My team can take 20 of 100. Not one more.”',
      wrong: '“One of my people reads every new ticket before it goes out. A wrong one costs us five minutes.”',
      count: '“Good question. I say right, my boss says polite. We should agree on that first.”',
      model: '“No idea. Is there one that likes storms?”',
    },
    yes: '“Then we have a plan for Friday. Thank you for not promising me the moon.”',
  },
  board: {
    name: 'Denise',
    role: 'Director',
    portrait: { back: '#FFE08A', shirt: '#7B4FD1', skin: '#8D5A3B', hair: '#22150F', style: 'bun' },
    quote: 'Everything by Friday, and 98 of 100 right! I have already booked the big meeting room.',
    hint: 'There are twelve chairs in the room, and a cake is ordered.',
    answers: {
      why: '“The board visits on Friday. They want to see a passenger get a refund. The real start can come later.”',
      people: '“My team can take as many as you like. A person signs every refund anyway.”',
      wrong: '“Then our lawyers call me. They accept 2 in 100, and not one more.”',
      count: '“Right is when the passenger got what our rules say. Let us write that down together.”',
      model: '“The board will ask. Say something with a nice name.”',
    },
    yes: '“That is something I can show, and something I can sign.”',
  },
};

export const questions: Readonly<Record<Question, string>> = {
  why: 'Why Friday?',
  people: 'How many can your own team take?',
  wrong: 'What happens after a wrong answer?',
  count: 'Which answers count as right?',
  model: 'Which model would you like?',
};

export const kinds: Readonly<Record<Kind, { readonly name: string; readonly note: string }>> = {
  changes: { name: 'Flight changes', note: '70 of 100 requests' },
  bags: { name: 'Lost bags', note: '10 of 100 requests' },
  refunds: { name: 'Refunds', note: '20 of 100 requests' },
};

/** A refusal names the problem, never the way out. */
export const refusals: Readonly<Record<Reason, string>> = {
  core: '“Seventy of every hundred people want another flight. And you leave them to me?”',
  number: '“So how will I know whether it works? I cannot sign ‘we will see’.”',
  late: '“In two weeks the sun is shining. Nobody needs you then.”',
  left: '“That leaves 10 people in 100 whom nobody can help on Friday.”',
  lawyers: '“Five wrong ones in a hundred? My lawyers would never sign that.”',
  refund: '“Fine, but on Friday they will ask about refunds, and I have nothing to show.”',
  room: '“And on Friday? Twelve people sit in this room and look at me.”',
  more: '“I like it. One more thing.”',
};

const list = (names: readonly string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);
export const kindList = (offer: Offer) => list(KINDS.filter((kind) => offer.kinds.includes(kind)).map((kind) => kinds[kind].name.toLowerCase()));

export function offerText(offer: Offer): string {
  const promise = offer.promise === null ? 'no number' : `${offer.promise} of 100 right`;
  const extras = [...(offer.demo ? ['a refund shown on Friday'] : []), ...(offer.count ? ['we first agree what counts as right'] : [])];
  return `${kindList(offer)}, ${promise}, ${offer.when === 'friday' ? 'on Friday' : 'in two weeks'}${extras.length ? `, ${list(extras)}` : ''}`;
}

/** 77 of 80 is hard to compare with 98 of 100. */
export const inHundred = (offer: Offer) => Math.floor((expectedRight(offer) / taken(offer)) * 1000) / 10;

export function dealStory(offer: Offer): Story {
  const right = `${expectedRight(offer)} of ${taken(offer)} answers were right.`;
  if (!keepsPromise(offer)) return { tone: 'bad', title: 'The promise was broken', text: `${right} That is ${inHundred(offer)} of 100, and you had promised ${offer.promise}. The system was good. The promise was not.` };
  if (!offer.count) return { tone: 'costly', title: 'Two people count, two results', text: `${right} That is what you say. They count differently, and nobody had written down the rules.` };
  return { tone: 'good', title: 'You kept your promise', text: `${right} You both count the same way, so there is nothing to fight about.` };
}

export const walkedStory: Story = { tone: 'plain', title: 'You said no', text: 'Another client takes your week. Saying no costs less than a promise you cannot keep.' };
export const overStory: Story = { tone: 'bad', title: 'The meeting is over', text: 'Two offers, two times no. They will ask somebody else.' };

const placeFor = (director: Director): Place => ({
  client: 'Sky Travel',
  portrait: directors[director].portrait,
  buildings: [
    { name: 'Your workshop', look: 'booth', about: 'Your agents write the code here. Until Friday there are 8 hours, in two weeks 16.' },
    { name: 'Model', look: 'large', about: 'Knows how people talk about flights. It does not know what you promised.' },
    { name: 'Flights', look: 'tower', about: 'The list of seats that are still free.' },
    { name: 'Rules', look: 'store', about: 'Who gets money back, and when. Full of exceptions, so refunds are the hardest.' },
  ],
  shop: { name: 'Sky Travel', about: 'A travel company. In 100 requests, 70 are flight changes, 20 refunds and 10 lost bags.' },
  office: { name: 'Phone team', about: 'Takes every request your system does not handle.' },
});

export const dealPlaces: Readonly<Record<Director, Place>> = { storm: placeFor('storm'), board: placeFor('board') };

export const dealQuestion = 'A client wants an agent by Friday. What do you ask before you build anything?';
export const dealSimplified = 'Real clients change their minds, and there are contracts, lawyers and more than two rounds. Here the forecast always comes true. In real life 80 old requests are few: 77 right today can be 90 of 100 next month. Test on more, or promise less.';
