import type { Story } from './frank-stories';
import {
  BY_HAND, costs, LAST_WEEKS, LEAK, ODD_HOUR, SAYING_YES, seasonOf, slips, SMUDGE, smudged, TOO_LATE, needs,
  type ChangeId, type Job, type Judged, type Line, type Reading, type Result, type WeekLog,
} from '../sim/twice';
import type { Shop } from '../sim/weeks';

/** Every text about results in “Build it twice?”. What the reader writes is always computed. */

export const shopNames: Readonly<Record<Shop, string>> = { nora: 'Nora', frank: 'Frank' };

interface ChangeInfo {
  readonly name: string;
  /** Said by the client in the week of this change. */
  readonly ask: string;
  /** What this number means in each shop. */
  readonly means: Readonly<Record<Shop, string>>;
}

export const changeInfo: Readonly<Record<ChangeId, ChangeInfo>> = {
  comma: {
    name: 'Comma', ask: 'The slip says 14,50. Your reader wrote 1450.',
    means: { nora: '14,50 is a price with a comma.', frank: '8,90 is a price with a comma.' },
  },
  pack: {
    name: 'Boxes', ask: '3 x 2 brake pads: that is three boxes with two in each. I sell them one by one. Write six.',
    means: { nora: 'Nora sells single pieces, so three boxes of two are six.', frank: 'For Frank a can is a can. The second number is how many litres are in it.' },
  },
  later: {
    name: 'Comes later', ask: 'Four brake discs are on the slip, but they come later. My sheet says I have them.',
    means: { nora: 'What comes later is not in the shop yet.', frank: 'What comes later is not in the garage yet.' },
  },
  skip: {
    name: 'Sent back', ask: 'The old batteries that I send back were never in my stock. Stop taking them off.',
    means: { nora: 'What Nora sends back came from her own shelf, so it has to go off the list.', frank: 'Old parts that go back were never in Frank’s stock.' },
  },
  net: {
    name: 'Discount', ask: 'There is 25% off on the slip. Write what I really pay.',
    means: { nora: 'Nora wants to see what she really paid.', frank: 'Frank bills his customers the list price, so he writes the list price.' },
  },
  date: {
    name: 'New date', ask: 'New slips from today. The year comes first.',
    means: { nora: 'The new slips write the year first.', frank: 'The new slips write the year first.' },
  },
};

/** What is printed at the end of a line, in words. */
export const lineNote = ({ back, later, off }: Line) => (back ? 'sent back' : later ? 'comes later' : off ? `${off}% off` : null);
export const NEW_DATE = '2027-05-02';

/* What the reader makes of a line */

const minus = (amount: number) => (amount < 0 ? `−${-amount}` : `${amount}`);
const fields = ({ pieces, price, date }: Reading, line: Line): readonly string[] => [
  `${minus(pieces)} ${Math.abs(pieces) === 1 ? 'piece' : 'pieces'}`, `$${price.toFixed(2)}`, ...(line.newDate ? [date ? '2 May' : 'no date'] : []),
];
export const readingText = (reading: Reading, line: Line) => fields(reading, line).join(', ');

/** Only the fields that differ. */
export function changedText(before: Reading, after: Reading, line: Line): readonly [before: string, after: string] {
  const [from, to] = [fields(before, line), fields(after, line)];
  const only = (texts: readonly string[]) => texts.filter((_, i) => from[i] !== to[i]).join(', ');
  return [only(from), only(to)];
}

/** Why a line comes out like this. */
export function whyText({ run }: Job, about: ChangeId, wrong: Judged['wrong']): string {
  if (!wrong) return 'The reader gets it right.';
  if (wrong === 'missing') return 'The reader here cannot do this yet.';
  return `“${changeInfo[about].name}” from week ${seasonOf(run).asked.findIndex(({ id }) => id === about) + 1} changes this line.`;
}

export const versionText = ({ split, at, extra }: Pick<Job, 'split' | 'at' | 'extra'>, shop: Shop) =>
  (split ? [`Its own copy, v${at[shop]}`] : [`Reader v${at[shop]}`, ...extra[shop].map((id) => changeInfo[id].name)]).join(' + ');

/* The first screen */

/** Slips from before, with what each shop writes for them. They show how it counts. */
export function oldSlips(run: number, shop: Shop): readonly Line[] {
  const { asked } = seasonOf(run);
  const ids = [...asked.filter(({ id, only }) => (!only || only === shop) && !needs[shop][id]), ...asked.slice(0, 2)].map(({ id }) => id);
  return [...new Set(ids)].filter((id) => id !== 'date').flatMap((id) => slips[id][shop]).slice(0, 3);
}
export const shopSays: Readonly<Record<Shop, string>> = {
  nora: 'I sell single pieces. I want to see what I really paid.',
  frank: 'A can is a can. I bill the list price. And old parts that I send back were never my stock.',
};

/** The letter in week 3 about the change that comes next. */
export function letterText(run: number): string {
  const { supplier, asked } = seasonOf(run);
  const { only } = asked.at(-1)!;
  return `“From next week our slips have a new date.” ${only ? 'Frank does not buy there.' : supplier.nora === supplier.frank ? 'Frank buys there too.' : `${supplier.frank} says the same.`}`;
}

/* What happened */

const count = (amount: number, one: string, many: string) => `${amount} ${amount === 1 ? one : many}`;

/** One week at one shop. */
export function weekTexts({ week, at, smudge }: WeekLog, shop: Shop): readonly string[] {
  const { byHand, stopped, tooLate } = at[shop];
  const texts = [
    ...(byHand ? [`${count(byHand, 'line', 'lines')} by hand.`] : []),
    ...(stopped ? [`${count(stopped, 'wrong line', 'wrong lines')}, stopped by Frank.`] : []),
    ...(tooLate ? [`${count(tooLate, 'wrong line', 'wrong lines')} in the stock, found too late.`] : []),
  ];
  const came = shop === 'frank' && week === smudged.week;
  return [
    ...(texts.length ? texts : ['Every line right.']),
    ...(came ? [smudge ? `A smudged slip: ${smudged.is} radiator hose written as ${smudged.read}, and no way back.` : `A smudged slip: the reader saw ${smudged.read}, Frank wrote ${smudged.is}.`] : []),
  ];
}

const ends: Readonly<Record<Result['end'], Story & { readonly says: string; readonly who: Shop }>> = {
  leak: { tone: 'bad', title: 'Nora heard about it', who: 'nora', says: 'Frank knows what I pay for pads. How does he know that?', text: 'Code can be shared. Slips and passwords belong to one client.' },
  calm: { tone: 'good', title: 'Both shops can rely on it', who: 'nora', says: 'I do not check the slips any more.', text: 'Nearly every line was right in both shops, all the time.' },
  busy: { tone: 'costly', title: 'It works, with some repairs by hand', who: 'frank', says: 'Most of it is right. I still look at every line.', text: 'The same few lines came out wrong again and again.' },
  hand: { tone: 'bad', title: 'They count by hand again', who: 'frank', says: 'I write half of it myself. So what do I pay you for?', text: 'A wrong line costs the same again every week until somebody repairs it.' },
};

export function twiceStory({ split, at, version }: Job, { end }: Result) {
  const now = split ? 'Two copies. From now on you build every repair for both shops twice.'
    : at.nora === at.frank ? `One reader, and both shops have v${version}.`
    : `One reader, two versions: Nora has v${at.nora}, Frank has v${at.frank}. The next update also brings what one of them has not got.`;
  return { ...ends[end], now, think: 'Whose slip made you stop a version that you built for somebody else?' };
}

export const twiceSimplified =
  `Here every slip is easy to read, except one. A real reader also makes mistakes that no rule explains, and an update can fail while it is installed. A line that the shop repairs costs $${BY_HAND} a week, and one that is found too late in the stock $${TOO_LATE}. The last change counts for ${LAST_WEEKS} weeks. Frank’s yes costs $${SAYING_YES} a week, and the smudged slip $${SMUDGE} if nobody sees it. Everything of Nora’s that Frank gets costs $${LEAK}. A rule takes ${costs.rule} hours and a setting ${costs.setting}, and an hour that is left earns $${ODD_HOUR}.`;
