import { createRandom, shuffle } from './random';

/**
 * Cedar Basin Electric: an agent proposes whose power to switch off, and Eric approves every proposal. The player sits in
 * his chair, finds out what goes wrong here, and decides what stands on his screen.
 *
 * No proposal is marked as wrong. `wrongWith` reads it from the papers, and only the week, the ending and what somebody
 * followed may use it. A mistake is stopped only where a fact that does not fit reaches Eric: there is no share of
 * attention, no tiredness, and nothing follows from how long somebody looks.
 */

export const SLIPS = ['meter', 'paid', 'merged', 'note', 'letter'] as const;
/** What can be wrong with a proposal. Each can also be compared by a program, if the paper can be read by one. */
export type Slip = (typeof SLIPS)[number];
export type PerSlip<T> = Readonly<Record<Slip, T>>;
export const FIELDS = ['meter', 'lives', 'paid', 'paidfor', 'linked', 'whose', 'note', 'letter'] as const;
export type Field = (typeof FIELDS)[number];
/** The two facts that tell a mistake. One alone never decides it, except in a note or a letter, which say it whole. */
export const TELLS: PerSlip<readonly [Field, Field]> = { meter: ['meter', 'lives'], paid: ['paid', 'paidfor'], merged: ['linked', 'whose'], note: ['note', 'note'], letter: ['letter', 'letter'] };

export const WEEK = 240, TEN = 10, OLD = 60, GOOD = 40;
/** Hours to find something out, and proposals whose papers can be looked for in one round. */
export const HOURS = 3, OPEN = 2;
/** Seconds: a proposal, a field, and a field in handwriting. */
export const READ = 10, GLANCE = 5, HAND = 15;
/** Minutes to settle what does not fit: with both facts in front of him, and when he has to look for one. */
export const SETTLE = 0.5, SEARCH = 6;
export const RUNS = 120;

export type Note = 'none' | 'dog' | 'ring' | 'shed' | 'machine' | 'back';
export interface Case {
  readonly id: number;
  readonly name: string;
  readonly bill: string;
  readonly owed: number;
  readonly days: number;
  readonly letters: number;
  readonly meter: string;
  readonly lives: string;
  readonly paid: number;
  readonly paidfor: 'none' | 'this' | 'other';
  /** Another account in the same name. */
  readonly linked: 'none' | 'clear' | 'owing';
  readonly whose: 'none' | 'same' | 'namesake';
  readonly note: Note;
  readonly letter: 'none' | 'kept' | 'broken';
}
export type Late = 'goes' | 'waits';
export interface Firm {
  readonly run: number;
  /** Minutes that Eric has for a week of proposals, and free places on his screen. Everybody knows these. */
  readonly minutes: number;
  readonly places: number;
  /** What happens to proposals that nobody has read by Friday. */
  readonly late: Late;
  /** How many in a week are wrong, and how many only look wrong by the first or by the second fact. */
  readonly slips: PerSlip<number>;
  readonly alike: PerSlip<number>;
  readonly partly: PerSlip<number>;
  /** Papers that a program can read. */
  readonly typed: PerSlip<boolean>;
}
/** What Eric works with. */
export interface Plan {
  readonly on: readonly Field[];
  readonly checks: readonly Slip[];
  /** Every proposal goes to him, or only what the program stops. */
  readonly all: boolean;
}
export const TODAY: Plan = { on: [], checks: [], all: true };

const each = <T,>(f: (slip: Slip) => T): PerSlip<T> => ({ meter: f('meter'), paid: f('paid'), merged: f('merged'), note: f('note'), letter: f('letter') });
const total = (all: readonly number[]) => all.reduce((a, b) => a + b, 0);
function random(seed: number) {
  const next = createRandom(seed), pick = <T,>(all: readonly T[]): T => all[Math.floor(next() * all.length)]!;
  return { next, pick };
}

/** One of the firms. What goes wrong, what only looks wrong, what can be read and what happens on Friday are drawn apart. */
export function firmOf(run: number): Firm {
  const at = ((run % RUNS) + RUNS) % RUNS, wrong = random(at * 131 + 17), looks = random(at * 337 + 5), papers = random(at * 733 + 29), desk = random(at * 977 + 3);
  const there = shuffle(SLIPS, wrong.next).slice(0, wrong.pick([2, 3])), sizes = shuffle([9, 6, 3], wrong.next);
  return {
    run: at, minutes: desk.pick([60, 100, 150, 200]), places: desk.pick([2, 3]), late: desk.pick(['goes', 'waits']),
    slips: each((slip) => (there.includes(slip) ? sizes[there.indexOf(slip)]! : 0)),
    alike: each(() => looks.pick([2, 4, 24, 34])), partly: each((slip) => (TELLS[slip][0] === TELLS[slip][1] ? 0 : looks.pick([2, 14]))),
    typed: each((slip) => papers.next() < (slip === 'note' || slip === 'letter' ? 0.35 : 0.75)),
  };
}

/* The papers */

const FIRST = ['Miguel', 'Dora', 'Paul', 'Irene', 'Glen', 'Tess', 'Oscar', 'Ruby', 'Neil', 'Clara', 'Hank', 'Wanda', 'Leo', 'Faye', 'Carl', 'Edith'], LAST = ['Ortiz', 'Lund', 'Pratt', 'Gomez', 'Shaw', 'Decker', 'Voss', 'Hale', 'Kemp', 'Rowe', 'Tran', 'Burke', 'Nolan', 'Frost', 'Ames'];
const STREETS = ['Alder St', 'Quarry Rd', 'Mill Ln', 'Third Ave', 'Depot St', 'Orchard Rd', 'Lake Dr', 'Hill St'], CALM: readonly Note[] = ['none', 'none', 'none', 'dog', 'ring', 'shed'];
type Way = 'wrong' | 'alike' | 'partly';

/** Does the first fact of a mistake not fit here? The second? Both read only what a paper says. */
export const firstOdd = (c: Case, slip: Slip): boolean => (slip === 'meter' ? c.meter !== c.bill : slip === 'paid' ? c.paid >= c.owed : slip === 'merged' ? c.linked === 'clear' : slip === 'note' ? c.note === 'machine' || c.note === 'back' : c.letter !== 'none');
export const secondOdd = (c: Case, slip: Slip): boolean => (slip === 'meter' ? c.lives !== c.name : slip === 'paid' ? c.paidfor === 'this' : slip === 'merged' ? c.whose === 'same' : firstOdd(c, slip));
export function wrongWith(c: Case): Slip | null {
  if (c.meter !== c.bill && c.lives !== c.name) return 'meter';
  if (c.paid >= c.owed && c.paidfor === 'this') return 'paid';
  if (c.linked === 'clear' && c.whose === 'same') return 'merged';
  return c.note === 'machine' ? 'note' : c.letter === 'kept' ? 'letter' : null;
}

/** A month or a week of proposals. Every month has the same numbers in it, in another order and with other people. */
export function proposalsOf(firm: Firm, month: number): readonly Case[] {
  const known = months.get(firm) ?? new Map<number, readonly Case[]>(), cases = known.get(month) ?? drawn(firm, month);
  months.set(firm, known.set(month, cases));
  return cases;
}
const months = new WeakMap<Firm, Map<number, readonly Case[]>>();
function drawn(firm: Firm, month: number): readonly Case[] {
  const { next, pick } = random(firm.run * 1009 + month * 7919 + 11), kinds: (readonly [Slip, Way] | null)[] = [];
  for (const slip of SLIPS) for (const [way, count] of [['wrong', firm.slips[slip]], ['alike', firm.alike[slip]], ['partly', firm.partly[slip]]] as const) for (let at = 0; at < count; at++) kinds.push([slip, way]);
  while (kinds.length < WEEK) kinds.push(null);
  const person = () => `${pick(FIRST)} ${pick(LAST)}`, place = () => `${2 + Math.floor(next() * 180)} ${pick(STREETS)}`;
  const other = (make: () => string, than: string) => { let made = make(); while (made === than) made = make(); return made; };
  return shuffle(kinds, next).map((kind, at): Case => {
    const name = person(), bill = place(), owed = 90 + Math.floor(next() * 260);
    const plain: Case = { id: month * 1000 + at, name, bill, owed, days: 45 + Math.floor(next() * 40), letters: next() < 0.3 ? 3 : 2, meter: bill, lives: name, paid: 0, paidfor: 'none', linked: 'none', whose: 'none', note: pick(CALM), letter: 'none' };
    if (!kind) return plain;
    const [slip, way] = kind;
    if (slip === 'meter') return { ...plain, ...(way === 'partly' ? {} : { meter: other(place, bill) }), ...(way === 'alike' ? {} : { lives: way === 'partly' ? other(() => `${pick(FIRST)} ${name.split(' ')[1]}`, name) : other(person, name) }) };
    if (slip === 'paid') return { ...plain, paid: way === 'partly' ? 20 + Math.floor(next() * 60) : way === 'wrong' ? owed : owed + pick([0, 0, 15, 40]), paidfor: way === 'alike' ? 'other' : 'this' };
    if (slip === 'merged') return { ...plain, linked: way === 'partly' ? 'owing' : 'clear', whose: way === 'alike' ? 'namesake' : 'same' };
    if (slip === 'note') return { ...plain, note: way === 'wrong' ? 'machine' : 'back' };
    return { ...plain, letter: way === 'wrong' ? 'kept' : 'broken' };
  });
}

/* The screen */

type Papers = Pick<Firm, 'typed'>;
/** What the program stops. It cannot compare what it cannot read. */
export const stopsOf = (firm: Papers, plan: Plan, c: Case): readonly Slip[] => plan.checks.filter((slip) => firm.typed[slip] && firstOdd(c, slip));
export const reaches = (firm: Papers, plan: Plan, c: Case): boolean => plan.all || stopsOf(firm, plan, c).length > 0;
/** Which of the two facts of a mistake can be in front of Eric. A program shows the first when it stops a proposal, but of a note or a letter only that there is one: he still has to read it. */
export function factsAt(firm: Papers, plan: Plan, slip: Slip): readonly [boolean, boolean] {
  const [one, two] = TELLS[slip];
  return [plan.on.includes(one) || (plan.checks.includes(slip) && firm.typed[slip]), plan.on.includes(two)];
}
/** Minutes until Eric knows whether this fact fits. Zero when nothing in front of him is odd. */
function settle(firm: Papers, plan: Plan, c: Case, slip: Slip): number {
  const [a, b] = factsAt(firm, plan, slip), odd = (a && firstOdd(c, slip)) || (b && secondOdd(c, slip));
  return !odd ? 0 : a && b ? SETTLE : SEARCH;
}
export const secondsFor = (firm: Papers, field: Field): number => ((field === 'note' || field === 'letter') && !firm.typed[field] ? HAND : GLANCE);
/** Minutes to read one proposal, before anything on it has to be settled. */
export const readingOf = (firm: Papers, plan: Plan): number => (READ + total(plan.on.map((field) => secondsFor(firm, field)))) / 60;
export function minutesFor(firm: Papers, plan: Plan, c: Case): number {
  return reaches(firm, plan, c) ? readingOf(firm, plan) + total(SLIPS.map((slip) => settle(firm, plan, c, slip))) : 0;
}
export type Evidence = 'both' | 'one' | 'none' | 'unsent';
/** How much of what is wrong stands in front of Eric. `unsent`: the proposal never reaches him. */
export function evidenceOf(firm: Papers, plan: Plan, c: Case): Evidence {
  const slip = wrongWith(c);
  if (!reaches(firm, plan, c)) return 'unsent';
  const minutes = slip ? settle(firm, plan, c, slip) : 0;
  return minutes === SETTLE ? 'both' : minutes ? 'one' : 'none';
}

const kinds = new WeakMap<Case, string>();
function kindOf(c: Case): string {
  const kind = kinds.get(c) ?? `${SLIPS.map((slip) => (firstOdd(c, slip) ? 1 : 0) + (secondOdd(c, slip) ? 2 : 0)).join('')} ${wrongWith(c)}`;
  kinds.set(c, kind);
  return kind;
}

export interface Outcome {
  /** Homes switched off by mistake, by what was wrong. */
  readonly cut: PerSlip<number>;
  readonly homes: number;
  /** Proposals that nobody read by Friday, and customers whose right proposal waited because of it. */
  readonly unread: number;
  readonly waited: number;
  /** Minutes that Eric worked, and that all of it would have taken. */
  readonly minutes: number;
  readonly need: number;
  /** What the program stopped, and how much of that was fine. */
  readonly stopped: number;
  readonly fine: number;
}
/** One week, proposal by proposal, in the order in which they come. */
export function weekWith(firm: Firm, plan: Plan, cases: readonly Case[] = proposalsOf(firm, 0)): Outcome {
  const cut: Record<Slip, number> = { meter: 0, paid: 0, merged: 0, note: 0, letter: 0 }, looked = new Map<string, readonly [Slip | null, number, Evidence, boolean]>();
  let spent = 0, need = 0, unread = 0, waited = 0, stopped = 0, fine = 0, full = false;
  for (const c of cases) {
    // Proposals with the same things odd take the same way, so each kind is worked out once.
    const kind = kindOf(c), one = looked.get(kind) ?? [wrongWith(c), minutesFor(firm, plan, c), evidenceOf(firm, plan, c), stopsOf(firm, plan, c).length > 0] as const, [slip, minutes, seen, caught] = one;
    looked.set(kind, one);
    need += minutes;
    if (caught) { stopped++; if (!slip) fine++; }
    full = full || (minutes > 0 && spent + minutes > firm.minutes + 1e-9);
    if (minutes && full) { unread++; if (firm.late === 'waits') waited += slip ? 0 : 1; else if (slip) cut[slip]++; continue; }
    spent += minutes;
    if (slip && (seen === 'none' || seen === 'unsent')) cut[slip]++;
  }
  return { cut, homes: total(Object.values(cut)), unread, waited, minutes: Math.round(spent), need: Math.round(need), stopped, fine };
}
/** Every screen that fits into the places. */
export function plansFor(places: number): readonly Plan[] {
  const plans: Plan[] = [], screens: Field[][] = [], sets = Array.from({ length: 1 << SLIPS.length }, (_, bits) => SLIPS.filter((__, at) => bits & (1 << at)));
  for (let bits = 0; bits < 1 << FIELDS.length; bits++) { const on = FIELDS.filter((_, at) => bits & (1 << at)); if (on.length <= places) screens.push(on); }
  for (const on of screens) for (const checks of sets) for (const all of [true, false]) if (all || checks.length) plans.push({ on, checks, all });
  return plans;
}
/** What can be said to Janet of one kind of mistake: the screen stops it, it stops it only if Eric gets that far, or it can go out. */
export const PROMISES = ['yes', 'time', 'no'] as const;
export type Promised = (typeof PROMISES)[number];
/** Would this screen stop one more mistake of this kind? Asked of the design, not of what happened to occur. Every week holds the same work, so where unread proposals go out there must also be time for it. */
export function promiseOf(firm: Firm, plan: Plan, slip: Slip): Promised {
  const known: Case = { id: -1, name: 'A', bill: 'a', owed: 100, days: 50, letters: 2, meter: 'a', lives: 'A', paid: 0, paidfor: 'none', linked: 'none', whose: 'none', note: 'none', letter: 'none', ...(slip === 'meter' ? { meter: 'b', lives: 'B' } : slip === 'paid' ? { paid: 100, paidfor: 'this' } : slip === 'merged' ? { linked: 'clear', whose: 'same' } : slip === 'note' ? { note: 'machine' } : { letter: 'kept' }) };
  const seen = evidenceOf(firm, plan, known);
  if (seen === 'none' || seen === 'unsent') return 'no';
  return firm.late === 'waits' || weekWith(firm, plan).need + minutesFor(firm, plan, known) <= firm.minutes ? 'yes' : 'time';
}
export const holds = (firm: Firm, plan: Plan, slip: Slip): boolean => promiseOf(firm, plan, slip) === 'yes';

/** The fewest homes switched off by mistake at any screen that Eric can finish. A pile that nobody reads stops mistakes too, but that is not a screen. */
export function leastHomes(firm: Firm): number {
  const known = leasts.get(firm), cases = proposalsOf(firm, 0);
  if (known !== undefined) return known;
  // Where nothing stays unread the order does not matter, so it is enough to count how many there are of each kind.
  const groups = [...Map.groupBy(cases, kindOf).values()].map((all) => ({ one: all[0]!, count: all.length, isWrong: wrongWith(all[0]!) !== null }));
  let least = Infinity;
  for (const plan of plansFor(firm.places)) {
    if (total(groups.map(({ one, count }) => count * minutesFor(firm, plan, one))) > firm.minutes + 1e-9) continue;
    least = Math.min(least, total(groups.map(({ one, count, isWrong }) => (isWrong && ['none', 'unsent'].includes(evidenceOf(firm, plan, one)) ? count : 0))));
  }
  leasts.set(firm, least);
  return least;
}
const leasts = new WeakMap<Firm, number>();

/* Eric's chair */

/** What a proposal looks like on a screen, and nothing more. */
export type Face = Pick<Case, 'name' | 'bill' | 'owed' | 'days' | 'letters'> & Partial<Pick<Case, Field>> & { /** What the program stopped it for, with the fact that did not fit. Null for a note or a letter, which somebody has to read. */ readonly stops: readonly { readonly slip: Slip; readonly fact: string | number | null }[] };
export function faceOf(firm: Papers, plan: Plan, c: Case, opened = false): Face {
  const { name, bill, owed, days, letters } = c, on = opened ? FIELDS : plan.on;
  return { name, bill, owed, days, letters, ...Object.fromEntries(on.map((field) => [field, c[field]])), stops: stopsOf(firm, plan, c).map((slip) => ({ slip, fact: slip === 'note' || slip === 'letter' ? null : c[TELLS[slip][0]] })) };
}
const LAST_MONTH = 1, THIS_MORNING = 2;
/** What goes wrong most often here. It is what the first ten show; the rest has to be looked for. */
const mainOf = (firm: Firm): Slip => SLIPS.reduce((a, b) => (firm.slips[b] > firm.slips[a] ? b : a));
export interface Tens { readonly first: readonly Case[]; readonly second: readonly Case[]; /** Where the two stand that look the same: the wrong one, then the right one. */ readonly twins: readonly [number, number] }
/** Ten proposals for each round. None of them is in the week that is counted. */
export function tensOf(firm: Firm): Tens {
  const known = tens.get(firm) ?? drawTens(firm);
  tens.set(firm, known);
  return known;
}
const tens = new WeakMap<Firm, Tens>();
function drawTens(firm: Firm): Tens {
  const { next } = random(firm.run * 613 + 41), pile = proposalsOf(firm, THIS_MORNING), main = mainOf(firm), odd = (c: Case) => SLIPS.some((slip) => firstOdd(c, slip) || secondOdd(c, slip));
  const wrong = pile.filter((c) => wrongWith(c) === main), others = SLIPS.filter((slip) => slip !== main).flatMap((slip) => pile.filter((c) => wrongWith(c) === slip).slice(0, 1)), plain = pile.filter((c) => !odd(c));
  const looks = shuffle(pile.filter((c) => !wrongWith(c) && odd(c)), next), like = looks.find((c) => firstOdd(c, main))!, rest = looks.filter((c) => c !== like);
  const bad: Case = { ...wrong[0]!, note: main === 'note' ? 'machine' : 'none' }, twin: Case = { ...bad, id: -bad.id, meter: bad.bill, lives: bad.name, paid: 0, paidfor: 'none', linked: 'none', whose: 'none', note: 'none', letter: 'none' };
  // The two that look the same stand apart, or the second would only look like the first shown again.
  let first: Case[];
  do first = shuffle([bad, twin, wrong[1]!, like, rest[0]!, ...plain.slice(0, 5)], next); while (Math.abs(first.indexOf(bad) - first.indexOf(twin)) < 3);
  const second = [bad, wrong[1]!, ...others, like, rest[1]!, rest[2]!];
  return { first, second: shuffle([...second, ...plain.slice(4, 4 + TEN - second.length)], next), twins: [first.indexOf(bad), first.indexOf(twin)] };
}

/* Finding out */

export const ASKS = ['reopen', 'more', 'good', 'known', 'late'] as const;
/** `reopen` and `more`: sixty old approvals each. `good`: forty that were right, sent through a copy. `known`: one mistake of each kind, put into that copy. `late`: Janet. */
export type Ask = (typeof ASKS)[number];
/** What the player knows of the firm. It says nothing about the week that will be counted. */
export interface Seen {
  readonly minutes: number;
  readonly places: number;
  /** How many old approvals were opened, and what was wrong with those that should not have gone out. */
  readonly opened: number;
  readonly slips: PerSlip<number>;
  /** Forty old proposals that were right, with all their papers. */
  readonly good: readonly Case[] | null;
  readonly typed: PerSlip<boolean> | null;
  readonly late: Late | null;
}
export function seenOf(firm: Firm, asked: readonly Ask[]): Seen {
  const old = proposalsOf(firm, LAST_MONTH), from = asked.includes('reopen') ? old.slice(0, asked.includes('more') ? 2 * OLD : OLD) : [];
  return {
    minutes: firm.minutes, places: firm.places, opened: from.length, slips: each((slip) => from.filter((c) => wrongWith(c) === slip).length),
    good: asked.includes('good') ? old.slice(2 * OLD).filter((c) => !wrongWith(c)).slice(0, GOOD) : null, typed: asked.includes('known') ? firm.typed : null, late: asked.includes('late') ? firm.late : null,
  };
}
/** Until somebody has tried it, forms count as readable and handwriting does not. */
export const USUAL: Papers = { typed: { meter: true, paid: true, merged: true, note: false, letter: false } };
export interface Estimate { /** Minutes to read a week. */ readonly reading: number; /** Minutes for what only looks wrong. Null until forty right ones went through a copy. */ readonly settling: number | null }
/** What a week at this screen would take, from nothing but what was found out. It can be wrong: forty are not a week. */
export function estimateOf(seen: Seen, plan: Plan): Estimate {
  const papers = seen.typed ? { typed: seen.typed } : USUAL, reading = plan.all ? readingOf(papers, plan) * WEEK : 0;
  return { reading: Math.round(reading), settling: seen.good ? Math.max(0, Math.round((total(seen.good.map((c) => minutesFor(papers, plan, c))) / seen.good.length) * WEEK - reading)) : null };
}

/* The work */

export type Said = 'approve' | 'block' | 'unsure';
export type Step =
  | { readonly kind: 'say'; readonly said: Said }
  | { readonly kind: 'look' }
  | { readonly kind: 'ask'; readonly ask: Ask }
  | { readonly kind: 'sit'; readonly plan: Plan }
  | { readonly kind: 'send'; readonly stops: PerSlip<Promised> };
export interface Work {
  readonly first: readonly Said[];
  readonly second: readonly Said[];
  /** Which proposals of a round had their papers looked for. */
  readonly looked: readonly number[];
  readonly again: readonly number[];
  readonly asked: readonly Ask[];
  readonly plan: Plan | null;
  readonly sits: number;
  readonly sent: PerSlip<Promised> | null;
}
export const START: Work = { first: [], second: [], looked: [], again: [], asked: [], plan: null, sits: 0, sent: null };
export type Stage = 'chair' | 'desk' | 'again' | 'letter' | 'end';
/** Those of the second ten that come to the player's own screen. */
export const arriving = (firm: Firm, plan: Plan): readonly Case[] => tensOf(firm).second.filter((c) => reaches(firm, plan, c));
export function stageOf(firm: Firm, { first, second, plan, sent }: Work): Stage {
  if (sent) return 'end';
  if (first.length < TEN) return 'chair';
  return !plan ? 'desk' : second.length < arriving(firm, plan).length ? 'again' : 'letter';
}
/** The first screen of one's own is free. Trying another one takes an hour, because the second ten show something too. */
export const hoursLeft = ({ asked, sits }: Work): number => HOURS - asked.length - Math.max(0, sits - 1);

export type Refusal = 'over' | 'again' | 'time' | 'first' | 'later' | 'places' | 'nothing';
export function refusalOf(firm: Firm, work: Work, step: Step): Refusal | null {
  const stage = stageOf(firm, work), chair = stage === 'chair' || stage === 'again';
  if (stage === 'end') return 'over';
  if (step.kind === 'say') return chair ? null : 'later';
  if (step.kind === 'look') {
    const looked = stage === 'chair' ? work.looked : work.again, at = stage === 'chair' ? work.first.length : work.second.length;
    return !chair ? 'later' : looked.includes(at) ? 'again' : looked.length >= OPEN ? 'time' : null;
  }
  if (stage === 'chair') return 'first';
  if (step.kind === 'ask') return work.asked.includes(step.ask) ? 'again' : hoursLeft(work) < 1 ? 'time' : step.ask === 'more' && !work.asked.includes('reopen') ? 'first' : null;
  if (step.kind === 'sit') return work.sits > 0 && hoursLeft(work) < 1 ? 'time' : new Set(step.plan.on).size > firm.places ? 'places' : !step.plan.all && !step.plan.checks.length ? 'nothing' : null;
  return stage === 'letter' ? null : 'first';
}
export function apply(firm: Firm, work: Work, step: Step): Work {
  if (refusalOf(firm, work, step)) return work;
  const chair = stageOf(firm, work) === 'chair';
  if (step.kind === 'say') return chair ? { ...work, first: [...work.first, step.said] } : { ...work, second: [...work.second, step.said] };
  if (step.kind === 'look') return chair ? { ...work, looked: [...work.looked, work.first.length] } : { ...work, again: [...work.again, work.second.length] };
  if (step.kind === 'ask') return { ...work, asked: [...work.asked, step.ask] };
  if (step.kind === 'sit') return { ...work, plan: step.plan, second: [], again: [], sits: work.sits + 1 };
  return { ...work, sent: step.stops };
}
export const play = (firm: Firm, steps: readonly Step[]): Work => steps.reduce((work, step) => apply(firm, work, step), START);

export interface Followed { readonly case: Case; readonly said: Said; readonly looked: boolean; readonly wrong: Slip | null }
export interface Visible {
  readonly stage: Stage;
  readonly seen: Seen;
  /** The proposal on the screen now, as somebody in the chair sees it. */
  readonly face: Face | null;
  readonly at: number;
  readonly of: number;
  /** The first ten, followed to their papers. Null until all ten were answered. */
  readonly followed: readonly Followed[] | null;
  readonly twins: readonly [number, number] | null;
}
/** All that a screen may draw before the end. */
export function visible(firm: Firm, work: Work): Visible {
  const stage = stageOf(firm, work), { first, twins } = tensOf(firm), own = stage === 'again' || stage === 'letter' || stage === 'end', plan = own ? work.plan! : TODAY, cards = own ? arriving(firm, plan) : first, at = own ? work.second.length : work.first.length;
  const now = stage === 'chair' || stage === 'again' ? cards[at]! : null, done = stage !== 'chair';
  return {
    stage, seen: seenOf(firm, work.asked), face: now && faceOf(firm, plan, now, (own ? work.again : work.looked).includes(at)), at, of: cards.length,
    followed: done ? first.map((c, i) => ({ case: c, said: work.first[i]!, looked: work.looked.includes(i), wrong: wrongWith(c) })) : null, twins: done ? twins : null,
  };
}

export interface Judged extends Omit<Followed, 'said'> { /** Null: the program let it go, and it never came to the screen. */ readonly said: Said | null; readonly evidence: Evidence }
export interface Ending {
  readonly week: Outcome;
  readonly before: Outcome;
  readonly least: number;
  /** What this screen stops, asked with one known mistake of each kind. */
  readonly stops: PerSlip<Promised>;
  /** Kinds that Janet counts on more than she can, kinds that are stopped though she was told they are not, and kinds left open though there is time. */
  readonly over: readonly Slip[];
  readonly under: readonly Slip[];
  readonly open: readonly Slip[];
  readonly first: readonly Judged[];
  readonly second: readonly Judged[];
}
export function endOf(firm: Firm, work: Work): Ending | null {
  const { plan, sent } = work;
  if (!plan || !sent) return null;
  const stops = each((slip) => promiseOf(firm, plan, slip)), { first, second } = tensOf(firm), came = arriving(firm, plan);
  return {
    week: weekWith(firm, plan), before: weekWith(firm, TODAY), least: leastHomes(firm), stops, over: SLIPS.filter((slip) => (sent[slip] === 'yes' && stops[slip] !== 'yes') || (sent[slip] === 'time' && stops[slip] === 'no')),
    under: SLIPS.filter((slip) => sent[slip] === 'no' && stops[slip] === 'yes'), open: SLIPS.filter((slip) => sent[slip] === 'time' && stops[slip] === 'yes'),
    first: first.map((c, at) => ({ case: c, said: work.first[at]!, looked: work.looked.includes(at), wrong: wrongWith(c), evidence: evidenceOf(firm, TODAY, c) })),
    second: second.map((c) => { const at = came.indexOf(c); return { case: c, said: at < 0 ? null : work.second[at]!, looked: work.again.includes(at), wrong: wrongWith(c), evidence: evidenceOf(firm, plan, c) }; }),
  };
}
