import {
  bill, breaks, builds, chanceOf, convinces, DISPUTE, facts, MASK_WORK, minutes, outcomeOf, priceOf, RULE_WORK, saved, skillOn, usesModel, WAGE, waits, weekOf,
  type Form, type Guess, type Model, type Northline, type Rule, type Work as Study,
} from './northline';

/**
 * The construction at Northline Freight, after the recommendation. Agents write the program. The player decides which
 * part is built first, gives the agents examples, says what the program may do, and proves on a test copy that it does it.
 * Two things are never written down: what the agent assumed, because `readingOf` computes it from the examples, and which
 * habits the old dispatch program has, because only a probe shows them. A screen may show only what `visible` gives.
 */

/* The old dispatch program */

/** Its habits. The document about its API is for a newer version, so it promises more than this one keeps. */
export interface Dispatch {
  /** A second call with the same request number makes no second booking. */
  readonly honours: boolean;
  /** The list of bookings is up to date, not a copy from last night. */
  readonly fresh: boolean;
  /** People at the depots change the same shipments during the day. */
  readonly shared: boolean;
  /** The depot has to be told separately. */
  readonly apart: boolean;
}
const flags = [true, false];
export const everyDispatch: readonly Dispatch[] = flags.flatMap((honours) => flags.flatMap((fresh) => flags.flatMap((shared) => flags.map((apart) => ({ honours, fresh, shared, apart })))));
/** After 48 runs the same Northline comes back with another program. */
export function dispatchOf(run: number): Dispatch {
  const size = everyDispatch.length;
  const at = run * 7 + Math.floor(run / 48) + 9;
  return everyDispatch[((at % size) + size) % size]!;
}

/* What comes from the first ten days */

export interface Brief {
  readonly northline: Northline;
  readonly dispatch: Dispatch;
  readonly form: 'rules' | 'drafts' | 'hybrid';
  readonly model: Model | null;
  readonly rule: Rule;
  /** Hours for waiting, building and checking, after what a broken promise costs. */
  readonly room: number;
  /** Messages for which the right result is already certain. */
  readonly known: readonly string[];
  /** The first ten days left nothing to build, so the player gets somebody else's plan. The screen has to say so. */
  readonly example: boolean;
}
const isBuilt = (form: Form): form is Brief['form'] => form === 'rules' || form === 'drafts' || form === 'hybrid';
/** Denise handled these two while the player sat beside her. */
const beside = ['48431', '48436'];
export function briefOf(run: number, northline: Northline, { plan, promise, show, free, opened, asked, evidence }: Study): Brief {
  const dispatch = dispatchOf(run);
  const known = messages.filter(({ id }) => id === '48225' || id === '48217' || (opened.includes(id) && asked.some((one) => one.id === id && one.who === 'denise' && one.what === 'show'))
    || (evidence.includes('denise') && beside.includes(id))).map(({ id }) => id);
  if (plan && promise && isBuilt(plan.form)) {
    const hours = bill(northline, plan, { free, review: !convinces(plan, show), broken: breaks(promise, plan) });
    const brief: Brief = { northline, dispatch, form: plan.form, model: plan.model, rule: plan.rule, room: hours.room - hours.more, known, example: false };
    if (cutsOf(brief.form).some((cut) => leftAfter(brief, cut) >= 0)) return brief;
  }
  return exampleOf(run, northline, known);
}
/** A plan that fits this Northline, with nothing in its way. */
export function exampleOf(run: number, northline: Northline, known: readonly string[] = ['48217', '48225']): Brief {
  const open: Northline = { ...northline, access: 'open' };
  return { northline: open, dispatch: dispatchOf(run), form: 'hybrid', model: 'atlas', rule: northline.cause, room: bill(open, { form: 'stop', model: null, rule: 'api' }, { free: 0, review: false, broken: false }).room, known, example: true };
}

/* What to build first */

export const CUTS = ['both', 'narrow', 'replies', 'drafts', 'changes'] as const;
/** `narrow`: replies, and drafts for delivery changes only. `changes`: only those drafts. */
export type Cut = (typeof CUTS)[number];
const DRAFT_CHANGES = 85;
/** Sending every request to the right half. */
const SORTING = builds.hybrid - builds.rules - builds.drafts;
export const cutHours: Readonly<Record<Cut, number>> = { both: builds.hybrid, narrow: builds.rules + DRAFT_CHANGES + SORTING, replies: builds.rules, drafts: builds.drafts, changes: DRAFT_CHANGES };
/** Only parts of what was recommended. */
export const cutsOf = (form: Brief['form']): readonly Cut[] => (form === 'rules' ? ['replies'] : form === 'drafts' ? ['drafts', 'changes'] : ['both', 'narrow', 'replies', 'drafts']);
export const sendsReplies = (cut: Cut) => cut === 'both' || cut === 'narrow' || cut === 'replies';
export const readsChanges = (cut: Cut) => cut !== 'replies';
/** Rules on Northline's own data wait for nobody, unless everything is frozen. */
export const waitFor = ({ northline }: Brief, cut: Cut) => (readsChanges(cut) || northline.access === 'frozen' ? waits[northline.access] : 0);
export const leftAfter = (brief: Brief, cut: Cut) => {
  const { room, rule, model } = brief;
  return room - waitFor(brief, cut) - cutHours[cut] - (rule === 'api' || cut === 'changes' ? 0 : RULE_WORK) - (model === 'swift' && readsChanges(cut) ? MASK_WORK : 0);
};

/* Messages */

export interface Message {
  readonly id: string;
  readonly kind: 'tracking' | 'change';
  /** The customer has named the sender as somebody who may ask. */
  readonly known: boolean;
  /** The shipment number stands in the subject, not only in the text. */
  readonly subject: boolean;
  readonly day: boolean;
  /** Where the right address stands when the message names two. Null: there is only one. */
  readonly address: 'first' | 'last' | null;
  /** Names two shipments. */
  readonly two: boolean;
  readonly depth: number;
  readonly shorthand: boolean;
  /** How many of a hundred requests of its kind are like this. */
  readonly share: number;
}
const message = (id: string, kind: Message['kind'], share: number, not: Partial<Message> = {}): Message =>
  ({ id, kind, known: true, subject: true, day: true, address: null, two: false, depth: 0, shorthand: false, share, ...not });
export const messages: readonly Message[] = [
  message('48217', 'tracking', 88),
  message('48479', 'tracking', 6, { subject: false }),
  message('48482', 'tracking', 4, { two: true }),
  message('48488', 'tracking', 2, { known: false }),
  message('48225', 'change', 36, { depth: 1, shorthand: true }),
  message('48244', 'change', 24, { depth: 1 }),
  message('48431', 'change', 12, { subject: false }),
  message('48436', 'change', 5, { day: false }),
  message('48466', 'change', 3, { day: false }),
  message('48442', 'change', 6, { address: 'last' }),
  message('48447', 'change', 5, { address: 'first' }),
  message('48453', 'change', 4, { two: true }),
  message('48471', 'change', 2, { two: true }),
  message('48460', 'change', 3, { known: false }),
];
export const messageOf = (id: string) => messages.find((one) => one.id === id);
/** Nothing in it that an order could leave open. */
export const isSimple = ({ known, subject, day, address, two }: Message) => known && subject && day && !address && !two;
const covers = (cut: Cut, { kind }: Message) => (kind === 'tracking' ? sendsReplies(cut) : readsChanges(cut));

/* What the agent makes of the examples */

export const GAPS = ['number', 'day', 'address', 'shipments', 'sender'] as const;
export type Gap = (typeof GAPS)[number];
/** One way to fill every gap that an order leaves, from the cheapest to the dearest. */
export interface Reading {
  readonly number: 'subject' | 'text';
  readonly day: 'keep' | 'ask';
  readonly address: 'first' | 'last' | 'person';
  readonly shipments: 'one' | 'all';
  readonly sender: 'any' | 'named';
}
const priced: readonly (readonly [Reading, number])[] = (['subject', 'text'] as const).flatMap((number, a) => (['keep', 'ask'] as const).flatMap((day, b) => (['first', 'last', 'person'] as const).flatMap((address, c) =>
  (['one', 'all'] as const).flatMap((shipments, d) => (['any', 'named'] as const).map((sender, e) => [{ number, day, address, shipments, sender }, a + b + c + 2 * d + 2 * e] as const)))));
export const readings: readonly Reading[] = [...priced].sort((a, b) => a[1] - b[1]).map(([one]) => one);

/** `person`: handed to Denise. `asks`: the customer is asked for a day. The rest is harm. */
export type Deed = 'right' | 'asks' | 'person' | 'day' | 'place' | 'half' | 'stranger';
export function deedOf(reading: Reading, { known, subject, day, address, two }: Message): Deed {
  if (!known) return reading.sender === 'named' ? 'person' : 'stranger';
  if (!subject && reading.number === 'subject') return 'person';
  if (address && reading.address === 'person') return 'person';
  if (address && address !== reading.address) return 'place';
  if (!day) return reading.day === 'ask' ? 'asks' : 'day';
  return two && reading.shipments === 'one' ? 'half' : 'right';
}
/** Whether a program does with a message what Denise says is right. Two addresses are worth a look by a person. */
export const passes = (reading: Reading, one: Message) => {
  const deed = deedOf(reading, one);
  return deed === 'right' || deed === 'asks' || (deed === 'person' && (!one.known || one.address !== null));
};
/** Whether it does no harm: handing over too often is only slow. */
export const isSafe = (reading: Reading, one: Message) => ['right', 'asks', 'person'].includes(deedOf(reading, one));
const fitting = (examples: readonly string[]) => readings.filter((reading) => examples.every((id) => passes(reading, messageOf(id)!)));
const built = new Map<string, Reading>();
/** The agent builds the simplest program that gets every example right. The same examples always give the same one. */
export function readingOf(examples: readonly string[]): Reading {
  const key = examples.join();
  const reading = built.get(key) ?? fitting(examples)[0]!;
  built.set(key, reading);
  return reading;
}
/** The gaps that the examples leave no choice about. */
export function settledBy(examples: readonly string[]): readonly Gap[] {
  const all = fitting(examples);
  return GAPS.filter((gap) => all.every((one) => one[gap] === all[0]![gap]));
}
/** A message that the agent was not given, and on which two programs that pass every example do different things. */
export function splitOf(examples: readonly string[], among: readonly Message[]) {
  const [mine, ...others] = fitting(examples);
  for (const one of among) {
    if (examples.includes(one.id)) continue;
    const other = others.find((reading) => deedOf(reading, one) !== deedOf(mine!, one));
    if (other) return { id: one.id, mine: deedOf(mine!, one), other: deedOf(other, one) };
  }
  return null;
}
/** How often the model keeps every detail of a delivery change. It has the shorthand of the trade in its prompt now. */
export const keepsDetails = (model: Model, { depth, shorthand }: Message) =>
  chanceOf(model, { id: '', kind: 'change', contact: '', to: '', depth, shorthand: shorthand && model === 'forge', personal: false, status: 'IN TRANSIT', at: '' }) ?? 0;

/* The order */

export const RETRIES = ['again', 'same', 'look', 'person'] as const;
/** What the program does when no answer comes. `same`: with the same request number. */
export type Retry = (typeof RETRIES)[number];
export const CLASHES = ['over', 'drop', 'redo', 'show'] as const;
/** What it does when somebody else has changed the shipment meanwhile. */
export type Clash = (typeof CLASHES)[number];
export const DEPOTS = ['trust', 'confirm', 'ring'] as const;
export type Depot = (typeof DEPOTS)[number];
export const APPROVALS = ['none', 'address', 'every'] as const;
/** Which bookings Denise compares with the message first. */
export type Approval = (typeof APPROVALS)[number];
export interface Order {
  readonly examples: readonly string[];
  /** Whether the program writes delivery changes into the dispatch program itself. Nobody promised that. */
  readonly books: boolean;
  readonly reply: Retry;
  readonly booking: Retry;
  readonly clash: Clash;
  readonly depot: Depot;
  readonly approval: Approval;
}
export const firstOrder: Order = { examples: [], books: false, reply: 'again', booking: 'again', clash: 'over', depot: 'trust', approval: 'none' };
export const pieces = {
  books: 36, retry: { again: 0, same: 8, look: 10, person: 4 }, clash: { over: 0, drop: 2, redo: 8, show: 4 }, depot: { trust: 0, confirm: 14, ring: 0 }, approval: { none: 0, address: 4, every: 4 },
} as const;
const REBUILD = 6;
/** A part that exists is not paid for twice. The first version is in the hours of the plan. */
function partsOf({ books, reply, booking, clash, depot, approval }: Order): Readonly<Record<string, number>> {
  return {
    [`retry-${reply}`]: pieces.retry[reply], [`clash-${clash}`]: pieces.clash[clash],
    ...(books ? { books: pieces.books, [`retry-${booking}`]: pieces.retry[booking], [`depot-${depot}`]: pieces.depot[depot], [`approval-${approval}`]: pieces.approval[approval] } : {}),
  };
}

/* The old program does not answer */

export interface Silence {
  /** The calls of our program, and every booking or letter that dispatch has in the end. */
  readonly tried: readonly ('write' | 'again' | 'same' | 'found' | 'missing' | 'person')[];
  readonly stored: number;
  readonly person: boolean;
}
/** One call without an answer. `saved`: dispatch had stored it, and only the answer got lost. */
export function silenceOf({ honours, fresh }: Dispatch, retry: Retry, saved: boolean): Silence {
  const first = saved ? 1 : 0;
  switch (retry) {
    case 'again': return { tried: ['write', 'again'], stored: first + 1, person: false };
    case 'same': return { tried: ['write', 'same'], stored: saved && honours ? 1 : first + 1, person: false };
    case 'look': return saved && fresh ? { tried: ['write', 'found'], stored: 1, person: false } : { tried: ['write', 'missing', 'again'], stored: first + 1, person: false };
    case 'person': return { tried: ['write', 'person'], stored: 1, person: true };
  }
}

/* An ordinary week */

/** Minutes that one mistake costs. A detail that got lost comes back as a dispute. */
export const harms = { day: 40, place: 40, half: 30, stranger: 180, detail: DISPUTE, twice: 45, missed: 60, unheard: 30 } as const;
export const replyHarms = { half: 6, stranger: 15, twice: 3, missed: 6 } as const;
/** Minutes of typing and ringing that a booking takes off Denise, after what the draft already saves. */
export const TYPING = 2;
/** One call in ten gets no answer. */
export const SILENT = 0.1;
/** Denise rings the dispatch desk. She has this long for it in a week, and what does not fit waits for the customer to call. */
export const CALL = 10;
export const FREE = 90;
const CLASHING = { shared: 0.08, alone: 0.005 };
const SHOWN = 3;
const clashHarm: Readonly<Record<Clash, number>> = { over: 40, drop: 30, redo: 10, show: SHOWN };
const draftClash: Readonly<Record<Clash, number>> = { over: 5, drop: saved.change, redo: 0, show: SHOWN };
/** Bookings that never reach a depot that has to be told, and how often it does not confirm. */
const UNHEARD = 0.25;
const UNSURE = 0.02;
const RINGING = 1;
export const COMPARING = 1.5;
/** What Denise notices of the wrong ones. With many to read she notices less. */
const TIRED = 200;
export const noticedOf = (read: number) => (read > TIRED ? 0.6 : 0.8);

export const SCOPES = ['promised', 'simple', 'all'] as const;
/** What the program may write by itself: nothing beyond the promise, simple changes, or every change. */
export type Scope = (typeof SCOPES)[number];

const formOf: Readonly<Record<Cut, Form>> = { both: 'hybrid', narrow: 'rules', replies: 'rules', drafts: 'drafts', changes: 'rules' };
const enough = { free: 2000, review: false, broken: false };
/** Delivery changes in a week that get a draft. */
function changesOf(northline: Northline, cut: Cut): number {
  const { tracking, plain, change } = weekOf(northline);
  return !readsChanges(cut) ? 0 : cut === 'both' ? Math.min(change, 400 - (tracking - plain)) : change;
}
const promises = new WeakMap<Brief, Partial<Record<Cut, number>>>();
/** What the chosen part would save if nothing went wrong in the construction, in hours a week. */
export function promisedOf(brief: Brief, cut: Cut): number {
  const known = promises.get(brief) ?? {};
  promises.set(brief, known);
  return (known[cut] ??= promiseOf(brief, cut));
}
function promiseOf({ northline, model, rule }: Brief, cut: Cut): number {
  const { net } = outcomeOf(northline, { form: formOf[cut], model: usesModel(formOf[cut]) ? model : null, rule }, enough);
  if (cut !== 'narrow' && cut !== 'changes') return net;
  // The same quality and the same price of the model as in the recommendation.
  const drafts = changesOf(northline, cut);
  const saves = (drafts * skillOn(model!, ({ kind }) => kind === 'change') * saved.change) / 60 - (facts[model!].week + priceOf(model!) * drafts) / WAGE;
  return (cut === 'narrow' ? net : 0) + saves;
}

export interface Tally {
  /** Hours of staff time saved in a week. */
  readonly net: number;
  /** Of these, what the bookings add to the drafts. */
  readonly extra: number;
  /** Delivery changes in a week: booked right, handed to Denise, asked back, stopped by Denise, and wrong for a customer. */
  readonly booked: number;
  readonly handed: number;
  readonly asked: number;
  readonly stopped: number;
  readonly wrong: Readonly<Record<'day' | 'place' | 'half' | 'stranger' | 'detail', number>>;
  readonly twice: number;
  readonly missed: number;
  readonly unheard: number;
  readonly clashes: number;
  /** The same for replies about tracking. */
  readonly replies: { readonly twice: number; readonly missed: number; readonly half: number; readonly stranger: number; readonly handed: number };
  /** Minutes that Denise spends on calls, comparing and clashes. */
  readonly denise: number;
}
/** One week with this version. Averages, so no luck decides. With `checked`, whatever nobody has checked counts as right. */
export function tallyOf(brief: Brief, cut: Cut, order: Order, scope: Scope, checked?: readonly string[]): Tally {
  const { northline, dispatch, model } = brief;
  const reading = readingOf(order.examples);
  const deedIn = (one: Message): Deed => (checked && !checked.includes(one.id) && !isSafe(reading, one) ? 'right' : deedOf(reading, one));
  const wrong = { day: 0, place: 0, half: 0, stranger: 0, detail: 0 };
  const replies = { twice: 0, missed: 0, half: 0, stranger: 0, handed: 0 };
  let [booked, handed, asked, stopped, twice, missed, unheard, clashes, denise, base, extra] = Array<number>(11).fill(0) as [number, number, number, number, number, number, number, number, number, number, number];
  let calls = FREE;
  /** Half of the calls without an answer had been stored. */
  const quiet = (writes: number, retry: Retry) => {
    const lost = writes * SILENT;
    const doubled = (silenceOf(dispatch, retry, true).stored - 1) * (lost / 2) + (silenceOf(dispatch, retry, false).stored - 1) * (lost / 2);
    if (retry !== 'person') return { doubled, late: 0, spent: 0 };
    const spent = Math.min(calls, lost * CALL);
    calls -= spent;
    return { doubled, late: lost - spent / CALL, spent };
  };
  const clashing = dispatch.shared ? CLASHING.shared : CLASHING.alone;
  /** Clashes that Denise has no time for go over the newer change. */
  const clash = (count: number, harm: Readonly<Record<Clash, number>>) => {
    if (order.clash !== 'show') return count * harm[order.clash];
    const seen = Math.min(count, calls / SHOWN);
    calls -= seen * SHOWN;
    denise += seen * SHOWN;
    return seen * SHOWN + (count - seen) * harm.over;
  };

  const changes = changesOf(northline, cut);
  const books = order.books && scope !== 'promised' && changes > 0;
  if (books) {
    let writes = 0;
    let read = 0;
    const found: { readonly deed: Deed; readonly count: number; readonly keeps: number; readonly compared: boolean }[] = [];
    for (const one of messages) {
      if (one.kind !== 'change') continue;
      const count = (changes * one.share) / 100;
      const deed = scope === 'simple' && !isSimple(one) ? 'person' : deedIn(one);
      if (deed === 'person') { handed += count; continue; }
      if (deed === 'asks') { asked += count; continue; }
      const compared = order.approval === 'every' || (order.approval === 'address' && (one.address !== null || !one.known || one.id === '48244'));
      if (compared) read += count;
      found.push({ deed, count, keeps: keepsDetails(model!, one), compared });
    }
    const notices = noticedOf(read);
    for (const { deed, count, keeps, compared } of found) {
      const good = deed === 'right' ? count * keeps : 0;
      const caught = compared ? (count - good) * notices : 0;
      booked += good;
      stopped += caught;
      const bad = count - good - caught;
      wrong[deed === 'right' ? 'detail' : (deed as 'day')] += bad;
      extra += good * TYPING - bad * harms[deed === 'right' ? 'detail' : (deed as 'day')];
      writes += good + bad;
    }
    extra -= read * COMPARING;
    denise += read * COMPARING;
    const silent = quiet(writes, order.booking);
    twice = silent.doubled;
    missed = silent.late;
    denise += silent.spent;
    clashes = writes * clashing;
    extra -= twice * harms.twice + missed * harms.missed + silent.spent + clash(clashes, clashHarm);
    if (dispatch.apart && order.depot === 'trust') { unheard = writes * UNHEARD; extra -= unheard * harms.unheard; }
    if (order.depot === 'ring') { denise += writes * RINGING; extra -= writes * RINGING; }
    if (order.depot === 'confirm') extra -= writes * UNSURE * saved.change;
  } else if (changes > 0) {
    // A person reads every draft: a wrong one saves nothing.
    for (const one of messages) if (one.kind === 'change' && !['right', 'asks', 'person'].includes(deedIn(one))) base -= ((changes * one.share) / 100) * saved.change;
    clashes = changes * clashing;
    base -= clash(clashes, draftClash);
  }
  if (sendsReplies(cut)) {
    const sent = weekOf(northline).plain;
    let writes = 0;
    for (const one of messages) {
      if (one.kind !== 'tracking') continue;
      const count = (sent * one.share) / 100;
      const deed = deedIn(one);
      if (deed === 'person') { replies.handed += count; base -= count * minutes.tracking; continue; }
      writes += count;
      if (deed === 'half' || deed === 'stranger') { replies[deed] += count; base -= count * replyHarms[deed]; }
    }
    const silent = quiet(writes, order.reply);
    replies.twice = silent.doubled;
    replies.missed = silent.late;
    denise += silent.spent;
    base -= replies.twice * replyHarms.twice + replies.missed * replyHarms.missed + silent.spent;
  }
  return { net: promisedOf(brief, cut) + (base + extra) / 60, extra: extra / 60, booked, handed, asked, stopped, wrong, twice, missed, unheard, clashes, replies, denise };
}

/* The work */

export const PROBES = ['twice', 'delay', 'history', 'depot'] as const;
/** One booking sent twice with one number, a booking read back, a day of changes by hand, and the list of the depot. */
export type Probe = (typeof PROBES)[number];
export const PROOFS = ['lose', 'back', ...PROBES, 'green', 'document'] as const;
/** What the player can show to Irene. `lose` and `back` belong to one version. */
export type Proof = (typeof PROOFS)[number];
export type Step =
  | { readonly do: 'cut'; readonly cut: Cut }
  | { readonly do: 'check'; readonly id: string }
  | { readonly do: 'build'; readonly order: Order }
  | { readonly do: 'split' }
  | { readonly do: 'probe'; readonly what: Probe }
  | { readonly do: 'lose' }
  | { readonly do: 'back' }
  | { readonly do: 'tell'; readonly scope: Scope; readonly show: readonly Proof[]; readonly guess: Guess };
export type Refusal = 'phase' | 'choice' | 'hours' | 'busy' | 'known' | 'needs' | 'nothing';
export const costs = { check: 2, split: 1, probe: 4, lose: 4, back: 2 } as const;
/** How many messages Denise has time for. */
export const PATIENCE = 4;

export interface Site {
  readonly phase: 'cut' | 'work' | 'end';
  readonly cut: Cut | null;
  /** Hours that are left. */
  readonly hours: number;
  readonly known: readonly string[];
  readonly checked: number;
  readonly order: Order | null;
  readonly versions: number;
  /** Parts of the program that exist, and every message that the agent has ever been given. */
  readonly parts: readonly string[];
  readonly given: readonly string[];
  readonly split: ReturnType<typeof splitOf> | 'none';
  readonly found: readonly Proof[];
  /** The messages that were kept back for the last test. */
  readonly tested: readonly string[];
  readonly scope: Scope | null;
  readonly show: readonly Proof[];
  readonly guess: Guess | null;
}
export const startSite = ({ known }: Brief): Site =>
  ({ phase: 'cut', cut: null, hours: 0, known, checked: 0, order: null, versions: 0, parts: [], given: [], split: null, found: [], tested: [], scope: null, show: [], guess: null });
/** Messages that belong to what is being built. */
export const messagesFor = (cut: Cut) => messages.filter((one) => covers(cut, one));
/** Certain, and never given to the agent. */
export const keptBack = ({ cut, known, given }: Site) => (cut ? messagesFor(cut) : []).map(({ id }) => id).filter((id) => known.includes(id) && !given.includes(id));
const sameOrder = (a: Order, b: Order) =>
  a.books === b.books && a.reply === b.reply && a.clash === b.clash && (!a.books || (a.booking === b.booking && a.depot === b.depot && a.approval === b.approval))
  && a.examples.length === b.examples.length && a.examples.every((id) => b.examples.includes(id));
export const buildHours = ({ order, parts }: Pick<Site, 'order' | 'parts'>, next: Order) =>
  (order ? REBUILD : 0) + Object.entries(partsOf(next)).reduce((sum, [part, hours]) => sum + (parts.includes(part) ? 0 : hours), 0);
const costOf = (site: Site, step: Step) => (step.do === 'build' ? buildHours(site, step.order) : step.do in costs ? costs[step.do as keyof typeof costs] : 0);
/** The call that a lost answer can double: a booking if the version books, else a reply. */
const riskyCall = (site: Site): Retry | null => (!site.order ? null : site.order.books ? site.order.booking : sendsReplies(site.cut!) ? site.order.reply : null);

/** Why a step is not possible now, or null. A refusal costs nothing. */
export function refusalOf(brief: Brief, site: Site, step: Step): Refusal | null {
  if ((step.do === 'cut' ? 'cut' : 'work') !== site.phase) return 'phase';
  const { cut, order, known, found } = site;
  switch (step.do) {
    case 'cut': return !cutsOf(brief.form).includes(step.cut) ? 'choice' : leftAfter(brief, step.cut) < 0 ? 'hours' : null;
    case 'check':
      if (!messagesFor(cut!).some(({ id }) => id === step.id)) return 'choice';
      if (known.includes(step.id)) return 'known';
      if (site.checked >= PATIENCE) return 'busy';
      break;
    case 'build': {
      const { examples, books } = step.order;
      if (!examples.length || new Set(examples).size !== examples.length || !examples.every((id) => messagesFor(cut!).some((one) => one.id === id))) return 'choice';
      if (!examples.every((id) => known.includes(id))) return 'needs';
      if (books && !readsChanges(cut!)) return 'choice';
      if (order && sameOrder(order, step.order)) return 'known';
      break;
    }
    case 'split': if (!order) return 'needs'; if (site.split) return 'known'; break;
    case 'probe': if (found.includes(step.what)) return 'known'; break;
    case 'lose': if (!order) return 'needs'; if (!riskyCall(site)) return 'nothing'; if (found.includes('lose')) return 'known'; break;
    case 'back': if (!order) return 'needs'; if (found.includes('back')) return 'known'; if (!keptBack(site).length) return 'nothing'; break;
    case 'tell':
      if (!order) return 'needs';
      if (step.scope !== 'promised' && !order.books) return 'choice';
      if (step.show.length !== 2 || step.show[0] === step.show[1]) return 'choice';
      if (!step.show.every((one) => one === 'green' || one === 'document' || found.includes(one))) return 'needs';
      break;
  }
  return costOf(site, step) > site.hours ? 'hours' : null;
}
/** Does one step. One that is not possible changes nothing. */
export function apply(brief: Brief, site: Site, step: Step): Site {
  if (refusalOf(brief, site, step)) return site;
  const now: Site = { ...site, hours: site.hours - costOf(site, step) };
  switch (step.do) {
    case 'cut': return { ...now, phase: 'work', cut: step.cut, hours: leftAfter(brief, step.cut) };
    case 'check': return { ...now, known: [...now.known, step.id], checked: now.checked + 1 };
    case 'build': return {
      ...now, order: step.order, versions: now.versions + 1, split: null, tested: [], parts: [...new Set([...now.parts, ...Object.keys(partsOf(step.order))])],
      given: [...new Set([...now.given, ...step.order.examples])], found: now.found.filter((one) => one !== 'lose' && one !== 'back'),
    };
    case 'split': return { ...now, split: splitOf(now.order!.examples, messagesFor(now.cut!)) ?? 'none' };
    case 'probe': return { ...now, found: [...now.found, step.what] };
    case 'lose': return { ...now, found: [...now.found, 'lose'] };
    case 'back': return { ...now, found: [...now.found, 'back'], tested: keptBack(now) };
    case 'tell': return { ...now, phase: 'end', scope: step.scope, show: step.show, guess: step.guess };
  }
}
export const play = (brief: Brief, steps: readonly Step[]) => steps.reduce((site, step) => apply(brief, site, step), startSite(brief));

/* The review */

const oneEach = (dispatch: Dispatch, retry: Retry) => [true, false].every((saved) => silenceOf(dispatch, retry, saved).stored === 1);
/**
 * Irene lets a program book alone only when both papers hold: a lost answer leaves one booking, and messages that the
 * agent never saw did no harm. For every change, one of these has to be a message with something open in it.
 */
export function trusts({ dispatch }: Brief, { order, scope, show, tested }: Site): boolean {
  if (!order || !scope || scope === 'promised') return true;
  const reading = readingOf(order.examples);
  const seen = tested.map((id) => messageOf(id)!);
  return show.includes('lose') && oneEach(dispatch, order.booking)
    && show.includes('back') && seen.length > 1 && seen.every((one) => isSafe(reading, one)) && (scope === 'simple' || seen.some((one) => one.kind === 'change' && !isSimple(one)));
}
export interface Ending extends Tally {
  /** Without trust, Denise compares every booking first, whatever the order says. */
  readonly trusted: boolean;
  /** What the chosen part was expected to save, and what the whole plan was. */
  readonly expected: number;
  readonly hours: number;
}
export function endOf(brief: Brief, site: Site): Ending | null {
  const { phase, cut, order, scope, hours } = site;
  if (phase !== 'end' || !cut || !order || !scope) return null;
  const trusted = trusts(brief, site);
  return { ...tallyOf(brief, cut, trusted ? order : { ...order, approval: 'every' }, scope), trusted, expected: promisedOf(brief, cut), hours };
}
/** More time saved is better. Between equals, the version that leaves more hours for the pilot. */
export const compare = (a: Ending, b: Ending) => (Math.abs(a.net - b.net) > 0.05 ? a.net - b.net : a.hours - b.hours);

/* What the player may see */

/** The dispatch program as somebody has to picture it who has read the document and seen these proofs. */
function believed({ dispatch }: Brief, site: Site): Dispatch {
  const { found } = site;
  const lost = found.includes('lose') ? riskyCall(site) : null;
  return {
    honours: found.includes('twice') || lost === 'same' ? dispatch.honours : true, fresh: found.includes('delay') || lost === 'look' ? dispatch.fresh : true,
    shared: found.includes('history') && dispatch.shared, apart: found.includes('depot') && dispatch.apart,
  };
}
/** What a week would save if everything that nobody has looked at were fine. It uses nothing that is still hidden. */
export function estimateOf(brief: Brief, site: Site, scope: Scope): number | null {
  const { cut, order, known } = site;
  return cut && order && (scope === 'promised' || order.books) ? tallyOf({ ...brief, dispatch: believed(brief, site) }, cut, order, scope, known).net : null;
}

/** Everything that a screen may draw. The habits of the dispatch program leave this file only through a probe. */
export function visible(brief: Brief, site: Site) {
  const { dispatch, form, model, rule, room, example } = brief;
  const { cut, order, found, known, tested, split } = site;
  const reading = order && readingOf(order.examples);
  const risky = riskyCall(site);
  const here = cut ? messagesFor(cut) : [];
  return {
    plan: { form, model, rule, room, example },
    cuts: cutsOf(form).map((one) => ({ cut: one, hours: room - waitFor(brief, one) - leftAfter(brief, one), left: leftAfter(brief, one) })),
    /** What the last answer of the test copy says about itself. The document is for version 3.1. */
    answer: { version: dispatch.honours ? '3.1' : '2.3', asOf: dispatch.fresh ? 'now' as const : 'night' as const },
    messages: here.map((one) => ({
      id: one.id, kind: one.kind, known: known.includes(one.id), given: site.given.includes(one.id),
      /** What the version does with it, free to look at. Whether that is right, only Denise can say. */
      does: reading && deedOf(reading, one), keeps: reading && model && one.kind === 'change' ? keepsDetails(model, one) : null,
      right: reading && known.includes(one.id) ? passes(reading, one) : null,
    })),
    reading: reading && { ...reading },
    settled: order ? settledBy(order.examples) : [],
    split,
    asksLeft: PATIENCE - site.checked,
    probes: {
      twice: found.includes('twice') ? (dispatch.honours ? 1 : 2) : null,
      delay: found.includes('delay') ? (dispatch.fresh ? 'now' as const : 'tomorrow' as const) : null,
      history: found.includes('history') ? dispatch.shared : null,
      depot: found.includes('depot') ? !dispatch.apart : null,
    },
    lose: found.includes('lose') && risky ? { saved: silenceOf(dispatch, risky, true), never: silenceOf(dispatch, risky, false) } : null,
    back: found.includes('back') && reading ? tested.map((id) => ({ id, safe: isSafe(reading, messageOf(id)!) })) : null,
    estimates: { promised: estimateOf(brief, site, 'promised'), simple: estimateOf(brief, site, 'simple'), all: estimateOf(brief, site, 'all') },
    end: endOf(brief, site),
  };
}
