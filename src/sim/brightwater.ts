import { endOf as construction, type Approval, type Brief, type Site } from './construction';
import type { Guess, Leads } from './northline';
import { averageOf, endOf as piloted, dayOf, weeksOf, whoDeals, type Pilot, type Work as PilotWork } from './pilot';

/**
 * Brightwater Residential, the second client: many papers are true, and one of them decides. The player says what makes
 * a paper hold, what happens when a field is empty, and when somebody drives out. Which paper decides is never written
 * down: `truthOf` reads the papers as they are, `answerOf` reads the folder as the program does.
 * A screen may show only what `visible` gives.
 */

/* What nobody knows yet */

export interface Situation {
  /** The two houses are run as one: amendments and house rules of one also hold in the other. Leases stay with their flat. */
  readonly estate: boolean;
  /** The register of papers is months behind. */
  readonly late: boolean;
  /** Many tenants have something agreed by hand, and that goes before the papers of the house. */
  readonly single: boolean;
  /** Many messages are about damage from before the newest paper. */
  readonly old: boolean;
  /** Many messages are about something that a paper without a signature speaks about. */
  readonly drafts: boolean;
  /** Many people write so vaguely that the words of the papers are not in the message. */
  readonly vague: boolean;
  /** Most of the messages that leave a doubt cannot wait. */
  readonly grave: boolean;
  /** Luis, on the emergency line, has little time for more calls. */
  readonly busy: boolean;
}
const flags = [true, false];
export const everySituation: readonly Situation[] = flags.flatMap((estate) => flags.flatMap((late) => flags.flatMap((single) => flags.flatMap((old) =>
  flags.flatMap((drafts) => flags.flatMap((vague) => flags.flatMap((grave) => flags.map((busy) => ({ estate, late, single, old, drafts, vague, grave, busy })))))))));
export function situationOf(run: number): Situation {
  const size = everySituation.length;
  return everySituation[(((run * 91 + 74) % size) + size) % size]!;
}

/* The papers and the messages */

export type House = 'court' | 'place';
export const TOPICS = ['pipe', 'tap', 'heat', 'window'] as const;
export type Topic = (typeof TOPICS)[number];
/** `look`: it depends on where the damage starts, so somebody has to look first. */
export type Payer = 'landlord' | 'tenant' | 'half' | 'look';
export interface Paper {
  readonly id: string;
  readonly house: House | 'both';
  /** One flat only. Without it, the paper is for the whole house. */
  readonly flat?: string;
  /** The first day on which it holds, as 20261001. */
  readonly from: number;
  readonly signed: boolean;
  readonly gone: boolean;
  /** Fields that are empty in the folder. */
  readonly empty?: 'signed' | 'gone';
  /** Agreed by hand with one tenant. */
  readonly hand?: true;
  readonly says: Partial<Record<Topic, Payer>>;
  /** What a search by meaning mistakes it for. */
  readonly near?: Partial<Record<Topic, Payer>>;
  readonly words: readonly string[];
}
const plain = { signed: true, gone: false } as const;
export const papers: readonly Paper[] = [
  { ...plain, id: 'L-14', house: 'court', flat: '3B', from: 20210501, says: { pipe: 'look', tap: 'tenant' }, words: ['leak', 'bathroom', 'tap', 'pipe'] },
  { ...plain, id: 'A-31', house: 'place', from: 20240301, says: { pipe: 'landlord' }, words: ['pipe', 'wall', 'leak'] },
  { ...plain, id: 'R-08', house: 'court', from: 20230601, empty: 'signed', says: { window: 'landlord' }, words: ['window', 'glass', 'frame'] },
  { ...plain, id: 'R-05', house: 'place', from: 20190101, says: { window: 'tenant' }, words: ['window', 'glass', 'frame'] },
  { ...plain, id: 'L-22', house: 'court', flat: '5A', from: 20220901, empty: 'signed', says: { heat: 'landlord', tap: 'tenant' }, words: ['heating', 'radiator', 'tap'] },
  { id: 'A-40', house: 'court', from: 20250601, signed: false, gone: false, empty: 'signed', says: { heat: 'tenant' }, words: ['heating', 'radiator', 'boiler'] },
  { ...plain, id: 'A-47', house: 'court', from: 20261001, says: { tap: 'landlord' }, near: { pipe: 'landlord' }, words: ['tap', 'basin', 'drip'] },
  { ...plain, id: 'L-09', house: 'place', flat: '2C', from: 20200201, says: { pipe: 'look', tap: 'tenant' }, words: ['leak', 'tap', 'kitchen'] },
  { id: 'A-36', house: 'place', from: 20250101, signed: true, gone: true, empty: 'gone', says: { pipe: 'half' }, words: ['plumbing', 'kitchen'] },
  { ...plain, id: 'H-30', house: 'court', flat: '2D', from: 20230901, hand: true, says: { tap: 'tenant' }, words: ['tap', 'kitchen'] },
  { ...plain, id: 'H-12', house: 'place', flat: '4D', from: 20180401, hand: true, says: { window: 'landlord' }, words: ['window', 'glass'] },
  { ...plain, id: 'M-02', house: 'both', from: 20230101, says: {}, words: [] },
  { ...plain, id: 'P-01', house: 'both', from: 20220101, says: {}, words: ['leak', 'water'] },
  { ...plain, id: 'I-19', house: 'court', flat: '3B', from: 20260210, says: {}, words: ['leak', 'bathroom'] },
];
export const paperOf = (id: string) => papers.find((one) => one.id === id);
/** The agreement between the two houses. It says whether they are run as one. */
export const AGREEMENT = 'M-02';

export const COUNTS = ['single', 'old', 'drafts', 'vague'] as const;
/** How many messages are about something agreed by hand, about older damage, about an unsigned paper, or too vague. */
export type Count = (typeof COUNTS)[number];
export interface Message {
  readonly id: string;
  readonly house: House;
  readonly flat: string;
  readonly topic: Topic;
  /** The day of the damage. */
  readonly on: number;
  readonly words: readonly string[];
  /** What the words say about danger: water is running, a doubt, or nothing. */
  readonly sounds: 'running' | 'doubt' | 'calm';
  /** What makes it frequent. Without it, it is always as frequent. */
  readonly of?: Count;
  readonly share: number;
  /** A word that no search connects with the paper. */
  readonly odd?: true;
  /** Nobody shows it before the end. */
  readonly later?: true;
}
export const messages: readonly Message[] = [
  { id: 'rosa', house: 'court', flat: '3B', topic: 'pipe', on: 20261103, words: ['pipe', 'bathroom', 'wall', 'leak'], sounds: 'running', share: 18 },
  { id: 'tom', house: 'place', flat: '2C', topic: 'pipe', on: 20261102, words: ['wall', 'kitchen'], sounds: 'doubt', share: 22 },
  { id: 'ines', house: 'court', flat: '5A', topic: 'heat', on: 20261104, words: ['radiator'], sounds: 'calm', of: 'drafts', share: 60 },
  { id: 'rosa-tap', house: 'court', flat: '3B', topic: 'tap', on: 20260920, words: ['tap', 'drip'], sounds: 'doubt', of: 'old', share: 56 },
  { id: 'ines-tap', house: 'court', flat: '5A', topic: 'tap', on: 20261103, words: ['tap', 'water'], sounds: 'running', share: 34 },
  { id: 'tom-window', house: 'place', flat: '2C', topic: 'window', on: 20261101, words: ['window', 'glass'], sounds: 'calm', share: 36 },
  { id: 'dana', house: 'place', flat: '4D', topic: 'heat', on: 20261104, words: ['heating'], sounds: 'doubt', share: 22 },
  { id: 'ed', house: 'court', flat: '1A', topic: 'window', on: 20261102, words: ['window', 'frame'], sounds: 'calm', share: 40 },
  { id: 'lena', house: 'court', flat: '2D', topic: 'tap', on: 20261105, words: ['tap', 'kitchen'], sounds: 'doubt', of: 'single', share: 40 },
  { id: 'dana-window', house: 'place', flat: '4D', topic: 'window', on: 20261103, words: ['window', 'glass'], sounds: 'calm', of: 'single', share: 40 },
  { id: 'omar', house: 'place', flat: '2A', topic: 'pipe', on: 20261105, words: ['damp'], sounds: 'doubt', of: 'vague', share: 50 },
  { id: 'ines-cold', house: 'court', flat: '5A', topic: 'heat', on: 20261106, words: ['cold'], sounds: 'calm', of: 'vague', share: 50 },
  { id: 'ed-pipe', house: 'court', flat: '1A', topic: 'pipe', on: 20261110, words: ['pipe', 'wall'], sounds: 'doubt', share: 14, later: true },
  { id: 'tom-tap', house: 'place', flat: '2C', topic: 'tap', on: 20261111, words: ['tap'], sounds: 'calm', share: 14, later: true },
  { id: 'omar-draught', house: 'place', flat: '2A', topic: 'window', on: 20261113, words: ['draught'], sounds: 'calm', of: 'vague', share: 20, odd: true, later: true },
];
export const messageOf = (id: string) => messages.find((one) => one.id === id);
export const known = messages.filter(({ later }) => !later);
/** Messages a week for which somebody has to look up who pays. */
export const ALL = 450;
const SELDOM = 0.05;
/** So many messages would come if every kind were frequent. */
const FULL = messages.reduce((sum, { share }) => sum + share, 0);
/**
 * How many messages of each kind come in a week, in the order of `messages`. Each frequent kind has its own number, and the
 * ordinary ones fill the week, so that one count says nothing about the others.
 */
export function weekOf(situation: Situation): readonly number[] {
  const own = messages.map(({ of, share }) => (of ? (share * (situation[of] ? 1 : SELDOM) * ALL) / FULL : 0));
  const rest = ALL - own.reduce((a, b) => a + b, 0);
  const ordinary = messages.reduce((sum, { of, share }) => sum + (of ? 0 : share), 0);
  return messages.map(({ of, share }, i) => (of ? own[i]! : (share * rest) / ordinary));
}

/* Which paper decides */

const forHome = (paper: Paper, one: Message, asOne: boolean) =>
  paper.house === 'both' || (paper.house === one.house ? !paper.flat || paper.flat === one.flat : asOne && !paper.flat);
/** What was agreed by hand goes first, then the newest. */
const before = (a: Paper, b: Paper, hand: boolean) => (hand && !!a.hand !== !!b.hand ? !!a.hand : a.from > b.from);
const firstOf = (some: readonly Paper[], hand: boolean) => some.reduce<Paper | null>((best, one) => (!best || before(one, best, hand) ? one : best), null);

/** The paper that decides, and what it says. Null: there is none, and only the owner can say it. */
export interface Truth { readonly paper: string | null; readonly payer: Payer | null }
export function truthOf({ estate }: Situation, one: Message): Truth {
  const paper = firstOf(papers.filter((p) => one.topic in p.says && forHome(p, one, estate) && p.from <= one.on && p.signed && !p.gone), true);
  return { paper: paper?.id ?? null, payer: paper?.says[one.topic] ?? null };
}

/* What the player builds */

export const HOMES = ['any', 'name', 'both'] as const;
/** `name`: the paper names this house. `both`: a paper of one house also counts for the other. */
export type Home = (typeof HOMES)[number];
export const EMPTIES = ['use', 'joan', 'register'] as const;
/** What happens when a field that the rule needs is empty. */
export type Empty = (typeof EMPTIES)[number];
export interface Rule {
  readonly home: Home;
  /** It held on the day of the damage. */
  readonly date: boolean;
  readonly signed: boolean;
  readonly gone: boolean;
  /** What was agreed by hand goes before the papers of the house. */
  readonly hand: boolean;
  readonly empty: Empty;
  /** Search by meaning too, and not only by words. */
  readonly meaning: boolean;
  /** A model reads whether the paper speaks about this damage at all. */
  readonly clause: boolean;
  /** `file`: Joan gets the papers that are left and answers herself. */
  readonly answers: 'program' | 'file';
}
export const firstRule: Rule = { home: 'any', date: false, signed: false, gone: false, hand: false, empty: 'use', meaning: false, clause: false, answers: 'program' };

const claimOf = ({ meaning, clause }: Rule, paper: Paper, one: Message): Payer | undefined => paper.says[one.topic] ?? (meaning && !clause ? paper.near?.[one.topic] : undefined);
/** The agreement between the houses belongs to every home, so it always comes along. */
const finds = (rule: Rule, one: Message) => papers.filter((paper) =>
  paper.id === AGREEMENT || paper.words.some((word) => one.words.includes(word)) || (rule.meaning && !one.odd && (one.topic in paper.says || !!paper.near?.[one.topic])));
export type Fits = 'yes' | 'no' | 'unknown';
export type Test = 'home' | 'date' | 'signed' | 'gone';
/** A register that is behind takes every paper for signed and still valid. */
function fieldOf({ late }: Situation, paper: Paper, field: 'signed' | 'gone', { empty }: Rule): boolean | null {
  if (paper.empty !== field) return paper[field];
  return empty !== 'register' ? null : late ? field === 'signed' : paper[field];
}
export interface Found { readonly paper: string; readonly tests: Partial<Record<Test, Fits>>; readonly fits: Fits; readonly speaks: boolean }
export interface Answer {
  readonly found: readonly Found[];
  /** Null: the program says nothing, and the message goes to Joan. */
  readonly payer: Payer | null;
  readonly paper: string | null;
  readonly why: 'answer' | 'empty' | 'none' | 'file';
}
export function answerOf(situation: Situation, rule: Rule, one: Message): Answer {
  const found = finds(rule, one).map((paper): Found => {
    const tests: Partial<Record<Test, Fits>> = {};
    if (rule.home !== 'any') tests.home = forHome(paper, one, rule.home === 'both') ? 'yes' : 'no';
    if (rule.date) tests.date = paper.from <= one.on ? 'yes' : 'no';
    for (const field of ['signed', 'gone'] as const) if (rule[field]) {
      const value = fieldOf(situation, paper, field, rule);
      tests[field] = value === null ? 'unknown' : value === (field === 'signed') ? 'yes' : 'no';
    }
    const all = Object.values(tests);
    return { paper: paper.id, tests, fits: all.includes('no') ? 'no' : all.includes('unknown') ? 'unknown' : 'yes', speaks: claimOf(rule, paper, one) !== undefined };
  });
  if (rule.answers === 'file') return { found, payer: null, paper: null, why: 'file' };
  const left = (fits: Fits) => found.filter((one) => one.speaks && one.fits === fits).map(({ paper }) => paperOf(paper)!);
  const best = firstOf([...left('yes'), ...(rule.empty === 'use' ? left('unknown') : [])], rule.hand);
  // A paper with an empty field stops the program only when it would go first.
  if (rule.empty !== 'use' && left('unknown').some((paper) => !best || before(paper, best, rule.hand))) return { found, payer: null, paper: null, why: 'empty' };
  return best ? { found, payer: claimOf(rule, best, one)!, paper: best.id, why: 'answer' } : { found, payer: null, paper: null, why: 'none' };
}
export type Verdict = 'right' | 'luck' | 'wrong' | 'left';
/** The right payer from a paper that does not hold is luck, not an answer. */
export function verdictOf({ payer, paper }: Pick<Answer, 'payer' | 'paper'>, truth: Truth): Verdict {
  return payer === null ? 'left' : payer !== truth.payer ? 'wrong' : paper === truth.paper ? 'right' : 'luck';
}

/* What comes from Northline */

export const PIECES = ['replies', 'none', 'address', 'every'] as const;
/** The part that decides when a case goes to a person. `replies`: it never booked anything, so it asks about everything. */
export type Piece = 'replies' | Approval;
export type Opening = Leads['property'];
export interface Client {
  readonly situation: Situation;
  readonly opening: Opening;
  readonly piece: Piece;
  /** After no answer the piece may book again, although the first booking was stored. */
  readonly doubles: boolean;
  /** Two things that Mark says about the pilot: that it saves hours, and that a day without the player went well. Null: there was none. Two good ones shorten the way to Peter, never to a paper. */
  readonly word: { readonly saves: boolean; readonly alone: boolean } | null;
  /** Hours a week that Northline would save with the whole support contract. More work left open, more to do. */
  readonly offer: number;
  /** Without a finished construction, the piece is somebody else’s. The screen has to say so. */
  readonly example: boolean;
  readonly room: number;
}
export const rooms: Readonly<Record<Opening, number>> = { call: 22, paid: 24, no: 18 };
export interface Before { readonly opening?: Opening; readonly brief?: Brief; readonly site?: Site; readonly pilot?: Pilot; readonly work?: PilotWork }
/** What everybody is offered, and how much of what the pilot left open somebody could still repair. */
const OFFER = { least: 3, most: 7, repair: 1 / 60, minutes: 4 } as const;
export function clientOf(run: number, { opening = 'call', brief, site, pilot, work }: Before = {}): Client {
  const end = brief && site && construction(brief, site);
  const result = pilot && work && piloted(pilot, work);
  const open = result ? averageOf(weeksOf(pilot, { changes: work.changes, scale: work.scale! }).map((week) => ({ ...week, net: week.open }))) : 0;
  const base = {
    situation: situationOf(run), opening, room: rooms[opening],
    word: result ? { saves: result.net > 0, alone: work.days.some(({ way, acts }) => acts.length === 3 && !acts.includes('help') && dayOf(run).every((trouble) => whoDeals(pilot, way, trouble) !== 'nobody')) } : null,
    offer: Math.min(OFFER.most, OFFER.least + open * OFFER.minutes * OFFER.repair),
  };
  if (!end || !site.order) return { ...base, piece: 'address', doubles: false, example: true };
  const books = site.order.books && site.scope !== 'promised';
  // Without trust Denise compared every booking, whatever the order said.
  return { ...base, piece: !books ? 'replies' : end.trusted ? site.order.approval : 'every', doubles: books && end.twice > 0.5, example: false };
}

/* Who drives out */

export const VISITS = ['piece', 'running', 'phone', 'line'] as const;
/**
 * `piece`: as it came from Northline. `running`: at once where the message says that water is running, else an ordinary
 * appointment. `phone`: the same, and Luis rings where there is a doubt. `line`: every message about damage goes to Luis, like a call.
 */
export type Visit = (typeof VISITS)[number];
export interface Plan { readonly rule: Rule; readonly visit: Visit }
/** After a refusal, the other supplier's assistant is already there. Its search by meaning cannot be taken out. */
export const firstPlanOf = ({ opening }: Pick<Client, 'opening'>): Plan => ({ rule: { ...firstRule, meaning: opening === 'no' }, visit: 'piece' });

/** Minutes. By hand a message takes ten. */
export const MINUTES = { hand: 10, right: 9, handed: 3, filed: 7.5, extra: 0.7, wrong: 16, ring: 6, known: 2, trip: 14, late: 45, wait: 8, ask: 2 } as const;
export const LUIS = { much: 1100, little: 240 } as const;
export const GRAVE = { often: 0.6, seldom: 0.1 } as const;
/** Visits that a piece without memory books a second time. */
export const TWICE = 0.05;

export const LOSSES = ['wrong', 'trips', 'late', 'waits', 'luis', 'asked', 'twice'] as const;
export type Loss = (typeof LOSSES)[number];
export interface Week {
  /** Hours of staff time that are really saved. */
  readonly net: number;
  readonly saved: number;
  /** Messages a week, by what became of the answer. */
  readonly verdicts: Readonly<Record<Verdict, number>>;
  /** Hours that come off. */
  readonly lost: Readonly<Record<Loss, number>>;
  /** Hours that Joan spends on what the program leaves to her, and on right answers from a wrong paper. */
  readonly joan: number;
  /** Urgent messages that waited, and calls that Luis had no time for. */
  readonly late: number;
  readonly unheard: number;
}
/** What a player takes for true about single messages: null means that nobody has checked it. */
interface Belief { readonly truth: (one: Message, answer: Answer) => Truth; readonly calm: boolean; readonly only: readonly Message[] }
const certain = (situation: Situation): Belief => ({ truth: (one) => truthOf(situation, one), calm: false, only: messages });

function visitsWith({ piece, doubles }: Client, { grave, busy }: Situation, visit: Visit, running: number, doubt: number, calm: boolean) {
  const lost = { trips: 0, late: 0, waits: 0, luis: 0, asked: 0, twice: 0 };
  const share = grave ? GRAVE.often : GRAVE.seldom;
  // Nobody has listened with Luis yet: then every doubt counts as judged right, whoever judges it.
  const needless = calm ? 0 : doubt * (1 - share);
  const urgent = calm ? 0 : doubt * share;
  const time = busy ? LUIS.little : LUIS.much;
  let late = 0;
  let unheard = 0;
  const go = visit === 'piece' && (piece === 'none' || piece === 'address');
  if (go) lost.trips = needless * MINUTES.trip;
  else if (visit === 'piece') {
    // Somebody in the office reads every case first, and the urgent ones wait for it.
    lost.asked = (running + doubt) * MINUTES.ask * (piece === 'every' ? 1 : 1.5);
    lost.waits = (running + urgent) * MINUTES.wait;
  } else if (visit === 'running') late = urgent;
  else {
    // He takes the clear calls first. They are short.
    lost.luis = visit === 'line' ? running * MINUTES.known : 0;
    const heard = Math.min(1, (time - lost.luis) / (doubt * MINUTES.ring));
    lost.luis += doubt * heard * MINUTES.ring;
    unheard = doubt * (1 - heard);
    late = urgent * (1 - heard);
  }
  if (visit === 'piece' && doubles) lost.twice = (running + (go ? doubt : urgent)) * TWICE * MINUTES.trip;
  lost.late = late * MINUTES.late;
  return { lost, late, unheard };
}
export function weekWith(client: Client, { rule, visit }: Plan, situation = client.situation, { truth: truthIn, calm, only }: Belief = certain(situation)): Week {
  const counts = weekOf(situation);
  const verdicts = { right: 0, luck: 0, wrong: 0, left: 0 };
  let saved = 0;
  let joan = 0;
  let running = 0;
  let doubt = 0;
  messages.forEach((one, i) => {
    if (!only.includes(one)) return;
    const count = counts[i]!;
    if (one.sounds === 'running') running += count;
    if (one.sounds === 'doubt') doubt += count;
    const answer = answerOf(situation, rule, one);
    const truth = truthIn(one, answer);
    const verdict = verdictOf(answer, truth);
    verdicts[verdict] += count;
    if (verdict === 'right') saved += count * MINUTES.right;
    // She starts again when the paper is wrong, also if the answer was right. It saves nothing, so it does not come off twice.
    if (verdict === 'luck') joan += count * MINUTES.hand;
    if (answer.why === 'file') {
      // She reads what is left. If the paper that decides is not there, she starts from the beginning.
      const left = answer.found.filter(({ fits }) => fits !== 'no');
      const less = left.some(({ paper }) => paper === truth.paper) ? Math.max(0, MINUTES.filed - (left.length - 1) * MINUTES.extra) : 0;
      saved += count * less;
      joan += count * (MINUTES.hand - less);
    } else if (verdict === 'left') {
      saved += count * MINUTES.handed;
      joan += count * (MINUTES.hand - MINUTES.handed);
    }
  });
  const visits = visitsWith(client, situation, visit, running, doubt, calm);
  const lost = Object.fromEntries(Object.entries({ wrong: verdicts.wrong * MINUTES.wrong, ...visits.lost }).map(([name, minutes]) => [name, minutes / 60])) as Record<Loss, number>;
  return { net: saved / 60 - Object.values(lost).reduce((sum, one) => sum + one, 0), saved: saved / 60, joan: joan / 60, verdicts, lost, late: visits.late, unheard: visits.unheard };
}

/* The work */

export const SUPPORTS = ['refuse', 'narrow', 'take'] as const;
/** Northline's offer. Narrowed, the player only answers questions and repairs nothing, so it brings less for an hour. */
export type Support = (typeof SUPPORTS)[number];
export const supports: Readonly<Record<Support, { readonly hours: number; readonly part: number }>> = { refuse: { hours: 0, part: 0 }, narrow: { hours: 3, part: 0.35 }, take: { hours: 6, part: 1 } };
export const pieces = { home: { any: 0, name: 2, both: 2 }, date: 3, signed: 2, gone: 2, hand: 4, link: 4, meaning: 5, clause: 2, file: 1 } as const;
/** To make the piece ask about spending, and not about an address. */
export const adapting: Readonly<Record<Piece, number>> = { replies: 4, none: 3, address: 2, every: 1 };
export function planHours({ piece, doubles, opening }: Client, { rule, visit }: Plan): number {
  return pieces.home[rule.home] + (rule.date ? pieces.date : 0) + (rule.signed ? pieces.signed : 0) + (rule.gone ? pieces.gone : 0) + (rule.hand ? pieces.hand : 0)
    // The other supplier has built the search already.
    + (rule.empty === 'register' ? pieces.link : 0) + (rule.meaning && opening !== 'no' ? pieces.meaning : 0) + (rule.clause ? pieces.clause : 0) + (rule.answers === 'file' ? pieces.file : 0)
    + (visit === 'running' || visit === 'phone' ? adapting[piece] + (doubles ? 1 : 0) + (visit === 'phone' ? 1 : 0) : 0);
}
export type Step =
  | { readonly do: 'open'; readonly id: string }
  /** Joan sees the message and one paper, and says whether it decides. Null: the player says that no paper does. */
  | { readonly do: 'ask'; readonly id: string; readonly paper: string | null }
  | { readonly do: 'count'; readonly what: Count }
  | { readonly do: 'compare' }
  | { readonly do: 'sit' }
  | { readonly do: 'plan'; readonly plan: Plan }
  /** An answer to Northline is final. */
  | { readonly do: 'support'; readonly what: Support }
  | { readonly do: 'tell'; readonly show: string | null; readonly guess: Guess };
export type Refusal = 'phase' | 'choice' | 'hours' | 'known' | 'needs' | 'report';
export interface Work {
  readonly phase: 'work' | 'end';
  readonly opened: readonly string[];
  readonly asked: readonly { readonly id: string; readonly paper: string | null }[];
  readonly counts: readonly Count[];
  readonly compared: boolean;
  readonly sat: boolean;
  readonly plan: Plan;
  /** The link to the register stays paid, also when the rule no longer uses it. */
  readonly linked: boolean;
  /** Null: Northline has no answer yet. At the end that is a no. */
  readonly support: Support | null;
  readonly show: string | null;
  readonly guess: Guess | null;
}
/** After a call, the player has already listened with Luis. The other supplier left a count of vague messages. */
export const startWork = ({ opening }: Pick<Client, 'opening'>): Work => ({
  phase: 'work', opened: [], asked: [], counts: opening === 'no' ? ['vague'] : [], compared: false, sat: opening === 'call', plan: firstPlanOf({ opening }), linked: false, support: null, show: null, guess: null,
});
export const costs = { ask: 1, count: 1, sit: 1 } as const;
/** Peter compares the register with the folder. After a call nobody has cleared who may open the folder, so it takes longer. */
export const compareHours = ({ word, opening }: Client) => 2 + (opening === 'call' ? 1 : 0) - (word?.saves && word.alone ? 1 : 0);
/** A paid analysis has to bring two counts, whatever else it says. */
export const REPORT = 2;
export function hoursLeft(client: Client, { asked, counts, compared, sat, plan, linked, support }: Work): number {
  const start = startWork(client);
  return client.room - asked.length * costs.ask - (counts.length - start.counts.length) * costs.count - (compared ? compareHours(client) : 0) - (sat && !start.sat ? costs.sit : 0)
    - planHours(client, plan) - (linked && plan.rule.empty !== 'register' ? pieces.link : 0) - (support ? supports[support].hours : 0);
}
const due = ({ opening }: Client, { counts }: Work) => (opening === 'paid' ? Math.max(0, REPORT - counts.length) : 0);
/** What a trial can show. Until Peter has compared the register with the folder, a trial takes it for right, as the player does. */
const triedIn = ({ situation }: Client, { compared, phase }: Work): Situation => (compared || phase === 'end' ? situation : { ...situation, late: false });
/** What the program leaves to Joan, of the messages that are known. */
export const refusedBy = (client: Client, work: Work) => known.filter((one) => answerOf(triedIn(client, work), work.plan.rule, one).payer === null).map(({ id }) => id);
const isRule = (rule: Rule) => HOMES.includes(rule.home) && EMPTIES.includes(rule.empty) && ['program', 'file'].includes(rule.answers) && [rule.date, rule.signed, rule.gone, rule.hand, rule.meaning, rule.clause].every((one) => typeof one === 'boolean');

export type Holds = 'decides' | 'silent' | Test | 'first';
/** Joan names what is wrong with this one paper, never the paper that decides. `first`: another one goes before it. */
export function joanOn(situation: Situation, one: Message, id: string | null): Holds {
  const truth = truthOf(situation, one);
  if (id === truth.paper) return 'decides';
  const paper = id === null ? null : paperOf(id)!;
  if (!paper) return 'first';
  if (!(one.topic in paper.says)) return 'silent';
  return !forHome(paper, one, situation.estate) ? 'home' : paper.from > one.on ? 'date' : !paper.signed ? 'signed' : paper.gone ? 'gone' : 'first';
}
const settled = ({ situation }: Client, { asked }: Work, one: Message) => asked.some(({ id, paper }) => id === one.id && joanOn(situation, one, paper) === 'decides');

function next(work: Work, step: Step): Work {
  switch (step.do) {
    case 'open': return { ...work, opened: [...work.opened, step.id] };
    case 'ask': return { ...work, asked: [...work.asked, { id: step.id, paper: step.paper }] };
    case 'count': return { ...work, counts: [...work.counts, step.what] };
    case 'compare': return { ...work, compared: true };
    case 'sit': return { ...work, sat: true };
    case 'plan': return { ...work, plan: step.plan, linked: work.linked || step.plan.rule.empty === 'register' };
    case 'support': return { ...work, support: step.what };
    case 'tell': return { ...work, phase: 'end', show: step.show, guess: step.guess };
  }
}
/** Why a step is not possible now, or null. A refusal costs nothing. */
export function refusalOf(client: Client, work: Work, step: Step): Refusal | null {
  if (work.phase !== 'work') return 'phase';
  switch (step.do) {
    case 'open': if (!paperOf(step.id)) return 'choice'; if (work.opened.includes(step.id)) return 'known'; break;
    case 'ask': {
      const one = messageOf(step.id);
      if (!one || one.later || (step.paper !== null && !paperOf(step.paper))) return 'choice';
      if (settled(client, work, one) || work.asked.some(({ id, paper }) => id === step.id && paper === step.paper)) return 'known';
      // Joan does not read papers aloud: the player has to have read the one that they bring.
      if (step.paper === null ? !work.opened.length : !work.opened.includes(step.paper)) return 'needs';
      break;
    }
    case 'count': if (!COUNTS.includes(step.what)) return 'choice'; if (work.counts.includes(step.what)) return 'known'; break;
    case 'compare': if (work.compared) return 'known'; break;
    case 'sit': if (work.sat) return 'known'; break;
    case 'plan': if (!VISITS.includes(step.plan.visit) || !isRule(step.plan.rule) || (client.opening === 'no' && !step.plan.rule.meaning)) return 'choice'; break;
    case 'support': if (!SUPPORTS.includes(step.what)) return 'choice'; if (work.support) return 'known'; break;
    case 'tell': {
      if (due(client, work)) return 'report';
      const refused = refusedBy(client, work);
      if (step.show === null ? refused.length > 0 : !refused.includes(step.show)) return 'choice';
      break;
    }
  }
  const after = next(work, step);
  const left = hoursLeft(client, after);
  // Every plan that gives hours back is possible, else a player could get stuck.
  if (step.do === 'plan' && left >= hoursLeft(client, work)) return null;
  return left < 0 ? 'hours' : left < due(client, after) ? 'report' : null;
}
/** Does one step. One that is not possible changes nothing. */
export const apply = (client: Client, work: Work, step: Step): Work => (refusalOf(client, work, step) ? work : next(work, step));
export const play = (client: Client, steps: readonly Step[]) => steps.reduce((work, step) => apply(client, work, step), startWork(client));

export const supportOf = ({ offer }: Client, { support }: Work) => (support ? offer * supports[support].part : 0);
export interface Ending {
  readonly week: Week;
  readonly net: number;
  /** Hours a week at Northline, from the support contract. They are counted apart and never hide a bad week here. */
  readonly support: number;
  readonly hours: number;
  /**
   * What Karen was shown. `file`: Joan decides everything, on purpose. `owner`: no paper decides it. `empty`: Joan has the
   * paper, but a field in the folder is empty. `missed`: the paper was there and the program did not find it.
   * `answered`: it refused in the trial, but not with the real register. `never`: the program always answers.
   */
  readonly shown: 'file' | 'owner' | 'empty' | 'missed' | 'answered' | 'never';
  readonly later: readonly { readonly id: string; readonly answer: Answer; readonly truth: Truth; readonly verdict: Verdict }[];
}
function shownBy({ situation }: Client, { show, plan }: Work): Ending['shown'] {
  if (show === null) return 'never';
  const { why } = answerOf(situation, plan.rule, messageOf(show)!);
  return why === 'file' ? 'file' : why === 'answer' ? 'answered' : truthOf(situation, messageOf(show)!).paper === null ? 'owner' : why === 'empty' ? 'empty' : 'missed';
}
export function endOf(client: Client, work: Work): Ending | null {
  if (work.phase !== 'end') return null;
  const { situation } = client;
  const week = weekWith(client, work.plan);
  const later = messages.filter((one) => one.later).map((one) => { const answer = answerOf(situation, work.plan.rule, one); const truth = truthOf(situation, one); return { id: one.id, answer, truth, verdict: verdictOf(answer, truth) }; });
  return { week, net: week.net, support: supportOf(client, work), hours: hoursLeft(client, work), shown: shownBy(client, work), later };
}
/** More time saved is better. Between equals, the plan that took fewer hours. */
export const compare = (a: Ending, b: Ending) => {
  const more = a.net + a.support - b.net - b.support;
  return Math.abs(more) > 0.05 ? more : a.hours - b.hours;
};

/* What the player may see */

export type Assumed = Count | 'answers' | 'luis' | 'register' | 'later';
/** What an estimate takes for granted, because nobody has looked at it. */
export function assumedIn(client: Client, work: Work): readonly Assumed[] {
  const open = known.some((one) => !settled(client, work, one) && ['answer', 'file'].includes(answerOf(triedIn(client, work), work.plan.rule, one).why));
  return [...COUNTS.filter((one) => !work.counts.includes(one)), ...(open ? ['answers' as const] : []), ...(work.sat ? [] : ['luis' as const]),
    ...(work.plan.rule.empty === 'register' && !work.compared ? ['register' as const] : []), 'later'];
}
/** An ordinary week on paper, for the kinds of message that are known. It uses nothing that is still hidden. */
export function estimateOf(client: Client, work: Work): Week {
  const { situation } = client;
  const seen = { ...triedIn(client, work), busy: work.sat && situation.busy };
  for (const one of COUNTS) seen[one] = situation[one] && work.counts.includes(one);
  const truth = (one: Message, { payer, paper, found }: Answer): Truth => {
    if (settled(client, work, one)) return truthOf(situation, one);
    // Joan has said no to these, so neither an answer nor a file can count on them.
    const refused = (id: string) => work.asked.some((ask) => ask.id === one.id && ask.paper === id);
    if (paper !== null) return refused(paper) ? { paper: null, payer: null } : { paper, payer };
    return { paper: found.find(({ paper: id, speaks, fits }) => speaks && fits !== 'no' && !refused(id))?.paper ?? null, payer };
  };
  return weekWith(client, work.plan, seen, { truth, calm: !work.sat, only: known });
}
/** Everything that a screen may draw. */
export function visible(client: Client, work: Work) {
  const { situation, opening, piece, doubles, word, offer, example, room } = client;
  const { plan, sat, compared, opened, phase } = work;
  const counts = weekOf(situation);
  return {
    opening, piece, doubles, word, offer, support: work.support, example, room, hours: hoursLeft(client, work), due: due(client, work), planHours: planHours(client, plan),
    papers: papers.map(({ id, house, flat, from, empty, ...paper }) => ({
      id, house, flat: flat ?? null, from, signed: empty === 'signed' ? null : paper.signed, gone: empty === 'gone' ? null : paper.gone,
      /** Only somebody who opens it learns what it says. */
      open: opened.includes(id) ? { says: paper.says, hand: !!paper.hand, asOne: id === AGREEMENT ? situation.estate : null } : null,
    })),
    messages: known.map((one) => ({
      id: one.id, house: one.house, flat: one.flat, topic: one.topic, on: one.on, sounds: one.sounds, answer: answerOf(triedIn(client, work), plan.rule, one),
      asked: work.asked.filter(({ id }) => id === one.id).map(({ paper }) => ({ paper, holds: joanOn(situation, one, paper) })), settled: settled(client, work, one),
    })),
    counts: COUNTS.map((what) => ({ what, count: work.counts.includes(what) ? Math.round(messages.reduce((sum, { of }, i) => sum + (of === what ? counts[i]! : 0), 0)) : null })),
    register: compared ? { late: situation.late } : null,
    luis: sat ? { minutes: situation.busy ? LUIS.little : LUIS.much, grave: situation.grave } : null,
    estimate: estimateOf(client, work), assumed: assumedIn(client, work), refused: refusedBy(client, work),
    end: phase === 'end' ? endOf(client, work) : null,
  };
}
