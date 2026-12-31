import { createRandom, shuffle } from './random';

/**
 * Harbor Appliances: an assistant has been writing drafts for three months, replies became faster, and nobody knows
 * whether that was the assistant. The player decides who works without it for two weeks, and what that can tell.
 *
 * No result is written down. `fortnight` works through every reply, and what spoils a comparison (shared drafts, habit,
 * the queue, an odd team, an odd week) changes single replies, never the gap. `reading` may use only `Seen`, so the same
 * evidence always gets the same judgement, whatever is true.
 */

export const KINDS = ['parts', 'claims'] as const;
export type Kind = (typeof KINDS)[number];
export type PerKind<T> = Readonly<Record<Kind, T>>;
export const FACTS = ['drafts', 'habit', 'queue', 'teams', 'weeks'] as const;
/** What can spoil a comparison. Each can be asked about, for an hour. */
export type Fact = (typeof FACTS)[number];
export const VERDICTS = ['more', 'less', 'open'] as const;
export type Verdict = (typeof VERDICTS)[number];
export const TILTS = ['none', 'faster', 'slower'] as const;
export type Tilt = (typeof TILTS)[number];

export const TEAMS = 4, SEATS = 6, WEEKS = 2;
/** Hours for questions before the two weeks, and one more after them. */
export const BEFORE = 2, LATER = 1;
/** Minutes per reply that pay for the licence. */
export const WORTH = 0.5;
/** Replies of each kind in a year. */
export const YEAR = 26_000;
/** Hours to read every template, and hours that one letter with the old warranty costs. */
export const CLEANING = 70, PER_LETTER = 0.5;
/** Everybody at Harbor knows these from the old files: how much people, teams and single replies differ. */
export const SPREAD = { person: 0.45, team: 0.46, reply: { parts: 1.8, claims: 2.6 } as PerKind<number> };
/** How strong a thing can be where it happens. Known from other firms, so also before anybody was asked. */
export const RANGE = { drafts: [0.3, 0.7], habit: [0.3, 0.7], queue: [1.2, 2.8], teams: [1, 2.4], weeks: [0.8, 2], fresh: [1, 1.8] } as const;
/** Minutes per reply that somebody who is new takes longer. */
const FRESH = 1.4;
/** How many usual errors a judgement allows for: chance alone goes further in about one fortnight of nine. */
export const SURE = 1.6;
export const RUNS = 100;

export interface Half { readonly share: number; readonly parts: number; readonly claims: number }
export type Story = 'slower' | 'faster' | 'split';
/** The old figures always say ten minutes and then eight. They depend on the story alone, never on what is true. */
export const PAST: Readonly<Record<Story, { readonly before: Half; readonly now: Half }>> = {
  slower: { before: { share: 0.2, parts: 5, claims: 11.25 }, now: { share: 0.65, parts: 5.5, claims: 12.643 } },
  faster: { before: { share: 0.5, parts: 6, claims: 14 }, now: { share: 0.5, parts: 4.9, claims: 11.1 } },
  split: { before: { share: 0.35, parts: 6, claims: 12.154 }, now: { share: 0.6, parts: 4.8, claims: 12.8 } },
};

/** A team that has something of its own: new software, a lead who left. */
export interface Odd { readonly team: number; readonly second: boolean; readonly minutes: number }
export interface Firm {
  readonly run: number;
  readonly story: Story;
  /** Minutes per reply that access still saves from here on. Can be negative. */
  readonly saves: PerKind<number>;
  /** Share of replies without access that start from a colleague's fresh draft. */
  readonly drafts: number;
  /** Share of replies done the assistant's way in the first week without it. */
  readonly habit: number;
  /** Minutes lost on calls by a reply that others have overtaken. */
  readonly queue: number;
  readonly teams: Odd | null;
  /** Minutes that every reply of the second week takes longer, or less long. */
  readonly weeks: number;
  /** Letters a month that still promise the old warranty. */
  readonly letters: number;
  /** Team by team: who is new, and who is away in which week. */
  readonly fresh: readonly (readonly boolean[])[];
  readonly away: readonly { readonly team: number; readonly seat: number; readonly week: number }[];
}

export interface Rota {
  /** Who has access: team, week, seat. */
  readonly has: readonly (readonly (readonly boolean[])[])[];
  /** Which weeks of which teams are compared. */
  readonly counts: readonly (readonly boolean[])[];
}

function random(seed: number) {
  const next = createRandom(seed);
  const bell = () => Math.sqrt(-2 * Math.log(1 - next())) * Math.cos(2 * Math.PI * next());
  const pick = <T,>(all: readonly T[]): T => all[Math.floor(next() * all.length)]!;
  const between = ([low, high]: readonly [number, number]) => low + (high - low) * next();
  return { next, bell, pick, between };
}

/** Every way in which one to three things can happen at once. */
const MIXES: readonly (readonly Fact[])[] = Array.from({ length: 1 << FACTS.length }, (_, bits) => FACTS.filter((__, at) => bits & (1 << at))).filter((mix) => mix.length >= 1 && mix.length <= 3);
const SAVES: PerKind<readonly number[]> = { parts: [-0.5, 0, 0.2, 1, 1.4], claims: [-0.6, 0.1, 0.3, 1.1, 1.8] };
const STORIES: readonly Story[] = ['slower', 'faster', 'split'];

/** One of the firms. What spoils the comparison and what is true are drawn apart, so the one never tells the other. */
export function firmOf(run: number): Firm {
  const at = ((run % RUNS) + RUNS) % RUNS, mix = MIXES[(at * 7) % MIXES.length]!, how = random(at * 131 + 7), truth = random(at * 977 + 5), has = (fact: Fact) => mix.includes(fact);
  const fresh = Array.from({ length: TEAMS }, () => Array.from({ length: SEATS }, () => how.next() < 0.2));
  const away = [0, 1].map((week) => ({ team: how.pick([0, 1, 2, 3]), seat: how.pick([0, 1, 2, 3, 4, 5]), week }));
  const drafts = how.between(RANGE.drafts), habit = how.between(RANGE.habit), queue = how.between(RANGE.queue), minutes = how.between(RANGE.teams), week = how.between(RANGE.weeks) * how.pick([-1, 1]);
  const odd = { team: how.pick([0, 1, 2, 3]), second: how.next() < 0.7, minutes };
  return {
    run: at, story: truth.pick(STORIES), saves: { parts: truth.pick(SAVES.parts), claims: truth.pick(SAVES.claims) }, letters: truth.pick([2, 5, 20, 32]),
    drafts: has('drafts') ? drafts : 0, habit: has('habit') ? habit : 0, queue: has('queue') ? queue : 0, teams: has('teams') ? odd : null, weeks: has('weeks') ? week : 0, fresh, away,
  };
}

const teams = Array.from({ length: TEAMS }, (_, at) => at), seats = Array.from({ length: SEATS }, (_, at) => at), weeks = Array.from({ length: WEEKS }, (_, at) => at);
export const EVERYBODY: Rota = { has: teams.map(() => weeks.map(() => seats.map(() => true))), counts: teams.map(() => weeks.map(() => true)) };
/** Draw lots in a team: half of the people keep access. The same lots every time, so nobody draws until they like it. */
export function lots({ run }: Pick<Firm, 'run'>, team: number): readonly boolean[] {
  const keep = new Set(shuffle(seats, createRandom(run * 53 + team * 11 + 1)).slice(0, SEATS / 2));
  return seats.map((seat) => keep.has(seat));
}
export const isAway = (firm: Pick<Firm, 'away'>, team: number, seat: number, week: number) => firm.away.some((one) => one.team === team && one.seat === seat && one.week === week);

/** Replies that somebody answers in a week. Known before, because the queue is planned. */
export function loadOf(firm: Pick<Firm, 'run' | 'story' | 'away'>, team: number, seat: number, week: number, kind: Kind): number {
  if (isAway(firm, team, seat, week)) return 0;
  const { share } = PAST[firm.story].now;
  return Math.round((74 + ((team * 7 + seat * 5 + week * 3 + firm.run) % 13)) * (kind === 'parts' ? share : 1 - share));
}

/** One person in one week that is compared, as far as the rota tells. */
interface Spot { readonly team: number; readonly seat: number; readonly week: number; readonly has: boolean; /** The first week without access. */ readonly first: boolean; /** The part of the colleagues who have it. */ readonly ahead: number; readonly fresh: boolean; readonly count: number; /** Work is done everywhere, but not all of it is compared. */ readonly compared: boolean }
type Papers = Pick<Firm, 'run' | 'story' | 'away' | 'fresh'>;
const spotsOf = (firm: Papers, rota: Rota, kind: Kind) => workOf(firm, rota, kind).filter((spot) => spot.compared);
function workOf(firm: Papers, rota: Rota, kind: Kind): readonly Spot[] {
  return teams.flatMap((team) => weeks.flatMap((week) => {
    const row = rota.has[team]![week]!;
    return seats.flatMap((seat) => {
      const count = loadOf(firm, team, seat, week, kind), others = seats.filter((other) => other !== seat && !isAway(firm, team, other, week));
      if (!count) return [];
      const has = row[seat]!, first = !has && (week === 0 || rota.has[team]![week - 1]![seat]!);
      return [{ team, seat, week, has, first, ahead: has ? 0 : others.filter((other) => row[other]).length / Math.max(1, others.length), fresh: firm.fresh[team]![seat]!, count, compared: rota.counts[team]![week]! }];
    });
  }));
}

export interface Dot { readonly team: number; readonly seat: number; readonly week: number; readonly has: boolean; readonly count: number; readonly minutes: number }
export interface Result {
  readonly dots: readonly Dot[];
  /** Minutes per reply, with access and without. */
  readonly with: number;
  readonly without: number;
  readonly gap: number;
  /** The part of the replies without access that start from a colleague's fresh draft. */
  readonly copied: number;
}

const total = (all: readonly number[]) => all.reduce((a, b) => a + b, 0);
/** Two weeks of work, reply by reply. `draw` picks the fortnight; `saves` can be replaced to ask what a useless assistant would show. */
export function fortnight(firm: Firm, rota: Rota, draw = 0, saves: PerKind<number> = firm.saves): PerKind<Result> & { readonly lost: number } {
  const chance = random(firm.run * 1009 + draw * 7919 + 3), { now } = PAST[firm.story];
  const skill = teams.map(() => seats.map(() => chance.bell() * SPREAD.person)), mood = teams.map(() => weeks.map(() => chance.bell() * SPREAD.team));
  let lost = 0;
  const of = (kind: Kind): Result => {
    let copies = 0;
    const dots = workOf(firm, rota, kind).flatMap(({ team, seat, week, has, first, ahead, fresh, count, compared: used }): readonly Dot[] => {
      const odd = firm.teams && firm.teams.team === team && (!firm.teams.second || week === 1) ? firm.teams.minutes : 0;
      let sum = 0;
      for (let reply = 0; reply < count; reply++) {
        const slow = chance.bell() * SPREAD.reply[kind], a = chance.next(), b = chance.next(), c = chance.next();
        const copied = !has && ahead > 0 && a < firm.drafts, habit = first && b < firm.habit, chased = !has && c < ahead ? firm.queue : 0;
        const alone = has || copied || habit ? 0 : saves[kind];
        copies += copied && used ? 1 : 0; lost += alone + chased;
        sum += now[kind] + skill[team]![seat]! + mood[team]![week]! + (fresh ? FRESH : 0) + odd + (week === 1 ? firm.weeks : 0) + alone + chased + slow;
      }
      return used ? [{ team, seat, week, has, count, minutes: sum / count }] : [];
    });
    const mean = (has: boolean) => { const all = dots.filter((dot) => dot.has === has), n = total(all.map((dot) => dot.count)); return n ? total(all.map((dot) => dot.count * dot.minutes)) / n : 0; };
    const a = mean(true), b = mean(false), out = total(dots.filter((dot) => !dot.has).map((dot) => dot.count));
    return { dots, with: a, without: b, gap: a && b ? b - a : 0, copied: out ? copies / out : 0 };
  };
  const parts = of('parts'), claims = of('claims');
  return { parts, claims, lost: Math.round(lost / 60) };
}

/** What stands on the two sides. It can all be read from the rota, without knowing what it does. */
export interface Compared {
  readonly ready: boolean;
  readonly replies: readonly [number, number];
  readonly people: readonly [number, number];
  readonly fresh: readonly [number, number];
  /** People without access who sit next to somebody who has it. */
  readonly beside: number;
  /** People counted in their first week without it. */
  readonly first: number;
  /** Which part of each side comes from each team, and from the second week. */
  readonly team: readonly (readonly [number, number])[];
  readonly second: readonly [number, number];
}
export function compared(firm: Papers, rota: Rota, kind: Kind): Compared {
  const spots = spotsOf(firm, rota, kind), side = (has: boolean) => spots.filter((spot) => spot.has === has), sides = [side(true), side(false)] as const;
  const count = (all: readonly Spot[]) => total(all.map((spot) => spot.count)), people = (all: readonly Spot[]) => new Set(all.map((spot) => spot.team * SEATS + spot.seat)).size;
  const both = <T,>(f: (all: readonly Spot[]) => T): readonly [T, T] => [f(sides[0]), f(sides[1])], part = (test: (spot: Spot) => boolean) => both((all) => count(all.filter(test)) / Math.max(1, count(all)));
  return {
    ready: sides[0].length > 0 && sides[1].length > 0, replies: both(count), people: both(people), fresh: both((all) => people(all.filter((spot) => spot.fresh))),
    beside: people(sides[1].filter((spot) => spot.ahead > 0)), first: people(sides[1].filter((spot) => spot.first)),
    team: teams.map((team) => part((spot) => spot.team === team)), second: part((spot) => spot.week === 1),
  };
}

export type Found = 'no' | 'yes';
/** What the player knows of the firm. Everything else stays hidden. */
export interface Seen extends Papers {
  readonly asked: Readonly<Partial<Record<Fact, Found>>>;
  /** Which team is odd and when, and whether the second week is slower. Known only after asking. */
  readonly odd: { readonly team: number; readonly second: boolean } | null;
  readonly week: -1 | 0 | 1;
  readonly letters: number | null;
}
export function seenOf(firm: Firm, asked: readonly Fact[]): Seen {
  const knows = (fact: Fact) => asked.includes(fact), found = (fact: Fact): Found => (firm[fact] ? 'yes' : 'no');
  return {
    run: firm.run, story: firm.story, away: firm.away, fresh: firm.fresh, asked: Object.fromEntries(asked.map((fact) => [fact, found(fact)])),
    odd: knows('teams') && firm.teams ? { team: firm.teams.team, second: firm.teams.second } : null, week: knows('weeks') ? (Math.sign(firm.weeks) as -1 | 0 | 1) : 0, letters: knows('drafts') ? firm.letters : null,
  };
}

type Span = readonly [number, number];
/** How strongly each thing would show in this comparison, if it happened. */
function exposure(spots: readonly Spot[]) {
  const count = (has: boolean) => Math.max(1, total(spots.filter((spot) => spot.has === has).map((spot) => spot.count))), a = count(true), b = count(false);
  /** The part of the side without access, less the part of the side with it. */
  const lean = (test: (spot: Spot) => boolean) => total(spots.filter(test).map((spot) => (spot.has ? -spot.count / a : spot.count / b)));
  const alone = (value: (spot: Spot) => number) => total(spots.filter((spot) => !spot.has).map((spot) => (spot.count * value(spot)) / b));
  return { lean, alone, a, b };
}
const middleOf = ([low, high]: Span) => (low + high) / 2;
/** How far the gap can be from what it stands for: a part that is missing, and minutes that do not belong to it. */
export interface Limits { readonly missing: Span; readonly added: Span; readonly doubt: number }
export function limitsOf(seen: Seen, rota: Rota, kind: Kind, copied: number | null = null): Limits {
  const spots = spotsOf(seen, rota, kind), { lean, alone, a, b } = exposure(spots), span = (fact: Fact): Span => (seen.asked[fact] === 'no' ? [0, 0] : seen.asked[fact] === 'yes' ? RANGE[fact] : [0, RANGE[fact][1]]);
  const beside = (spot: Spot) => (spot.ahead > 0 ? 1 : 0), first = (spot: Spot) => (spot.first ? 1 : 0), drafts: Span = copied === null ? span('drafts') : [copied / Math.max(0.01, alone(beside)), copied / Math.max(0.01, alone(beside))], habit = span('habit');
  const missing = [0, 1].map((end) => alone((spot) => 1 - (1 - beside(spot) * drafts[end]!) * (1 - first(spot) * habit[end]!))) as unknown as Span;
  const spans: Span[] = [], add = (by: number, [low, high]: Span) => spans.push(by < 0 ? [by * high, by * low] : [by * low, by * high]);
  add(alone((spot) => spot.ahead), span('queue')); add(lean((spot) => spot.fresh), RANGE.fresh);
  const oddly = (team: number, second: boolean) => lean((spot) => spot.team === team && (!second || spot.week === 1));
  if (seen.odd) add(oddly(seen.odd.team, seen.odd.second), RANGE.teams);
  else if (seen.asked.teams !== 'no') { const all = teams.flatMap((team) => [oddly(team, false), oddly(team, true)]).map((by) => by * RANGE.teams[1]); spans.push([Math.min(0, ...all), Math.max(0, ...all)]); }
  const second = lean((spot) => spot.week === 1);
  if (seen.week) add(second * seen.week, RANGE.weeks); else if (seen.asked.weeks !== 'no') spans.push([-Math.abs(second) * RANGE.weeks[1], Math.abs(second) * RANGE.weeks[1]]);
  const weight = (spot: Spot) => (spot.has ? -spot.count / a : spot.count / b), squares = (key: (spot: Spot) => number) => { const sums = new Map<number, number>(); for (const spot of spots) sums.set(key(spot), (sums.get(key(spot)) ?? 0) + weight(spot)); return total([...sums.values()].map((x) => x * x)); };
  // Who is overtaken and who copies is chance too. Nobody knows what a copied draft saves, so it is taken for two minutes.
  const chance = alone((spot) => spot.ahead * (1 - spot.ahead)) * span('queue')[1] ** 2 + middleOf(missing) * (1 - middleOf(missing)) * 4;
  const error = Math.sqrt(squares((spot) => spot.team * SEATS + spot.seat) * SPREAD.person ** 2 + squares((spot) => spot.team * WEEKS + spot.week) * SPREAD.team ** 2 + (1 / a + 1 / b) * SPREAD.reply[kind] ** 2 + chance / b);
  return { missing, added: [total(spans.map((one) => one[0])), total(spans.map((one) => one[1]))], doubt: SURE * error };
}
export interface Reading { readonly low: number; readonly high: number; readonly fits: Verdict }
/** What two weeks can show, judged only by the rota, by the gap and by what was found out. */
export function reading({ missing, added, doubt }: Limits, gap: number): Reading {
  const least = gap - doubt - added[1], most = gap + doubt - added[0], low = least / (1 - (least > 0 ? missing[0] : missing[1])), high = most / (1 - (most > 0 ? missing[1] : missing[0]));
  return { low, high, fits: low > WORTH ? 'more' : high < WORTH ? 'less' : 'open' };
}

/** The gap that this rota shows on average, over all fortnights. Uses the truth: only for the ending and for tests. */
export function leanOf(firm: Firm, rota: Rota, kind: Kind, saves = firm.saves[kind]): number {
  const { lean, alone } = exposure(spotsOf(firm, rota, kind)), { teams: odd } = firm;
  return alone((spot) => saves * (1 - (spot.ahead > 0 ? firm.drafts : 0)) * (1 - (spot.first ? firm.habit : 0)) + spot.ahead * firm.queue) + lean((spot) => spot.fresh) * FRESH
    + (odd ? lean((spot) => spot.team === odd.team && (!odd.second || spot.week === 1)) * odd.minutes : 0) + lean((spot) => spot.week === 1) * firm.weeks;
}
/** What this rota would show if access did nothing. */
export function tiltOf(firm: Firm, rota: Rota): Tilt { const by = total(KINDS.map((kind) => leanOf(firm, rota, kind, 0))) / 2; return by > 0.3 ? 'faster' : by < -0.3 ? 'slower' : 'none'; }
export const truthOf = (firm: Firm, kind: Kind): Verdict => (firm.saves[kind] > WORTH ? 'more' : 'less');

export interface Choice { readonly keep: PerKind<boolean>; readonly clean: boolean }
/** Hours that a year brings, compared with no licence and templates that stay as they are, less what the old letters cost. */
export const yearOf = (firm: Firm, { keep, clean }: Choice): number => Math.round(total(KINDS.map((kind) => (keep[kind] ? ((firm.saves[kind] - WORTH) * YEAR) / 60 : 0))) - (clean ? CLEANING : firm.letters * 12 * PER_LETTER));
export const bestYear = (firm: Firm): number => yearOf(firm, { keep: { parts: firm.saves.parts > WORTH, claims: firm.saves.claims > WORTH }, clean: firm.letters * 12 * PER_LETTER > CLEANING });
export const DRAWS = 40;
/** The same rota in other fortnights: was it the rota that told, or luck? */
export const elsewhere = (firm: Firm, rota: Rota): readonly PerKind<Result>[] => Array.from({ length: DRAWS }, (_, at) => fortnight(firm, rota, at + 1));

/* The work */

export type Step =
  | { readonly kind: 'ask'; readonly fact: Fact }
  | { readonly kind: 'run'; readonly rota: Rota; readonly tilt: Tilt }
  | { readonly kind: 'count' }
  | { readonly kind: 'send'; readonly say: PerKind<Verdict>; readonly choice: Choice };
export interface Work {
  readonly asked: readonly Fact[];
  /** How many questions were asked before the two weeks. */
  readonly before: number;
  readonly counted: boolean;
  readonly ran: { readonly rota: Rota; readonly tilt: Tilt } | null;
  readonly sent: { readonly say: PerKind<Verdict>; readonly choice: Choice } | null;
}
export const START: Work = { asked: [], before: 0, counted: false, ran: null, sent: null };
/** Hours left now. What is not used before the two weeks is gone. */
export const hoursLeft = ({ asked, before, counted, ran }: Work): number => (ran ? LATER - (asked.length - before) - (counted ? 1 : 0) : BEFORE - asked.length);
export const isReady = (firm: Papers, rota: Rota): boolean => KINDS.every((kind) => compared(firm, rota, kind).ready);

export type Refusal = 'over' | 'again' | 'time' | 'side' | 'first' | 'nothing';
export function refusalOf(firm: Firm, work: Work, step: Step): Refusal | null {
  if (work.sent) return 'over';
  if (step.kind === 'ask') return work.asked.includes(step.fact) ? 'again' : hoursLeft(work) < 1 ? 'time' : null;
  if (step.kind === 'run') return work.ran ? 'again' : isReady(firm, step.rota) ? null : 'side';
  if (!work.ran) return 'first';
  if (step.kind === 'send') return null;
  if (work.counted) return 'again';
  // There is something to count only where people can see each other's drafts, and only for somebody who knows of them.
  if (!work.asked.includes('drafts') || !firm.drafts || !compared(firm, work.ran.rota, 'parts').beside) return 'nothing';
  return hoursLeft(work) < 1 ? 'time' : null;
}
export function apply(firm: Firm, work: Work, step: Step): Work {
  if (refusalOf(firm, work, step)) return work;
  if (step.kind === 'ask') return { ...work, asked: [...work.asked, step.fact], before: work.before + (work.ran ? 0 : 1) };
  if (step.kind === 'run') return { ...work, ran: { rota: step.rota, tilt: step.tilt } };
  if (step.kind === 'count') return { ...work, counted: true };
  return { ...work, sent: { say: step.say, choice: step.choice } };
}
export const play = (firm: Firm, steps: readonly Step[]): Work => steps.reduce((work, step) => apply(firm, work, step), START);

export interface Shown { /** `copied` is null until somebody has counted. */ readonly result: Omit<Result, 'copied'> & { readonly copied: number | null }; readonly limits: Limits }
/** All that a screen may draw before the end. */
export function visible(firm: Firm, work: Work): { readonly seen: Seen; readonly shown: PerKind<Shown> | null } {
  const seen = seenOf(firm, work.asked);
  if (!work.ran) return { seen, shown: null };
  const { rota } = work.ran, weeksOf = fortnight(firm, rota);
  const of = (kind: Kind): Shown => ({ result: { ...weeksOf[kind], copied: work.counted ? weeksOf[kind].copied : null }, limits: limitsOf(seen, rota, kind, work.counted ? weeksOf[kind].copied : null) });
  return { seen, shown: { parts: of('parts'), claims: of('claims') } };
}

export type Sentence = 'fair' | 'over' | 'under';
/** Did the player say more than the two weeks showed, or less? The truth has no part in it. */
export const sentenceOf = (say: Verdict, fits: Verdict): Sentence => (say === fits ? 'fair' : say === 'open' ? 'under' : 'over');
export interface Ending {
  /** In how many other fortnights the same evidence would have said something right, something wrong, or nothing. */
  readonly tells: PerKind<Readonly<Record<'right' | 'wrong' | 'open', number>>>;
  readonly elsewhere: PerKind<readonly number[]>;
  readonly sentence: PerKind<Sentence>;
  readonly tilt: Tilt;
  readonly year: number;
  readonly best: number;
  /** A year with the licence for everything, and one without it, with the templates as the player left them. */
  readonly all: number;
  readonly none: number;
  /** Hours that people worked longer in the two weeks. */
  readonly lost: number;
}
export function endOf(firm: Firm, work: Work): Ending | null {
  const { ran, sent } = work, { shown } = visible(firm, work);
  if (!ran || !sent || !shown) return null;
  const others = elsewhere(firm, ran.rota), each = <T>(f: (kind: Kind) => T): PerKind<T> => ({ parts: f('parts'), claims: f('claims') }), { clean } = sent.choice;
  return {
    elsewhere: each((kind) => others.map((one) => one[kind].gap)), tilt: tiltOf(firm, ran.rota), lost: fortnight(firm, ran.rota).lost,
    tells: each((kind) => { const seen = seenOf(firm, work.asked), said = others.map((one) => reading(limitsOf(seen, ran.rota, kind, work.counted ? one[kind].copied : null), one[kind].gap).fits), right = said.filter((one) => one === truthOf(firm, kind)).length, open = said.filter((one) => one === 'open').length; return { right, open, wrong: DRAWS - right - open }; }),
    sentence: each((kind) => sentenceOf(sent.say[kind], reading(shown[kind].limits, shown[kind].result.gap).fits)),
    year: yearOf(firm, sent.choice), best: bestYear(firm), all: yearOf(firm, { keep: { parts: true, claims: true }, clean }), none: yearOf(firm, { keep: { parts: false, claims: false }, clean }),
  };
}
