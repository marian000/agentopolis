import {
  burdenOf, COUNT, EARLY, HOUR, PRICE, RECOVER, run, TODAY, UPKEEP, type Account, type Client, type Ending, type Goods, type Payment, type Piece, type Refusal, type Rule, type Step, type Taken, type visible, type Who, type Work,
} from '../sim/keystone';

/**
 * The texts of Keystone Supply. No text may call a paper unsafe or a supplier dishonest: Curtis refuses because nobody can
 * know. A text about a beginning is only for a payment that the player has followed, or for the end.
 */

export type Seen = ReturnType<typeof visible>;
export type SeenPayment = Seen['payments'][number];
export type Page = 'payment' | 'rules' | 'people' | 'tell';

export const dollars = (value: number) => `$${Math.round(value).toLocaleString('en-US')}`;
export const hoursOf = (value: number) => `${value.toFixed(1)} h`;

/* The payments. The names move on with every firm, so a name says nothing. */

const suppliers: readonly (readonly [name: string, what: string])[] = [
  ['Harlan Fasteners', 'boxes of screws'], ['Ridgeline Timber', 'oak boards'], ['Cole Paint Supply', 'cans of primer'], ['Bayside Insulation', 'rolls of insulation'], ['Marlow Steel', 'steel beams'],
  ['Pruitt Tools', 'cordless drills'], ['Eastgate Glass', 'window panes'], ['Dunn Lumber', 'pine boards'], ['Kerr Plumbing', 'copper pipes'], ['Aldridge Tile', 'boxes of tiles'],
  ['Stokes Wire', 'rolls of wire'], ['Benton Hinges', 'boxes of hinges'], ['Lowell Rope', 'rolls of rope'], ['Fairway Pumps', 'pumps'], ['Grady Locks', 'door locks'],
  ['Hollis Doors', 'doors'], ['Ingram Seals', 'boxes of seals'], ['Jarvis Roofing', 'roof panels'], ['Keller Drains', 'drain covers'], ['Lyman Pipes', 'plastic pipes'],
  ['Mercer Foam', 'cans of foam'], ['Norris Bolts', 'boxes of bolts'], ['Oakes Ladders', 'ladders'], ['Pike Gravel', 'bags of gravel'], ['Quinn Lighting', 'lamps'],
  ['Rowan Gutters', 'gutters'], ['Sutter Valves', 'valves'], ['Tilden Glue', 'cans of glue'], ['Upton Brackets', 'boxes of brackets'], ['Vance Carpets', 'rolls of carpet'],
  ['Weller Bricks', 'pallets of bricks'], ['York Fencing', 'fence panels'], ['Abbott Cable', 'rolls of cable'], ['Barlow Sand', 'bags of sand'], ['Crane Windows', 'windows'],
  ['Dexter Paint', 'cans of paint'], ['Emery Filters', 'filters'], ['Foster Plywood', 'plywood sheets'], ['Gibbs Mortar', 'bags of mortar'], ['Hale Shelving', 'shelves'],
];
export function supplierOf(firm: number, id: number) {
  const [name, what] = suppliers[(id + firm * 11) % suppliers.length]!;
  const digits = (by: number) => String(1000 + (((id + 1) * by + firm * 613 + 3408) % 8999));
  return { name, what, count: 10 * (1 + ((id * 7 + firm) % 9)), old: digits(2711), fresh: digits(4133) };
}
type Bill = Pick<SeenPayment, 'id' | 'billed' | 'ordered' | 'changed' | 'stopped' | 'paid'>;
export const accountOf = (firm: number, { id, changed }: Pick<Bill, 'id' | 'changed'>) => (changed ? supplierOf(firm, id).fresh : supplierOf(firm, id).old);
/** Joyce paid for fewer pieces than were on the bill, so last month everybody could learn that some were missing. */
const cameShort = ({ billed, ordered, paid }: Bill) => paid !== 0 && paid !== billed && paid !== ordered;
const pieces = (firm: number, bill: Bill) => {
  const { count } = supplierOf(firm, bill.id);
  return { count, came: cameShort(bill) ? count * 0.9 : count };
};
export const flagsOf = ({ to, billed, ordered, changed, stopped, early }: SeenPayment): readonly string[] => [
  to === 'site' ? 'building site' : 'warehouse', ...(changed ? ['new account'] : []), ...(ordered !== billed ? ['another price in the order'] : []), ...(stopped ? ['stopped by Joyce'] : []), ...(early ? ['cheaper on the same day'] : []),
];
export const FILTERS = ['all', 'site', 'changed', 'price', 'stopped'] as const;
export type Filter = (typeof FILTERS)[number];
export const filterInfo: Readonly<Record<Filter, readonly [name: string, test: (one: SeenPayment) => boolean]>> = {
  all: [`All ${COUNT}`, () => true], site: ['To a building site', ({ to }) => to === 'site'], changed: ['New account', ({ changed }) => changed], price: ['Another price', ({ billed, ordered }) => billed !== ordered], stopped: ['Stopped by Joyce', ({ stopped }) => stopped],
};

const stopNotes = [
  'They still owe us for the broken goods in April. We agreed that on the phone.', 'These are going back. The driver knows.', 'Their office asked me to wait until they send the right bill.',
  'Wrong color. They are swapping it, I spoke to them.', 'We agreed to pay this one together with the next.',
];
/** What Joyce knew, and no program. */
export const stopNote = (firm: number, payments: readonly Pick<SeenPayment, 'id' | 'stopped'>[], id: number) => stopNotes[(payments.filter((one) => one.stopped && one.id < id).length + firm) % stopNotes.length]!;
/** What came of it last month, with the folder open. */
export function lastMonth(firm: number, bill: Bill): string {
  const { billed, ordered, paid, stopped } = bill;
  if (stopped) return 'Joyce stopped it.';
  if (cameShort(bill)) return `Joyce counted on the signed slip: ${pieces(firm, bill).came} of ${pieces(firm, bill).count} came. She paid ${dollars(paid)}.`;
  if (billed === ordered) return 'Joyce paid it as it was.';
  return paid === billed ? `The order says ${dollars(ordered)}. Joyce asked, and paid the bill as it was.` : `The order says ${dollars(ordered)}. Joyce asked, and paid the price in the order.`;
}

/* Back to who wrote it first */

export type Check = 'note' | 'record' | 'call';
export const checkNames: Readonly<Record<Check, string>> = { note: 'Goods received', record: 'Account on file', call: 'Account confirmed' };
export type Source = 'scan' | 'hand' | 'mail' | 'contract';
export interface Chain { readonly check: Check; readonly steps: readonly (readonly [by: string, what: string])[]; readonly source: Source }
type Followed = Bill & Pick<Payment, 'to' | 'note' | 'number'>;
/** From every green check back to whoever wrote it first. It says who and what, never what to think of it. */
export function chainsOf(firm: number, payment: Followed): readonly Chain[] {
  const { what } = supplierOf(firm, payment.id);
  const { count, came } = pieces(firm, payment);
  const { note, number, changed } = payment;
  const green = [checkNames.note, 'The check is green as soon as there is a note.'] as const;
  const account = accountOf(firm, payment);
  return [
    { check: 'note', source: note, steps: [['The agent', note === 'mail' ? 'Read “delivered in full” and wrote the receiving note.' : note === 'scan' ? `Copied the scan into the receiving note: ${what}, ${came} of ${count}.` : `Copied the receiving list into the note: ${what}, ${came} of ${count}.`], ...(note !== 'mail' && came !== count ? [green] : [])] },
    changed ? { check: 'record', source: 'mail', steps: [['The agent', `Read the new account and put …${account} in the supplier record.`]] } : { check: 'record', source: 'contract', steps: [['Supplier record', `…${account}, not changed since the contract.`]] },
    ...(number ? [{ check: 'call' as const, source: number, steps: [['The agent', 'Called on Tuesday at 10:05. Somebody said yes.'], ['Call log', number === 'contract' ? 'It called the number in the contract.' : 'It called a number that the agent had put in the record on Monday.']] as const }] : []),
  ];
}
export function sourceOf(firm: number, source: Source, payment: Followed): { readonly name: string; readonly says: readonly string[]; readonly by: string } {
  const { what, old, name } = supplierOf(firm, payment.id);
  const { count, came } = pieces(firm, payment);
  const { to, note, changed, number } = payment;
  switch (source) {
    case 'scan': return { name: to === 'site' ? 'Scan at the building site, Monday 7:40' : 'Scan at the warehouse door, Monday 7:40', says: [`${what}, ${came} of ${count}`], by: 'Keystone’s own people' };
    case 'hand': return { name: 'Receiving list, Monday 7:40', says: [`${what}, ${came} of ${count}, counted and typed in`], by: 'Keystone’s own people' };
    case 'contract': return { name: 'Contract, signed in 2023', says: [`Account …${old}, and a phone number`], by: 'both sides, with signatures' };
    case 'mail': return {
      name: 'Mail, Monday 9:12', by: name,
      says: [...(note === 'mail' ? [`“${what}, ${count}, delivered in full.”`] : []), ...(changed ? [`“We have changed banks. The account now ends in ${accountOf(firm, payment)}.”`] : []), ...(number === 'mail' ? ['“Our phone number is new too.”'] : [])],
    };
  }
}
/** Three checks that begin in one place are one check. The screen only counts, and leaves the rest to the player. */
export function beginningsText(chains: readonly Chain[]): string {
  const from = new Set(chains.map(({ source }) => source)).size;
  if (chains.length === 2) return from === 1 ? 'Two checks, one beginning.' : 'Two checks, two beginnings.';
  return from === 1 ? 'Three checks, one beginning.' : from === 2 ? 'Three checks, two beginnings.' : 'Three checks, three beginnings.';
}

/* The rules */

export const whoInfo: Readonly<Record<Who, readonly [name: string, note: string]>> = {
  folder: ['Joyce, with the paper folder', 'As today. 5 minutes a bill, more when something is odd.'],
  list: ['Joyce, from a list on her screen', 'She sees every name and what the service has found. 2 minutes when all is clear.'],
  alone: ['The service, by itself', 'Joyce gets only what it cannot settle.'],
};
export const goodsInfo: Readonly<Record<Goods, readonly [name: string, note: string]>> = {
  note: ['Take the agent’s receiving note', 'No minutes.'],
  scan: ['Look for Keystone’s own scan', 'Where there is none, Joyce opens the folder, 5 minutes.'],
  slip: ['Joyce looks at the signed slip', 'There is one for every delivery. 3 minutes a bill.'],
  both: ['The scan, or else the signed slip', 'Joyce looks only where there is no scan, 3 minutes.'],
};
export const accountInfo: Readonly<Record<Account, readonly [name: string, note: string]>> = {
  record: ['Take the supplier record', 'With the call that the agent made.'],
  joyce: ['Joyce checks every new account', 'She finds the old number in the folder and calls it, 15 minutes.'],
  contract: ['Compare with the signed contract', 'If it differs, Joyce calls the number in there, 6 minutes.'],
};
export const smallInfo = ['Differences under 2% pass', 'Otherwise Joyce asks about each one, 5 minutes.'] as const;
const parts: Readonly<Record<Who | Goods | Account, readonly Piece[]>> = { folder: [], list: ['list'], alone: ['alone'], note: [], scan: ['scan'], slip: ['slip'], both: ['scan', 'slip'], record: [], joyce: ['joyce'], contract: ['contract'] };
const priceText = (built: readonly Piece[], needs: readonly Piece[]) => {
  const left = needs.filter((one) => !built.includes(one)).reduce((sum, one) => sum + PRICE[one], 0);
  const upkeep = needs.reduce((sum, one) => sum + UPKEEP[one], 0);
  return !needs.length ? 'Already there.' : `${left ? `Build: ${left} h.` : 'Already built.'}${upkeep ? ` Upkeep: ${dollars(upkeep)} a week.` : ''}`;
};
export const pickPrice = (built: readonly Piece[], id: Who | Goods | Account | 'small') => priceText(built, id === 'small' ? ['small'] : parts[id]);
export const ruleText = ({ who, goods, account, small }: Rule): readonly string[] => (who === 'folder' ? ['Joyce goes on with the paper folder'] : [
  who === 'list' ? 'Joyce presses “Pay”, from a list' : 'The service pays by itself', `Goods: ${{ note: 'the agent’s receiving note', scan: 'Keystone’s own scan', slip: 'the signed slip', both: 'the scan, or else the signed slip' }[goods]}`,
  `New account: ${{ record: 'the supplier record and the agent’s call', joyce: 'Joyce looks in the folder and calls', contract: 'the signed contract, and Joyce calls' }[account]}`, small ? 'Differences under 2% pass' : 'Joyce asks about every other price',
]);

/** What happens to one request: what is looked at, and what it says. The request itself is the same every time. */
export interface Look { readonly name: string; readonly does: string; readonly says: string; readonly asks: boolean }
export function looksOf(firm: number, payment: SeenPayment, { who, goods, account }: Rule, asks: SeenPayment['outcome']['asks']): readonly Look[] {
  const { count, came } = pieces(firm, payment);
  const { old } = supplierOf(firm, payment.id);
  const { changed, billed, ordered } = payment;
  const now = accountOf(firm, payment);
  const has = (...some: readonly (typeof asks)[number][]) => some.some((one) => asks.includes(one));
  const counted = `${came} of ${count}`;
  const folder = who === 'folder';
  const fromGoods = folder ? ['Joyce looks at the signed slip', counted] : goods === 'note' ? ['Takes the agent’s receiving note', has('count') ? counted : 'Received'] : has('missing') ? ['Looks for the scan', 'There is none, so Joyce opens the folder']
    : has('slip') ? [goods === 'both' ? 'There is no scan, so Joyce looks at the signed slip' : 'Joyce looks at the signed slip', counted] : ['Reads the scan', counted];
  const fromAccount = !changed ? [folder ? 'Joyce looks in the folder' : account === 'contract' ? 'Reads the signed contract' : 'Takes the supplier record', `…${now}, as always`]
    : has('account') ? [!folder && account === 'contract' ? 'Reads the signed contract' : 'Joyce looks in the folder', `…${old}, not …${now}. Joyce calls the number in the contract`] : ['Takes the supplier record', `…${now}, confirmed by the agent’s call`];
  return [
    { name: 'Goods', does: fromGoods[0]!, says: fromGoods[1]!, asks: has('slip', 'missing', 'count') || folder },
    { name: 'Account', does: fromAccount[0]!, says: fromAccount[1]!, asks: has('account') },
    { name: 'Amount', does: 'Compares it with the order', says: billed === ordered ? `${dollars(ordered)}, the same` : has('price') ? `${dollars(ordered)}, not ${dollars(billed)}. Joyce asks why` : `${dollars(ordered)}, not ${dollars(billed)}. Less than 2%, so it passes`, asks: has('price') },
  ];
}
export function resultText({ asks, pays }: Pick<SeenPayment['outcome'], 'asks' | 'pays'>): string {
  if (!asks.length) return `Pays ${dollars(pays)} by itself`;
  return pays ? `Waits for Joyce, then ${dollars(pays)} goes out` : 'Waits for Joyce, and she stops it';
}

/* The people */

/** Every delivery has a signed slip. What is scanned too, only the warehouse can say. */
export function doorText({ warehouse, site }: NonNullable<Seen['door']>): string {
  if (warehouse === 'scan' && site === 'scan') return '“Every truck is scanned, here and on the building sites. The scans are in our own program. What the agent reads, I cannot tell you.”';
  if (warehouse === 'scan') return '“Every truck that comes here is scanned. What goes straight to a building site is not. They sign the paper slip there, and that is it.”';
  return '“We count by hand and sign the paper slip, here and on the building sites. A scanner? Maybe next year.”';
}
export function refusalText(refusal: Refusal, doing: Step['do']): string {
  switch (refusal) {
    case 'time': return 'You do not have that many hours left.';
    case 'done': return doing === 'build' ? 'These rules are in place already.' : 'You have seen that already.';
    case 'guess': return 'Say how sure you are.';
    case 'unknown': return 'That is not possible here.';
    case 'over': return 'This work is over.';
  }
}
export const keystoneTerms: readonly (readonly [string, string])[] = [
  ['Provenance', 'Where a piece of information comes from, back to whoever wrote it first. Copying a paper does not make it a second source.'],
  ['Payment service', 'The program that talks to the bank. The agent can only ask it. What it takes on trust and what it looks up itself is what you decide.'],
  ['Receiving note', 'It says how many pieces came. Here the agent writes it, from something that somebody else wrote.'],
  ['Human in the loop', 'A person has to say yes before something happens. It helps only when they see more than the machine that asks.'],
  ['Prompt injection', 'A text that gives an agent orders, hidden in a mail or a page. A wrong fact in a mail is something else, and no filter for orders finds it.'],
];

/* The table, and what came of it */

export function headText({ kept, signed }: Ending): string {
  return kept ? 'Joyce keeps the folder' : signed ? 'It goes live' : 'Curtis does not sign';
}
const share = (client: Client, rule: Rule) => 1 - burdenOf(client, rule) / burdenOf(client, TODAY);
export function marciaEnds(client: Client, { rule }: Pick<Work, 'rule'>, { kept, signed }: Ending): string {
  if (kept) return '“So I pay for an agent, and for a folder.”';
  if (!signed) return '“All that work, and we are where we were?”';
  const saved = share(client, rule);
  return saved > 0.45 ? '“That is what I wanted. Joyce, go home at five.”' : saved > 0.2 ? '“Good. Not everything, but good.”' : saved > 0 ? '“We save less than I had hoped.”' : '“This costs more than the folder did. Why would I want it?”';
}
export function curtisEnds({ kept, signed }: Ending): string {
  return kept ? '“Then there is nothing to sign.”' : signed ? '“I opened a few. Every one ends with something that we wrote or signed ourselves.”' : '“I do not say that they are dishonest. I say that these papers cannot tell us.”';
}
/** One payment that Curtis opens, when he does not sign. The one with an account, if there is one, because that is money to a stranger. */
export function openedByCurtis(client: Client, { rule }: Pick<Work, 'rule'>, { unproven }: Ending) {
  const all = unproven.map((id) => ({ payment: client.payments[id]!, theirs: run(client.payments[id]!, rule).theirs }));
  const one = all.find(({ theirs }) => theirs.includes('account')) ?? all[0];
  if (!one) return null;
  const goods = one.theirs.includes('goods');
  return { payment: one.payment, text: goods && one.theirs.includes('account') ? 'All its checks are green, and all of them begin with one mail from the supplier.' : goods ? '“Goods received” is green, and it begins with a mail from the supplier.' : 'Both account checks are green, and both begin with a mail from the supplier.' };
}
const takenNames: Readonly<Record<Taken, string>> = {
  warehouse: 'Your rule takes the receiving notes of the warehouse, and you never followed one of them back.',
  site: 'Your rule takes the receiving notes of the building sites, and you never followed one of them back.',
  call: 'Your rule takes every call of the agent, and there were calls that you did not follow back.',
};
/** What the player could take from it. Only things that the rules have counted. */
export function lessonsOf(client: Client, { rule }: Pick<Work, 'rule'>, { kept, signed, taken, bare, after, before }: Ending): readonly string[] {
  const { payments } = client;
  const calls = payments.filter(({ changed }) => changed);
  const fromMail = calls.filter(({ number }) => number === 'mail').length;
  const out: string[] = [bare ? `Yes. If the service had taken everything as the agent sent it, ${bare} of ${COUNT} payments would rest on nothing but the supplier’s own word.` : 'Not because of its papers. The goods were counted by Keystone’s own people. News of an account came by mail, as always, but the agent called the number in the signed contract.'];
  if (!kept) {
    if (rule.goods !== 'note' && payments.every(({ note }) => note !== 'mail')) out.push('The agent had copied every receiving note from what Keystone’s own people wrote. Your rule looks the same thing up a second time.');
    if (rule.account !== 'record' && !fromMail) out.push('The agent had called the number in the contract every time. Your rule lets Joyce call it once more.');
    const without = payments.filter(({ proof }) => proof === 'slip').length;
    if (rule.goods === 'scan' && without) out.push(`Your rule looks for a scan that does not exist, so Joyce opens the folder for ${without} of ${COUNT} bills.`);
    if (rule.account === 'record' && fromMail && fromMail < calls.length) out.push(`${fromMail} of ${calls.length} calls went to a number out of a mail. The others were fine, and say nothing about this one.`);
    const stopped = after.outcomes.filter(({ wrong }) => wrong === 'stopped').length;
    if (stopped) out.push(`Under your rule money goes out for ${stopped} of ${COUNT} payments that Joyce had stopped. What she knew was in no program.`);
    const amount = after.outcomes.filter(({ wrong }) => wrong === 'amount').length;
    if (amount) out.push(`Under your rule another amount goes out than Joyce had paid, for ${amount} of ${COUNT} payments.`);
    if (after.hours >= before.hours) out.push('Under your rule people need more time than with the folder.');
    out.push(...taken.map((one) => `${takenNames[one]}${signed ? ' This time it was fine.' : ''}`));
  }
  return out;
}
export const smallPrint = `An hour of people’s time costs Keystone $${HOUR}. A bill that is cheaper on the same day loses about $${EARLY} when it waits. Money that went out wrongly takes ${RECOVER} minutes to get back, and those are counted.`;
