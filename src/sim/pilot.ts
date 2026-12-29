import {
  dispatchOf, endOf as construction, exampleOf, firstOrder, promisedOf, readsChanges, sendsReplies, tallyOf, TYPING,
  type Brief, type Cut, type Order, type Site, type Tally,
} from './construction';
import { northlineOf, weekOf, type Guess } from './northline';

/**
 * The pilot at Northline Freight, after the construction. The report is green, because people do work that nobody counts.
 * The player finds out who does it, changes how Northline works, lets it run alone for a day, and leaves.
 * Every hour is counted from single requests. A screen may show only what `visible` gives: how often a thing happens
 * leaves this file only through a count, and whether people have the time only through a day without the player.
 */

/* What nobody has counted yet */

export interface Situation {
  /** Often a gate or a dock is shut and the program does not know it. Its list is from last night. */
  readonly stale: boolean;
  /** Many customers want something that no program was made for. */
  readonly rare: boolean;
  /** Most evening requests are quicker by hand, because the board of the depot is open anyway. */
  readonly slow: boolean;
  /** The depots ring to ask which paper is true. */
  readonly ring: boolean;
  /** Two people read the same request. The second one finds mistakes that the first one missed, or he does not. */
  readonly catches: boolean;
  /** Many questions a week go to the player. */
  readonly asks: boolean;
  /** Gail, a shift lead, has five hours a week for it, not one. */
  readonly lead: boolean;
  /** Alan knows the board of the depots. Else the link takes longer to build and to look after. */
  readonly alan: boolean;
}
const flags = [true, false];
export const everySituation: readonly Situation[] = flags.flatMap((stale) => flags.flatMap((rare) => flags.flatMap((slow) => flags.flatMap((ring) =>
  flags.flatMap((catches) => flags.flatMap((asks) => flags.flatMap((lead) => flags.map((alan) => ({ stale, rare, slow, ring, catches, asks, lead, alan })))))))));
export function situationOf(run: number): Situation {
  const size = everySituation.length;
  return everySituation[(((run * 91 + 37) % size) + size) % size]!;
}

/* What comes from the construction */

export interface Pilot {
  readonly situation: Situation;
  readonly cut: Cut;
  /** Whether the program writes bookings by itself. */
  readonly books: boolean;
  /** Requests a week that go through the program by day. */
  readonly requests: number;
  /** Hours a week that the report counts, and what already comes off for mistakes, calls and the model. */
  readonly shown: number;
  readonly flaws: number;
  /** Denise compares every booking, so she has less time for the rest. */
  readonly compares: boolean;
  readonly room: number;
  /** The construction was not finished, so the player takes over somebody else’s pilot. The screen has to say so. */
  readonly example: boolean;
}
/** The contract has hours for support, and takes over some of those that are left. */
export const SUPPORT = 26;
export const KEPT = 12;
/** The report covers the day shift. The evening gets half as many requests. */
export const EVENING = 0.5;

function requestsOf({ northline }: Brief, cut: Cut): number {
  const { tracking, change, exception, plain } = weekOf(northline);
  const all = tracking + change + exception;
  if (cut === 'drafts') return Math.min(900, all);
  return (sendsReplies(cut) ? plain : 0) + (cut === 'both' ? Math.min(400, all - plain) : readsChanges(cut) ? change : 0);
}
function pilotFrom(run: number, brief: Brief, cut: Cut, books: boolean, compares: boolean, tally: Tally, left: number, example: boolean): Pilot {
  const situation = situationOf(run);
  const shown = promisedOf(brief, cut) + (tally.booked * TYPING) / 60;
  // A depot that nobody tells rings now. The construction counted that as harm, and nothing may come off twice.
  const net = tally.net + (tally.unheard * 30) / 60;
  return {
    situation: { ...situation, ring: situation.ring || tally.unheard > 0 }, cut, books, compares, requests: requestsOf(brief, cut),
    shown, flaws: Math.max(0, shown - net), room: SUPPORT + Math.min(KEPT, Math.max(0, left)), example,
  };
}
/** What somebody else built, with care: it fits the dispatch program that Northline has. */
const careful = ({ honours, fresh }: Brief['dispatch']): Order => {
  const retry = honours ? 'same' : fresh ? 'look' : 'person';
  return { ...firstOrder, examples: ['48431', '48436', '48453', '48460'], books: true, reply: honours ? 'same' : fresh ? 'look' : 'again', booking: retry, clash: 'show', depot: 'confirm' };
};
/** Takes over a finished construction. Without one it is an example with the same Northline. */
export function pilotOf(run: number, brief?: Brief, site?: Site): Pilot {
  const end = brief && site && construction(brief, site);
  if (end && site.cut && site.order) {
    const books = site.order.books && site.scope !== 'promised';
    return pilotFrom(run, brief, site.cut, books, books && (!end.trusted || site.order.approval === 'every'), end, end.hours, false);
  }
  const other: Brief = { ...exampleOf(run, northlineOf(run)), dispatch: dispatchOf(run) };
  return pilotFrom(run, other, 'both', true, false, tallyOf(other, 'both', careful(other.dispatch), 'simple'), 8, true);
}

/* The way of working */

export const CHANGES = ['board', 'list', 'once', 'notes', 'owner', 'out', 'teach'] as const;
/**
 * `board`: the live board of the depots in the program. `list`: every depot sees today’s changes. `once`: only one person
 * reads a request. `notes`: written answers. `owner`: Gail may correct and approve. `out`: unusual requests stay with
 * people. `teach`: an evening with the evening shift, so that they choose for themselves what goes through the program.
 */
export type Change = (typeof CHANGES)[number];
export const changeHours = ({ situation }: Pilot, change: Change) => ({ board: situation.alan ? 14 : 20, list: 10, once: 2, notes: 8, owner: 4, out: 2, teach: 6 })[change];
/** Minutes of somebody’s week, for as long as the change stands. */
export const upkeepOf = ({ situation }: Pilot, change: Change) => ({ board: situation.alan ? 90 : 210, list: 90, once: 0, notes: 45, owner: 0, out: 0, teach: 0 })[change];
export const SCALES = ['widen', 'keep', 'narrow', 'stop'] as const;
/** `widen`: the evening shift too. `narrow`: only the half of the depots where gates and docks seldom change. `stop`: everything by hand again. */
export type Scale = (typeof SCALES)[number];

/* An ordinary week without the player */

const RATES = { stale: { often: 0.05, seldom: 0.006 }, rare: { often: 0.022, seldom: 0.005 }, slow: { often: 0.7, seldom: 0.08 }, ring: { often: 0.09, seldom: 0.01 }, asks: { often: 0.05, seldom: 0.004 } } as const;
const rateOf = (what: keyof typeof RATES, often: boolean) => RATES[what][often ? 'often' : 'seldom'];
/** Minutes for one correction, one call from a depot, one second look, and one question. */
export const MINUTES = { stale: 11, rare: 14, ring: 6, look: 0.5, ask: 15, told: 8, wait: 40 } as const;
/** What it costs when nobody corrects it: another door, or another truck. */
export const WRONG = { stale: 25, rare: 45 } as const;
/** A slow evening request takes this much longer with the program than by hand. With the board it is a little quicker. */
export const SLOWER = 50 / 60;
const BOARDED = 0.2;
/** Mistakes that only the second look finds, and minutes for one of them. */
const CAUGHT = { share: 0.04, harm: 35 };
/** The program cannot tell unusual requests well: of the ordinary ones, this many stay with people too. */
export const MIXED_UP = 0.25;
/** In the evening a few use it already. */
const FEW = 0.08;
/** Of the shut gates and the calls, this much is left in the calm half of the depots. */
const CALM = 0.2;
/** Denise is back at her own work, and keeps this long for corrections. Comparing bookings takes half of it. */
export const DENISE = 120;
export const LEAD = { much: 300, little: 60 } as const;

export interface Way { readonly changes: readonly Change[]; readonly scale: Scale }
export const PAYERS = ['denise', 'gail', 'depots', 'board', 'list', 'notes', 'look', 'asked', 'waits', 'wrong', 'slower', 'flaws'] as const;
export type Payer = (typeof PAYERS)[number];
export interface Week {
  /** Hours of staff time that are really saved, and what the report says. */
  readonly net: number;
  readonly shown: number;
  readonly requests: number;
  /** Requests that need a correction, and those for which nobody has the time. */
  readonly stale: number;
  readonly rare: number;
  readonly open: number;
  readonly asks: number;
  readonly calls: number;
  /** Minutes, by who pays them. */
  readonly paid: Readonly<Record<Payer, number>>;
  /** Minutes that would be needed of Denise and of Gail. */
  readonly need: { readonly denise: number; readonly gail: number };
}
/** What a player takes for true. `roomy`: whoever has to do something has the time. `none`: what counts as nothing. */
interface Belief { readonly roomy: boolean; readonly none: readonly (Count | 'asks')[] }
const certain: Belief = { roomy: false, none: [] };
const none = Object.fromEntries(PAYERS.map((one) => [one, 0])) as Record<Payer, number>;

/** One week. `load`: how many requests come in, 1 for an ordinary week. `use`: how much still goes through the program. */
export function weekWith(pilot: Pilot, { changes, scale }: Way, load = 1, use = 1, { roomy, none: unseen }: Belief = certain): Week {
  const paid = { ...none };
  if (scale === 'stop') return { net: 0, shown: 0, requests: 0, stale: 0, rare: 0, open: 0, asks: 0, calls: 0, paid, need: { denise: 0, gail: 0 } };
  const { situation, requests, shown, flaws, compares } = pilot;
  const has = (one: Change) => changes.includes(one);
  const rate = (what: keyof typeof RATES) => rateOf(what, situation[what]);
  const each = (shown * 60) / requests;

  const calm = scale === 'narrow' ? CALM : 1;
  const day = requests * load * use * (scale === 'narrow' ? 0.5 : 1);
  const evening = requests * EVENING * load * use;
  const slowOnes = unseen.includes('evening') ? 0 : evening * rate('slow');
  const quickIn = scale === 'widen' ? evening - slowOnes : scale === 'keep' ? Math.min(evening * FEW, evening - slowOnes) : 0;
  const slowIn = scale === 'widen' && (has('board') || !has('teach')) ? slowOnes : 0;
  const all = day + quickIn + slowIn;
  const rareIn = unseen.includes('fixes') ? 0 : all * rate('rare');
  const byHand = has('out') ? rareIn + (all - rareIn) * MIXED_UP : 0;
  const kept = 1 - byHand / all;
  const through = all * kept;

  const minutes = (day + quickIn) * each * kept + (has('board') ? slowIn * BOARDED * kept : 0);
  paid.slower = has('board') ? 0 : slowIn * SLOWER * kept;
  paid.flaws = ((flaws * 60) / requests) * through;
  const stale = unseen.includes('fixes') ? 0 : through * rate('stale') * calm * (has('board') ? 0.1 : 1);
  const rare = has('out') ? 0 : rareIn;
  const calls = unseen.includes('calls') ? 0 : through * rate('ring') * calm * (has('list') ? 0.1 : 1) * (has('board') ? 0.6 : 1);
  const asks = unseen.includes('asks') ? 0 : through * rate('asks') * (has('notes') ? 0.25 : 1);
  paid.depots = calls * MINUTES.ring;
  for (const one of ['board', 'list', 'notes'] as const) if (has(one)) paid[one] = upkeepOf(pilot, one);
  if (!unseen.includes('twice')) {
    if (!has('once')) paid.look = through * MINUTES.look;
    else if (situation.catches) paid.wrong += through * CAUGHT.share * CAUGHT.harm;
  }

  // First the questions, then what is worst if nobody does it, then the rest. Denise takes corrections before Gail does.
  const lead = has('owner') ? LEAD[situation.lead || roomy ? 'much' : 'little'] : 0;
  let gail = lead;
  let denise = roomy ? Infinity : compares ? DENISE / 2 : DENISE;
  const answered = Math.min(asks, gail / MINUTES.told);
  gail -= answered * MINUTES.told;
  paid.asked = (asks - answered) * MINUTES.ask;
  let open = 0;
  let forGail = asks * MINUTES.told;
  for (const [count, what] of [[rare, 'rare'], [stale, 'stale']] as const) {
    const hers = Math.min(count, denise / MINUTES[what]);
    denise -= hers * MINUTES[what];
    paid.denise += hers * MINUTES[what];
    forGail += (count - hers) * MINUTES[what];
    const others = Math.min(count - hers, gail / MINUTES[what]);
    gail -= others * MINUTES[what];
    open += count - hers - others;
    paid.wrong += (count - hers - others) * WRONG[what];
  }
  // In the evening only Gail may correct, with what she has left. Else it waits for the morning.
  const late = ((stale + rare) * (quickIn + slowIn)) / all;
  paid.waits = roomy ? 0 : Math.max(0, late - gail / MINUTES.stale) * MINUTES.wait;
  // Her hours are kept free for this, needed or not.
  paid.gail = lead;
  const lost = Object.values(paid).reduce((sum, one) => sum + one, 0);
  return { net: (minutes - lost) / 60, shown: (through * each) / 60, requests: through, stale, rare, open, asks, calls, paid, need: { denise: rare * MINUTES.rare + stale * MINUTES.stale, gail: forGail } };
}

/** Whoever gets too many wrong bookings types them by hand again. An assumption of the game, not a law about people. */
export const RUSH = 1.5;
const PATIENT = 0.02;
const quits = ({ open, requests }: Week) => (requests ? Math.min(0.25, Math.max(0, open / requests - PATIENT) * 3) : 0);
/** The four weeks after the player has left. In the last one, half as many requests again come in. */
export function weeksOf(pilot: Pilot, way: Way): readonly Week[] {
  const weeks: Week[] = [];
  let use = 1;
  for (const load of [1, 1, 1, RUSH]) {
    const week = weekWith(pilot, way, load, use);
    weeks.push(week);
    use *= 1 - quits(week);
  }
  return weeks;
}
export const averageOf = (weeks: readonly Week[]) => weeks.reduce((sum, { net }) => sum + net, 0) / weeks.length;

/* Shipments that can be followed */

export type Sign = 'fine' | 'gate' | 'wish' | 'papers' | 'twice' | 'hand' | 'tool';
export interface Case { readonly id: string; readonly sign: Sign; readonly evening: boolean }
/** Every sign is there in every pilot. How often it happens is another question. */
export const cases: readonly Case[] = [
  { id: '49104', sign: 'fine', evening: false }, { id: '49118', sign: 'gate', evening: false }, { id: '49127', sign: 'wish', evening: false }, { id: '49135', sign: 'papers', evening: false },
  { id: '49142', sign: 'twice', evening: false }, { id: '49150', sign: 'hand', evening: true }, { id: '49156', sign: 'tool', evening: true },
];
export const caseOf = (id: string) => cases.find((one) => one.id === id);
/** Who paid for one shipment, in minutes. The report shows none of it. */
export const paidFor: Readonly<Record<Sign, readonly { readonly who: 'denise' | 'tom' | 'depot' | 'sam'; readonly minutes: number }[]>> = {
  fine: [{ who: 'tom', minutes: 0.5 }], gate: [{ who: 'denise', minutes: MINUTES.stale }], wish: [{ who: 'denise', minutes: MINUTES.rare }], papers: [{ who: 'depot', minutes: MINUTES.ring }],
  twice: [{ who: 'tom', minutes: 0.5 }, { who: 'denise', minutes: MINUTES.look }], hand: [{ who: 'sam', minutes: 110 / 60 }], tool: [{ who: 'sam', minutes: 0.5 }],
};
/** The same evening request by hand and with the program, in seconds. */
export const sideBySide = { hand: { find: 15, dock: 25, correct: 0, send: 70 }, program: { find: 5, dock: 25, correct: 90, send: 40 } } as const;

export const COUNTS = ['fixes', 'calls', 'evening', 'twice'] as const;
/** Corrections, calls from the depots, evening requests that are quicker by hand, and what a second look finds. */
export type Count = (typeof COUNTS)[number];
/** One case has to raise the question before somebody can count it. */
const raises: Readonly<Record<Count, readonly Sign[]>> = { fixes: ['gate', 'wish'], calls: ['papers'], evening: ['hand'], twice: ['twice'] };

/* A day without the player */

export const TROUBLES = ['gate', 'wish', 'papers', 'question', 'evening'] as const;
export type Trouble = (typeof TROUBLES)[number];
const HOURS: Readonly<Record<Trouble, number>> = { gate: 0.2, wish: 0.4, question: 0.6, papers: 0.9, evening: 1 };
/** Three things happen, another three in the next pilot. The last one always comes when the day shift has gone home. */
export function dayOf(run: number): readonly Trouble[] {
  const out = (((run % 3) + 3) % 3);
  const last: Trouble = run % 2 ? 'evening' : 'papers';
  return [...(['gate', 'wish', 'question'] as const).filter((_, i) => i !== out), last];
}
/** Who dealt with it. `way`: how Northline works now leaves nothing to deal with. */
export type Who = 'way' | 'denise' | 'gail' | 'nobody';
/** How much of her time each of them has left when it happens. It is a fifth of the same week. */
export function timeLeft(pilot: Pilot, way: Way, trouble: Trouble) {
  const { need } = weekWith(pilot, way);
  const { situation, compares } = pilot;
  const part = HOURS[trouble] / 5;
  const left = (has: number, needed: number) => Math.max(0, has / 5 - needed * part);
  return { denise: left(compares ? DENISE / 2 : DENISE, need.denise), gail: way.changes.includes('owner') ? left(LEAD[situation.lead ? 'much' : 'little'], need.gail) : 0 };
}
export function whoDeals(pilot: Pilot, way: Way, trouble: Trouble): Who {
  const has = (one: Change) => way.changes.includes(one);
  const { denise, gail } = timeLeft(pilot, way, trouble);
  const theirs = (minutes: number): Who => (gail >= minutes ? 'gail' : 'nobody');
  switch (trouble) {
    case 'gate': return has('board') ? 'way' : denise >= MINUTES.stale ? 'denise' : theirs(MINUTES.stale);
    // Denise knows the customer, but not who may approve another truck.
    case 'wish': return has('out') ? 'way' : theirs(MINUTES.rare);
    case 'question': return has('notes') ? 'way' : theirs(MINUTES.told);
    case 'papers': return has('list') ? 'way' : theirs(MINUTES.ring);
    case 'evening': return theirs(MINUTES.stale);
  }
}

/* The work */

export type Step =
  | { readonly do: 'follow'; readonly id: string }
  | { readonly do: 'both' }
  | { readonly do: 'count'; readonly what: Count }
  | { readonly do: 'change'; readonly what: Change }
  | { readonly do: 'day'; readonly scale: Scale }
  | { readonly do: 'watch' }
  | { readonly do: 'help' }
  | { readonly do: 'tell'; readonly scale: Scale; readonly guess: Guess };
export type Refusal = 'phase' | 'choice' | 'hours' | 'known' | 'needs';
export const costs = { follow: 1, both: 1, count: 1, day: 1 } as const;
/** A day with the way of working that was tried. A day with help says nothing about whether people have the time. */
export interface Day { readonly way: Way; readonly acts: readonly ('watch' | 'help')[] }
export interface Work {
  readonly phase: 'work' | 'day' | 'end';
  readonly hours: number;
  readonly followed: readonly string[];
  readonly both: boolean;
  readonly counts: readonly Count[];
  readonly changes: readonly Change[];
  readonly days: readonly Day[];
  readonly scale: Scale | null;
  readonly guess: Guess | null;
}
export const startWork = ({ room }: Pilot): Work => ({ phase: 'work', hours: room, followed: [], both: false, counts: [], changes: [], days: [], scale: null, guess: null });
const TROUBLED = 3;
const costOf = (pilot: Pilot, step: Step) => (step.do === 'change' ? changeHours(pilot, step.what) : step.do in costs ? costs[step.do as keyof typeof costs] : 0);
const sameWay = (a: Way, b: Way) => a.scale === b.scale && a.changes.length === b.changes.length && a.changes.every((one) => b.changes.includes(one));
const followedOne = ({ followed }: Work, signs: readonly Sign[]) => followed.some((id) => signs.includes(caseOf(id)!.sign));
export const mayCount = (work: Work, what: Count) => followedOne(work, raises[what]) && (what !== 'evening' || work.both);

/** Why a step is not possible now, or null. A refusal costs nothing. */
export function refusalOf(pilot: Pilot, work: Work, step: Step): Refusal | null {
  if ((step.do === 'watch' || step.do === 'help' ? 'day' : 'work') !== work.phase) return 'phase';
  switch (step.do) {
    case 'follow': if (!caseOf(step.id)) return 'choice'; if (work.followed.includes(step.id)) return 'known'; break;
    case 'both': if (work.both) return 'known'; if (!followedOne(work, ['hand'])) return 'needs'; break;
    case 'count': if (!COUNTS.includes(step.what)) return 'choice'; if (work.counts.includes(step.what)) return 'known'; if (!mayCount(work, step.what)) return 'needs'; break;
    case 'change':
      if (!CHANGES.includes(step.what)) return 'choice';
      if (work.changes.includes(step.what)) return 'known';
      // Mark gives nobody’s hours away before he has seen a number.
      if (step.what === 'owner' && !work.counts.length) return 'needs';
      break;
    case 'day': if (!SCALES.includes(step.scale) || step.scale === 'stop') return 'choice'; if (work.days.some(({ way }) => sameWay(way, { changes: work.changes, scale: step.scale }))) return 'known'; break;
    case 'tell': if (!SCALES.includes(step.scale)) return 'choice'; break;
  }
  return costOf(pilot, step) > work.hours ? 'hours' : null;
}
/** Does one step. One that is not possible changes nothing. */
export function apply(pilot: Pilot, work: Work, step: Step): Work {
  if (refusalOf(pilot, work, step)) return work;
  const now: Work = { ...work, hours: work.hours - costOf(pilot, step) };
  switch (step.do) {
    case 'follow': return { ...now, followed: [...now.followed, step.id] };
    case 'both': return { ...now, both: true };
    case 'count': return { ...now, counts: [...now.counts, step.what] };
    case 'change': return { ...now, changes: [...now.changes, step.what] };
    case 'day': return { ...now, phase: 'day', days: [...now.days, { way: { changes: now.changes, scale: step.scale }, acts: [] }] };
    case 'watch': case 'help': {
      const day = now.days.at(-1)!;
      const acts = [...day.acts, step.do];
      return { ...now, phase: acts.length < TROUBLED ? 'day' : 'work', days: [...now.days.slice(0, -1), { ...day, acts }] };
    }
    case 'tell': return { ...now, phase: 'end', scale: step.scale, guess: step.guess };
  }
}
export const play = (pilot: Pilot, steps: readonly Step[]) => steps.reduce((work, step) => apply(pilot, work, step), startWork(pilot));

export interface Ending { readonly weeks: readonly Week[]; readonly net: number; readonly hours: number }
export function endOf(pilot: Pilot, { phase, changes, scale, hours }: Work): Ending | null {
  if (phase !== 'end' || !scale) return null;
  const weeks = weeksOf(pilot, { changes, scale });
  return { weeks, net: averageOf(weeks), hours };
}
/** More time saved is better. Between equals, the pilot that took fewer hours. */
export const compare = (a: Ending, b: Ending) => (Math.abs(a.net - b.net) > 0.05 ? a.net - b.net : a.hours - b.hours);

/* What the player may see */

const over = ({ acts }: Day) => acts.length === TROUBLED;
/** Whether somebody has watched this very way of working for a day and kept out of it. */
const tried = ({ days }: Work, way: Way) => days.some((day) => over(day) && sameWay(day.way, way) && !day.acts.includes('help'));
export type Assumed = Count | 'asks' | 'time';
/** What an estimate takes for granted: nobody has counted it, so it counts as nothing. */
export const assumedIn = (work: Work, scale: Scale): readonly Assumed[] => (scale === 'stop' ? [] : [
  ...COUNTS.filter((one) => !work.counts.includes(one) && (one !== 'evening' || scale === 'widen')), ...(work.days.some(over) ? [] : ['asks' as const]),
  ...(tried(work, { changes: work.changes, scale }) ? [] : ['time' as const]),
]);
/** An ordinary week on paper. It uses nothing that is still hidden. */
export function estimateOf(pilot: Pilot, work: Work, scale: Scale): Week {
  const assumed = assumedIn(work, scale);
  return weekWith(pilot, { changes: work.changes, scale }, 1, 1, { roomy: assumed.includes('time'), none: assumed.filter((one) => one !== 'time') });
}
/** Everything that a screen may draw. */
export function visible(run: number, pilot: Pilot, work: Work) {
  const { situation, cut, books, requests, shown, room, example, compares } = pilot;
  const now = weekWith(pilot, { changes: [], scale: 'keep' });
  const counted = (what: Count) => work.counts.includes(what);
  const troubles = dayOf(run);
  return {
    report: { hours: shown, requests: Math.round(requests), cut, books, compares, room, example },
    cases: cases.map(({ id, evening, sign }) => ({ id, evening, reported: sign !== 'hand', sign: work.followed.includes(id) ? sign : null, paid: work.followed.includes(id) ? paidFor[sign] : null })),
    both: work.both ? sideBySide : null,
    counts: COUNTS.map((what) => ({ what, may: mayCount(work, what), known: counted(what) })),
    fixes: counted('fixes') ? { stale: Math.round(now.stale), rare: Math.round(now.rare), minutes: Math.round(now.need.denise) } : null,
    calls: counted('calls') ? { count: Math.round(now.calls), minutes: Math.round(now.paid.depots) } : null,
    evening: counted('evening') ? { slow: Math.round(requests * EVENING * rateOf('slow', situation.slow)), all: Math.round(requests * EVENING) } : null,
    twice: counted('twice') ? { minutes: Math.round(now.paid.look), found: situation.catches ? Math.round(now.requests * CAUGHT.share) : 0 } : null,
    changes: CHANGES.map((what) => ({ what, done: work.changes.includes(what), hours: changeHours(pilot, what), upkeep: upkeepOf(pilot, what) })),
    days: work.days.map(({ way, acts }) => ({
      way, over: acts.length === TROUBLED, now: troubles[acts.length] ?? null,
      /** Who stepped in and solved it never learns what the others would have done. */
      past: acts.map((act, i) => ({ trouble: troubles[i]!, who: act === 'help' ? 'you' as const : whoDeals(pilot, way, troubles[i]!), left: act === 'help' ? null : timeLeft(pilot, way, troubles[i]!) })),
    })),
    asks: work.days.some(over) ? Math.round(now.asks) : null,
    lead: work.days.some((day) => over(day) && day.way.changes.includes('owner')) ? situation.lead : null,
    estimates: SCALES.map((scale) => ({ scale, net: estimateOf(pilot, work, scale).net, assumed: assumedIn(work, scale) })),
    end: endOf(pilot, work),
  };
}
