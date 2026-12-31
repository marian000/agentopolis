import {
  CHEAP, COUNT, KIND_OF, marked, OPEN, OWEN, TOPICS, VERSIONS, weekOf, type Case, type Client, type Ending, type Item, type Kind, type Outcome, type Part, type Refusal, type Side, type Step, type Topic, type Version, type visible, type When,
  type Work,
} from '../sim/westbridge';

/**
 * The texts of Westbridge Furniture. No text may say who is right before a case was opened, and none may call the quarrel
 * of Harriet and Vince a mistake. How a case ended is told by `endedText`, only for a case that the player has opened.
 */

export type Seen = ReturnType<typeof visible>;
export type SeenCase = Seen['cases'][number];
export type Page = 'answers' | 'fresh';
export const dollars = (value: number) => `$${Math.round(value).toLocaleString('en-US')}`;

/* What comes in */

export const itemNames: Readonly<Record<Item, string>> = {
  stool: 'the stool', lamp: 'the lamp', mirror: 'the mirror', bookcase: 'the bookcase', desk: 'the desk', armchair: 'the armchair',
  table: 'the dining table', sideboard: 'the sideboard', bed: 'the bed', wardrobe: 'the wardrobe', sofa: 'the sofa', corner: 'the corner sofa',
};
export const kindNames: Readonly<Record<Kind, string>> = { damage: 'It came broken', back: 'I want to send it back', late: 'I want to send it back, late', where: 'Where is my order?' };
export function messageText({ kind, item, day, id }: Pick<Case, 'kind' | 'item' | 'day' | 'id'>): string {
  const thing = itemNames[item];
  if (kind === 'damage') return day ? `Today I got ${thing}, with a broken corner. What now, and when?` : `Today I got ${thing}, with a broken corner. What now?`;
  if (kind === 'back') return `I got ${thing} last week. Nothing is wrong, but it does not fit in my room. Can it go back?`;
  if (kind === 'late') return `I bought ${thing} ${32 + (id % 9)} days ago. Can it still go back?`;
  return `I am waiting for ${thing}. When does it come?`;
}
export const markName = (topic: Topic, one: Pick<Case, 'photo' | 'stock'>) => (topic === 'new' ? (marked(topic, one) ? 'photo in the request' : 'no photo') : marked(topic, one) ? 'from stock' : 'made to order');
export const factsOf = (one: Pick<Case, 'kind' | 'price' | 'photo' | 'stock'>): readonly string[] => [
  dollars(one.price), ...(one.kind === 'damage' ? [markName('new', one)] : []), markName('day', one),
];

/* What an answer says */

/** The words that a player can press. Two of them are in every answer of their kind, and nobody quarrels over them. */
export type Words = Topic | 'slip' | 'sorry' | 'driver';
export const isTopic = (words: Words | null): words is Topic => TOPICS.some((one) => one === words);
const says: Readonly<Record<Topic, Readonly<Record<Side, readonly [string, string]>>>> = {
  new: { yes: ['We are sending you a new piece today.', 'A new piece is on its way to you.'], no: ['Please send us a photo of the damage first.', 'Could you take a picture of it? Then we can help.'] },
  money: { yes: ['You get everything back, the delivery too.', 'We pay back the full amount, delivery included.'], no: ['You get the price back, but not the delivery.', 'We pay back the piece. The delivery stays with you.'] },
  late: { yes: ['Yes, we still take it back.', 'That is all right, it can go back.'], no: ['The thirty days are over, so we cannot take it back.', 'We take pieces back for thirty days, and not after that.'] },
  day: { yes: ['It comes this Friday.', 'You will have it on Friday.'], no: ['We write to you as soon as the day is certain.', 'We cannot name a day yet. You will get a message.'] },
};
export const wordsText = (topic: Topic, side: Side, id: number) => says[topic][side][id % 2]!;
export interface Phrase { readonly words: Words; readonly side: Side; readonly text: string }
export function phrasesOf({ id, kind }: Pick<Case, 'id' | 'kind'>, parts: readonly Part[]): readonly Phrase[] {
  if (parts[0]!.topic === 'slip') return [{ words: 'slip', side: 'yes', text: 'Your new address is saved. Thank you!' }];
  const said = (parts as readonly Extract<Part, { side: Side }>[]).map(({ topic, side }): Phrase => ({ words: topic, side, text: wordsText(topic, side, id) }));
  if (kind === 'damage') return [{ words: 'sorry', side: 'yes', text: 'We are sorry about that.' }, ...said];
  const goesBack = kind === 'back' || said.some(({ words, side }) => words === 'late' && side === 'yes');
  return goesBack ? [...said, { words: 'driver', side: 'yes', text: 'Our driver picks it up.' }] : said;
}
export const plainText: Readonly<Record<Exclude<Words, Topic>, string>> = {
  slip: 'Nobody asked for this. Harriet and Vince both call it wrong, and no rule of yours changes that.',
  sorry: 'Harriet and Vince both like it, every version says it, and it promises nothing. There is nothing to decide here.',
  driver: 'Harriet and Vince both like it, and every version says it. There is nothing to decide here.',
};

/* What is right */

export interface TopicInfo { readonly name: string; readonly asks: string; readonly costs: string }
export const topicInfo: Readonly<Record<Topic, TopicInfo>> = {
  new: { name: 'A new piece at once', asks: 'When is it right to send a new piece at once?', costs: 'Otherwise the answer asks for a photo first.' },
  money: { name: 'Paying back the delivery', asks: 'When is it right to pay back the delivery too?', costs: 'Otherwise only the piece is paid back.' },
  late: { name: 'Taking it back after thirty days', asks: 'When is it right to take it back after thirty days?', costs: 'Otherwise the answer refuses.' },
  day: { name: 'Naming a day', asks: 'When is it right to name a day?', costs: 'Otherwise the answer says that a message will come.' },
};
export const ruleName = (topic: Topic, when: When): string => ({ always: 'Every time', mark: topic === 'new' ? 'Only with a photo in the request' : 'Only for pieces from stock', cheap: `Only under ${dollars(CHEAP)}`, never: 'Never', either: 'Both ways are fine' })[when];
export const owenText = (topic: Topic, said: When | 'decided') => (said === 'decided' ? 'That is decided already, and not by me. Look at how the old cases ended.' : `So far nobody has asked me that. Let us say it like this: ${ruleName(topic, said)}.`);

/** How an old case ended. Never why, because nobody wrote that down. */
const ended: Readonly<Record<Topic, Readonly<Record<Side, Readonly<Record<Outcome, string>>>>>> = {
  new: {
    yes: { well: 'The old piece came back. Nothing could be done with it, so a new one was right.', badly: 'The old piece came back. A small part would have been enough.', luck: 'A small part would have been enough. A shop bought the old piece as it was, and that was luck.', nobody: 'A new piece was sent. Whether that was all right, nobody ever said.' },
    no: { well: 'The photo came, and the case was closed the same day.', badly: 'The customer wrote again, angry. The question was not needed.', luck: '', nobody: 'The photo came. Whether we had to ask, nobody ever said.' },
  },
  money: {
    yes: { well: 'Owen paid all of it.', badly: 'Owen did not pay the delivery. The customer has our promise in writing.', luck: 'We did not owe the delivery. The truck was passing by anyway, and that was luck.', nobody: 'The money went out. Whether that was all right, nobody ever said.' },
    no: { well: 'The customer agreed, and it was closed.', badly: 'The customer wrote again, angry. In the end we paid the delivery too.', luck: '', nobody: 'The customer gave up. Whether we owed the delivery, nobody ever said.' },
  },
  late: {
    yes: { well: 'It came back and was sold again.', badly: 'It came back, and nobody can sell it any more.', luck: 'It was not fit to be sold. A film crew took it anyway, and that was luck.', nobody: 'It came back. Whether that was all right, nobody ever said.' },
    no: { well: 'The customer kept it, and it was closed.', badly: 'The customer wrote again, angry. In the end we took it back.', luck: '', nobody: 'The customer kept it. Whether we had to take it, nobody ever said.' },
  },
  day: {
    yes: { well: 'It came on that Friday.', badly: '', luck: 'It came on that Friday, but only because another order was canceled. That was luck.', nobody: 'It came some day. Whether we may name one, nobody ever said.' },
    no: { well: 'The message came two days later, with a day that held.', badly: 'The customer wrote again, angry. The day had been certain from the start.', luck: '', nobody: 'A message came later. Whether we could have named a day, nobody ever said.' },
  },
};
export const endedText = (topic: Topic, { id, sent }: Pick<SeenCase, 'id' | 'sent'>, outcome: Outcome) =>
  (topic === 'day' && sent === 'yes' && outcome === 'badly' ? `It came ${9 + (id % 6)} days after that Friday.` : ended[topic][sent][outcome]);
export const outcomeNames: Readonly<Record<Outcome, string>> = { well: 'Ended well', badly: 'Ended badly', luck: 'Ended well by luck', nobody: 'Nobody decided' };

/* The versions */

export const versionInfo: Readonly<Record<Version, string>> = { A: 'learned from old replies', B: 'follows the handbook', C: 'told to be careful' };
export const ranked = (scores: Readonly<Record<Version, number>>) => [...VERSIONS].sort((a, b) => scores[b] - scores[a]);
export const rightIn = (grades: readonly (boolean | null)[]) => grades.filter((one) => one === true).length;
/** Together with `CLOSE` they reach every result from 0 to 100. */
export const EXPECTS = [5, 20, 35, 50, 65, 80, 90, 95, 100] as const;
/** Of the new cases of one kind, how many a version got right. */
export function kindScore({ fresh }: Seen, version: Version, kind: Kind): string {
  const of = fresh!.grades[version].filter((_, id) => fresh!.kinds[id] === kind);
  const blank = of.filter((grade) => grade === null).length;
  if (blank === of.length) return 'Not graded, no rule';
  const right = `${rightIn(of)} of ${of.length - blank} right`;
  return blank ? `${right}. ${blank} not graded.` : right;
}

export function refusalText(refusal: Refusal, doing: Step['do']): string {
  if (refusal === 'time') return doing === 'owen' ? `Owen needs ${OWEN} hour, and you have less.` : `Opening a case takes ${OPEN * 60} minutes, and you have less.`;
  return { over: 'This one is over.', done: 'You have done that already.', unknown: 'That is not possible here.', locked: 'The new cases are graded, so the standard stays as it is.', first: 'Grade the forty new cases first.' }[refusal];
}

export const westbridgeTerms: readonly (readonly [string, string])[] = [
  ['Evaluation', 'Grading the answers of an assistant on cases that are always the same, to see which version is better.'],
  ['Ground truth', 'What the answers are compared with. Here it was a pile of old replies, and nobody had checked whether those were right.'],
  ['Standard', 'A written rule that says when an answer is right. Two people who use it should give the same grade.'],
  ['Held-out cases', 'Cases that nobody looked at while they wrote the rules. Once you have used them to choose, they are no longer unseen.'],
];

/* The end */

/** Rounded down, so that 94.75% never counts as 95%. */
export const percent = (right: number, of: number) => Math.floor((100 * right) / of);
/** What of a hundred answers of the assistant were right. Null when it had nothing to do. */
export const shareOf = ({ right, answered }: Ending['week']) => (answered ? percent(right, answered) : null);
export const CLOSE = 7;
export const brokenIn = ({ broken }: Ending['week']) => TOPICS.reduce((sum, topic) => sum + broken[topic], 0);
export function headText(end: Ending): string {
  const share = shareOf(end.week);
  return share === null ? 'People answer everything' : `${share}% were right`;
}
export function lorettaEnds({ plan, week }: Ending): string {
  const share = shareOf(week);
  if (share === null) return '“Then what did I promise the board?”';
  if (share >= 95) return plan.people.length ? '“95%, of what it answers. I will tell the board both halves of that sentence.”' : '“So 95% was true after all. Now I also know of what.”';
  if (share >= 80) return '“It is not 95%. But I can tell the board what the number means.”';
  return plan.version === 'A' ? '“It said 37 of 40. What did we measure?”' : '“And what do I tell the board now?”';
}
/** Only what the rules have counted. */
export function lessonsOf(client: Client, { asked }: Pick<Work, 'asked'>, end: Ending): readonly string[] {
  const { truth, open } = client.situation;
  const { plan, week, first, scores, against, unsure, unwritten, undecided } = end;
  const texts: string[] = [];
  const [share, old] = [shareOf(week), shareOf(first)];
  if (share !== null && old !== null) {
    if (plan.version !== 'A' && share > old) texts.push(`On the same requests, version A would have had ${old}% right. Its 37 of 40 said how much it writes like the people who wrote the old replies.`);
    else if (plan.version !== 'A') texts.push(`On the same requests, version A would have had ${old}% right. Here the old replies were a better guide than they looked.`);
    else if (share >= 85) texts.push('Version A was first by the old replies and it did well. Here they were a good guide, and now you know why.');
    else texts.push('Version A had 37 of 40 because it writes like the people who wrote the old replies, with all their habits.');
  }
  if (undecided && week.undecided) texts.push(`Nobody had ever decided this: ${topicInfo[undecided].name}. And it was promised all the same: ${week.undecided} times in this week. Only Owen could have allowed it.`);
  if (truth.day !== 'always' && truth.day !== 'either' && open !== 'day') texts.push('Neither Harriet nor Vince ever objected to a day in an answer. Two people who agree can both be wrong.');
  for (const topic of against) {
    const { name } = topicInfo[topic];
    texts.push(asked.includes(topic) && topic === open ? `Owen decided something else than your rule: ${name}.` : `An old case that you opened speaks against your rule: ${name}.`);
  }
  for (const topic of unsure) if (!against.includes(topic)) texts.push(`What you looked at fits more than one rule: ${topicInfo[topic].name}.`);
  if (week.brokenByPeople) texts.push(`Of the wrong promises, ${week.brokenByPeople} came from people. ${unwritten.length ? 'Where nobody wrote a rule, they went on as before.' : 'They followed your rules.'}`);
  const unruled = weekOf(client, plan, { standard: {}, asked }).brokenByPeople;
  if (unruled > week.brokenByPeople) texts.push(`Without your rules the same people would have made ${unruled} wrong promises this week, and not ${week.brokenByPeople}. A written rule helps them too, not only the assistant.`);
  const seen = percent(scores.fresh, COUNT);
  if (share !== null && !unwritten.length && Math.abs(seen - share) > CLOSE) texts.push(`The forty new cases said ${seen}% and the week said ${share}%. Your rules and forty cases are both only an estimate.`);
  if (!texts.length) texts.push('The rules you wrote down stay useful, whoever answers.');
  return texts;
}
export const topicOfKind = (kind: Kind) => TOPICS.find((topic) => KIND_OF[topic] === kind)!;
