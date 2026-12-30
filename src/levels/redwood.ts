import { averageWeek, BUILD, KEEP, ROOM, WAGE, type Assumed, type Client, type Ending, type Idea, type Parts, type Question, type Refusal, type Sketch, type Step, type Trial, type visible } from '../sim/redwood';

/** All texts of Redwood Print. The rules are in `sim/redwood.ts`; every number comes from there. */

export type Seen = ReturnType<typeof visible>;
export type Page = 'day' | 'sketch' | 'people' | 'tell';
type Choice = readonly [name: string, note: string];

const clockAt = (minute: number) => `${String(9 + Math.floor(minute / 60)).padStart(2, '0')}:${String(Math.floor(minute % 60)).padStart(2, '0')}`;
export const clockText = (minute: number) => (minute >= 480 ? `next day ${clockAt(minute - 480)}` : clockAt(minute));
export const minutesText = (minutes: number) => `${Math.round(minutes)} min`;
export const moneyText = (money: number) => {
  const round = Math.round(Math.abs(money) / 10) * 10;
  return `${money < 0 && round ? '−' : ''}$${round.toLocaleString('en-US')}`;
};

/* The requests */

/** Everybody can write an ordinary request or an unusual one, so a name says nothing. */
const customers: readonly { readonly name: string; readonly plain: Choice; readonly unusual: Choice }[] = [
  { name: 'Mill Street Dental', plain: ['500 appointment cards', '“Could you quote us 500 appointment cards, same as last year? We need them soon.”'], unusual: ['500 cards on clear plastic', '“Could you quote us 500 appointment cards? This time on clear plastic, with round corners.”'] },
  { name: 'Larkin & Sons', plain: ['2,000 leaflets', '“2,000 leaflets, both sides, on normal paper. What would that cost?”'], unusual: ['2,000 leaflets in the shape of a key', '“2,000 leaflets, cut in the shape of a key. We have a drawing, but no measurements.”'] },
  { name: 'Riverside Theater', plain: ['300 programs', '“300 programs, eight pages, like in spring. When could we have them?”'], unusual: ['300 programs with gold foil', '“The cover has gold foil and folds twice. The drawing is attached. Is this possible at all?”'] },
  { name: 'Pine Ridge School', plain: ['300 certificates', '“300 certificates for the end of the year, please. Names come later.”'], unusual: ['300 certificates with a raised seal', '“300 certificates. The seal should stand out, so that you can feel it with a finger.”'] },
  { name: 'Oakfield Realty', plain: ['40 signs', '“40 of your standard signs, please. The usual size.”'], unusual: ['One sign for a curved wall', '“One sign, four yards long. The wall that it goes on is curved.”'] },
  { name: 'June Abbott', plain: ['120 wedding invitations', '“120 invitations on the white card that you showed me. The text is attached.”'], unusual: ['120 invitations on handmade paper', '“I would like them on handmade paper, with a torn edge. I can bring a sample.”'] },
  { name: 'Corner Books', plain: ['1,000 bookmarks', '“1,000 bookmarks, one side in color. How much?”'], unusual: ['1,000 bookmarks made of thin wood', '“1,000 bookmarks, but made of thin wood. Have you ever printed on that?”'] },
  { name: 'Hale Plumbing', plain: ['2,000 invoices', '“2,000 numbered invoices, like before.”'], unusual: ['Forms that survive water', '“Our people fill these in under a sink. Can you print forms that survive water?”'] },
];
/** `place` is the place among the eight that can be opened. */
export const customerOf = ({ run }: Client, place: number) => customers[(((run * 3 + place) % customers.length) + customers.length) % customers.length]!;

/** What the papers say about one request, in the order in which it happened. */
export function eventsOf(one: Seen['requests'][number]): readonly (readonly [time: string, text: string])[] {
  return [
    [clockText(one.at), 'The request comes in'],
    [clockText(one.quote), 'Greg saves the finished quote'],
    one.confirmed === null ? ['—', 'No confirmation. The paper is on the shelf'] : [clockText(one.confirmed), 'Production confirms a day and a machine'],
    [clockText(one.sent), 'The quote leaves'],
    ['—', one.ordered ? 'The customer orders' : 'No order came, and no answer'],
  ];
}

/* The sketch */

export const sketchInfo = {
  who: {
    title: 'Which quotes need a confirmation?',
    names: { all: 'All of them', paper: 'Those without paper on the shelf', unusual: 'The unusual ones', none: 'None' },
  },
  after: { title: 'It starts after', names: { request: 'The customer’s request', quote: 'The written quote' } },
  when: {
    title: 'It comes',
    names: { soon: 'Whenever somebody asks, within ten minutes', plan: 'At 11:30 and 14:40, because the machine plan is made then', desk: 'At 11:30 and 14:40, because Tanya gets to it then' },
  },
  sends: { title: 'It waits for', names: { quote: 'The written quote', both: 'The quote and the confirmation' } },
} as const satisfies { readonly [Part in keyof Sketch]: { readonly title: string; readonly names: Readonly<Record<NonNullable<Sketch[Part]>, string>> } };
export const drawnText = (sketch: Sketch, part: keyof Sketch): string => {
  if (part !== 'who' && sketch.who === 'none') return 'There is no confirmation';
  const chosen = sketch[part];
  return chosen ? (sketchInfo[part].names as Readonly<Record<string, string>>)[chosen]! : 'You left this open';
};

export const ideaInfo: Readonly<Record<Idea, Choice>> = {
  assistant: ['An AI assistant writes the ordinary quotes', 'Greg reads each one before it goes.'],
  hourly: ['Production confirms every hour', 'Not only at 11:30 and 14:40.'],
  board: ['Greg reads the machine board', 'Nobody confirms any more.'],
  open: ['The quote leaves at once', 'With the date “to be confirmed”.'],
  sort: ['Ordinary requests first', 'The unusual ones wait.'],
  help: ['A colleague helps Greg', 'When he cannot keep up.'],
};
/** What it takes to build and to keep. */
export const priceText = (idea: Idea) => {
  const build = `$${(BUILD[idea] * WAGE).toLocaleString('en-US')} to set up`;
  return KEEP[idea] ? `${build}, then $${KEEP[idea]} a week` : build;
};
export const fitText = (fits: number) => (fits === 30 ? 'Another sketch may explain them just as well.' : 'The others left at a different time than your sketch says.');
export const behindText = (count: number) => `${count} dates come from a board that may be behind the real plan.`;
export const trustText = (greg: boolean) => (greg
  ? 'Your sketch lets the assistant recognize every unusual request. Greg has just shown you one that a program takes for ordinary.'
  : 'Your sketch lets the assistant recognize every unusual request. Nobody has tried that.');
/** What Paula says about a trial. */
export const paulaTries = (before: Trial, after: Trial, parts: Parts) =>
  after.wait > before.wait * 0.75 ? '“So what am I paying for?”' : parts.includes('assistant') ? '“You see? When can you start?”' : '“Good. And where is the AI in that?”';

/* The people */

/** The lost customer has a name of their own, so `who` is empty there. */
export const questionInfo: Readonly<Record<Question, readonly [who: string, role: string, asks: string]>> = {
  paula: ['Paula', 'director', 'Who told you that others answer in ten minutes?'],
  greg: ['Greg', 'writes the quotes', 'Show me two requests that look the same and are not.'],
  habit: ['Tanya', 'plans the machines', 'Why do you confirm at 11:30 and at 14:40?'],
  plan: ['Tanya', 'plans the machines', 'Show me the machine plan now, and again in 40 minutes.'],
  lost: ['', 'did not order', 'Why did you order somewhere else?'],
  floor: ['Victor', 'works on the machines', 'What waits when it gets busy?'],
};
export function answerText(who: Question, shows: boolean | null, left: number | null): string {
  switch (who) {
    case 'paula': return '“A customer said it on the phone. In ten minutes!” She does not remember which customer, or what they wanted printed.';
    case 'greg': return 'He puts two requests side by side. Both say “500 cards”. “This one is on plastic. It only says so in the attachment. A program would not notice, and I nearly didn’t.”';
    case 'habit': return '“I do them at 11:30 and at 14:40. It has always been like that.”';
    case 'plan': return shows
      ? 'In 40 minutes nothing has moved. “It is made at 11:30 and at 14:40. In between nobody touches it, and the board shows it exactly.”'
      : 'In 40 minutes two jobs have changed places. “It moves all day. The board on the wall is from this morning, I carry the rest in my head.”';
    case 'lost': return shows
      ? '“I would have waited for the quote. But last time you promised Thursday and it came on Monday. So I went to somebody I can rely on.”'
      : `“I ordered at ${clockText(left ?? 0)}. Nobody had answered. I saw your price later, it was fine.”`;
    case 'floor': return shows
      ? '“Everything is taken until Friday week. When somebody calls me away, a job goes out late. One order more is one evening more.”'
      : '“Not much. The small press stands still most afternoons. Bring me work.”';
  }
}
/* The proposal */

const assumed: Readonly<Record<Exclude<Assumed, 'plan'>, string>> = {
  time: 'Customers leave because they wait too long',
  room: 'The shop can print more than it does now',
  reads: 'A program can tell an ordinary request from an unusual one',
  spare: 'The colleague leaves nothing important lying',
  tanya: 'Tanya has time for six more rounds a day',
  idle: 'Nothing here is worth changing',
  nothing: 'Nothing. I have looked at everything that this rests on',
};
/** What a change needs from the machine plan. The board and the hourly rounds need opposite things. */
export const assumedText = (one: Assumed, parts: Parts) =>
  one !== 'plan' ? assumed[one] : parts.includes('board') ? 'The board on the wall stays right between 11:30 and 14:40' : 'The machine plan is ready to look at in every hour of the day';
export const planText = (parts: Parts) => (parts.length ? parts.map((one) => ideaInfo[one][0]).join(' + ') : 'Change nothing');
export function refusalText(refusal: Refusal, doing: Step['do']): string {
  switch (refusal) {
    case 'time': return 'You do not have that many minutes left.';
    case 'done': return doing === 'ask' ? 'You have asked that already.' : 'You have opened that one already.';
    case 'drawing': return 'Finish the sketch first. It may be wrong, but it has to say how the work runs.';
    case 'proof': return 'Choose a request that you have opened and that left when your sketch says.';
    case 'together': return 'These changes do not go together.';
    case 'guess': return 'Say what you expect, and how sure you are.';
    case 'assumed': return 'Say what you have not checked.';
    case 'unknown': return 'That is not possible here.';
    case 'over': return 'This hour is over.';
  }
}

/* The end */

export function paulaEnds({ gain }: Ending, parts: Parts): string {
  if (!parts.length) return '“I asked for a machine and got advice. At least it was cheap.”';
  if (gain < -20) return '“We earn less than before you came.”';
  if (gain < 500) return '“It is nice. I just don’t notice it.”';
  return parts.includes('assistant') ? '“I told you we needed one.”' : '“That is all? No robot?”';
}
export const weekRows = ({ before, after }: Ending): readonly (readonly [name: string, before: string, after: string])[] => {
  const hours = (minutes: number) => `${(minutes / 60).toFixed(1)} h`;
  return [
    ['A customer waits for a quote', minutesText(before.wait), minutesText(after.wait)],
    ['Orders', before.orders.toFixed(1), after.orders.toFixed(1)],
    ['Orders where the shop broke its word or its price', before.broken.toFixed(1), after.broken.toFixed(1)],
    ['Greg writes quotes', hours(before.greg), hours(after.greg)],
    ['Others are taken from their work', hours(before.away), hours(after.away)],
  ];
};
export const factsOf = ({ situation: { fixed, careful, full } }: Ending): readonly (readonly [who: Question, text: string])[] => [
  ['plan', fixed ? 'The machine plan itself is made twice a day. In between nothing changes.' : 'The machine plan changes all day. Tanya only gets to the confirmations twice.'],
  ['lost', careful ? 'Customers here can wait for a quote. A day that does not hold costs the shop more.' : 'Customers leave when they wait too long.'],
  ['floor', full ? 'The shop is full. More orders mean overtime and late jobs.' : 'The machines have room for more orders.'],
];
export const heldText = (held: boolean) => (held ? 'It was true here.' : 'It was not true here.');
/** Why this change brought what it did. Only things that the rules have counted. */
export function lessonsOf(end: Ending, parts: Parts): readonly string[] {
  const { before, after, situation: { fixed, careful, full, waits } } = end;
  const all: string[] = [];
  const has = (one: Idea) => parts.includes(one);
  const writing = has('assistant') || has('sort') || has('help');
  const confirming = has('hourly') || has('board') || has('open');
  if (writing && !confirming && waits) all.push('The quotes were written sooner, and then most of them waited for production as before.');
  if (writing && !waits) all.push(after.wait < before.wait * 0.75 ? 'Most quotes here waited for Greg, not for production, and there you changed something.' : 'Most quotes here waited for Greg, but this change took little of that away.');
  if (confirming && !waits) all.push('Few quotes here need production, so a change there could not bring much.');
  const alone = averageWeek(end.situation, parts.filter((one) => one !== 'assistant'));
  if (has('assistant') && after.broken > alone.broken + 1) all.push('The assistant took some unusual requests for ordinary ones. Greg read them quickly, and the price was wrong.');
  if (has('hourly') && fixed) all.push('Tanya went around every hour, but the plan that she needed was still made twice a day.');
  if (has('hourly') && !fixed && waits) all.push('Tanya could confirm every hour, because the plan was there all day. Before, nobody had asked for it more often.');
  if (has('board') && fixed) all.push('The board was right all day, so nobody had to ask any more.');
  if (has('board') && !fixed && waits) all.push('The board on the wall was behind the real plan, so the shop promised days that it did not have.');
  if (has('open') && careful) all.push('Customers here want a day that holds. A quote without one lost some of their orders.');
  if (has('open') && !careful && after.orders > before.orders + 1) all.push('Many customers did not mind a day “to be confirmed”. They wanted a price, soon.');
  if (full && after.orders > Math.max(ROOM, before.orders + 1)) all.push('More orders came into a shop that was already full, and evenings and late jobs ate a part of them.');
  if (full && after.away > before.away + 30) all.push('Whoever helped left something else lying, and here that was a job for a customer.');
  if (!parts.length) all.push('You left the shop as it was. That is an answer too, and it costs nothing.');
  return all;
}

export const redwoodTerms = [
  ['Bottleneck', 'The step that everything else waits for. A faster step somewhere else saves less than you expect, because the work then waits here.'],
  ['Lead time', 'All the time from the request to the answer. Most of it is often waiting, not work.'],
  ['Assumption', 'Something that your plan needs to be true and that nobody has checked. Say it aloud, or it surprises you later.'],
  ['Discovery', 'The first talks with a client, before anybody builds. You find out what the problem is, not what was asked for.'],
] as const;
