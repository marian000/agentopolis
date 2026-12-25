import { families, newTests, seasons, type Page, type Request, type Season } from './part-catalog';

/**
 * The wrong part: Nora's system sends a part that does not fit. The player follows one request, changes one part of the
 * system at a time, and replays the same twelve requests. Then the player makes a promise and launches, twelve new
 * requests come, and two weeks later a second supplier brings another catalog. How a request ends is never written down:
 * it follows from the pages of the catalogs.
 */

export const REQUESTS = 12;
/** Pages that a search by meaning brings back at most. */
export const FOUND = 12;
export const PAGES = [1, 4] as const;

export interface Version {
  /** `code`: only the exact number of a part. `both`: also what the words mean. */
  readonly search: 'both' | 'code';
  /** How many pages the model gets. */
  readonly pages: (typeof PAGES)[number];
  readonly rerank: boolean;
  readonly large: boolean;
  readonly check: boolean;
  /** Everything electrical goes through the version that ran on the first morning. */
  readonly split: boolean;
}
/** The version that runs at Nora's on the first morning. */
export const START: Version = { search: 'both', pages: 1, rerank: false, large: false, check: false, split: false };

export const PARTS = ['code', 'pages', 'rerank', 'large', 'check', 'split'] as const;
export type Part = (typeof PARTS)[number];
export const partHours: Readonly<Record<Part, number>> = { code: 1, pages: 1, rerank: 4, large: 1, check: 6, split: 2 };
export function partsOf({ search, pages, rerank, large, check, split }: Version): readonly Part[] {
  const has: Readonly<Record<Part, boolean>> = { code: search === 'code', pages: pages > 1, rerank, large, check, split };
  return PARTS.filter((part) => has[part]);
}
export const isSame = (a: Version, b: Version) => partsOf(a).join() === partsOf(b).join();
/** Every version that the bench can make. */
export const everyVersion: readonly Version[] = [false, true].flatMap((split) => [false, true].flatMap((check) => [false, true].flatMap((large) => [false, true].flatMap((rerank) => PAGES.flatMap((pages) => (['both', 'code'] as const).map((search) => ({ search, pages, rerank, large, check, split })))))));

/* One request. */

export type End = 'right' | 'wrong' | 'ask';

/** Why the request ends as it does.
 * `code`: the number belongs to one part. `owners`: two parts have this number. `words`: only numbers are looked up, and there is none.
 * `open`: the request does not say enough. `gap`: the page does not say what was asked. `fits`: exactly one page fits. */
export type Reason = 'code' | 'owners' | 'words' | 'open' | 'gap' | 'fits';

export interface Trace {
  readonly end: End;
  readonly why: Reason;
  /** It went through the version of the first morning. */
  readonly isOld: boolean;
  /** What the search found, the first page first. */
  readonly found: readonly Page[];
  /** Where the page that decides stands after the search, and after the reranker. 0: there is none. */
  readonly place: number;
  readonly ranked: number;
  /** Did that page reach the model? */
  readonly sent: boolean;
  /** The page that the model took. Null: it asks. */
  readonly taken: Page | null;
  /** What the check did. `blind`: the field is not in the catalog, so there is nothing to compare. */
  readonly check: 'none' | 'nothing' | 'agrees' | 'stops' | 'blind';
}

const agrees = ({ details }: Page, { wants }: Request) => Object.entries(wants).filter(([field, value]) => details[field] === value).length;
const differs = ({ details }: Page, { wants }: Request) => Object.entries(wants).filter(([field, value]) => details[field] !== undefined && details[field] !== value).length;
const fits = (page: Page, request: Request) => agrees(page, request) === Object.keys(request.wants).length;

/** A reranker reads each page next to the request. The same word on both counts more than a small detail. */
const WORD = 3;
const likeness = (page: Page, request: Request) => (request.word !== null && page.name.includes(request.word) ? WORD : 0) + agrees(page, request) - differs(page, request);

const pagesOf = (isSecond: boolean) => Object.values(families).flatMap(({ pages }): readonly Page[] => pages).filter(({ isNew }) => isSecond || !isNew);
export const isElectrical = ({ family, code }: Request) =>
  family !== null ? families[family].electrical : Object.values(families).some(({ electrical, pages }) => electrical && (pages as readonly Page[]).some((page) => page.code === code));

/** One request on its way through one version. `isSecond`: the catalog of the second supplier is there too. */
export function trace(request: Request, version: Version, isSecond: boolean): Trace {
  const isOld = version.split && isElectrical(request);
  const { search, pages, rerank, large, check } = isOld ? START : version;
  const stop = (why: Reason, found: readonly Page[] = []): Trace => ({ end: 'ask', why, isOld, found, place: 0, ranked: 0, sent: false, taken: null, check: check ? 'nothing' : 'none' });

  if (request.code !== null) {
    const owners = pagesOf(isSecond).filter(({ code }) => code === request.code);
    if (owners.length !== 1) return stop('owners', owners);
    return { end: 'right', why: 'code', isOld, found: owners, place: 1, ranked: 1, sent: true, taken: owners[0]!, check: check ? 'agrees' : 'none' };
  }
  if (search === 'code') return stop('words');
  // The meaning finds the right kind of part. The small differences between the pages it does not see, so the best-selling page is first.
  const found = (families[request.family!].pages as readonly Page[]).filter(({ isNew }) => isSecond || !isNew).slice(0, FOUND);
  if (Object.keys(request.wants).length === 0) return stop('open', found);

  const order = rerank ? [...found].sort((a, b) => likeness(b, request) - likeness(a, request)) : found;
  const right = found.find((page) => fits(page, request)) ?? null;
  // No page fits, but one leaves out what was asked.
  const gap = right ? null : found.find((page) => differs(page, request) === 0) ?? null;
  const key = right ?? gap;
  const place = key ? found.indexOf(key) + 1 : 0;
  const ranked = key ? order.indexOf(key) + 1 : 0;
  const sent = ranked > 0 && ranked <= pages;
  const first = order[0]!;
  // The small model believes the first page, and asks when that page leaves something out.
  // The large one compares all the pages it gets. If none fits, it takes the nearest one and sounds sure.
  const taken = large ? (sent ? key! : first) : first === gap ? null : first;
  const about = { why: right ? 'fits' : 'gap', isOld, found, place, ranked, sent } as const;
  if (!taken) return { ...about, end: 'ask', taken, check: check ? 'nothing' : 'none' };
  const result = !check ? 'none' : differs(taken, request) > 0 ? 'stops' : fits(taken, request) ? 'agrees' : 'blind';
  return { ...about, end: result === 'stops' ? 'ask' : taken === right ? 'right' : 'wrong', taken, check: result };
}

/* Twelve requests. */

/** Minutes of Nora's day. */
export const ASK_MINUTES = 6;
export const WRONG_MINUTES = 20;

export interface Count {
  readonly right: number;
  readonly wrong: number;
  readonly ask: number;
  /** Questions in the middle of a repair. */
  readonly busy: number;
  readonly minutes: number;
}
export function count(requests: readonly Request[], version: Version, isSecond: boolean): Count {
  const ends = requests.map((request) => trace(request, version, isSecond).end);
  const all = (end: End) => ends.filter((one) => one === end).length;
  return {
    right: all('right'), wrong: all('wrong'), ask: all('ask'),
    busy: requests.filter((request, i) => request.busy && ends[i] === 'ask').length,
    minutes: all('ask') * ASK_MINUTES + all('wrong') * WRONG_MINUTES,
  };
}

/* What the player promises. */

export const PROMISES = ['safe', 'quiet', 'soon'] as const;
export type Promise = (typeof PROMISES)[number];
/** Dollars a week. */
export const promisePay: Readonly<Record<Promise, number>> = { safe: 32, quiet: 34, soon: 24 };
export const SAFE_RIGHT = 8;
export const MAX_WRONG = 1;
export const SOON_HOURS = 3;
export const SOON_RIGHT = 3;

export type RuleId = 'right' | 'none' | 'peace' | 'few' | 'soon' | 'some';
export interface Rule {
  readonly id: RuleId;
  readonly got: number;
  readonly isKept: boolean;
}
/** `hours`: hours worked before the launch. */
export function judge(promise: Promise, { right, wrong, busy }: Count, hours: number): readonly Rule[] {
  const few: Rule = { id: 'few', got: wrong, isKept: wrong <= MAX_WRONG };
  switch (promise) {
    case 'safe':
      return [{ id: 'right', got: right, isKept: right >= SAFE_RIGHT }, { id: 'none', got: wrong, isKept: wrong === 0 }];
    case 'quiet':
      return [{ id: 'peace', got: busy, isKept: busy === 0 }, few];
    case 'soon':
      return [{ id: 'soon', got: hours, isKept: hours <= SOON_HOURS }, { id: 'some', got: right, isKept: right >= SOON_RIGHT }, few];
  }
}

/* The job, step by step. */

export const HOURS = 18;
export const ODD_HOUR = 7;
export const TEST_HOURS = 1;
/** How many tests the player writes in that time. */
export const TESTS_AT_ONCE = 3;
/** Weeks that Nora pays, with a kept promise and with a broken one. */
export const WEEKS_KEPT = 4;
export const WEEKS_BROKEN = 1;
/** A wrong part a week that somebody has to send back. */
export const SLIP = 8;

/** `build`: the agent builds a version and the known requests are replayed. `undo`: back to the running version.
 * `launch`: with a promise. `tests`: up to three tests from the new catalog. `open`: for both suppliers. */
export type Step =
  | { readonly do: 'build'; readonly version: Version }
  | { readonly do: 'undo' }
  | { readonly do: 'launch'; readonly promise: Promise }
  | { readonly do: 'tests'; readonly ids: readonly string[] }
  | { readonly do: 'open' };

export interface Job {
  readonly season: Season;
  readonly hours: number;
  /** Parts that are built. They stay built. */
  readonly paid: readonly Part[];
  /** The version that runs at Nora's. */
  readonly live: Version;
  /** The version on the bench, next to the running one. */
  readonly bench: Version | null;
  readonly promise: Promise | null;
  readonly first: Version | null;
  /** Hours worked before the launch. */
  readonly before: number;
  /** The tests from the new catalog that were written. */
  readonly tests: readonly string[];
  readonly second: Version | null;
}
export const startJob = (run: number): Job => ({ season: seasons[run % seasons.length]!, hours: HOURS, paid: [], live: START, bench: null, promise: null, first: null, before: 0, tests: [], second: null });

/** The version that is launched or opened next. */
export const nextVersion = ({ bench, live }: Job) => bench ?? live;
export const newParts = ({ paid }: Job, version: Version) => partsOf(version).filter((part) => !paid.includes(part));
export const hoursFor = (job: Job, version: Version) => newParts(job, version).reduce((sum, part) => sum + partHours[part], 0);
/** The requests that are replayed after every change. */
export const testsOf = ({ season, tests }: Job): readonly Request[] => [...season.known, ...newTests.filter(({ id }) => tests.includes(id))];
/** After the launch the catalog of the second supplier is there. */
export const isSecondHere = ({ first }: Job) => first !== null;

export function apply(job: Job, step: Step): Job | null {
  const { hours, paid, live, bench, first, tests, second } = job;
  if (second) return null;
  switch (step.do) {
    case 'build': {
      const cost = hoursFor(job, step.version);
      if (cost > hours || isSame(step.version, bench ?? live)) return null;
      return { ...job, hours: hours - cost, paid: [...paid, ...newParts(job, step.version)], bench: isSame(step.version, live) ? null : step.version };
    }
    case 'undo':
      return bench ? { ...job, bench: null } : null;
    case 'launch':
      return first ? null : { ...job, promise: step.promise, first: nextVersion(job), live: nextVersion(job), bench: null, before: HOURS - hours };
    case 'tests': {
      const ids = newTests.map(({ id }) => id).filter((id) => step.ids.includes(id) && !tests.includes(id));
      return !first || hours < TEST_HOURS || ids.length === 0 || ids.length > TESTS_AT_ONCE ? null : { ...job, hours: hours - TEST_HOURS, tests: [...tests, ...ids] };
    }
    case 'open':
      return first ? { ...job, second: nextVersion(job), live: nextVersion(job), bench: null } : null;
  }
}
/** A step that is no longer possible is skipped. */
export const play = (run: number, steps: readonly Step[]): Job => steps.reduce((job, step) => apply(job, step) ?? job, startJob(run));

/* What comes out. */

export interface Period {
  readonly count: Count;
  readonly rules: readonly Rule[];
  readonly isKept: boolean;
  readonly weeks: number;
  readonly paid: number;
  readonly sentBack: number;
}
function period(requests: readonly Request[], version: Version, isSecond: boolean, promise: Promise, before: number): Period {
  const result = count(requests, version, isSecond);
  const rules = judge(promise, result, before);
  const isKept = rules.every((rule) => rule.isKept);
  const weeks = isKept ? WEEKS_KEPT : WEEKS_BROKEN;
  return { count: result, rules, isKept, weeks, paid: weeks * promisePay[promise], sentBack: weeks * SLIP * result.wrong };
}
export const afterLaunch = ({ season, first, promise, before }: Job): Period | null => (first && promise ? period(season.launch, first, false, promise, before) : null);

export interface Result {
  readonly launch: Period;
  readonly second: Period;
  readonly odd: number;
  readonly total: number;
  /** Nora goes on with the player. */
  readonly renews: boolean;
}
export function endOf(job: Job): Result | null {
  const launch = afterLaunch(job);
  if (!launch || !job.second) return null;
  const second = period(job.season.second, job.second, true, job.promise!, job.before);
  const odd = job.hours * ODD_HOUR;
  return { launch, second, odd, total: launch.paid + second.paid - launch.sentBack - second.sentBack + odd, renews: second.isKept };
}
