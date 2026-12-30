import type { Guess } from './northline';
import { createRandom, shuffle } from './random';

/**
 * Redwood Print, the first hour with an unknown client: the director asks for an AI that writes quotes, and nobody knows
 * where the time goes. The player reads yesterday, draws how a quote gets made, tries changes in that drawing, and has an
 * hour of questions. `replay` runs yesterday by the drawing and never looks at the shop; `weekOf` runs the shop and never
 * looks at the drawing. A screen may show only what `visible` gives.
 */

/* What nobody knows yet */

export interface Situation {
  /** Requests come in two heaps, not all day long. The papers show it. */
  readonly heaps: boolean;
  /** Many requests are unusual. The papers show it. */
  readonly odd: boolean;
  /** Nearly every quote needs paper that is not on the shelf, so it waits for production. The papers show it. */
  readonly waits: boolean;
  /** The machine plan itself is made twice a day. Otherwise it moves all day, and Tanya only gets to the answers twice. */
  readonly fixed: boolean;
  /** Customers leave over broken promises, not over time. */
  readonly careful: boolean;
  /** The machines have no room for more orders, and whoever is called away leaves a job late. */
  readonly full: boolean;
}
/** Three can be read in yesterday's papers. The others only from people. */
export const READ = ['heaps', 'odd', 'waits'] as const;
export const HIDDEN = ['fixed', 'careful', 'full'] as const;
const flags = [true, false];
export const everySituation: readonly Situation[] = flags.flatMap((heaps) => flags.flatMap((odd) => flags.flatMap((waits) =>
  flags.flatMap((fixed) => flags.flatMap((careful) => flags.map((full) => ({ heaps, odd, waits, fixed, careful, full })))))));
export interface Client { readonly run: number; readonly situation: Situation }
/** With this order, the first shop waits for production all day, and in the second one Paula is nearly right. */
const ORDERING = 791;
/** Every run is another shop, and all of them come once before one comes back, in another order. */
export function clientOf(run: number): Client {
  const size = everySituation.length;
  const round = Math.floor(run / size);
  return { run, situation: shuffle(everySituation, createRandom(ORDERING + round))[run - round * size]! };
}

/* A day. Minutes are counted from 09:00, and minutes after 17:00 belong to the next morning. */

export const DAY = 480;
export const REQUESTS = 30;
const DAYS = 5;
/** When production answers: at 11:30 and at 14:40. */
export const ROUNDS: readonly number[] = [150, 340];
const HOURLY: readonly number[] = [60, 120, 180, 240, 300, 360, 420, 480];
export const MINUTES = { ordinary: 7, unusual: 24, checked: 1.25, soon: 10 } as const;
interface Job {
  readonly at: number;
  readonly unusual: boolean;
  /** The paper lies on the shelf, so nobody has to ask production. */
  readonly shelf: boolean;
  /** An assistant takes this unusual request for an ordinary one. */
  readonly misread: boolean;
  /** Below the chance of an order, the customer orders. */
  readonly wish: number;
  /** Below the chance of a mistake, the shop breaks its word or its price. */
  readonly luck: number;
}
function jobsOf({ heaps, odd, waits }: Situation, random: () => number): readonly Job[] {
  const all = Array.from({ length: REQUESTS }, (): Job => {
    const [half, place, kind, paper, misread, wish, luck] = [random(), random(), random(), random(), random(), random(), random()];
    return { at: heaps ? (half < 0.5 ? 5 : 250) + place * 40 : place * 440, unusual: kind < (odd ? 0.4 : 0.08), shelf: paper >= (waits ? 0.95 : 0.12), misread: misread < 0.3, wish, luck };
  });
  return all.sort((a, b) => a.at - b.at);
}

/* Changes */

export const IDEAS = ['assistant', 'hourly', 'board', 'open', 'sort', 'help'] as const;
/**
 * `assistant`: an AI writes the ordinary quotes and Greg reads them. `hourly`: production confirms every hour. `board`: Greg
 * reads the machine board and nobody confirms. `open`: the quote leaves at once, its date to be confirmed. `sort`: ordinary
 * requests first. `help`: a colleague writes too.
 */
export type Idea = (typeof IDEAS)[number];
export type Parts = readonly Idea[];
export const MOST = 2;
/** Three ways to deal with the confirmation. Only one of them can be. */
const ONE_OF: Parts = ['hourly', 'board', 'open'];
export const goTogether = (parts: Parts) => parts.length <= MOST && new Set(parts).size === parts.length && parts.filter((one) => ONE_OF.includes(one)).length <= 1;
const inOrder = (parts: Parts): Parts => IDEAS.filter((one) => parts.includes(one));
export const everyPlan: readonly Parts[] = [[], ...IDEAS.map((one) => [one]), ...IDEAS.flatMap((a, i) => IDEAS.slice(i + 1).map((b) => [a, b]))].filter(goTogether);

/**
 * When each quote is written, how long somebody sat on it, and who. `at` must be in order. `free` says when Greg and the
 * colleague are done with older work, and is moved on.
 */
function written(jobs: readonly Pick<Job, 'at' | 'unusual' | 'misread'>[], parts: Parts, free: number[] = [0, 0]) {
  const [assistant, sort, help] = [parts.includes('assistant'), parts.includes('sort'), parts.includes('help')];
  const left = jobs.map((_, i) => i);
  const out = jobs.map(() => ({ end: 0, minutes: 0, by: 0 }));
  while (left.length) {
    const { at } = jobs[left[0]!]!;
    // The colleague is called only when Greg is still busy.
    const by = help && free[0]! > at && free[1]! < free[0]! ? 1 : 0;
    const now = Math.max(free[by]!, at);
    let next = 0;
    if (sort) while (next < left.length && jobs[left[next]!]!.at <= now && jobs[left[next]!]!.unusual) next++;
    if (next >= left.length || jobs[left[next]!]!.at > now) next = 0;
    const i = left.splice(next, 1)[0]!;
    const { unusual, misread } = jobs[i]!;
    const minutes = unusual && !(assistant && misread) ? MINUTES.unusual : assistant ? MINUTES.checked : MINUTES.ordinary;
    out[i] = { end: now + minutes, minutes, by };
    free[by] = now + minutes;
  }
  return out;
}
/** The next round at or after this minute, also on the days after. */
function nextRound(rounds: readonly number[], from: number): number {
  const day = Math.floor(from / DAY) * DAY;
  return day + (rounds.find((one) => day + one >= from) ?? DAY + rounds[0]!);
}

/* The shop as it is */

const PAY = 0.45;
/** What the shop keeps of an order, in dollars. */
export const ORDER = 110;
const LATE = 1.5;
/** Orders a week that a full shop can print without overtime. */
export const ROOM = 40;
const OVERTIME = 70;
/** What it takes to build, in hours of work, and what it costs in dollars to keep each week. */
export const BUILD: Readonly<Record<Idea, number>> = { assistant: 90, hourly: 10, board: 60, open: 15, sort: 20, help: 8 };
export const KEEP: Readonly<Partial<Record<Idea, number>>> = { assistant: 60, board: 60 };
export const WAGE = 60;
/** A build is paid back over half a year. */
const WEEKS = 26;
/** Six more rounds a day for Tanya, eight minutes each. */
const TANYA = 6 * 8 * DAYS;
const usual = (odd: boolean) => { const share = odd ? 0.4 : 0.08; return DAYS * REQUESTS * ((1 - share) * MINUTES.ordinary + share * MINUTES.unusual); };

export interface Week {
  /** Minutes from the request to the quote, on average. */
  readonly wait: number;
  readonly orders: number;
  /** Orders with a broken date or a wrong price. */
  readonly broken: number;
  /** Minutes that Greg writes. */
  readonly greg: number;
  /** Minutes that others are away from their own work. */
  readonly away: number;
  /** What is left in dollars, after people, mistakes, late jobs and the build. */
  readonly money: number;
}
function weekOf(situation: Situation, parts: Parts, seed: number): Week {
  const { fixed, careful, full, odd } = situation;
  const random = createRandom(seed);
  const [assistant, hourly, board, open] = (['assistant', 'hourly', 'board', 'open'] as const).map((one) => parts.includes(one));
  let [wait, orders, broken, greg, helped] = [0, 0, 0, 0, 0];
  // What is not written by the evening waits for the next morning.
  let free = [0, 0];
  for (let day = 0; day < DAYS; day++) {
    const jobs = jobsOf(situation, random);
    const quotes = written(jobs, parts, free);
    free = free.map((one) => Math.max(0, one - DAY));
    jobs.forEach((job, i) => {
      const { end, minutes, by } = quotes[i]!;
      if (by) helped += minutes; else greg += minutes;
      let sent = end;
      let mistake = assistant && job.unusual && job.misread ? 0.5 : 0.02;
      if (!job.shelf && !open) {
        if (board) mistake += fixed ? 0.01 : 0.25;
        else sent = nextRound(hourly && !fixed ? HOURLY : ROUNDS, end);
      }
      wait += sent - job.at;
      const loose = open && !job.shelf ? (careful ? 0.5 : 0.8) : 1;
      if (job.wish >= 0.5 * Math.exp(-(sent - job.at) / (careful ? 700 : 150)) * loose) return;
      orders++;
      if (job.luck < mistake) broken++;
    });
  }
  const away = (hourly ? TANYA : 0) + helped;
  let cost = PAY * (away + greg) + broken * (careful ? 520 : 250);
  // A full shop pays for every minute away and every order too many, and Greg's free time helps a little.
  if (full) cost += LATE * away + Math.max(0, orders - ROOM) * OVERTIME - 0.3 * LATE * Math.min(500, Math.max(0, usual(odd) - greg - helped));
  for (const one of parts) cost += (BUILD[one] * WAGE) / WEEKS + (KEEP[one] ?? 0);
  return { wait: wait / (DAYS * REQUESTS), orders, broken, greg, away, money: orders * ORDER - cost };
}
const MANY = 100;
const weeks = new Map<string, Week>();
/** The average of many weeks, the same ones for every plan and every shop. */
export function averageWeek(situation: Situation, parts: Parts): Week {
  const key = JSON.stringify([situation, inOrder(parts)]);
  const old = weeks.get(key);
  if (old) return old;
  const sum = { wait: 0, orders: 0, broken: 0, greg: 0, away: 0, money: 0 };
  for (let seed = 1; seed <= MANY; seed++) {
    const week = weekOf(situation, inOrder(parts), seed);
    for (const one of Object.keys(sum) as (keyof Week)[]) sum[one] += week[one] / MANY;
  }
  weeks.set(key, sum);
  return sum;
}
export const gainOf = (situation: Situation, parts: Parts) => averageWeek(situation, parts).money - averageWeek(situation, []).money;

/* Yesterday */

export interface Request {
  readonly id: number;
  readonly at: number;
  readonly unusual: boolean;
  readonly shelf: boolean;
  /** When Greg saved the quote, when production confirmed (null: nobody had to), and when it left. */
  readonly quote: number;
  readonly confirmed: number | null;
  readonly sent: number;
  readonly ordered: boolean;
}
export interface Yesterday {
  readonly requests: readonly Request[];
  /** Eight that can be opened. */
  readonly open: readonly number[];
  /** One of them ordered somewhere else, and can be called. */
  readonly lost: number;
}
const yesterdays = new Map<string, Yesterday>();
/** The same day whatever is still hidden: only what the papers show may move it. */
export function yesterdayOf({ run, situation }: Client): Yesterday {
  const { heaps, odd, waits } = situation;
  const key = `${run} ${heaps} ${odd} ${waits}`;
  const old = yesterdays.get(key);
  if (old) return old;
  for (let salt = 0; ; salt++) {
    const day = draw(situation, createRandom((run + 1) * 7919 + salt * 104729));
    if (!day) continue;
    yesterdays.set(key, day);
    return day;
  }
}
/** Nobody can see from the papers how fast customers give up, so yesterday stands between the two kinds. */
const chance = (wait: number) => 0.5 * Math.exp(-wait / 300);
/** Null when this day would not show what an ordinary day shows. It began with an empty desk. */
function draw(situation: Situation, random: () => number): Yesterday | null {
  const jobs = jobsOf(situation, random);
  const quotes = written(jobs, []);
  const requests = jobs.map(({ at, unusual, shelf, wish }, id): Request => {
    const quote = quotes[id]!.end;
    const confirmed = shelf ? null : nextRound(ROUNDS, quote);
    const sent = confirmed ?? quote;
    return { id, at, unusual, shelf, quote, confirmed, sent, ordered: wish < chance(sent - at) };
  });
  const many = (test: (one: Request) => boolean) => requests.filter(test).length;
  const unusual = many((one) => one.unusual);
  const asked = many((one) => !one.shelf);
  if (situation.odd ? unusual < 10 || unusual > 14 : unusual < 2 || unusual > 3) return null;
  if (situation.waits ? asked < 27 || asked > 29 : asked < 3 || asked > 5) return null;
  // From anywhere in the day, so that the eight do not all come from the morning.
  const pick = (test: (one: Request) => boolean) => { const all = requests.filter(test); return all[Math.floor(random() * all.length)]; };
  // A round passed between the request and the quote: only this shows that the quote comes first.
  const between = pick((one) => !one.shelf && nextRound(ROUNDS, one.at) !== one.confirmed);
  // The lost customer would have ordered after ten minutes, else the call would teach nothing.
  const lost = pick((one) => !one.ordered && jobs[one.id]!.wish < chance(10) && !one.unusual && one.sent < DAY && one.sent - one.at > 40 && (situation.waits ? !one.shelf : one.shelf));
  const shelf = pick((one) => one.shelf && !one.unusual && one !== lost);
  const waiting = pick((one) => !one.shelf && one !== between && one !== lost);
  const strange = requests.filter((one) => one.unusual && one !== between && one !== waiting).slice(0, situation.odd ? 3 : 1);
  if (!between || !lost || !shelf || !waiting || !strange.length || between === lost) return null;
  const chosen = new Set([lost, between, shelf, waiting, ...strange].map(({ id }) => id));
  // The rest is spread over the day.
  for (let step = 3; chosen.size < 8; step = (step + 7) % REQUESTS) if (!requests[step]!.unusual || situation.odd) chosen.add(step);
  const open = [...chosen].sort((a, b) => a - b);
  // The eight must give the same picture as the whole day.
  const [seen, held] = [open.filter((id) => requests[id]!.unusual).length, open.filter((id) => !requests[id]!.shelf).length];
  if (situation.odd ? seen < 3 : seen > 2) return null;
  if (situation.waits ? held < 5 : held > 4) return null;
  const won = open.filter((id) => requests[id]!.ordered).length;
  return won < 2 || won > 5 ? null : { requests, open, lost: lost.id };
}

/* The drawing */

export const WHO = ['none', 'all', 'unusual', 'paper'] as const;
export const AFTER = ['request', 'quote'] as const;
export const WHEN = ['soon', 'plan', 'desk'] as const;
export const SENDS = ['quote', 'both'] as const;
export interface Sketch {
  /** Which quotes production has to confirm. `paper`: the ones whose paper is not on the shelf. */
  readonly who: (typeof WHO)[number] | null;
  /** What has to be there before production starts. */
  readonly after: (typeof AFTER)[number] | null;
  /** `soon`: whenever somebody asks. `plan`: twice a day, when the plan is made. `desk`: twice a day, when Tanya gets to it. */
  readonly when: (typeof WHEN)[number] | null;
  /** What the quote waits for before it leaves. */
  readonly sends: (typeof SENDS)[number] | null;
}
export const blank: Sketch = { who: null, after: null, when: null, sends: null };
export const isDrawn = ({ who, after, when, sends }: Sketch) => who === 'none' || (who !== null && after !== null && when !== null && sends !== null);
export const truthOf = ({ situation }: Client): Sketch => ({ who: 'paper', after: 'quote', when: situation.fixed ? 'plan' : 'desk', sends: 'both' });
export interface Trial {
  /** When each of the 30 quotes would leave. */
  readonly sent: readonly number[];
  readonly wait: number;
  /** Quotes whose date comes from a board that may be behind. */
  readonly behind: number;
  /** Unusual requests that the drawing lets an assistant recognize. A screen may count only the opened ones. */
  readonly trusted: readonly number[];
}
/** Yesterday again, only by the drawing. `board`: what somebody saw of the board, null when nobody has looked. */
export function replay({ requests }: Yesterday, sketch: Sketch, parts: Parts, board: boolean | null = null): Trial | null {
  if (!isDrawn(sketch)) return null;
  const { who, after, when, sends } = sketch;
  const quotes = written(requests.map((one) => ({ ...one, misread: false })), parts);
  let behind = 0;
  const sent = requests.map((one, i) => {
    const quote = quotes[i]!.end;
    const asks = who === 'all' || (who === 'unusual' && one.unusual) || (who === 'paper' && !one.shelf);
    if (!asks || sends === 'quote' || parts.includes('open')) return quote;
    if (parts.includes('board')) { if (!(board ?? when === 'plan')) behind++; return quote; }
    const from = after === 'request' ? one.at : quote;
    return Math.max(quote, when === 'soon' ? from + MINUTES.soon : nextRound(when === 'desk' && parts.includes('hourly') ? HOURLY : ROUNDS, from));
  });
  return { sent, wait: sent.reduce((sum, one, i) => sum + one - requests[i]!.at, 0) / requests.length, behind, trusted: parts.includes('assistant') ? requests.filter((one) => one.unusual).map(({ id }) => id) : [] };
}
/** How many of the 30 leave exactly when they did. */
export const fitOf = ({ requests }: Yesterday, { sent }: Trial) => sent.filter((one, i) => Math.abs(one - requests[i]!.sent) < 0.5).length;

/** Whether this one request leaves in the drawing when it did. */
export function holdsFor(day: Yesterday, sketch: Sketch, id: number) {
  const trial = replay(day, sketch, []);
  return !!trial && Math.abs(trial.sent[id]! - day.requests[id]!.sent) < 0.5;
}

/* The people */

export const HOUR = 60;
export const QUESTIONS = ['paula', 'greg', 'habit', 'plan', 'lost', 'floor'] as const;
/**
 * `paula`: who said ten minutes. `greg`: two requests that look the same. `habit`: why Tanya answers at these hours, which
 * tells nothing. `plan`: the machine plan now and 40 minutes later. `lost`: why a customer left. `floor`: what waits when it is busy.
 */
export type Question = (typeof QUESTIONS)[number];
/** The three that uncover something take 65 minutes together, so nobody learns everything. */
export const COST: Readonly<Record<Question, number>> = { paula: 10, greg: 15, habit: 10, plan: 25, lost: 20, floor: 20 };
const SHOWS: Readonly<Partial<Record<Question, (typeof HIDDEN)[number]>>> = { plan: 'fixed', lost: 'careful', floor: 'full' };

/* The work */

export const ASSUMED = ['time', 'room', 'plan', 'reads', 'spare', 'tanya', 'idle', 'nothing'] as const;
/**
 * What a proposal rests on and nobody has checked. `time`: customers leave over time. `room`: more orders fit. `plan`: what the
 * machine plan does all day. `reads`: a program knows an unusual request. `spare`: the colleague leaves nothing lying.
 * `tanya`: she has time for more rounds. `idle`: nothing here is worth changing. `nothing`: all of it was checked.
 */
export type Assumed = (typeof ASSUMED)[number];
/** `proof`: a request that was opened and that leaves in the drawing exactly when it did. */
export interface Proposal { readonly parts: Parts; readonly guess: Guess; readonly open: Assumed; readonly proof: number }
export type Step =
  | { readonly do: 'open'; readonly id: number }
  | { readonly do: 'draw'; readonly sketch: Sketch }
  | { readonly do: 'ask'; readonly who: Question }
  | ({ readonly do: 'propose' } & Proposal);
export interface Work {
  readonly opened: readonly number[];
  readonly sketch: Sketch;
  readonly asked: readonly Question[];
  readonly proposal: Proposal | null;
}
export const startWork: Work = { opened: [], sketch: blank, asked: [], proposal: null };
export const minutesLeft = ({ asked }: Work) => HOUR - asked.reduce((sum, one) => sum + COST[one], 0);
export function assumedIn({ asked }: Work, parts: Parts): readonly Assumed[] {
  const [no, has] = [(one: Question) => !asked.includes(one), (one: Idea) => parts.includes(one)];
  if (!parts.length) return ['idle'];
  const all: Assumed[] = [];
  if (no('lost')) all.push('time');
  if (no('floor')) all.push('room');
  if (no('plan') && (has('hourly') || has('board'))) all.push('plan');
  if (no('greg') && has('assistant')) all.push('reads');
  if (no('floor') && has('help')) all.push('spare');
  if (no('floor') && has('hourly')) all.push('tanya');
  return all.length ? all : ['nothing'];
}
export type Refusal = 'over' | 'done' | 'unknown' | 'time' | 'drawing' | 'proof' | 'together' | 'guess' | 'assumed';
export function refusalOf(client: Client, work: Work, step: Step): Refusal | null {
  if (work.proposal) return 'over';
  if (step.do === 'open') return !yesterdayOf(client).open.includes(step.id) ? 'unknown' : work.opened.includes(step.id) ? 'done' : null;
  if (step.do === 'draw') return null;
  if (step.do === 'ask') return !QUESTIONS.includes(step.who) ? 'unknown' : work.asked.includes(step.who) ? 'done' : minutesLeft(work) < COST[step.who] ? 'time' : null;
  // Whoever proposes something has to say how the work runs. It may be wrong.
  if (!isDrawn(work.sketch)) return 'drawing';
  if (!work.opened.includes(step.proof) || !holdsFor(yesterdayOf(client), work.sketch, step.proof)) return 'proof';
  if (!goTogether(step.parts) || step.parts.some((one) => !IDEAS.includes(one))) return 'together';
  if (!Number.isFinite(step.guess.value) || !Number.isFinite(step.guess.sure)) return 'guess';
  return assumedIn(work, step.parts).includes(step.open) ? null : 'assumed';
}
/** Does one step. One that is not possible changes nothing. */
export function apply(client: Client, work: Work, step: Step): Work {
  if (refusalOf(client, work, step)) return work;
  if (step.do === 'open') return { ...work, opened: [...work.opened, step.id] };
  if (step.do === 'draw') return { ...work, sketch: step.sketch };
  if (step.do === 'ask') return { ...work, asked: [...work.asked, step.who] };
  return { ...work, proposal: { parts: inOrder(step.parts), guess: step.guess, open: step.open, proof: step.proof } };
}
export const play = (client: Client, steps: readonly Step[]) => steps.reduce((work, step) => apply(client, work, step), startWork);

/* The end */

export interface Ending {
  readonly before: Week;
  readonly after: Week;
  /** Dollars a week, against changing nothing. */
  readonly gain: number;
  readonly situation: Situation;
  /** How the work really runs. */
  readonly truth: Sketch;
  /** Whether the thing that the player had not checked was so. Null when there was nothing to check. */
  readonly held: boolean | null;
}
/** Less than this a week is not worth a change. */
export const WORTH = 100;
export function endOf(client: Client, work: Work): Ending | null {
  if (!work.proposal) return null;
  const { situation } = client;
  const { parts, open } = work.proposal;
  const gain = gainOf(situation, parts);
  const held: Readonly<Record<Assumed, () => boolean | null>> = {
    time: () => !situation.careful, room: () => !situation.full, spare: () => !situation.full, tanya: () => !situation.full, reads: () => false,
    plan: () => parts.includes('board') === situation.fixed, idle: () => everyPlan.every((one) => gainOf(situation, one) < WORTH), nothing: () => null,
  };
  return { before: averageWeek(situation, []), after: averageWeek(situation, parts), gain, situation, truth: truthOf(client), held: held[open]() };
}

/* What the player may see */

/** Everything that a screen may draw. `parts` is the change that the player tries. */
export function visible(client: Client, work: Work, parts: Parts = []) {
  const { situation } = client;
  const day = yesterdayOf(client);
  const { opened, asked, sketch, proposal } = work;
  const plain = replay(day, sketch, []);
  const told = (who: Question) => { const fact = SHOWS[who]; return fact && asked.includes(who) ? situation[fact] : null; };
  const lost = day.requests[day.lost]!;
  const shown = (trial: Trial | null) => trial && { ...trial, trusted: trial.trusted.filter((id) => opened.includes(id)) };
  return {
    minutes: minutesLeft(work), wait: day.requests.reduce((sum, one) => sum + one.sent - one.at, 0) / day.requests.length,
    requests: day.open.map((id) => {
      const { unusual, shelf, ...one } = day.requests[id]!;
      /** Only somebody who opens it reads what they wanted and whether the paper was there. */
      return { ...one, open: opened.includes(id) ? { unusual, shelf } : null };
    }),
    lost: day.lost, won: day.requests.filter(({ ordered }) => ordered).length,
    sketch, fits: plain && fitOf(day, plain), plain,
    /** Opened requests that the drawing explains, and that can stand behind a proposal. */
    proofs: opened.filter((id) => holdsFor(day, sketch, id)),
    trial: parts.length ? shown(replay(day, sketch, parts, told('plan'))) : null,
    asked: QUESTIONS.map((who) => ({ who, minutes: COST[who], done: asked.includes(who), shows: told(who) })),
    /** When the lost customer ordered somewhere else. It says so only if time was the reason. */
    left: told('lost') === false ? lost.at + (lost.sent - lost.at) * 0.9 : null,
    assumed: assumedIn(work, parts), end: proposal ? endOf(client, work) : null,
  };
}
