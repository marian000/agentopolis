import type { PortraitInfo } from './contracts/contract';
import type { Danger, Happened, Help, PileView } from '../game/rollout';
import {
  at, BIG_CLIENT, BUSY_WEEK, costs, FEE, HOURS, LINES, MINUTES, MORE_SHOPS, ODD_HOUR, SHIFT, SHIFT_PAY, total, WEEKS,
  type After, type Kind, type Offer, type Part, type Quarter, type Result, type Signed, type Wave,
} from '../sim/rollout';

/** All texts of “One quarter”. A text about a result names the problem, never what to do. */

const round = (hours: number) => Math.round(hours * 10) / 10;
export const hoursText = (hours: number) => `${round(hours)} h`;

export const doraLook: PortraitInfo = { back: '#FFD9A0', shirt: '#2B50F2', skin: '#D9A37A', hair: '#3A241A', style: 'long' };
export const DORA = 'Dora, from the parcel company';
const moods = { quiet: 'A few more shops are thinking about it.', eager: 'Many more shops are interested.' } as const;
const buys = { right: 'Most of them buy where these six buy.', wrong: 'Most of them buy from a wholesaler you do not know.' } as const;
/** Whole sentences, so that each of them can be translated alone. */
export type Sentences = readonly string[];
export const letterText = ({ mood, most }: Quarter): Sentences => ['We bring parcels to small shops. Six of them saw Nora’s reader and want it too.', moods[mood], buys[most], 'In week 8 we will know.'];
export const newsText = ({ next }: Quarter, running: number) =>
  total(next) ? `${total(next)} more shops have signed. They can start in week 10, and here are their slips.`
    : running ? 'The others will not come this spring. Please look after the shops that run.' : 'The others will not come this spring. So nobody needs you right now.';

const list = (weeks: readonly number[]) => (weeks.length === 1 ? `week ${weeks[0]}` : `weeks ${weeks.slice(0, -1).join(', ')} and ${weeks.at(-1)}`);
export interface Known { readonly title: string; readonly text: string }
/** All that can be known before the first plan, with what a new slip costs later. */
export const knownTexts = ({ care, questions, newSlips }: Quarter): readonly Known[] => [
  { title: `${care} h a week`, text: `${care > 10 ? 'for Harbor Hotel' : 'for Frank and the front desk of the hotel'}, and ${BUSY_WEEK} h more in week ${at.next}.` },
  { title: questions === 1 ? '1 question a week' : `${questions} questions a week`, text: `from each shop, ${MINUTES} minutes each. If one is still open a week later, the agreement ends.` },
  { title: newSlips.length === 1 ? '1 new slip' : `${newSlips.length} new slips`, text: `from suppliers, in ${list(newSlips)}. Finding what broke takes ${costs.look} h, and ${costs.lookEach} h more for each shop. The repair takes ${costs.repair} h.` },
  { title: 'Changed by hand', text: `means changed alone: each of those shops needs its own ${costs.repair} h after every new slip.` },
  { title: `$${FEE} a week`, text: `from each shop that runs. While a repair is not finished, they write by hand and pay nothing.` },
  { title: `$${ODD_HOUR} an hour`, text: 'from ordinary work, with every hour that is left.' },
];

/** The shop whose slip lies on top of each pile. */
export const shopNames: Readonly<Record<Wave, Readonly<Record<Kind, { readonly shop: string; readonly owner: string }>>>> = {
  first: { right: { shop: 'Pia’s Scooters', owner: 'Pia' }, wrong: { shop: 'Corner Hardware', owner: 'Walt' }, asks: { shop: 'Tea and More', owner: 'Mei' } },
  next: { right: { shop: 'Paper Corner', owner: 'Theo' }, wrong: { shop: 'Party Room', owner: 'Gail' }, asks: { shop: 'Pet Pantry', owner: 'Ada' } },
};
export const moreText = (count: number) => (count === 1 ? 'Nobody else is like it' : `and ${count - 1} more like it`);
export const writesText = (number: number | null) => (number === null ? 'I do not know' : String(number));
export const storeText = (line: { readonly pieces: number; readonly holds: number }, counts: 'pieces' | 'boxes') =>
  counts === 'boxes' ? `${line.pieces} boxes` : `${line.pieces * line.holds} pieces`;

export function whyText({ kind, wave, rows }: PileView): string {
  const { owner } = shopNames[wave][kind];
  if (kind === 'right') return `${owner} sells one piece at a time, like Nora.`;
  if (kind === 'asks') return `This supplier does not print how many are in a box. The reader does not guess, so every week the shop asks you about ${LINES} lines.`;
  const { line, first } = rows[0]!;
  return `${owner} sells closed boxes, and there are ${line.pieces}. If a customer wants ${line.pieces * 3}, the computer says yes, because it reads ${first}.`;
}
export const helpText = (help: Help, ready: number | undefined): Sentences => {
  if (help === 'hand') return [`You change every one of these shops by hand, ${costs.hand} h each.`];
  const when = ready === undefined ? 'It is not ready before the next quarter ends.' : ready > WEEKS ? 'It is ready only after June.' : `It is ready in week ${ready}.`;
  return [help === 'setting' ? 'It reads like this with the setting.' : 'It reads like this with the table.', when];
};
export const startText = (kind: Kind, setting: boolean) =>
  kind !== 'wrong' ? `${costs.start} h to start each shop` : setting ? `${costs.start} h for each shop, once the setting is ready` : `${costs.hand} h for each shop, by hand`;

export type Tool = 'setting' | 'tests' | 'table' | 'sam' | 'guide';
export const toolTexts: Readonly<Record<Tool, { readonly name: string; readonly cost: string; readonly text: string }>> = {
  setting: { name: 'A setting: how this shop counts', cost: `${costs.setting} h, once`, text: `A shop that counts boxes then takes ${costs.start} h. One repair is enough for all of them.` },
  tests: { name: 'Tests from the slips you keep', cost: `${costs.tests} h, once`, text: `After a new slip they show what broke in ${costs.lookTested} h, for all shops. They repair nothing.` },
  table: { name: 'A table of box sizes', cost: `${costs.table} h, once`, text: `Nobody asks about sizes any more. Every new slip needs ${costs.askAgain} h for the table.` },
  sam: { name: `Sam, ${SHIFT} h a week`, cost: `$${SHIFT_PAY} a week`, text: 'From week 9, also paid when nobody asks. Alone, Sam can answer 3 questions in 10.' },
  guide: { name: 'Instructions for Sam', cost: `${costs.guide} h, once`, text: 'With them, Sam answers 9 questions in 10, as long as the hours last.' },
};
export const readyNames: Readonly<Record<keyof Result['ready'], string>> = { setting: 'The setting is ready.', tests: 'The tests are ready.', table: 'The table is ready.', guide: 'Sam’s instructions are ready.' };

export const partNames: Readonly<Record<Part, string>> = {
  care: 'Old clients', questions: 'Questions from shops', repairs: 'Repairs', each: 'Starting shops, one by one', once: 'Built once', ordinary: 'Ordinary work',
};

export function happenedText(one: Happened): string {
  switch (one.what) {
    case 'built': return readyNames[one.tool];
    case 'started': return one.shops === 1 ? '1 shop starts.' : `${one.shops} shops start.`;
    case 'slip': return `A new slip. ${one.tests ? 'Your tests show at once what broke.' : 'You look through the shops, one by one.'} Work this week: ${hoursText(one.hours)}.`;
    case 'busy': return `A hard week for your old clients: ${hoursText(one.hours)} more.`;
    case 'unpaid': return `The repair is not finished, ${hoursText(one.hours)} are missing. No shop pays this week.`;
    case 'left': return `${hoursText(one.hours)} of questions stay open over the weekend.`;
    case 'ended': return 'A question was open for a whole week. The agreement ends.';
  }
}
/** Mei says it when her shop has run for some weeks without sizes. */
export const seventhText = 'That is the seventh time we ask you how many are in a box. Always the same boxes.';

export function dangerText(danger: Danger): string {
  switch (danger.what) {
    case 'ends': return `In week ${danger.week}, a question from the week before is still open. That ends the agreement with all shops.`;
    case 'left': return `In week ${danger.week}, ${hoursText(danger.hours)} of questions stay open. The next week starts with them.`;
    case 'unpaid': return `In week ${danger.week}, ${hoursText(danger.hours)} of repairs are missing. Until they are done, no shop pays.`;
    case 'waiting': return danger.shops === 1 ? 'In June, 1 shop still waits for its start.' : `In June, ${danger.shops} shops still wait for their start.`;
    case 'later': return `After June it does not last: in week ${danger.week} of the next quarter, a question stays open for too long.`;
    case 'grows': return 'After June it does not last: at the end of the next quarter, something is still open.';
  }
}

export interface Story { readonly tone: 'good' | 'costly' | 'bad'; readonly title: string; readonly says: string }
export function juneStory({ ended, running, waiting, holds }: Result): Story {
  if (ended !== undefined) return { tone: 'bad', title: `In week ${ended}, nobody answered`, says: 'We asked, and a week later we asked again. We have to find somebody else.' };
  const shops = total(running);
  if (!shops) return waiting
    ? { tone: 'bad', title: 'No shop has started yet', says: 'You said yes, and now it is June. When is it our turn?' }
    : { tone: 'costly', title: 'You left the shops to somebody else', says: 'A pity. Call us when you have more time.' };
  const title = shops === 1 ? '1 shop runs on your reader' : `${shops} shops run on your reader`;
  if (waiting) return { tone: 'costly', title, says: waiting === 1 ? 'One shop is still waiting. When is it its turn?' : `${waiting} shops are still waiting. When is it their turn?` };
  if (!holds) return { tone: 'costly', title, says: 'They ask, and somebody answers. But lately they wait longer.' };
  return { tone: 'good', title, says: 'They ask, and somebody answers. That is all we wanted.' };
}

export const offerTexts: Readonly<Record<Offer, { readonly name: string; readonly text: string }>> = {
  client: { name: 'One big client', text: `The hotel’s owners want ${BIG_CLIENT} hours of you, every week, in one place.` },
  shops: { name: `${MORE_SHOPS} more shops`, text: 'Dora has a new street, with the same mix of shops as yours.' },
  none: { name: 'Sign nothing now', text: 'Keep what you have, and look again after the summer.' },
};
export const noShopsText = 'Dora wants to see one shop run first.';
export const sizeText = ({ offer, size }: Signed): string => {
  if (offer === 'none') return 'Look at the summer without it';
  if (offer === 'client') return size === BIG_CLIENT ? `All ${size} hours` : `Ask for ${size} hours`;
  return size === MORE_SHOPS ? `All ${size} shops` : size === 1 ? 'Only 1, and say why' : `Only ${size}, and say why`;
};

/** What the next quarter looks like with a signature, before and after it is given. */
export function afterText({ offer, size }: Signed, { holds, ends, first, weeks }: After): Sentences {
  if (ends !== undefined) return [`In week ${ends} of the next quarter, a question is a week old. That ends the agreement with the shops.`];
  const start = offer !== 'shops' ? [] : [first >= size ? 'All of them start in the first week.' : first === 0 ? 'No new shop starts in the first week.' : `${first} of ${size} start in the first week.`];
  if (!holds) return [...start, 'At the end of the quarter, something is still open, and nobody has an hour for it.'];
  if (offer === 'client') return [`${size} hours a week go to one client, and every other question still gets its answer in time.`];
  return [...start, ...(start.length && weeks! > 1 ? [`The last one starts in week ${weeks}.`] : []), 'Every question gets its answer in time.'];
}
export function signedStory(signed: Signed, after: After): Story {
  if (after.ends !== undefined) return { tone: 'bad', title: 'You signed for more than your weeks hold', says: 'We asked, and a week later we asked again. We have to find somebody else.' };
  if (!after.holds) return { tone: 'costly', title: 'Something always stays open', says: 'You always answer. Only a little later every week.' };
  if (signed.offer === 'none') return { tone: 'good', title: 'A quiet summer', says: 'Nothing new, and nobody had to wait. That is fine with us.' };
  return { tone: 'good', title: 'You kept what you signed', says: signed.offer === 'client' ? 'You said how many hours you have, and you were there.' : 'A whole street, and nobody had to ask twice.' };
}

export const hoursSplit = (once: number, each: number) => `You built for ${hoursText(once)} once, and worked ${hoursText(each)} shop by shop.`;
export const mondayText = (taken: number) => `Next Monday, before you say yes to anything new, ${round(taken)} of your ${HOURS} hours are taken.`;
export const rolloutSimplified = 'Shops really have more than three ways to count, a wrong number can look right for months, and every question takes a different time. Here all shops of a pile are the same, every week has 30 hours, and suppliers keep their promises about the week of a new slip.';
