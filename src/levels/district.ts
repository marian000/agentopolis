import type { SceneId } from '../game/district-scenes';
import { deliveryNow, type Delivery, type ShopSight, type StreetId } from '../game/street';
import { DAY, dayOf, DAYS, houseRule, printOf, TOPICS, weekOf, type Column, type Family, type Message, type ShopId, type Slip, type SourceId } from '../sim/district-city';
import { type Approval, type Asset, type Cause, type City, type DeskJob, type Kind, type News, type Program, type Sample } from '../sim/district';

/** All texts of the first district. The rules know nothing of them. */

export const shopTexts: Readonly<Record<ShopId, { readonly name: string; readonly owner: string; readonly says: string; readonly work: string }>> = {
  nora: { name: 'Nora’s parts', owner: 'Nora', says: 'Look at this paper. I type fifty of these a week, and the shop waits meanwhile. Can your computer do it?', work: 'A reader that takes the numbers from her delivery slips.' },
  rosa: { name: 'Rosa’s bakery', owner: 'Rosa', says: 'I hear you help with paper. I type these every morning, with flour on my hands.', work: 'A reader that takes the numbers from her delivery slips.' },
  frank: { name: 'Frank’s garage', owner: 'Frank', says: 'The truck stops here three times a day, and my people write on everything. Can you read that?', work: 'A reader for his delivery slips. Some have a note by hand.' },
  dentist: { name: 'Dentist', owner: 'Dr. Reed', says: 'The phone rings while I hold the drill. Most people ask the same six things.', work: 'A desk that answers what patients write.' },
  hotel: { name: 'Harbor Hotel', owner: 'The hotel', says: 'Our guests write all day, and nobody likes to wait an hour for an answer.', work: 'A desk that answers what guests write. It is the busiest place on the street.' },
  clinic: { name: 'Hannah’s clinic', owner: 'Hannah', says: 'People tell us things that they tell nobody else. A person has to read those before an answer goes out.', work: 'A desk that answers patients. Private messages always wait for a person.' },
  nora2: { name: 'Nora’s second shop', owner: 'Nora', says: 'I rented the empty window next door. Many slips here have a note by hand.', work: 'A reader for the slips of her second shop.' },
};

export const sourceTexts: Readonly<Record<SourceId, { readonly name: string; readonly what: string }>> = {
  miller: { name: 'Miller Wholesale', what: 'Prints the slips and drives them to the shops.' },
  harbor: { name: 'Harbor Foods', what: 'Prints the slips and drives them to the shops.' },
  booker: { name: 'The Booker program', what: 'Keeps the appointments, and the rules for them.' },
  dentist: { name: 'The dentist’s house rules', what: 'Opening hours, prices and what patients may do.' },
  hotel: { name: 'The hotel’s house rules', what: 'Opening hours, prices and what guests may do.' },
  clinic: { name: 'The clinic’s house rules', what: 'Opening hours, prices and what patients may do.' },
};

/** Names on the 3D street, where whole names would cover each other. The whole one shows when a place is chosen. */
export const placeName: Readonly<Record<StreetId, string>> = {
  miller: 'Miller', home: 'You', clinic: 'Hannah', dentist: 'Dentist', hotel: 'Hotel', frank: 'Frank', nora: 'Nora', nora2: 'Nora 2', rosa: 'Rosa', harbor: 'Harbor',
};
/** What a shop on the street says about itself. */
export function sightText({ status, waiting }: ShopSight): string | null {
  if (status === 'runs' && waiting) return `${waiting} to check`;
  return { away: null, asks: 'Asks for help', building: 'You build here', runs: 'Runs', stopped: 'Stopped', leaving: 'Is about to leave', gone: 'Works without you' }[status];
}

/** When the truck comes, or came. Short enough for the map. */
export function deliveryText(now: number, delivery: Delivery): string | null {
  const one = deliveryNow(now, delivery);
  if (!one) return null;
  const [day, time] = [DAYS_SHORT[dayOf(one.t) % DAYS]!, clockOf(one.t)];
  if (one.what === 'came') return `Came ${time}`;
  return dayOf(one.t) === dayOf(now) ? `Comes ${time}` : `Comes ${day} ${time}`;
}
/** The same in whole sentences, under the map. */
export function deliveryStory(now: number, { last, next }: Delivery): string | null {
  if (last !== undefined && next !== undefined) return `Delivered today, ${clockOf(last)}. Next: ${whenText(now, next)}.`;
  if (last !== undefined) return `Delivered today, ${clockOf(last)}.`;
  return next === undefined ? null : `Next: ${whenText(now, next)}.`;
}
export const sceneTexts: Readonly<Record<SceneId, string>> = { quiet: 'A quiet Tuesday', slip: 'The Thursday with another slip', pile: 'A big pile at Nora’s' };

/* Time and money */

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const;
export const DAYS_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;
export const dayName = (t: number) => DAY_NAMES[dayOf(t) % DAYS]!;
/** A step is six minutes, and the day begins at 9:00. */
export const clockOf = (t: number) => {
  const minutes = (t % DAY) * 6 + 9 * 60;
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
};
export const timeText = (steps: number) => {
  const [hours, minutes] = [Math.floor(steps / 10), (steps % 10) * 6];
  return !hours ? `${minutes} min` : minutes ? `${hours} h ${minutes} min` : `${hours} h`;
};
export const dollars = (amount: number) => `${Math.round(amount) < 0 ? '−' : ''}$${Math.abs(Math.round(amount)).toLocaleString('en-US')}`;
/** Today only the hour, and later the day too. */
export const whenText = (now: number, t: number) => (dayOf(now) === dayOf(t) ? `today, ${clockOf(t)}` : `${dayName(t)}, ${clockOf(t)}`);

/* Slips and messages */

const PARTS = ['H7 bulbs', 'M7 bolts', 'S7 filters', 'T7 fuses', 'Wiper blades', 'Brake pads', 'Oil filters', 'Spark plugs', 'Battery clamps', 'Mirrors', 'Fan belts', 'Air filters'] as const;
const FOOD = ['Flour no. 7', 'Cake tins no. 7', 'Paper cups no. 7', 'Rye mix no. 7', 'Eggs', 'Butter', 'Sugar', 'Yeast', 'Salt', 'Sesame', 'Cocoa', 'Raisins'] as const;
export const itemOf = ({ shop, what }: Slip) => (shop === 'rosa' ? FOOD : PARTS)[what]!;
export const NOTE = 'One box went back';

export interface Cell { readonly head: string; readonly value: string; readonly smudged?: true }
export function cellsOf(slip: Slip, revision: number): readonly Cell[] {
  const print = printOf(revision);
  const heads: Readonly<Record<Column, string>> = { ordered: 'Ordered', boxes: print.includes('ordered') ? 'Delivered' : 'Boxes', size: 'In a box', price: 'Price' };
  return [{ head: 'Item', value: itemOf(slip) }, ...print.map((column): Cell => ({
    head: heads[column], value: column === 'price' ? `$${slip.price}` : String(slip[column]), ...(column === 'boxes' && slip.smudge !== undefined ? { smudged: true } : {}),
  }))];
}

const ASKS: Readonly<Record<(typeof TOPICS)[number], readonly [clear: string, vague: string]>> = {
  open: ['Until when are you open today?', 'Will somebody be there later?'],
  price: ['How much does it cost?', 'Is it more at the weekend?'],
  move: ['How late can I still move my booking?', 'Could we do Thursday instead?'],
  cancel: ['Until when can I cancel for free?', 'I think I cannot make it. Is that all right?'],
  parking: ['Where can I park, and what does it cost?', 'I am coming by car. Is that a problem?'],
  rules: ['Can I bring my dog?', 'We are three, and one has four legs. All right?'],
};
export const messageText = ({ topic, taken }: Message) => ASKS[TOPICS[topic]!][taken === undefined ? 0 : 1];
export const PRIVATE = 'It is about my test results.';
const RULES: Readonly<Record<(typeof TOPICS)[number], readonly string[]>> = {
  open: ['We are open until 18:00.', 'We are open until 17:00.', 'We are open until 20:00.', 'We are open until 19:00.'],
  price: ['It costs $40.', 'It costs $45.', 'It costs $50.', 'It costs $55.'],
  move: ['You can move it until the day before.', 'You can move it until two days before.', 'You can move it until noon of the same day.', 'You can move it until three days before.'],
  cancel: ['You can cancel for free until the day before.', 'You can cancel for free until two days before.', 'You can cancel for free until a week before.', 'Cancelling costs $10.'],
  parking: ['You can park behind the house for free.', 'Parking behind the house costs $5 a day.', 'Parking behind the house costs $8 a day.', 'There is no parking behind the house any more.'],
  rules: ['Dogs are welcome.', 'Dogs are welcome on a lead.', 'Only small dogs can come in.', 'Dogs have to wait outside.'],
};
/** The answer that belongs to a house rule. */
export const ruleText = (rule: number) => {
  const rules = RULES[TOPICS[Math.floor(rule / 100)]!];
  return rules[(rule % 100) % rules.length]!;
};
export const everyRule = TOPICS.flatMap((_, topic) => [0, 2, 4, 6].map((revision) => ruleText(houseRule(topic, revision))));

/** What a system wrote, or what is right, in words. */
export const valueText = (family: Family, value: number) => (family === 'reader' ? `${value} pieces` : ruleText(value));

export const causeText = (cause: Cause, family: Family, source: SourceId): string => ({
  changed: family === 'reader' ? `${sourceTexts[source].name} prints another slip now. The reader still takes the number from the old place.`
    : source === 'booker' ? 'The Booker program has new rules. The system still answers with the old ones.' : 'The house rules have changed. The system still answers with the old ones.',
  flaw: family === 'reader' ? 'It took the 7 from the name of the item. The last repair broke that.' : 'It takes a question about the opening hours for a question about the price. The last repair broke that.',
  note: 'Somebody wrote by hand that a box went back. The reader does not see the note.',
  slip: family === 'reader' ? 'The number was smudged, and the reader did not notice. That can happen with every version.' : 'The question was vague, and the system did not notice. That can happen with every version.',
})[cause];

/* What the player chooses */

export const approveTexts: Readonly<Record<Approval, { readonly name: string; readonly text: string }>> = {
  all: { name: 'All of them', text: 'You look at each one before it leaves.' },
  unsure: { name: 'Only the unsure ones', text: 'The system says when it is not sure. The rest leaves at once.' },
  none: { name: 'None of them', text: 'All of them leave at once, the unsure ones too.' },
};
export const sampleTexts: Readonly<Record<Sample, string>> = { 0: 'None of them', 0.1: 'One in ten', 0.25: 'One in four' };
export const kindTexts: Readonly<Record<Kind, string>> = { plain: 'It was sure', unsure: 'It was not sure', note: 'With a note by hand', private: 'Private' };
export const assetTexts: Readonly<Record<Asset, { readonly name: string; readonly text: string }>> = {
  office: { name: 'A small office', text: 'Room for a second desk and for a test lab.' },
  sam: { name: 'Sam', text: 'Checks and puts right what has left, four hours a day, at a desk of his own. Building stays with you.' },
  lab: { name: 'A test lab', text: 'Tries a new version on sixty examples in 6 minutes, instead of eight in 36 minutes.' },
};

const andList = (names: readonly string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`);
/** A program has the names of the shops that use it. */
export function programText(city: City, { id, family }: Pick<Program, 'id' | 'family'>): string {
  const shops = (Object.keys(shopTexts) as ShopId[]).filter((shop) => city.clients[shop].program === id && city.clients[shop].status !== 'gone');
  const what = family === 'reader' ? 'The reader' : 'The desk system';
  return shops.length ? `${what} of ${andList(shops.map((shop) => shopTexts[shop].name))}` : `${what} that nobody uses now`;
}

export function jobText(city: City, { kind, shop, id }: DeskJob): string {
  const name = shop && shopTexts[shop].name;
  if (kind === 'check') return `Check for ${name}`;
  if (kind === 'search') return `Open what left ${name}`;
  if (kind === 'sample') return 'Open the sample';
  if (kind === 'build') return `Build for ${name}`;
  if (kind === 'try') return `Try the new version at ${name}`;
  return `Read the repair: ${programText(city, city.programs.find((one) => `review:${one.id}` === id)!)}`;
}

/** One line in the diary. Everything here is something that the player could already know. */
export function newsText(city: City, news: News): string {
  const { what, shop, count = 0, money = 0, cause } = news;
  const name = shop ? shopTexts[shop].name : '';
  const program = city.programs.find(({ id }) => id === news.program);
  const system = program ? programText(city, program) : 'A system that is gone';
  switch (what) {
    case 'asks': return `${name} asks for help.`;
    case 'starts': return `${name}: your system runs. ${dollars(money)} for the start.`;
    case 'found': return `${name}: you found a mistake.`;
    case 'noticed': return `${name} noticed a mistake before you did.`;
    case 'call': return `${name} called. No money this week.`;
    case 'late': return `${name}: ${count === 1 ? '1 request' : `${count} requests`} came too late.`;
    case 'spared': return `${name} did it by hand. The old version would have been wrong ${count === 1 ? 'once' : `${count} times`}.`;
    case 'repaired': return `${system}: repaired.`;
    case 'failed': return `${name}: the trial found a mistake${cause === 'flaw' ? ' in the repair' : ''}.`;
    case 'review': return `${system}: the repair waits on your desk.`;
    case 'installed': return `${name} has the new version. ${triedText(count)}`;
    case 'gone': return `${name} works without you now.`;
    case 'grown': return `${name} has more customers, and pays more.`;
    case 'half': return `${name} paid the second half: ${dollars(money)}.`;
    case 'week': return `Week ${weekOf(news.t - 1) + 1} is over: ${dollars(money)}.`;
    case 'quit': return 'There was no money for Sam, and he left.';
    case 'neighbours': return `The street talks about ${name}.`;
  }
}
export const triedText = (count: number) => (count === 0 ? 'It was not tried on any example.' : count === 1 ? 'It was tried on 1 example.' : `It was tried on ${count} examples.`);

export const patienceText = (trust: number) => (trust >= 60 ? 'Trusts you' : trust >= 30 ? 'Has doubts' : 'Is about to leave');

export const simplified =
  'All numbers are invented. A person who checks never makes a mistake here, one request always takes six minutes, and the agents repair everything that somebody has seen. In real work a system has more parts, and a repair needs more than two hours.';
