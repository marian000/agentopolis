import { describe, expect, it } from 'vitest';
import { canSign, finished, hoursLeftOf, morningIdeas, notesOf } from '../game/morning';
import { newGame, type MorningWork } from '../game/store';
import {
  afterWeeks, awayOf, backAt, cars, complete, END, FREE, gusAnswers, hoursFor, isSurprise, jobs, lostVisitors, minutesOf, mornings, partsOf, PEOPLE, PILES, playMorning, pledges, PLEDGES, PROBLEMS, prove, slotFor, tripsLeft, tryOut, WEEK_HOURS, VISIT_HOURS,
  type FullBuild, type Pledge, type Reader, type Safety, type Unsure,
} from '../sim/morning';
import { hints, ideas } from './help';
import { CLAIMS, frankSays, itemNames, NOTES, noteText, proofStory, sheetInfo, strongNotes, testTexts, tripInfo } from './morning';

type Promised = Exclude<Pledge, 'vague'>;
const promises = PLEDGES.filter((one): one is Promised => one !== 'vague');
const builds: readonly FullBuild[] = (['gus', 'model'] as Safety[]).flatMap((safety) => [
  complete({ reader: 'list', unsure: null, safety })!,
  ...(['guess', 'ask', 'gus'] as Unsure[]).map((unsure) => ({ reader: 'model' as Reader, unsure, safety })),
]);
const key = ({ reader, unsure, safety }: FullBuild) => [reader, unsure, safety].join('+');

describe.each(PROBLEMS)('the morning “%s”', (problem) => {
  const { trips, visitors, tests } = mornings[problem];
  const all = builds.flatMap((build) => promises.map((pledge) => ({ build, pledge, proof: prove(problem, build, pledge) })));
  const good = all.filter(({ proof }) => proof.kept);

  it('fits into two hours, one question after the other', () => {
    for (const [i, trip] of trips.entries()) {
      expect(trip.at).toBeGreaterThanOrEqual(i ? backAt(trips[i - 1]!) + 3 : 3);
      expect(backAt(trip)).toBeLessThan(END);
    }
    for (const person of PEOPLE) {
      const parts = partsOf(person, problem, trips);
      expect((['rest', 'walk', 'wait', 'talk'] as const).reduce((sum, doing) => sum + minutesOf(parts, doing), 0)).toBe(END);
    }
    const dana = partsOf('dana', problem, trips);
    // The desk is empty about half of the time, and most of that is waiting.
    expect(awayOf(dana)).toBeGreaterThan(END * 0.45);
    expect(minutesOf(dana, 'wait')).toBeGreaterThan(awayOf(dana) / 2);
    expect(lostVisitors(problem, trips)).toEqual(visitors);
  });

  it('asks the same thing four times out of five', () => {
    expect(trips.filter(({ about }) => about !== null)).toHaveLength(4);
    for (const { about, couldBe } of [...trips, ...tests]) if (couldBe.length) expect(couldBe).toContain(about);
    // Both kinds of unclear message are among the new ones too.
    for (const count of [0, 1, 2]) expect(tests.some(({ couldBe }) => couldBe.length === count)).toBe(true);
  });

  it('tests with messages that nobody has seen', () => {
    expect(tests.map(({ id }) => testTexts[id]).filter(Boolean)).toHaveLength(5);
    const seen = trips.map(({ id }) => tripInfo[id]!.text);
    for (const { id } of tests) expect(seen).not.toContain(testTexts[id]);
    // Every mistake of the next morning can be found before it.
    for (const build of builds) {
      const harms = (results: readonly { harm: string | null }[]) => [...new Set(results.map(({ harm }) => harm).filter(Boolean))].sort();
      expect(harms(tryOut(problem, build))).toEqual(harms(playMorning(problem, build)));
    }
  });

  it('has two sheets that disagree', () => {
    const { items } = sheetInfo[problem];
    for (const item of items) expect(itemNames[item]).toBeTruthy();
    expect(items.some((item) => isSurprise(problem, item))).toBe(true);
    expect(items.some((item) => !isSurprise(problem, item))).toBe(true);
  });

  it('is solved in more than one way, and never by a shortcut', () => {
    expect(new Set(good.map(({ build }) => build.reader))).toEqual(new Set(['list', 'model']));
    for (const { build, pledge } of good) {
      expect(build.safety).toBe('gus');
      expect(build.unsure).not.toBe('guess');
      expect(pledge).not.toBe('all');
    }
    expect([...new Set(good.map(({ build }) => key(build)))].sort()).toEqual(['list+gus+gus', 'model+ask+gus', 'model+gus+gus']);
  });

  it('has no plan that is best for money and for time', () => {
    const worth = good.map(({ build, pledge, proof }) => ({ id: `${key(build)}:${pledge}`, ...afterWeeks(build, proof) }));
    const top = (by: 'money' | 'hourly') => worth.reduce((best, one) => (one[by] > best[by] ? one : best)).id;
    expect(top('money')).toBe('model+ask+gus:most');
    expect(top('hourly')).toBe('list+gus+gus:some');
  });

  it('fits every build into the week', () => {
    for (const build of builds) expect(hoursFor(build) + VISIT_HOURS).toBeLessThanOrEqual(WEEK_HOURS);
  });

  it('gives fewer walks for a better build, and brings the customers back', () => {
    const ask = complete({ reader: 'model', unsure: 'ask', safety: 'gus' })!;
    const list = complete({ reader: 'list', unsure: null, safety: 'gus' })!;
    expect(tripsLeft(problem, ask)).toHaveLength(1);
    expect(tripsLeft(problem, list)).toHaveLength(3);
    expect(lostVisitors(problem, tripsLeft(problem, ask))).toHaveLength(0);
  });

  it('makes a bad morning cost money, but never more than the second half', () => {
    const build = complete({ reader: 'list', unsure: null, safety: 'gus' })!;
    expect([0, 1, 5].map((bad) => prove(problem, build, 'some', bad).second)).toEqual([100, 50, 0]);
    expect(prove(problem, build, 'most')).toMatchObject({ kept: false, second: 0, weekly: 0 });
  });

  it('never says the solution when something went wrong', () => {
    for (const { build, pledge, proof } of all) {
      const { tone, title, text, think } = proofStory(problem, build, pledge);
      expect(tone === 'good').toBe(proof.kept);
      if (!proof.kept) expect(`${title} ${text} ${think}`).not.toMatch(/list|one question|small model|promise 2|promise 4/i);
    }
  });
});

describe('two sheets', () => {
  it('finds hours in a row, with a free lift', () => {
    expect(Object.fromEntries(Object.keys(jobs).map((job) => [job, slotFor(job)]))).toEqual({ oil: 9, tires: 9, brakes: 9, cable: 15, bearing: 15, leak: null, steering: null, clutch: null });
    expect(FREE).toHaveLength(jobs['clutch']!.hours);
  });

  it('gives no hour away twice', () => {
    expect(gusAnswers('fit')).toEqual([9, 'full', 11, null, 15]);
    for (const build of builds) {
      const hours = playMorning('fit', build).map(({ answer }) => answer).filter((answer) => typeof answer === 'number');
      expect(new Set(hours).size).toBe(hours.length);
    }
    // A wrong guess books the lift, and somebody else is turned away.
    const guess = playMorning('fit', { reader: 'model', unsure: 'guess', safety: 'gus' });
    expect(guess.map(({ answer }) => answer)).toEqual([9, 15, 11, null, 'full']);
    expect(guess.map(({ harm }) => harm)).toEqual([null, 'wrong', null, null, null]);
  });

  it('promises every car by 10:00, and not every car is ready', () => {
    for (const { promised } of Object.values(cars)) expect(Number(promised.replace(':', ''))).toBeLessThanOrEqual(1000);
    expect(new Set(Object.values(cars).map(({ state }) => state)).size).toBe(3);
  });
});

describe('telling Frank', () => {
  const start = newGame.morning;
  const sorted = (run: number): MorningWork => {
    const problem = PROBLEMS[run]!;
    return { ...start, run, piles: Object.fromEntries(mornings[problem].trips.map(({ id, about }) => [id, about === null ? 'car' : problem])) };
  };

  it('has no proof before the work is done', () => {
    expect(notesOf(start)).toEqual([]);
    expect(notesOf({ ...start, watched: ['gus'] })).toEqual(['gus']);
    expect(notesOf(sorted(0))).toEqual(['pile']);
    for (const pile of PILES) expect(notesOf({ ...sorted(0), piles: { ...sorted(0).piles, light: pile } })).toEqual(pile === 'car' ? ['pile'] : []);
  });

  it('needs the problem of this morning: watching decides what can be sold', () => {
    for (const [run, problem] of PROBLEMS.entries()) for (const claim of CLAIMS) {
      const work: MorningWork = { ...sorted(run), claim, proof: ['pile'], pledge: 'most' };
      expect(canSign(work)).toBe(claim === problem);
    }
  });

  it('needs proof of what the questions are about, and a promise with a number', () => {
    for (const note of NOTES) {
      const work: MorningWork = { ...sorted(0), watched: PEOPLE, surprise: 'clutch', claim: 'fit', proof: [note], pledge: 'some' };
      expect(canSign(work)).toBe(strongNotes.includes(note));
      expect(canSign({ ...work, pledge: 'vague' })).toBe(false);
      expect(canSign({ ...work, pledge: null })).toBe(false);
      expect(canSign({ ...work, signed: true })).toBe(false);
      expect(noteText('fit', note, 'clutch')).toMatch(/\d/);
    }
    // Proof that is gone does not count.
    expect(canSign({ ...start, claim: 'fit', proof: ['pile'], pledge: 'some' })).toBe(false);
  });

  it('answers every wrong idea with a question', () => {
    for (const problem of PROBLEMS) for (const claim of CLAIMS) if (claim !== problem) {
      expect(frankSays(problem, { claim, proof: ['pile'], pledge: 'most', signed: false, bad: 0 })).toMatch(/\?$/);
    }
  });

  it('counts hours only for what was agreed', () => {
    expect(hoursLeftOf(start)).toBe(26);
    expect(hoursLeftOf({ ...start, signed: true, build: { reader: 'model', unsure: 'ask', safety: 'gus' } })).toBe(5);
    expect(hoursLeftOf({ ...start, signed: true, build: { reader: 'list', unsure: 'ask', safety: 'gus' } })).toBe(14);
  });

  it('has hints that rule out only what no good morning uses', () => {
    const good = PROBLEMS.flatMap((problem, run) => builds.flatMap((build) => promises.flatMap((pledge) => {
      const work: MorningWork = { ...sorted(run), claim: problem, proof: ['pile'], pledge, signed: true, build, live: true };
      return finished(work)!.proof.kept ? morningIdeas(work) : [];
    })));
    expect(new Set(good)).toEqual(new Set(['fit', 'ready', 'most', 'some']));
    expect(Object.keys(ideas.morning!)).toEqual(Object.keys(hints.morning.not));
    for (const idea of Object.keys(hints.morning.not)) expect(good).not.toContain(idea);
    expect(pledges.vague).toBeNull();
    for (const text of [hints.morning.look, hints.morning.ask, ...Object.values(hints.morning.not)]) expect(text).not.toMatch(/calendar|does it fit|is it ready|from a list|small model|ask the customer/i);
  });
});
