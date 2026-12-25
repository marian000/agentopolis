import { describe, expect, it } from 'vitest';
import { partIdeas } from '../game/part';
import {
  count, endOf, everyVersion, hoursFor, HOURS, isSame, play, PROMISES, SAFE_RIGHT, START, startJob, testsOf, TESTS_AT_ONCE, trace,
  type Job, type Promise, type Result, type Step, type Version,
} from '../sim/part';
import { families, newTests, seasons, type Page } from '../sim/part-catalog';
import { changeOf, crowd, letters, PADS, partStory, stopTexts } from './part';

const make = (some: Partial<Version>): Version => ({ ...START, ...some });
const RUNS = seasons.map((_, run) => run);
const affordable = (version: Version) => hoursFor(startJob(0), version) <= HOURS;

interface Played {
  readonly run: number;
  readonly promise: Promise;
  readonly launched: Version;
  readonly opened: Version;
  readonly steps: readonly Step[];
  readonly job: Job;
  readonly result: Result;
}
/** Every version at the launch, and the same or any other one for the second supplier. */
const all: readonly Played[] = RUNS.flatMap((run) => PROMISES.flatMap((promise) => everyVersion.filter(affordable).flatMap((launched) => everyVersion.flatMap((opened) => {
  const steps: Step[] = [
    ...(isSame(launched, START) ? [] : [{ do: 'build', version: launched } as const]), { do: 'launch', promise },
    ...(isSame(opened, launched) ? [] : [{ do: 'build', version: opened } as const]), { do: 'open' },
  ];
  const job = play(run, steps);
  // Too expensive: the agent did not build it.
  return isSame(job.second!, opened) ? [{ run, promise, launched, opened, steps, job, result: endOf(job)! }] : [];
}))));
const of = (run: number, promise: Promise) => all.filter((one) => one.run === run && one.promise === promise);
const best = (some: readonly Played[]) => some.reduce((a, b) => (b.result.total > a.result.total ? b : a));
const isKept = ({ result: { launch, second } }: Played) => launch.isKept && second.isKept;

describe('the catalogs', () => {
  const pages = Object.values(families).flatMap((family): readonly Page[] => family.pages);

  it('gives every part its own number, except 900', () => {
    const codes = pages.flatMap(({ code }) => (code ? [code] : []));
    expect(codes.filter((code, i) => codes.indexOf(code) !== i)).toEqual(['900']);
  });

  it('knows every number and at most one page for every request', () => {
    for (const { known, launch, second } of seasons) {
      expect([known, launch, second].flat().map(({ id }) => id)).toEqual(Array.from({ length: 36 }, (_, i) => String(i + 1)));
      expect(known.some(({ text }) => text === PADS)).toBe(true);
    }
    for (const request of [...seasons.flatMap(({ known, launch, second }) => [...known, ...launch, ...second]), ...newTests]) {
      if (request.code) expect(pages.some(({ code }) => code === request.code)).toBe(true);
      else if (Object.keys(request.wants).length) {
        const fitting = (families[request.family!].pages as readonly Page[]).filter(({ details }) => Object.entries(request.wants).every(([field, value]) => details[field] === value));
        expect(fitting.length).toBeLessThanOrEqual(1);
      }
    }
    expect([letters.length, crowd.length]).toEqual([RUNS.length, RUNS.length]);
  });

  it('puts none of the new tests among the real requests, so they do not give answers away', () => {
    const real = seasons.flatMap(({ launch, second }) => [...launch, ...second]).filter(({ code }) => code !== '900').map(({ text }) => text);
    expect(newTests.filter(({ text }) => real.includes(text))).toEqual([]);
  });
});

describe('one request', () => {
  const [season] = seasons;
  const find = (text: string) => [season!.known, season!.launch, season!.second, newTests].flat().find((request) => request.text === text)!;

  it('sends the wrong pads, because the right page never reaches the model', () => {
    for (const { known } of seasons) {
      const pads = known.find(({ text }) => text === PADS)!;
      expect(trace(pads, START, false)).toMatchObject({ end: 'wrong', place: 3, sent: false });
      expect(trace(pads, make({ large: true }), false).end).toBe('wrong');
      expect(trace(pads, make({ pages: 4 }), false).end).toBe('wrong');
      expect(trace(pads, make({ pages: 4, large: true }), false).end).toBe('right');
      expect(trace(pads, make({ rerank: true }), false).end).toBe('right');
      expect(trace(pads, make({ check: true }), false).end).toBe('ask');
    }
  });

  it('gets worse with a reranker, when a word stands on the wrong pages', () => {
    const lamp = find('Commuter lamp, 6 volts');
    const after = make({ rerank: true });
    expect(changeOf(trace(lamp, START, false).end, trace(lamp, after, false).end)).toBe('worse');
    expect(trace(lamp, { ...after, split: true }, false)).toMatchObject({ end: 'right', isOld: true });
  });

  it('lets a guess through the check, when the catalog does not say it', () => {
    const guess = trace(find('Charger, 36 volts'), make({ pages: 4, large: true, check: true }), true);
    expect(guess).toMatchObject({ end: 'wrong', why: 'gap', check: 'blind' });
    expect(trace(find('Charger, 36 volts'), START, true).end).toBe('ask');
  });

  it('says something at every stop', () => {
    for (const { known, launch, second } of seasons) for (const version of everyVersion)
      for (const [some, isSecond] of [[known, false], [known, true], [launch, false], [second, true], [newTests, true]] as const) for (const request of some) {
        const texts = Object.values(stopTexts(request, version, isSecond));
        expect(texts.filter((text) => !text || /undefined|null|place 0|Reads 1 pages/.test(text))).toEqual([]);
      }
  });
});

describe('the job', () => {
  it('has good ways to keep every promise in every season, and each beats every broken one', () => {
    for (const run of RUNS) for (const promise of PROMISES) {
      const some = of(run, promise);
      const winner = best(some);
      expect([run, promise, isKept(winner)]).toEqual([run, promise, true]);
      expect(winner.result.total).toBeGreaterThan(best(some.filter((one) => !isKept(one))).result.total);
    }
  });

  it('has no version that is the best for every promise, or in every season', () => {
    const winner = (run: number, promise: Promise) => JSON.stringify(best(of(run, promise)).launched);
    expect(new Set(PROMISES.map((promise) => winner(0, promise))).size).toBe(3);
    expect(new Set(RUNS.map((run) => winner(run, 'safe'))).size).toBe(3);
    for (const version of everyVersion.filter(affordable)) {
      const keeps = RUNS.flatMap((run) => PROMISES.map((promise) => of(run, promise).some((one) => isSame(one.launched, version) && isSame(one.opened, version) && isKept(one))));
      expect(keeps.every(Boolean)).toBe(false);
    }
  });

  it('never rewards everything at once, or leaving it as it is', () => {
    for (const run of RUNS) for (const promise of PROMISES) {
      const { launched, opened } = best(of(run, promise));
      expect([START, make({ large: true })].some((version) => isSame(version, launched) || isSame(version, opened))).toBe(false);
      // The third hint rules out one idea, so it must never be the best one.
      for (const version of [launched, opened]) expect(partIdeas({ run, steps: [{ do: 'build', version }] })).toEqual([]);
    }
  });

  it('hides the difference between two good versions until the second supplier comes', () => {
    const { known, launch, second } = seasons[0]!;
    const cheap = make({ pages: 4, large: true, check: true });
    const sorted = make({ rerank: true, check: true });
    expect(count(known, cheap, false).right).toBeGreaterThan(count(known, sorted, false).right);
    expect([cheap, sorted].map((version) => count(launch, version, false))).toMatchObject([{ right: 8, wrong: 0 }, { right: 8, wrong: 0 }]);
    expect(count(second, sorted, true)).toMatchObject({ right: 9, wrong: 0 });
    const broken = count(second, cheap, true);
    expect(broken.right).toBeLessThan(SAFE_RIGHT);
    expect(broken.wrong).toBe(1);
  });

  it('turns the best launch into a wrong lamp, and a new test shows it before', () => {
    const { launch, second } = seasons[0]!;
    const routed = make({ rerank: true, check: true, split: true });
    const rights = everyVersion.map((version) => count(launch, version, false)).filter(({ wrong }) => wrong === 0).map(({ right }) => right);
    expect(count(launch, routed, false)).toMatchObject({ right: Math.max(...rights), wrong: 0 });
    expect(trace(second.find(({ text }) => text === 'Rear lamp, hub dynamo')!, routed, true).end).toBe('wrong');
    expect(trace(newTests[0]!, routed, true).end).toBe('wrong');
  });

  it('keeps every old test green when the second catalog comes', () => {
    for (const { known } of seasons) for (const version of everyVersion) for (const request of known)
      expect(trace(request, version, true).end).toBe(trace(request, version, false).end);
  });

  it('tells every end', () => {
    const stories = all.map(({ job, result }) => partStory(job, result));
    expect(new Set(stories.map(({ says }) => says)).size).toBe(8);
    // What Nora says never contradicts the parts that came.
    for (const { job, result } of all) if (/^(Nothing wrong|Two suppliers)/.test(partStory(job, result).says)) expect(result.second.count.wrong).toBe(0);
    for (const { title, text, says, think } of stories) expect(`${title}${text}${says}${think}`).not.toMatch(/undefined|null|NaN/);
  });
});

describe('the steps', () => {
  it('never spends more hours than there are', () => {
    expect(Math.min(...all.map(({ job }) => job.hours))).toBeGreaterThanOrEqual(0);
    const every = make({ pages: 4, rerank: true, large: true, check: true, split: true });
    expect(play(0, [{ do: 'build', version: every }, { do: 'build', version: { ...every, search: 'code' } }]).hours).toBe(HOURS - 15);
  });

  it('pays for a part once, and goes back for free', () => {
    const version = make({ rerank: true });
    const job = play(0, [{ do: 'build', version }, { do: 'undo' }, { do: 'build', version }]);
    expect([job.hours, job.bench]).toEqual([HOURS - 4, version]);
  });

  it('skips a step that is not possible', () => {
    const start = startJob(0);
    expect(play(0, [{ do: 'open' }, { do: 'undo' }, { do: 'tests', ids: ['T1'] }, { do: 'build', version: START }])).toEqual(start);
    const launched = play(0, [{ do: 'launch', promise: 'safe' }]);
    expect(play(0, [{ do: 'launch', promise: 'safe' }, { do: 'launch', promise: 'soon' }])).toEqual(launched);
    const many = newTests.map(({ id }) => id);
    expect(many.length).toBeGreaterThan(TESTS_AT_ONCE);
    expect(play(0, [{ do: 'launch', promise: 'safe' }, { do: 'tests', ids: many }])).toEqual(launched);
    expect(play(0, [{ do: 'launch', promise: 'safe' }, { do: 'open' }, { do: 'tests', ids: ['T1'] }]).tests).toEqual([]);
  });

  it('keeps the new tests next to the old ones', () => {
    const job = play(0, [{ do: 'launch', promise: 'safe' }, { do: 'tests', ids: ['T3', 'T1'] }, { do: 'tests', ids: ['T1', 'T5'] }]);
    expect([job.hours, job.tests, testsOf(job).length]).toEqual([HOURS - 2, ['T1', 'T3', 'T5'], 15]);
  });
});
