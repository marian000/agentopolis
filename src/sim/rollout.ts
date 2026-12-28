import { needs, read, type Line } from './twice';

/**
 * One quarter. A delivery company wants the slip reader that works at Nora's in its own shops: six of them first, and
 * perhaps more in week 10. The player has 30 hours a week, and decides twice: in week 3, and again in week 8, when it is
 * known who else comes. Nothing here says that a shop fits: `verdictOf` reads its slip with the reader of `twice`, and
 * compares that with what stands in the store.
 */

/* Slips */

/** What a delivery company's shop gets is always in boxes. `holds` is what is really inside, `each` is what is printed. */
export interface BoxLine extends Line {
  readonly holds: number;
}
export interface Shop {
  readonly id: string;
  /** What this shop writes in its stock: every piece, or closed boxes. */
  readonly counts: 'pieces' | 'boxes';
  readonly slip: readonly BoxLine[];
}
/** What was built so far: a setting that says how a shop counts, and a table with the sizes that a supplier does not print. */
export interface Built {
  readonly setting: boolean;
  readonly table: boolean;
}
export const NORAS: Built = { setting: false, table: false };

/** The number that goes into the stock, or null: without the size of the box, the reader says that it does not know. */
export function write(line: BoxLine, shop: Shop, { setting, table }: Built): number | null {
  const rules = setting && shop.counts === 'boxes' ? { ...needs.nora, pack: false } : needs.nora;
  if (!rules.pack) return read(line, rules).pieces;
  const each = line.each ?? (table ? line.holds : undefined);
  return each === undefined ? null : read({ ...line, each }, rules).pieces;
}
export const inStore = (line: BoxLine, shop: Shop) => (shop.counts === 'boxes' ? line.pieces : line.pieces * line.holds);

export type Verdict = 'right' | 'wrong' | 'asks';
/** One wrong number is worse than a question: it is the one that nobody notices. */
export function verdictOf(shop: Shop, built: Built): Verdict {
  const got = shop.slip.map((line) => [write(line, shop, built), inStore(line, shop)] as const);
  return got.some(([is, should]) => is !== null && is !== should) ? 'wrong' : got.some(([is]) => is === null) ? 'asks' : 'right';
}
/** Lines that somebody at the shop has to ask about, every week. */
export const unknownLines = (shop: Shop, built: Built) => shop.slip.filter((line) => write(line, shop, built) === null).length;

/** How Nora's reader does at a shop, before anything is built. Shops with the same verdict lie in one pile. */
export const KINDS = ['right', 'wrong', 'asks'] as const;
export type Kind = Verdict;
export type Count = Readonly<Record<Kind, number>>;
export const total = (count: Count) => count.right + count.wrong + count.asks;

type Goods = readonly [what: string, holds: number, price: string];
const goods: readonly (readonly Goods[])[] = [
  [['Brake pads', 2, '9.00'], ['Scooter tyres', 2, '14.00'], ['Bells', 6, '3.00'], ['Grips', 2, '5.00'], ['Cables', 10, '1.50']],
  [['Wood screws', 200, '4.00'], ['Wall plugs', 100, '3.50'], ['Nails', 250, '4.20'], ['Hooks', 50, '6.00'], ['Sandpaper', 25, '7.00']],
  [['Green tea bags', 20, '2.80'], ['Black tea bags', 25, '2.60'], ['Honey sticks', 12, '4.00'], ['Filters', 40, '3.10'], ['Biscuits', 16, '3.90']],
  [['Pencils', 12, '3.60'], ['Notebooks', 5, '7.50'], ['Erasers', 30, '4.50'], ['Glue sticks', 10, '6.20'], ['Envelopes', 50, '3.00']],
  [['Balloons', 100, '6.00'], ['Candles', 24, '4.80'], ['Paper cups', 50, '3.70'], ['Napkins', 40, '2.40'], ['Party hats', 8, '5.10']],
  [['Chew sticks', 12, '5.50'], ['Cat toys', 6, '6.60'], ['Dog tags', 20, '9.00'], ['Fish food', 4, '7.20'], ['Bird bells', 5, '4.40']],
];
/** The kind only says how the shop counts and what its supplier prints. If that fits Nora's rule is for the reader to say. */
function shopsOf(wave: Wave, count: Count): readonly Shop[] {
  return KINDS.flatMap((kind, k) => Array.from({ length: count[kind] }, (_, i): Shop => ({
    id: `${wave}-${kind}-${i}`,
    counts: kind === 'wrong' ? 'boxes' : 'pieces',
    slip: goods[(k + i * 3 + (wave === 'next' ? 3 : 0)) % goods.length]!.map(([what, holds, price], n) => ({
      pieces: 2 + ((i + n * 2 + k) % 5), what, price, holds, ...(kind === 'asks' ? {} : { each: holds }),
    })),
  })));
}
export type Wave = 'first' | 'next';

/* The quarter */

export const HOURS = 30;
export const WEEKS = 13;
/** Weeks in which something is decided, or a wave of shops can start. */
export const at = { letter: 3, first: 6, news: 8, sam: 9, next: 10 } as const;
/** An hour of ordinary work, a week of one shop, and what a broken agreement costs. */
export const ODD_HOUR = 16;
export const FEE = 25;
export const PENALTY = 200;
/** Sam's whole shift, paid also when nobody asks. */
export const SHIFT = 10;
export const SHIFT_PAY = 125;
export const MINUTES = 16;
export const sharesOfSam = { alone: 0.3, guide: 0.9 } as const;
export const BUSY_WEEK = 8;
export const costs = {
  /** Built once. */
  setting: 38, tests: 22, guide: 8, table: 10,
  /** Done at every shop: by hand where the reader is wrong, or only started. */
  hand: 6, start: 1,
  /** After every new slip. Tests find what broke, and never repair it. */
  repair: 1.5, look: 2, lookEach: 0.5, lookTested: 0.5, askAgain: 1.5,
} as const;

/** What can be known in week 3. */
export interface Beginning {
  readonly first: Count;
  /** Questions from each shop in a week. */
  readonly questions: number;
  /** Weeks in which a supplier prints a new kind of slip. The next quarter has as many. */
  readonly newSlips: readonly number[];
  /** Hours a week for the old clients. */
  readonly care: number;
  /** What the letter says about the others: how sure they are, and where most of them buy. */
  readonly mood: 'quiet' | 'eager';
  readonly most: 'right' | 'wrong';
}
export interface Quarter extends Beginning {
  /** Who comes in week 10. It is known from week 8 on. */
  readonly next: Count;
}
const count = (right: number, wrong: number, asks: number): Count => ({ right, wrong, asks });
export const NOBODY = count(0, 0, 0);
/** Nobody else, six more or eighteen more. */
export const nextsOf = ({ most }: Beginning): readonly Count[] => [NOBODY, count(4, 1, 1), most === 'wrong' ? count(4, 10, 4) : count(11, 3, 4)];
/** How often each of them happens, out of twenty. The letter is honest about it. */
export const chances: Readonly<Record<Beginning['mood'], readonly number[]>> = { quiet: [14, 4, 2], eager: [3, 7, 10] };

export const beginnings: readonly Beginning[] = [count(4, 1, 1), count(3, 2, 1), count(2, 3, 1), count(1, 4, 1), count(2, 1, 3), count(4, 2, 0)].flatMap((first) =>
  [1, 4, 5].flatMap((questions) => [[9], [7, 9, 12]].flatMap((newSlips) => [8, 14].flatMap((care) =>
    ([['quiet', 'wrong'], ['eager', 'wrong'], ['eager', 'right']] as const).map(([mood, most]) => ({ first, questions, newSlips, care, mood, most }))))))
  // A third of them, spread so that every fact still meets every other one.
  .filter((_, i) => (i * 7 + Math.floor(i / 9)) % 3 === 0);

const deck: readonly Quarter[] = beginnings.flatMap((beginning) => nextsOf(beginning).flatMap((next, i) => Array.from({ length: chances[beginning.mood][i]! }, () => ({ ...beginning, next }))));
/** The first two begin in the same way, and part in week 8. */
const opening: Beginning = { first: count(3, 2, 1), questions: 4, newSlips: [9], care: 8, mood: 'eager', most: 'wrong' };
export function quarterOf(run: number): Quarter {
  if (run < 2) return { ...opening, next: nextsOf(opening)[run === 0 ? 2 : 0]! };
  return deck[(run * 419) % deck.length]!;
}
export const shopsIn = (quarter: Quarter, wave: Wave) => shopsOf(wave, quarter[wave]);

/* Plans */

/** Week 3. */
export interface Early {
  readonly setting: boolean;
  readonly tests: boolean;
  /** Piles of the first six that start in week 6. */
  readonly take: readonly Kind[];
}
/** Week 8. What is built already is not built again. */
export interface Late extends Early {
  readonly table: boolean;
  readonly sam: 'none' | 'alone' | 'guide';
}
export const NOTHING: Early = { setting: false, tests: false, take: [] };
export const NOTHING_LATER: Late = { ...NOTHING, table: false, sam: 'none' };

export const PARTS = ['care', 'questions', 'repairs', 'each', 'once', 'ordinary'] as const;
export type Part = (typeof PARTS)[number];
export interface Week extends Readonly<Record<Part, number>> {
  readonly week: number;
  /** Hours that Sam answered. */
  readonly sam: number;
  /** Hours of questions that nobody has answered by Friday, and the week of the oldest. */
  readonly left: number;
  readonly oldest?: number;
  /** Hours of repairs that are not done. Until then the shops write by hand, and do not pay. */
  readonly unrepaired: number;
  /** What the shops paid this week. */
  readonly paid: number;
  readonly shops: number;
}
export interface Result {
  readonly weeks: readonly Week[];
  /** The week in which a question from the week before was still open. */
  readonly ended?: number;
  readonly running: Count;
  /** Shops that were promised a start and still wait. */
  readonly waiting: number;
  readonly ready: Readonly<Record<'setting' | 'tests' | 'table' | 'guide', boolean>>;
  /** The week in which each tool is ready. After 13 it is a week of the next quarter. */
  readonly readyIn: Readonly<Partial<Record<'setting' | 'tests' | 'table' | 'guide', number>>>;
  /** Changed by hand, one by one. Each of them is repaired on its own. */
  readonly byHand: number;
  /** Did Sam answer alone, with the instructions? */
  readonly alone: boolean;
  /** Hours of the first week after June that are given already, before anything is built or started in it. */
  readonly taken: number;
  /** Hours still open in June: questions and repairs. They come on top in that first week. */
  readonly owed: number;
  /** The next quarter, week by week, with as many new slips and nobody new. */
  readonly after: readonly Week[];
  /** Does it last through it, with every question answered and every promised shop started? */
  readonly holds: boolean;
  /** Against ordinary work: this quarter, the next one, and both together. */
  readonly money: number;
  readonly later: number;
  readonly worth: number;
}

const needsOwn = (kind: Kind) => kind === 'wrong';
const EPSILON = 1e-6;
type Tool = keyof Result['ready'];
const TOOLS: readonly Tool[] = ['setting', 'tests', 'table', 'guide'];

/** Hours of questions in one week. Lines without a size are asked about until there is a table. */
const questionHours = (running: Count, { questions }: Beginning, linesAsked: number, table: boolean) =>
  ((total(running) * questions + (table ? 0 : running.asks * linesAsked)) * MINUTES) / 60;
/** Hours after one new slip. */
const repairHours = (shops: number, byHand: number, ready: Pick<Result['ready'], 'tests' | 'table'>) =>
  costs.repair * (1 + byHand) + (ready.tests ? costs.lookTested : costs.look + costs.lookEach * shops) + (ready.table ? costs.askAgain : 0);

/** Lines in a week that a shop without printed sizes asks about. */
export const LINES = unknownLines(shopsOf('first', count(0, 0, 1))[0]!, NORAS);

/** What is signed in June, from the first week after it. */
interface More { readonly care: number; readonly shops: readonly Kind[] }
interface Weeks {
  readonly weeks: readonly Week[];
  readonly ended?: number;
  /** After each quarter. */
  readonly after: readonly Omit<Result, 'weeks' | 'ended' | 'holds' | 'later' | 'worth' | 'taken' | 'owed' | 'after' | 'readyIn'>[];
  readonly readyIn: Result['readyIn'];
}

/** Both quarters, week by week, with the same rules. The second has the same new slips, and no busy week. */
function playWeeks(quarter: Quarter, early: Early, late: Late, more: More = { care: 0, shops: [] }): Weeks {
  const running = { right: 0, wrong: 0, asks: 0 };
  let line: { readonly kind: Kind; readonly hand: boolean; hours: number }[] = [];
  const weeks: Week[] = [];
  const after: Weeks['after'][number][] = [];
  const left: Partial<Record<Tool, number>> = {};
  const readyIn: Partial<Record<Tool, number>> = {};
  let queue: { from: number; hours: number }[] = [];
  let [money, repairs, byHand, alone] = [0, 0, 0, false];
  let ended: number | undefined;
  const has = (tool: Tool) => left[tool] === 0;
  const order = (tool: Tool, wanted: boolean) => { if (wanted && left[tool] === undefined) left[tool] = costs[tool]; };
  const open = () => queue.reduce((sum, { hours }) => sum + hours, 0);
  const promise = (kind: Kind) => { const hand = needsOwn(kind) && left.setting === undefined; line.push({ kind, hand, hours: hand ? costs.hand : costs.start }); };
  // The oldest question is answered first, by Sam and then by the player.
  const answer = (hours: number) => {
    for (const one of queue) { const done = Math.min(hours, one.hours); one.hours -= done; hours -= done; }
    queue = queue.filter((one) => one.hours > EPSILON);
  };
  order('setting', early.setting);
  order('tests', early.tests);
  for (let week = 1; week <= 2 * WEEKS; week += 1) {
    const second = week > WEEKS;
    let hours = HOURS;
    const spent = { care: 0, questions: 0, repairs: 0, each: 0, once: 0, ordinary: 0 };
    const spend = (part: Part, wanted: number) => { const done = Math.min(wanted, hours); hours -= done; spent[part] += done; return done; };
    if (week === at.news && ended === undefined) { order('setting', late.setting); order('tests', late.tests); order('table', late.table); order('guide', late.sam === 'guide'); }
    if (ended === undefined) {
      if (week === at.first) for (const kind of KINDS) if (early.take.includes(kind)) for (let i = 0; i < quarter.first[kind]; i += 1) promise(kind);
      if (week === at.next) for (const kind of KINDS) if (late.take.includes(kind)) for (let i = 0; i < quarter.next[kind]; i += 1) promise(kind);
      if (week === WEEKS + 1) more.shops.forEach(promise);
    }
    spend('care', quarter.care + (week === at.next ? BUSY_WEEK : 0) + (second ? more.care : 0));
    if (quarter.newSlips.includes(second ? week - WEEKS : week)) repairs += repairHours(total(running), byHand, { tests: has('tests'), table: has('table') });
    repairs -= spend('repairs', repairs);
    const asked = questionHours(running, quarter, LINES, has('table'));
    if (asked) queue.push({ from: week, hours: asked });
    let sam = 0;
    if (late.sam !== 'none' && week >= at.sam && ended === undefined) {
      sam = Math.min(open() * sharesOfSam[has('guide') ? 'guide' : 'alone'], SHIFT);
      answer(sam);
      money -= SHIFT_PAY;
      if (has('guide') && sam > EPSILON) alone = true;
    }
    answer(spend('questions', open()));
    const unanswered = { left: open(), ...(queue[0] ? { oldest: queue[0].from } : {}) };
    if (ended === undefined && queue.some(({ from }) => from < week)) {
      ended = week;
      money -= PENALTY;
      [running.right, running.wrong, running.asks, byHand, queue, line] = [0, 0, 0, 0, [], []];
    }
    const paid = repairs <= EPSILON ? total(running) * FEE : 0;
    money += paid;
    if (week >= at.letter) for (const tool of TOOLS) if (left[tool]) {
      left[tool] -= spend('once', left[tool]);
      if (!left[tool]) readyIn[tool] = week;
    }
    // Work on a shop can go on next week. One that counts in its own way lets the others pass while the setting is being built.
    for (const shop of line) {
      if (needsOwn(shop.kind) && !shop.hand && !has('setting')) continue;
      shop.hours -= spend('each', shop.hours);
      if (shop.hours > EPSILON) break;
      if (shop.hand) byHand += 1;
      running[shop.kind] += 1;
    }
    line = line.filter((shop) => shop.hours > EPSILON);
    money += spend('ordinary', hours) * ODD_HOUR;
    weeks.push({ week, ...spent, sam, ...unanswered, unrepaired: repairs > EPSILON ? repairs : 0, paid, shops: total(running) });
    if (week % WEEKS === 0) after.push({ running: { ...running }, waiting: line.length, ready: { setting: has('setting'), tests: has('tests'), table: has('table'), guide: has('guide') }, byHand, alone, money });
  }
  return { weeks, after, readyIn, ...(ended === undefined ? {} : { ended }) };
}

/** Nothing broke, and in the last week no question, repair or promised shop is open: a pile that only grows slowly does not last either. */
const lasts = ({ weeks, ended, after }: Weeks) => ended === undefined && weeks.at(-1)!.left <= EPSILON && weeks.at(-1)!.unrepaired <= EPSILON && after[1]!.waiting === 0;

export function playQuarter(quarter: Quarter, early: Early, late: Late): Result {
  const played = playWeeks(quarter, early, late);
  const { weeks, ended, after, readyIn } = played;
  const [june, end] = [after[0]!, after[1]!];
  // Without the shops: the old clients, and the slips of the readers that run already.
  const plain = (WEEKS * (HOURS - quarter.care) - quarter.newSlips.length * repairHours(0, 0, { tests: false, table: false })) * ODD_HOUR;
  const inJune = ended !== undefined && ended <= WEEKS;
  const asked = questionHours(june.running, quarter, LINES, june.ready.table);
  const helped = late.sam !== 'none' && !inJune ? Math.min(asked * sharesOfSam[june.ready.guide ? 'guide' : 'alone'], SHIFT) : 0;
  const last = weeks[WEEKS - 1]!;
  const owed = (inJune ? 0 : last.left) + last.unrepaired;
  const money = june.money - plain + BUSY_WEEK * ODD_HOUR;
  const later = end.money - june.money - plain;
  return { ...june, readyIn, weeks: weeks.slice(0, WEEKS), ...(inJune ? { ended } : {}), taken: quarter.care + asked - helped, owed, after: weeks.slice(WEEKS), holds: lasts(played), money, later, worth: money + later };
}

/* Every plan */

const piles = (came: Count) => KINDS.filter((kind) => came[kind] > 0).reduce<readonly (readonly Kind[])[]>((lists, kind) => lists.flatMap((list) => [list, [...list, kind]]), [[]]);
const both = [false, true] as const;
export const everyEarly = ({ first }: Beginning): readonly Early[] => both.flatMap((setting) => both.flatMap((tests) => piles(first).map((take) => ({ setting, tests, take }))));
export const everyLate = (next: Count, early: Early): readonly Late[] =>
  (early.setting ? [false] : both).flatMap((setting) => (early.tests ? [false] : both).flatMap((tests) => both.flatMap((table) =>
    (['none', 'alone', 'guide'] as const).flatMap((sam) => piles(next).map((take) => ({ setting, tests, table, sam, take }))))));

/* What follows from the steps */

export type Offer = 'client' | 'shops' | 'none';
export const BIG_CLIENT = 12;
export const MORE_SHOPS = 12;
/** How much of an offer: all of it, or less. To sign nothing has the size 0. */
export interface Signed { readonly offer: Offer; readonly size: number }
export interface Visit {
  readonly run: number;
  /** Did Nora's reader run on the slips of this wave? */
  readonly tried: readonly Wave[];
  /** Piles of which a slip was opened. */
  readonly opened: readonly `${Wave}-${Kind}`[];
  readonly early?: Early;
  readonly late?: Late;
  readonly signed?: Signed;
}
export type Step =
  | { readonly do: 'try' }
  | { readonly do: 'open'; readonly kind: Kind }
  | { readonly do: 'early'; readonly plan: Early }
  | { readonly do: 'late'; readonly plan: Late }
  | { readonly do: 'sign'; readonly signed: Signed };
export const startVisit = (run: number): Visit => ({ run, tried: [], opened: [] });
/** Which wave lies on the bench. */
export const waveOf = ({ early }: Visit): Wave => (early ? 'next' : 'first');

export function canDo(visit: Visit, step: Step): boolean {
  const quarter = quarterOf(visit.run);
  const wave = waveOf(visit);
  // Only a pile with an opened slip can start.
  const known = (take: readonly Kind[]) => take.every((kind) => quarter[wave][kind] > 0 && visit.opened.includes(`${wave}-${kind}`)) && new Set(take).size === take.length;
  if (step.do === 'sign') return !!visit.late && !visit.signed && sizesOf(visit, step.signed.offer).includes(step.signed.size);
  if (visit.late) return false;
  if (step.do === 'try') return total(quarter[wave]) > 0 && !visit.tried.includes(wave);
  if (step.do === 'open') return visit.tried.includes(wave) && quarter[wave][step.kind] > 0 && !visit.opened.includes(`${wave}-${step.kind}`);
  if (step.do === 'early') return !visit.early && visit.tried.includes('first') && known(step.plan.take);
  return !!visit.early && known(step.plan.take) && !(visit.early.setting && step.plan.setting) && !(visit.early.tests && step.plan.tests);
}
/** A step that is not possible changes nothing. */
export function apply(visit: Visit, step: Step): Visit {
  if (!canDo(visit, step)) return visit;
  if (step.do === 'try') return { ...visit, tried: [...visit.tried, waveOf(visit)] };
  if (step.do === 'open') return { ...visit, opened: [...visit.opened, `${waveOf(visit)}-${step.kind}`] };
  if (step.do === 'early') return { ...visit, early: step.plan };
  if (step.do === 'late') return { ...visit, late: step.plan };
  return { ...visit, signed: step.signed };
}
export const play = (run: number, steps: readonly Step[]): Visit => steps.reduce(apply, startVisit(run));

/** The calendar while something is chosen. In week 3 it shows the weeks as if nobody else came: who comes is not known. */
export const forecast = (visit: Visit, plan: Early | Late): Result =>
  visit.early ? playQuarter(quarterOf(visit.run), visit.early, plan as Late) : playQuarter({ ...quarterOf(visit.run), next: NOBODY }, plan, NOTHING_LATER);

/** The quarter as it was played, when both decisions are made. */
export const resultOf = ({ run, early, late }: Visit): Result | undefined => (early && late ? playQuarter(quarterOf(run), early, late) : undefined);

export interface After {
  /** Does every question get an answer in time, for a whole quarter? */
  readonly holds: boolean;
  /** The week after June in which that ends. */
  readonly ends?: number;
  /** New shops that start in the first week, and weeks until everybody runs who was promised it. */
  readonly first: number;
  readonly weeks?: number;
  readonly each: readonly Week[];
}
/** More shops, mixed like the ones that run. What is left over by rounding goes to the biggest pile. */
export function mixed(running: Count, more: number): readonly Kind[] {
  const all = total(running);
  const size = (kind: Kind) => Math.floor((running[kind] * more) / all);
  const biggest = [...KINDS].sort((a, b) => running[b] - running[a])[0]!;
  const list = KINDS.flatMap((kind) => Array.from({ length: size(kind) }, () => kind));
  return [...list, ...Array.from({ length: more - list.length }, () => biggest)];
}
/** The quarter after signing, played like the one before it. */
export function afterSigning({ run, early, late }: Visit, { offer, size }: Signed): After | undefined {
  const result = resultOf({ run, early, late } as Visit);
  if (!early || !late || !result || (offer === 'shops' && total(result.running) === 0)) return undefined;
  const played = playWeeks(quarterOf(run), early, late, { care: offer === 'client' ? size : 0, shops: offer === 'shops' ? mixed(result.running, size) : [] });
  const { weeks, ended } = played;
  const each = weeks.slice(WEEKS);
  const holds = lasts(played);
  const promised = total(result.running) + result.waiting + (offer === 'shops' ? size : 0);
  const done = each.findIndex(({ shops }) => shops >= promised);
  return {
    holds, each, ...(ended === undefined ? {} : { ends: ended - WEEKS }),
    first: offer === 'shops' ? Math.max(0, each[0]!.shops - total(result.running) - result.waiting) : 0,
    ...(holds && done >= 0 ? { weeks: done + 1 } : {}),
  };
}
/** All of an offer, and the most that fits, if that is less. Nobody offers more shops to somebody who runs none. */
export function sizesOf(visit: Visit, offer: Offer): readonly number[] {
  const result = resultOf(visit);
  if (!result) return [];
  if (offer === 'none') return [0];
  if (offer === 'client') return [BIG_CLIENT, BIG_CLIENT / 2];
  if (total(result.running) === 0) return [];
  const fits = Array.from({ length: MORE_SHOPS }, (_, i) => MORE_SHOPS - i).find((size) => { const after = afterSigning(visit, { offer, size })!; return after.holds && after.weeks !== undefined; });
  return fits && fits < MORE_SHOPS ? [MORE_SHOPS, fits] : [MORE_SHOPS];
}

/** What had to be done once, and what again at every shop. */
export const hoursOf = ({ weeks }: Result): Readonly<Record<Part, number>> =>
  Object.fromEntries(PARTS.map((part) => [part, weeks.reduce((sum, week) => sum + week[part], 0)])) as Record<Part, number>;
