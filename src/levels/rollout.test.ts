import { beforeAll, describe, expect, it } from 'vitest';
import {
  afterSigning, apply, at, beginnings, canDo, chances, costs, everyEarly, everyLate, FEE, forecast, HOURS, hoursOf, inStore, KINDS, LINES, MINUTES, NOBODY, NORAS, NOTHING, NOTHING_LATER, nextsOf, PARTS, play, playQuarter, quarterOf, resultOf, SHIFT, SHIFT_PAY, shopsIn, sizesOf, startVisit, total, unknownLines, verdictOf, WEEKS, write,
  type Beginning, type Count, type Early, type Kind, type Late, type Step,
} from '../sim/rollout';
import { rolloutIdeas } from '../game/rollout';
import { hints, ideas } from './help';
import { shopNames, toolTexts } from './rollout';

const built = [false, true].flatMap((setting) => [false, true].map((table) => ({ setting, table })));
const runs = Array.from({ length: 300 }, (_, run) => run);
const everyShop = runs.flatMap((run) => (['first', 'next'] as const).flatMap((wave) => shopsIn(quarterOf(run), wave).map((shop) => ({ shop, kind: shop.id.split('-')[1] as Kind }))));
const nameOf = (plan: Early | Late) => JSON.stringify(plan);

/** A way to play without looking: which first plans, and which second ones after them. */
interface Habit {
  readonly early: (plan: Early) => boolean;
  readonly late: (plan: Late, early: Early, next: Count) => boolean;
}
const any = () => true;
const all = (take: readonly Kind[], came: Count) => KINDS.every((kind) => !came[kind] || take.includes(kind));
const habits: Readonly<Record<string, (beginning: Beginning) => Habit>> = {
  'build nothing': () => ({ early: ({ setting, tests }) => !setting && !tests, late: ({ setting, tests, table, sam }) => !setting && !tests && !table && sam !== 'guide' }),
  'build everything': () => ({ early: ({ setting, tests }) => setting && tests, late: ({ table, sam }) => table && sam === 'guide' }),
  'the setting at once': () => ({ early: ({ setting }) => setting, late: any }),
  'never the setting': () => ({ early: ({ setting }) => !setting, late: ({ setting }) => !setting }),
  'always tests': () => ({ early: any, late: ({ tests }, early) => tests || early.tests }),
  'never tests': () => ({ early: ({ tests }) => !tests, late: ({ tests }) => !tests }),
  'wait for week 8': () => ({ early: ({ setting, tests }) => !setting && !tests, late: any }),
  'take every shop': ({ first }) => ({ early: ({ take }) => all(take, first), late: ({ take }, _, next) => all(take, next) }),
  'only shops like Nora’s': () => ({ early: ({ take }) => take.every((kind) => kind === 'right'), late: ({ take }) => take.every((kind) => kind === 'right') }),
  'never a shop that counts boxes': () => ({ early: ({ take }) => !take.includes('wrong'), late: ({ take }) => !take.includes('wrong') }),
  'always a table': () => ({ early: any, late: ({ table }) => table }),
  'never a table': () => ({ early: any, late: ({ table }) => !table }),
  'always Sam': () => ({ early: any, late: ({ sam }) => sam !== 'none' }),
  'always Sam with instructions': () => ({ early: any, late: ({ sam }) => sam === 'guide' }),
  'never Sam': () => ({ early: any, late: ({ sam }) => sam === 'none' }),
};
const names = Object.keys(habits);

interface Found {
  readonly beginning: Beginning;
  /** The best first plan for somebody who knows only the letter, and what follows it in each of the three cases. */
  readonly early: Early;
  readonly late: readonly Late[];
  readonly worth: number;
  /** The most that anybody could get who knew from week 1 who comes, and the first plan for it. */
  readonly known: readonly { readonly early: Early; readonly late: Late; readonly worth: number }[];
  readonly habit: readonly number[];
}
let found: readonly Found[];

beforeAll(() => {
  found = beginnings.map((beginning) => {
    const nexts = nextsOf(beginning);
    const odds = chances[beginning.mood].map((times) => times / 20);
    const expected = (worths: readonly number[]) => worths.reduce((sum, worth, i) => sum + worth * odds[i]!, 0);
    const mine = names.map((name) => habits[name]!(beginning));
    const habit = mine.map(() => -Infinity);
    const known = nexts.map(() => ({ early: NOTHING, late: NOTHING_LATER, worth: -Infinity }));
    let best: Pick<Found, 'early' | 'late' | 'worth'> = { early: NOTHING, late: [], worth: -Infinity };
    for (const early of everyEarly(beginning)) {
      const inHabit = mine.map((one) => one.early(early));
      const most = mine.map(() => nexts.map(() => -Infinity));
      const chosen = nexts.map((next, i) => {
        let top = { early, late: NOTHING_LATER, worth: -Infinity };
        for (const late of everyLate(next, early)) {
          const { worth } = playQuarter({ ...beginning, next }, early, late);
          if (worth > top.worth) top = { early, late, worth };
          mine.forEach((one, h) => { if (inHabit[h] && worth > most[h]![i]! && one.late(late, early, next)) most[h]![i] = worth; });
        }
        if (top.worth > known[i]!.worth) known[i] = top;
        return top;
      });
      most.forEach((worths, h) => { habit[h] = Math.max(habit[h]!, expected(worths)); });
      const worth = expected(chosen.map((one) => one.worth));
      if (worth > best.worth) best = { early, late: chosen.map(({ late }) => late), worth };
    }
    return { beginning, ...best, known, habit };
  });
}, 90_000);

describe('A slip', () => {
  it('goes through the reader: the shops in a pile have that verdict, and nobody wrote it down', () => {
    for (const { shop, kind } of everyShop) expect(verdictOf(shop, NORAS)).toBe(kind);
  });
  it('gets a number or a question, never a guess', () => {
    for (const { shop } of everyShop) for (const has of built) for (const line of shop.slip) {
      const got = write(line, shop, has);
      const sizeNeeded = !(shop.counts === 'boxes' && has.setting);
      expect(got === null).toBe(sizeNeeded && line.each === undefined && !has.table);
    }
  });
  it('is right everywhere with the setting and the table, and each of them helps only its own shops', () => {
    for (const { shop, kind } of everyShop) {
      expect(verdictOf(shop, { setting: true, table: true })).toBe('right');
      expect(verdictOf(shop, { setting: true, table: false })).toBe(kind === 'asks' ? 'asks' : 'right');
      expect(verdictOf(shop, { setting: false, table: true })).toBe(kind === 'wrong' ? 'wrong' : 'right');
    }
  });
  it('shows too much at a shop that counts boxes, so the shelf looks full when it is not', () => {
    for (const { shop, kind } of everyShop) if (kind === 'wrong') for (const line of shop.slip) expect(write(line, shop, NORAS)!).toBeGreaterThan(inStore(line, shop));
  });
  it('makes a shop ask about every line that has no size', () => {
    for (const { shop, kind } of everyShop) expect(unknownLines(shop, NORAS)).toBe(kind === 'asks' ? LINES : 0);
    expect(LINES).toBeGreaterThan(0);
  });
});

describe('The weeks', () => {
  const sample = beginnings.filter((_, i) => i % 5 === 0).flatMap((beginning) => nextsOf(beginning).map((next) => ({ ...beginning, next })));
  const some = <T,>(list: readonly T[], step: number) => list.filter((_, i) => i % step === 0);

  it('have thirty hours each, and every hour is somewhere', () => {
    for (const quarter of sample) for (const early of some(everyEarly(quarter), 5)) for (const late of some(everyLate(quarter.next, early), 7)) {
      const result = playQuarter(quarter, early, late);
      expect(result.weeks).toHaveLength(WEEKS);
      for (const week of result.weeks) {
        expect(PARTS.reduce((sum, part) => sum + week[part], 0)).toBeCloseTo(HOURS);
        for (const part of PARTS) expect(week[part]).toBeGreaterThanOrEqual(0);
        expect(week.sam).toBeLessThanOrEqual(SHIFT);
      }
      expect(PARTS.reduce((sum, part) => sum + hoursOf(result)[part], 0)).toBeCloseTo(HOURS * WEEKS);
    }
  });
  it('do not know before week 8 who comes, nor what will be chosen then', () => {
    for (const quarter of sample) for (const early of everyEarly(quarter)) {
      const alone = playQuarter({ ...quarter, next: NOBODY }, early, NOTHING_LATER);
      for (const late of some(everyLate(quarter.next, early), 11)) expect(playQuarter(quarter, early, late).weeks.slice(0, at.news - 1)).toEqual(alone.weeks.slice(0, at.news - 1));
    }
  });
  it('end the agreement when a question from the week before is still open, and only then', () => {
    let broken = 0;
    for (const quarter of sample) for (const early of some(everyEarly(quarter), 3)) for (const late of some(everyLate(quarter.next, early), 5)) {
      const { weeks, ended, running } = playQuarter(quarter, early, late);
      const waited = weeks.find(({ week, oldest }) => oldest !== undefined && oldest < week);
      expect(ended).toBe(waited?.week);
      if (ended === undefined) continue;
      broken += 1;
      expect(total(running)).toBe(0);
      // Nobody is surprised: the week before says that something stays open.
      expect(weeks[ended - 2]!.left).toBeGreaterThan(0);
    }
    expect(broken).toBeGreaterThan(0);
  });
  it('go on after June with the same rules, week by week', () => {
    let broken = 0;
    for (const quarter of sample) for (const early of some(everyEarly(quarter), 3)) for (const late of some(everyLate(quarter.next, early), 3)) {
      const { taken, holds, ended, later } = playQuarter(quarter, early, late);
      // A week that is too full from the start cannot last. One that fits can still break on a new slip.
      if (taken > HOURS) expect(holds).toBe(false);
      if (ended !== undefined) { expect(holds).toBe(false); expect(later).toBeCloseTo(0); }
      if (!holds) broken += 1;
    }
    expect(broken).toBeGreaterThan(0);
  });
  it('count every question and every dollar in the same way, before and after June', () => {
    let [unfinished, carried] = [0, 0];
    for (const quarter of sample) for (const early of some(everyEarly(quarter), 3)) for (const late of some(everyLate(quarter.next, early), 3)) {
      // Shops that ask about sizes bring more questions, so they are left out of this sum.
      if (early.take.includes('asks') || late.take.includes('asks')) continue;
      const { weeks, after } = playQuarter(quarter, early, late);
      const all = [...weeks, ...after];
      const ended = all.find(({ week, oldest }) => oldest !== undefined && oldest < week)?.week ?? Infinity;
      all.forEach((week, i) => {
        if (week.week > ended) return expect([week.shops, week.paid]).toEqual([0, 0]);
        const before = all[i - 1];
        const asked = ((before?.shops ?? 0) * quarter.questions * MINUTES) / 60;
        expect(week.questions + week.sam + week.left).toBeCloseTo((before?.left ?? 0) + asked);
        expect(PARTS.reduce((sum, part) => sum + week[part], 0)).toBeCloseTo(HOURS);
        // A shop pays from the week after its start, and not while the reader waits for its repair.
        expect(week.paid).toBe(week.unrepaired || week.week === ended ? 0 : (before?.shops ?? 0) * FEE);
        if (week.unrepaired) unfinished += 1;
        if (before?.left && week.week === WEEKS + 1) carried += 1;
      });
    }
    // Both really happen: a repair that takes more than a week, and questions that cross into July.
    expect(unfinished).toBeGreaterThan(0);
    expect(carried).toBeGreaterThan(0);
  });
  it('last only when nothing is open at the end, also no shop that was promised a start', () => {
    let waiting = 0;
    for (const quarter of sample) for (const early of some(everyEarly(quarter), 3)) for (const late of some(everyLate(quarter.next, early), 3)) {
      const { weeks, after, holds, owed, running, waiting: inLine, ended } = playQuarter(quarter, early, late);
      const [june, end] = [weeks.at(-1)!, after.at(-1)!];
      if (ended === undefined) expect(owed).toBeCloseTo(june.left + june.unrepaired);
      if (inLine) waiting += 1;
      if (holds) expect([end.left, end.unrepaired, end.shops]).toEqual([0, 0, total(running) + inLine]);
    }
    expect(waiting).toBeGreaterThan(0);
  });
  it('bring nothing extra to somebody who does nothing new', () => {
    for (const quarter of sample) {
      const { money, later, worth } = playQuarter(quarter, NOTHING, NOTHING_LATER);
      // New slips still have to be looked at for the readers that run already.
      expect(Math.abs(later)).toBeLessThan(1);
      expect(Math.abs(money)).toBeLessThan(1);
      expect(Math.abs(worth)).toBeLessThan(1);
    }
  });
});

describe('What is built', () => {
  const quarter = { ...beginnings.find(({ first, questions, newSlips }) => first.wrong === 4 && questions === 1 && newSlips.length === 3)!, next: NOBODY };
  const take: readonly Kind[] = ['right', 'wrong', 'asks'];

  it('as a setting starts a shop in one hour instead of six', () => {
    const [byHand, set] = [false, true].map((setting) => playQuarter(quarter, { setting, tests: false, take }, NOTHING_LATER));
    expect(byHand!.byHand).toBe(4);
    expect(set!.byHand).toBe(0);
    expect(hoursOf(byHand!).each - hoursOf(set!).each).toBeCloseTo(4 * (costs.hand - costs.start));
    expect(hoursOf(set!).once).toBe(costs.setting);
    // The four that were changed by hand are also repaired one by one.
    expect(hoursOf(byHand!).repairs).toBeGreaterThan(hoursOf(set!).repairs);
  });
  it('as tests finds what broke, and leaves the repair to the player', () => {
    const [without, tested] = [false, true].map((tests) => playQuarter(quarter, { setting: false, tests, take }, NOTHING_LATER));
    expect(hoursOf(tested!).repairs).toBeLessThan(hoursOf(without!).repairs);
    expect(hoursOf(tested!).repairs).toBeGreaterThanOrEqual(quarter.newSlips.length * costs.repair * (1 + tested!.byHand));
  });
  it('as a table ends the questions about sizes, and has to be asked for again after new slips', () => {
    const [without, table] = [false, true].map((has) => playQuarter({ ...quarter, newSlips: [12] }, { ...NOTHING, take: ['asks'] }, { ...NOTHING_LATER, table: has }));
    expect(hoursOf(table!).questions).toBeLessThan(hoursOf(without!).questions);
    expect(hoursOf(table!).repairs - hoursOf(without!).repairs).toBeCloseTo(costs.askAgain);
  });
  it('as instructions lets Sam answer without the player', () => {
    const [alone, guide] = (['alone', 'guide'] as const).map((sam) => playQuarter(quarter, { ...NOTHING, take }, { ...NOTHING_LATER, sam }));
    expect(alone!.alone).toBe(false);
    expect(guide!.alone).toBe(true);
    expect(hoursOf(guide!).questions).toBeLessThan(hoursOf(alone!).questions);
    // Sam is paid also when there is nothing to answer, and instructions that nobody used prove nothing.
    const idle = playQuarter(quarter, NOTHING, { ...NOTHING_LATER, sam: 'guide' });
    expect(idle.alone).toBe(false);
    expect(idle.later).toBeCloseTo(-SHIFT_PAY * WEEKS);
  });
});

describe('Every quarter', () => {
  it('has no habit that is best in more than half of the beginnings', () => {
    const best = Object.fromEntries(names.map((name, h) => [name, found.filter(({ habit, worth }) => habit[h]! > worth - 0.01).length]));
    for (const name of names) expect([name, best[name]! <= beginnings.length / 2]).toEqual([name, true]);
  });
  it('never makes the two extremes a good way to play', () => {
    const [worth, nothing, everything] = [found.reduce((sum, one) => sum + one.worth, 0), ...['build nothing', 'build everything'].map((name) => found.reduce((sum, { habit }) => sum + habit[names.indexOf(name)]!, 0))];
    expect(nothing! / worth!).toBeLessThan(0.75);
    expect(everything! / worth!).toBeLessThan(0.75);
  });
  it('uses every tool in some best plan, and none in all of them', () => {
    const plans = found.flatMap(({ early, late }) => late.map((one) => ({ setting: early.setting || one.setting, tests: early.tests || one.tests, table: one.table, sam: one.sam === 'guide' })));
    for (const tool of ['setting', 'tests', 'table', 'sam'] as const) {
      const used = plans.filter((plan) => plan[tool]).length;
      expect([tool, used > plans.length / 10, used < plans.length * 0.75]).toEqual([tool, true, true]);
    }
  });
  it('can be played without knowing who comes: it costs less than a tenth', () => {
    const [worth, known] = [0, 0].map((_, k) => found.reduce((sum, one) => sum + (k ? one.known.reduce((x, { worth: top }, i) => x + (top * chances[one.beginning.mood][i]!) / 20, 0) : one.worth), 0));
    expect(worth! / known!).toBeGreaterThan(0.9);
  });
  it('asks for a new decision in week 8, in most beginnings', () => {
    const changed = found.filter(({ late }) => new Set(late.map(({ setting, tests, table, sam }) => nameOf({ setting, tests, table, sam, take: [] } as Late))).size > 1);
    expect(changed.length).toBeGreaterThan(beginnings.length / 2);
  });
  it('is never best without anything built, when twenty shops or more run', () => {
    let many = 0;
    for (const { beginning, early, late } of found) nextsOf(beginning).forEach((next, i) => {
      const plan = late[i]!;
      if (total(playQuarter({ ...beginning, next }, early, plan).running) < 20) return;
      many += 1;
      expect(early.setting || early.tests || plan.setting || plan.tests || plan.table || plan.sam === 'guide').toBe(true);
    });
    expect(many).toBeGreaterThan(0);
  });
  it('always has a pile that is worth starting, and often one that is not', () => {
    const left = found.filter(({ beginning, early }) => !all(early.take, beginning.first)).length;
    for (const { early } of found) expect(early.take.length).toBeGreaterThan(0);
    expect(left).toBeGreaterThan(beginnings.length / 3);
  });
  it('has many different good first plans', () => {
    expect(new Set(found.map(({ early }) => nameOf(early))).size).toBeGreaterThan(6);
  });
});

describe('The first two quarters', () => {
  const [many, none] = [quarterOf(0), quarterOf(1)];
  const bestAfter = (quarter: typeof many, early: Early) => everyLate(quarter.next, early).map((late) => ({ late, worth: playQuarter(quarter, early, late).worth })).sort((a, b) => b.worth - a.worth)[0]!;

  it('begin in the same way, and only the news of week 8 tells them apart', () => {
    expect({ ...many, next: NOBODY }).toEqual({ ...none, next: NOBODY });
    expect(total(many.next)).toBe(18);
    expect(total(none.next)).toBe(0);
  });
  it('want different second plans, and both can still be changed for the better', () => {
    for (const early of everyEarly(many).filter(({ take }) => take.includes('right') && take.includes('wrong'))) {
      const [a, b] = [bestAfter(many, early), bestAfter(none, early)];
      const tools = ({ setting, tests, table, sam }: Late) => [setting, tests, table, sam].join();
      expect(tools(a.late)).not.toBe(tools(b.late));
      expect(a.worth).toBeGreaterThan(playQuarter(many, early, NOTHING_LATER).worth);
    }
    // Also when nobody else comes, week 8 can repair what week 3 has left.
    const better = everyEarly(none).filter((early) => bestAfter(none, early).worth > playQuarter(none, early, NOTHING_LATER).worth + 1);
    expect(better.length).toBeGreaterThan(everyEarly(none).length / 4);
  });
});

describe('The runs', () => {
  it('are always the same for the same run, and tell the truth about the letter', () => {
    const later = Array.from({ length: 1440 }, (_, i) => quarterOf(i + 2));
    expect(quarterOf(17)).toEqual(quarterOf(17));
    const nobody = (mood: Beginning['mood']) => { const list = later.filter((one) => one.mood === mood); return list.filter(({ next }) => total(next) === 0).length / list.length; };
    expect(nobody('quiet')).toBeCloseTo(0.7, 1);
    expect(nobody('eager')).toBeCloseTo(0.15, 1);
  });
  it('do not repeat soon', () => {
    expect(new Set(runs.slice(0, 20).map((run) => JSON.stringify(quarterOf(run)))).size).toBeGreaterThan(17);
  });
});

describe('A visit', () => {
  const early: Early = { setting: true, tests: false, take: ['right', 'wrong'] };
  const late: Late = { ...NOTHING_LATER, table: true, sam: 'guide', take: ['right', 'wrong'] };
  const open = (kind: Kind): Step => ({ do: 'open', kind });
  const first: readonly Step[] = [{ do: 'try' }, open('right'), open('wrong'), { do: 'early', plan: early }];
  const whole: readonly Step[] = [...first, { do: 'try' }, open('right'), open('wrong'), { do: 'late', plan: late }];

  it('starts only shops of which a slip was opened', () => {
    expect(canDo(startVisit(0), open('right'))).toBe(false);
    expect(canDo(play(0, first.slice(0, 2)), { do: 'early', plan: early })).toBe(false);
    expect(play(0, first).early).toEqual(early);
    expect(canDo(play(0, first), { do: 'late', plan: late })).toBe(false);
  });
  it('can say no to everybody, but only after the reader ran', () => {
    expect(canDo(startVisit(0), { do: 'early', plan: NOTHING })).toBe(false);
    expect(play(0, [{ do: 'try' }, { do: 'early', plan: NOTHING }, { do: 'late', plan: NOTHING_LATER }]).late).toEqual(NOTHING_LATER);
    // Nobody new: there is nothing to try in week 8.
    expect(canDo(play(1, first), { do: 'try' })).toBe(false);
    expect(play(1, [...first, { do: 'late', plan: NOTHING_LATER }]).late).toEqual(NOTHING_LATER);
  });
  it('does not build anything twice, nor decide twice', () => {
    const before = play(0, whole.slice(0, -1));
    expect(canDo(before, { do: 'late', plan: { ...late, setting: true } })).toBe(false);
    const visit = play(0, whole);
    expect(visit.late).toEqual(late);
    for (const step of whole) expect(apply(visit, step)).toBe(visit);
  });
  it('shows the weeks without the news in week 3, and with them in week 8', () => {
    expect(forecast(play(0, [{ do: 'try' }]), early)).toEqual(forecast(play(1, [{ do: 'try' }]), early));
    const visit = play(0, whole.slice(0, -1));
    expect(forecast(visit, late)).toEqual(resultOf(play(0, whole)));
  });
  it('signs one offer once, in a size that was offered', () => {
    const visit = play(0, whole);
    expect(sizesOf(startVisit(0), 'client')).toEqual([]);
    expect(canDo(visit, { do: 'sign', signed: { offer: 'shops', size: 99 } })).toBe(false);
    const signed = apply(visit, { do: 'sign', signed: { offer: 'client', size: 6 } });
    expect(signed.signed).toEqual({ offer: 'client', size: 6 });
    expect(canDo(signed, { do: 'sign', signed: { offer: 'client', size: 12 } })).toBe(false);
  });
});

describe('The offers in June', () => {
  const visits = beginnings.flatMap((_, i) => {
    const run = i + 2;
    const quarter = quarterOf(run);
    const opened: Step[] = [{ do: 'try' }, ...KINDS.map((kind): Step => ({ do: 'open', kind }))];
    return everyEarly(quarter).filter((_, k) => k % 9 === 4).flatMap((early) => everyLate(quarter.next, early).filter((_, k) => k % 17 === 5).map((late) =>
      play(run, [...opened, { do: 'early', plan: early }, ...opened, { do: 'late', plan: late }])));
  });

  it('can both be signed honestly, whole, in some quarters', () => {
    const whole = (offer: 'client' | 'shops') => visits.filter((visit) => { const after = afterSigning(visit, { offer, size: 12 }); return after?.holds && after.weeks; }).length;
    expect(whole('client')).toBeGreaterThan(0);
    expect(whole('shops')).toBeGreaterThan(0);
    expect(whole('client')).toBeLessThan(visits.length);
    expect(whole('shops')).toBeLessThan(visits.length);
  });
  it('can be answered with a smaller one that fits', () => {
    let smaller = 0;
    for (const visit of visits) {
      const [, less] = sizesOf(visit, 'shops');
      if (less === undefined) continue;
      smaller += 1;
      expect(afterSigning(visit, { offer: 'shops', size: less })!.holds).toBe(true);
      const next = afterSigning(visit, { offer: 'shops', size: less + 1 })!;
      expect(next.holds && next.weeks !== undefined).toBe(false);
    }
    expect(smaller).toBeGreaterThan(0);
  });
  it('can also be left alone, and then nothing is promised', () => {
    let quiet = 0;
    for (const visit of visits) {
      expect(sizesOf(visit, 'none')).toEqual([0]);
      const after = afterSigning(visit, { offer: 'none', size: 0 })!;
      expect(after.first).toBe(0);
      // Nobody can last with more work who does not last with less.
      if (after.holds) quiet += 1;
      else expect(afterSigning(visit, { offer: 'client', size: 12 })!.holds).toBe(false);
    }
    expect(quiet).toBeGreaterThan(0);
  });
  it('comes after tools that were ready in the week the calendar says', () => {
    let ready = 0;
    for (const visit of visits) {
      const { readyIn } = resultOf(visit)!;
      for (const tool of ['setting', 'tests', 'table'] as const) {
        const chosen = tool === 'table' ? visit.late!.table : visit.early![tool] || visit.late![tool];
        const week = readyIn[tool];
        if (!chosen) expect(week).toBeUndefined();
        if (week === undefined) continue;
        ready += 1;
        expect(week).toBeGreaterThanOrEqual(tool !== 'table' && visit.early![tool] ? at.letter : at.news);
      }
    }
    expect(ready).toBeGreaterThan(0);
  });
  it('of more shops goes to nobody who runs none', () => {
    for (const visit of visits) if (total(resultOf(visit)!.running) === 0) expect(sizesOf(visit, 'shops')).toEqual([]);
  });
});

describe('the hints', () => {
  const { look, ask, not } = hints.rollout;
  const opened: Step[] = [{ do: 'try' }, ...KINDS.map((kind): Step => ({ do: 'open', kind }))];
  const inWeekThree = (run: number, early: Early) => rolloutIdeas(play(run, opened), { ...NOTHING_LATER, ...early });
  const inWeekEight = (run: number, early: Early, late: Late) => rolloutIdeas(play(run, [...opened, { do: 'early', plan: early }, ...opened]), late);
  /** Every beginning that the deck holds, with each of its three continuations. */
  const dealt = [...new Map(Array.from({ length: 1440 }, (_, run) => [JSON.stringify(quarterOf(run)), run])).values()];

  it('rule out only what no best plan does, whatever was decided first', () => {
    expect(Object.keys(ideas.rollout!)).toEqual(Object.keys(not));
    expect(dealt.length).toBeGreaterThan(200);
    const seen = new Set<string>();
    let known = 0;
    for (const [i, run] of dealt.entries()) {
      const quarter = quarterOf(run);
      const story = found.find(({ beginning }) => JSON.stringify({ ...beginning, next: quarter.next }) === JSON.stringify({ ...quarter, next: quarter.next }));
      if (story) known += 1;
      if (story) for (const early of [story.early, ...story.known.map((one) => one.early)]) expect(inWeekThree(run, early)).toEqual([]);
      const earlies = everyEarly(quarter);
      earlies.forEach((early) => inWeekThree(run, early).forEach((idea) => seen.add(idea)));
      // One first plan for each quarter, another one every time, and then the best that can still be done.
      const early = earlies[(i * 7) % earlies.length]!;
      let best = { worth: -Infinity, ideas: [] as readonly string[] };
      for (const late of everyLate(quarter.next, early)) {
        const tried = inWeekEight(run, early, late);
        tried.forEach((idea) => seen.add(idea));
        const { worth } = playQuarter(quarter, early, late);
        if (worth > best.worth) best = { worth, ideas: tried };
      }
      expect(best.ideas).toEqual([]);
    }
    expect(known).toBeGreaterThan(200);
    expect([...seen].toSorted()).toEqual(Object.keys(not).toSorted());
  });
  it('fall back on an idea that is wrong in every quarter', () => {
    expect(Object.keys(not)[0]).toBe('idle');
    expect(inWeekThree(0, { setting: true, tests: false, take: ['right'] })).toEqual(['idle']);
  });
  it('see no idea before the slips were read', () => {
    expect(rolloutIdeas(startVisit(0), NOTHING_LATER)).toEqual([]);
    expect(rolloutIdeas(play(0, opened.slice(0, 2)), NOTHING_LATER)).toEqual([]);
    expect(rolloutIdeas(play(0, opened), NOTHING_LATER)).toEqual(['nobody']);
  });
  it('never name a tool or a pile that some best plan needs', () => {
    const names = [...Object.values(shopNames).flatMap((wave) => Object.values(wave).map(({ shop }) => shop)), toolTexts.tests.name, toolTexts.table.name, toolTexts.guide.name];
    for (const text of [look, ask, ...Object.values(not), ...Object.values(ideas.rollout!)]) {
      expect(text).not.toMatch(/\bsettings?\b|\btests?\b|\btables?\b|\binstructions?\b|by hand|\d/i);
      for (const name of names) expect(text).not.toContain(name);
    }
  });
});
