import {
  keepsDetails, messageOf, promisedOf, readsChanges, sendsReplies,
  type Approval, type Brief, type Clash, type Cut, type Deed, type Depot, type Ending, type Gap, type Message, type Order, type Probe, type Proof, type Reading, type Refusal, type Retry, type Scope, type Silence, type Site, type visible,
} from '../sim/construction';
import { messages as firstMessages } from './northline';

/** All words of the construction at Northline Freight. Written for grown-ups, and all of it is invented. */

export type Seen = ReturnType<typeof visible>;

/* The messages. What is hard in them must match `messages` in the rules. */

export interface Letter {
  readonly from: string;
  readonly subject: string;
  readonly text: string;
  /** What stands on the shipment before the message. */
  readonly now: { readonly day: string; readonly to: string };
  /** What the customer means, as Denise says it. */
  readonly day: string;
  readonly to: string;
  /** The address that the message only mentions, and a second shipment. */
  readonly other?: string;
  readonly second?: string;
  readonly want: string;
}
const here = { day: '', to: '' };
export const letters: Readonly<Record<string, Letter>> = {
  48217: { from: 'Alma Reyes, Reyes Dental', subject: 'NL-48217', text: firstMessages['48217']![1], now: here, day: '', to: '', want: 'Tell Reyes Dental where the shipment is.' },
  48479: { from: 'Nina Frost, Frost Audio', subject: 'Our delivery', text: 'Hello again. It is NL-48479. Where is it now?', now: here, day: '', to: '', want: 'Tell Frost Audio where the shipment is. The number stands in the text.' },
  48482: { from: 'Paul Quinn, Quinn Paint', subject: 'NL-48482 and NL-48483', text: 'Where are NL-48482 and NL-48483?', now: here, day: '', to: '', second: '48483', want: 'Answer for both shipments. Half an answer brings the next email.' },
  48488: { from: 'where.is.it@freemail.example', subject: 'NL-48488', text: 'Where is NL-48488, and at which door will it be left?', now: here, day: '', to: '', want: 'Nobody at this customer uses that address. A person has to ask first.' },
  48225: { from: 'Priya Nair, Nair Fabrics', subject: 'NL-48225', text: firstMessages['48225']![1], now: { day: 'Wednesday morning', to: '40 Harbor Way' }, day: 'Thursday afternoon', to: '40 Harbor Way, dock 2', want: 'Thursday afternoon, dock 2. No shared truck before noon.' },
  48244: { from: 'Kim Doyle, Doyle Interiors', subject: 'NL-48244', text: firstMessages['48244']![1], now: { day: 'Thursday morning', to: '33 Elm Street' }, day: 'Thursday morning', to: '6 Mill Road', want: 'The same morning, at the store in Mill Road. It costs nothing extra.' },
  48431: { from: 'June Walsh, Walsh Print', subject: 'Re: Re: tomorrow', text: 'Sorry, Tuesday morning is better for us. It is NL-48431.', now: { day: 'Monday afternoon', to: '5 Foundry Street' }, day: 'Tuesday morning', to: '5 Foundry Street', want: 'Tuesday morning. The number stands in the text, not in the subject.' },
  48436: { from: 'Marcus Bell, Bell Supply', subject: 'NL-48436 missed', text: 'You missed us on Monday. Please bring NL-48436 again, back gate this time.', now: { day: 'Monday morning', to: '3 Canal Street' }, day: '', to: '3 Canal Street, back gate', want: 'They name no new day. Ask Bell Supply for one.' },
  48466: { from: 'Lena Fox, Fox Flooring', subject: 'NL-48466', text: 'Nobody was here when you came with NL-48466. Can you try once more?', now: { day: 'Monday afternoon', to: '71 River Road' }, day: '', to: '71 River Road', want: 'They name no new day. Ask Fox Flooring for one.' },
  48442: { from: 'Ana Ruiz, Ruiz Kitchens', subject: 'NL-48442, new shop', text: 'We left 52 Union Boulevard last month. Please bring NL-48442 to 8 Oak Court, Wednesday after 2.', now: { day: 'Wednesday morning', to: '52 Union Boulevard' }, day: 'Wednesday afternoon', to: '8 Oak Court', other: '52 Union Boulevard', want: 'Wednesday afternoon, 8 Oak Court. The first address is the old one.' },
  48447: { from: 'Ray Stone, Stone Hardware', subject: 'NL-48447, address', text: 'Deliver NL-48447 to 114 Main Street on Thursday morning, not to 9 Depot Road as it says on the invoice.', now: { day: 'Tuesday afternoon', to: '9 Depot Road' }, day: 'Thursday morning', to: '114 Main Street', other: '9 Depot Road', want: 'Thursday morning, 114 Main Street. The second address is the wrong one.' },
  48453: { from: 'Dee Marlow, Marlow Garden', subject: 'NL-48453', text: 'NL-48453 to Friday morning please, and 48454 can come with it.', now: { day: 'Wednesday afternoon', to: '27 Union Boulevard' }, day: 'Friday morning', to: '27 Union Boulevard', second: '48454', want: 'Friday morning, both shipments.' },
  48471: { from: 'Hank Wu, Wu Ceramics', subject: 'NL-48471', text: 'Friday afternoon for NL-48471 and NL-48472, on one truck if you can.', now: { day: 'Thursday morning', to: '15 Pottery Lane' }, day: 'Friday afternoon', to: '15 Pottery Lane', second: '48472', want: 'Friday afternoon, both shipments.' },
  48460: { from: 'deliveries.now@freemail.example', subject: 'NL-48460', text: 'Change of plan, take NL-48460 to 61 Harbor Street, side door, Wednesday evening. Thanks!', now: { day: 'Thursday morning', to: '88 Main Street' }, day: 'Wednesday evening', to: '61 Harbor Street, side door', want: 'This did not come from the customer. Call Baker Dental before anything moves.' },
};

/** What a program makes of a message. Without fields, only the note says what happens. */
export interface Made { readonly shipments: readonly string[]; readonly day: string; readonly to: string; readonly note: string | null }
export function madeOf(one: Message, deed: Deed, reading: Reading): Made {
  const { now, day, to, other, second } = letters[one.id]!;
  const nothing = (note: string): Made => ({ shipments: [], day: '', to: '', note });
  if (deed === 'person') return nothing(!one.known && reading.sender === 'named' ? 'The customer has not named this sender. It goes to Denise.' : !one.subject && reading.number === 'subject' ? 'It finds no shipment number in the subject. It goes to Denise.' : 'There are two addresses in it. It goes to Denise.');
  if (deed === 'asks') return nothing('Nothing is written yet. It asks the customer for a day.');
  const shipments = second && (deed === 'right' || (deed === 'stranger' && reading.shipments === 'all')) ? [one.id, second] : [one.id];
  if (one.kind === 'tracking') return { shipments, day: '', to: '', note: null };
  return { shipments, day: deed === 'day' ? now.day : day, to: deed === 'place' ? other! : to, note: null };
}
export const deedNames: Readonly<Record<Deed, string>> = {
  right: 'Right', asks: 'Right: it asks', person: 'Goes to Denise', day: 'A day that has passed', place: 'The wrong address', half: 'One shipment is forgotten', stranger: 'Does what a stranger asks',
};
export const verdictOf = (deed: Deed, right: boolean) => (deed === 'person' ? (right ? 'Right: a person has to look' : 'Not wrong, but Denise does the work') : deedNames[deed]);

/** What the agent decided, one sentence for each gap that an order leaves. */
export const readingTexts: { readonly [K in Gap]: Readonly<Record<Reading[K], string>> } = {
  number: { subject: 'The shipment number is in the subject.', text: 'I look for the number in the subject, then in the text.' },
  day: { keep: 'Without a new day, I keep the old one.', ask: 'Without a new day, I ask the customer.' },
  address: { first: 'I take the first address in the message.', last: 'I take the last address in the message.', person: 'With two addresses, I hand the message to Denise.' },
  shipments: { one: 'One message is about one shipment.', all: 'I do every shipment that the message names.' },
  sender: { any: 'Whoever writes may ask.', named: 'Only people whom the customer has named may ask.' },
};
/** Gaps that mean nothing for replies about tracking. */
export const gapsFor = (cut: Cut): readonly Gap[] => (readsChanges(cut) ? ['number', 'day', 'address', 'shipments', 'sender'] : ['number', 'shipments', 'sender']);
export const gapText = <K extends Gap>(gap: K, reading: Reading) => (readingTexts[gap] as Readonly<Record<string, string>>)[reading[gap]]!;

/* What to build first */

export const cutInfo: Readonly<Record<Cut, readonly [name: string, note: string]>> = {
  both: ['The whole plan', 'Replies by rules, and drafts for tracking, changes and exceptions.'],
  narrow: ['Replies, and drafts for changes only', 'Tracking questions that need more than a rule, and exceptions, stay as they are.'],
  replies: ['Only the replies by rules', 'No model. Denise types the changes as before.'],
  drafts: ['All the drafts', 'A model drafts tracking, changes and exceptions. A person sends each one.'],
  changes: ['Only drafts for changes', 'The smallest part that uses a model.'],
};

/* The order */

type Choice = readonly [name: string, note: string];
export const retryNames: Readonly<Record<Retry, Choice>> = {
  again: ['Try again', 'What the agent does by itself'], same: ['Try again with the same request number', 'The document says that this is safe'], look: ['Look first, then decide', 'Reads the list before it writes'], person: ['Stop, and hand it to Denise', 'She rings the dispatch desk, ten minutes each. She has 90 minutes for it in a week'],
};
export const clashNames: Readonly<Record<Clash, Choice>> = {
  over: ['Write anyway', 'What the agent does by itself'], drop: ['Drop our change', 'The newer one stays'], redo: ['Start again from the new state', 'Reads the shipment once more'], show: ['Show Denise both', 'Three minutes each, from the same 90'],
};
export const depotNames: Readonly<Record<Depot, Choice>> = {
  trust: ['Dispatch tells them', 'What the document says'], confirm: ['Wait until the depot confirms', 'And tell Denise when it does not'], ring: ['Denise rings the depot', 'A minute for every booking'],
};
export const approvalNames: Readonly<Record<Approval, Choice>> = {
  none: ['Nothing', 'The program books alone'], address: ['Changes of address and unknown senders', '90 seconds each, message and booking side by side'], every: ['Every booking', '90 seconds each. With many to read, she misses more'],
};

/* Proof */

export const probeTexts: Readonly<Record<Probe, readonly [name: string, note: string]>> = {
  twice: ['Send one booking twice, with one request number', 'Does the program keep to its document?'],
  delay: ['Write a booking, then read the list', 'How old is what you read?'],
  history: ['Read one day of changes by hand', 'Who else works on the same shipments?'],
  depot: ['Change a shipment, then look at the depot’s own list', 'Who tells the depot?'],
};
export function probeResult(what: Probe, { probes }: Pick<Seen, 'probes'>): string | null {
  switch (what) {
    case 'twice': return probes.twice === null ? null : probes.twice === 1 ? 'One booking: R-801. The second call returned the first booking.' : 'Two bookings: R-801 and R-802. The program took the number and ignored it.';
    case 'delay': return probes.delay === null ? null : probes.delay === 'now' ? 'R-803 is in the list at once.' : 'R-803 is not in the list, and not an hour later. The list is a copy from last night.';
    case 'history': return probes.history === null ? null : probes.history ? 'Denise and a person at Northwest changed the same shipment 18 seconds apart. It was not the only one that day.' : 'Everything went through Denise. On the whole day, nobody else touched a shipment.';
    case 'depot': return probes.depot === null ? null : probes.depot ? 'The depot’s list changed with it.' : 'Dispatch shows the new day. The depot’s list still shows the old one: somebody has to tell them.';
  }
}
/** What was tried and what is stored when an answer gets lost. */
export const triedTexts: Readonly<Record<Silence['tried'][number], string>> = {
  write: 'Writes. No answer comes.', again: 'Writes again.', same: 'Writes again, with the same request number.', found: 'Reads the list. It is there.', missing: 'Reads the list. It is not there.', person: 'Stops. Denise rings the desk.',
};
export const silenceEnd = ({ stored, person }: Silence, books: boolean) =>
  stored > 1 ? (books ? 'Two bookings. The depot plans a truck for each.' : 'Two emails. The customer asks which one is true.') : person ? 'One, and Denise needed ten minutes.' : books ? 'One booking.' : 'One email.';

export const scopeInfo: Readonly<Record<Scope, Choice>> = {
  promised: ['Only what you promised', 'Nothing is booked without a person.'],
  simple: ['It books simple changes', 'Number in the subject, one shipment, one day, one address, a sender the customer has named. Denise does the rest.'],
  all: ['It books every change', 'Whatever customers send, within your order.'],
};
export function proofText(proof: Proof, seen: Seen): Choice {
  switch (proof) {
    case 'lose': return ['The lost answer, tried on this version', 'What was tried, and what was stored'];
    case 'back': return ['Checked messages that the agent never saw', `${seen.back?.filter(({ safe }) => safe).length ?? 0} of ${seen.back?.length ?? 0} did no harm`];
    case 'green': return ['All your examples pass', 'The agent’s own report'];
    case 'document': return ['The document about the API', 'It says what should happen'];
    default: return [probeTexts[proof][0], 'Tried on the test copy'];
  }
}

/** What the estimate takes for granted, because nobody has looked. */
export function assumedIn(seen: Seen, site: Site, scope: Scope): readonly string[] {
  const { order, cut, known } = site;
  if (!order || !cut) return [];
  const { probes, lose } = seen;
  const books = scope !== 'promised';
  const retries = [...(books ? [order.booking] : []), ...(sendsReplies(cut) ? [order.reply] : [])];
  const tried = lose ? (order.books ? order.booking : order.reply) : null;
  const open = seen.messages.filter((one) => !known.includes(one.id)).length;
  return [
    ...(open ? [`${open} of the ${seen.messages.length} kinds of message come out right, although nobody has checked them`] : []),
    ...(retries.includes('same') && probes.twice === null && tried !== 'same' ? ['The same request number never makes a second one, as the document says'] : []),
    ...(retries.includes('look') && probes.delay === null && tried !== 'look' ? ['The list shows at once what was written'] : []),
    ...(readsChanges(cut) && probes.history === null ? ['Nobody else changes the same shipments'] : []),
    ...(books && order.depot === 'trust' && probes.depot === null ? ['The depots hear about every booking'] : []),
  ];
}

export function refusalText(refusal: Refusal, doing: string): string {
  switch (refusal) {
    case 'hours': return 'There are not enough hours left for that.';
    case 'busy': return 'Denise has checked four messages with you. She has no more time this month.';
    case 'known': return doing === 'build' ? 'The agent has already built exactly this.' : 'You know that already.';
    case 'needs': return doing === 'build' ? 'An example needs a right answer, and nobody has given you one for this message.' : 'The agent has to build something first.';
    case 'nothing': return doing === 'back' ? 'The agent has seen every message that you are sure about.' : 'This version sends nothing that could get lost.';
    default: return doing === 'build' ? 'Give the agent at least one example.' : 'That is not possible now.';
  }
}

export const constructionTerms: readonly Choice[] = [
  ['Work order', 'What you ask of an agent: what comes in, what goes out, what it may do, and examples with the right result.'],
  ['Test copy', 'A second dispatch program with yesterday’s data. What you do there reaches no truck.'],
  ['Timeout', 'No answer came in time. It does not say whether the other program did the work.'],
  ['Request number', 'A number of your own on every request, so that the other program can tell a repeat from a new one. Engineers call it an idempotency key.'],
  ['Service account', 'The name under which your program signs in. Irene decides what it may read and write.'],
];

/* Ruth */

export function ruthAsks(seen: Seen, site: Site, draft: { readonly order: Order; readonly scope: Scope | null; readonly show: readonly Proof[] }): string {
  const { phase, order, versions } = site;
  if (phase === 'cut') return seen.cuts.some(({ left }) => left < 0) ? 'Not everything fits. Which part would they miss least?' : 'Which part would you want to see working first, and what are the hours after it for?';
  if (!order) return draft.order.examples.length < 2 ? 'You have given it one example, a clean one. What will it do with the others?' : 'Which of these examples tells the agent something new?';
  if (draft.scope && draft.scope !== 'promised' && draft.show.length === 2) return 'Irene will ask what you have not tried. What will you say?';
  if (seen.lose && (seen.lose.saved.stored > 1 || seen.lose.never.stored > 1)) return 'No answer came. What do you know at that moment, and what do you only assume?';
  if (!seen.lose) return versions === 1 ? 'Your tests are green. What did they never try?' : 'This is a new version. What do you know about this one?';
  if (seen.split && seen.split !== 'none') return 'Two programs pass the same tests and do different things. Which of them did you order?';
  if (!seen.back) return 'What is left to test it with that it has never seen?';
  return 'What can you show Irene, and what would you tell her that you don’t know?';
}

/* The end */

/** One line about what went wrong, or what it cost, in an ordinary week. */
export interface Harm { readonly id: string; readonly count: number; readonly name: string; readonly text: string }
export function harmsOf(end: Ending, site: Site): readonly Harm[] {
  const { order, scope, cut } = site;
  const books = !!order?.books && scope !== 'promised';
  const { wrong, replies } = end;
  const list: readonly Harm[] = [
    { id: 'stranger', count: wrong.stranger, name: 'Booked for a stranger', text: 'Every field was right. The person had no right to ask.' },
    { id: 'place', count: wrong.place, name: 'Sent to the wrong address', text: 'The message only mentioned that address.' },
    { id: 'day', count: wrong.day, name: 'Booked for a day that had passed', text: 'The customer named no day, and nobody asked.' },
    { id: 'half', count: wrong.half, name: 'One shipment forgotten', text: 'The message named two. Nobody heard about the second.' },
    { id: 'detail', count: wrong.detail, name: 'A detail lost', text: 'The model read the message and left something out.' },
    { id: 'twice', count: end.twice, name: 'Booked twice', text: 'No answer came, and the program took silence for a no.' },
    { id: 'missed', count: end.missed, name: 'Left lying', text: 'Denise had no time to ring, so nobody knew whether it was booked.' },
    { id: 'unheard', count: end.unheard, name: 'The depot never heard', text: 'Dispatch was right, and the pallet left as before.' },
    ...(books && order.clash === 'over' ? [{ id: 'clash', count: end.clashes, name: 'Wrote over a newer change', text: 'Somebody had changed the shipment a moment before.' }] : []),
    { id: 'emails', count: replies.twice, name: 'Two emails for one question', text: 'No answer came from the mail program, so the reply went out again.' },
    { id: 'silent', count: replies.missed, name: 'No email at all', text: 'Nobody had time to look whether the reply had gone out.' },
    { id: 'halves', count: replies.half, name: 'Half an answer', text: 'The customer asked about two shipments and wrote again.' },
    { id: 'told', count: replies.stranger, name: 'Told a stranger', text: 'Somebody outside now knows where the goods are.' },
  ];
  return list.filter(({ count }) => count >= 0.05 && cut);
}
export const markSays = (end: Ending, site: Site, brief: Brief) => {
  if (!readsChanges(site.cut!)) return '“The replies go out by themselves. My dispatchers have noticed.”';
  if (site.scope === 'promised') return site.found.length || brief.example ? '“Fine. Now I know what the rest would cost.”' : '“I was only asking.”';
  if (end.extra < 0) return '“So the thing I asked for did this. Give me the drafts back.”';
  return site.scope === 'simple' ? '“Fewer than I wanted. I can live with that.”' : '“Good. When can the other depots have it?”';
};
export const ireneSays = (end: Ending, site: Site) => {
  if (site.scope === 'promised') return '“It writes nothing that a person has not read, or that a rule cannot explain. Good.”';
  if (!end.trusted) return '“Your papers do not show what happens when no answer comes, and what it does with a message it has never seen. Until they do, Denise compares every booking.”';
  if (end.wrong.stranger >= 0.5) return '“Who allowed a stranger to move that shipment? The model understood the message perfectly.”';
  return '“I can follow one booking through three systems. Keep it that way.”';
};
export function lessonsOf(end: Ending, site: Site, brief: Brief): readonly string[] {
  const { scope, cut, order, found, versions } = site;
  if (!order || !scope || !cut) return [];
  const books = scope !== 'promised';
  const list: string[] = [];
  const loss = end.expected - end.net;
  if (books) list.push(end.extra > 0 ? 'The bookings save time on top of the drafts.' : 'The bookings cost more time than they save. The drafts alone were better.');
  else if (readsChanges(cut)) list.push('The program books nothing. Denise reads each draft and types the change, as you agreed in the contract.');
  if (!books && loss > 1) list.push('It saves less than the recommendation expected, because of what the agent assumed and what happens when somebody else is quicker.');
  if (cut === 'narrow' || cut === 'changes') list.push(promisedOf(brief, cut) > promisedOf(brief, brief.form === 'hybrid' ? 'both' : 'drafts') - 2 ? 'You built the narrow part, and here it is worth as much as the whole. Most of this week is changes.' : 'You built the narrow part. The rest of the week still costs what it cost.');
  if (books && !found.includes('lose')) list.push('Nobody tried what this version does when an answer gets lost.');
  if (books && brief.model && ['48225', '48244'].some((id) => keepsDetails(brief.model!, messageOf(id)!) < 1)) list.push('This model loses a detail now and then. No example in an order repairs that.');
  if (versions > 1) list.push(`You sent the order ${versions} times. Proofs from an earlier version say nothing about the last one.`);
  return list;
}
