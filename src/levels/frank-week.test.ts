import { describe, expect, it } from 'vitest';
import { billOf, creditsAfter, deskOf, hoursLeft, isSafe, releaseOf, snowMoney, type WeekPlan } from '../game/week';
import { answerQuestion, type ToolId } from '../sim/bill';
import { visitDesk, type RuleId } from '../sim/desk';
import { testNotices, type FixId, type TestId } from '../sim/release';
import { customers, DAYS, fixInfo, ruleInfo, toolInfo } from './frank-week';

const subsets = <T,>(all: readonly T[]): T[][] =>
  all.reduce<T[][]>((found, one) => [...found, ...found.map((set) => [...set, one])], [[]]);

const empty: WeekPlan = { rules: [], fix: null, test: 'new', replayed: false, tools: [] };
const rules = subsets(Object.keys(ruleInfo) as RuleId[]).map((one) => ({ ...empty, rules: one }));
const tools = subsets(Object.keys(toolInfo) as ToolId[]).map((one) => ({ ...empty, tools: one }));
const changes = (Object.keys(fixInfo) as FixId[]).flatMap((fix) =>
  (['new', 'old'] as TestId[]).flatMap((test) => [true, false].map((replayed) => ({ ...empty, fix, test, replayed }))),
);
const name = (list: readonly string[]) => [...list].sort().join('+');

describe('day 1, the spec', () => {
  it('starts with the accident Frank describes', () => {
    expect(visitDesk([], customers.emily)).toEqual({ result: 'lost', gone: [0, 1, 2] });
    expect(isSafe(empty, 1)).toBe(false);
  });

  it('reads out other people’s bookings when it asks without checking who they belong to', () => {
    expect(visitDesk(['ask'], customers.emily).result).toBe('leak');
    expect(visitDesk(['ask', 'own'], customers.mark)).toEqual({ result: 'right', gone: [1] });
  });

  it('has three ways to help everybody on the same day, and nothing works without one of them', () => {
    const perfect = rules.filter((plan) => {
      const { waiting, count } = deskOf(plan, 'week');
      return isSafe(plan, 1) && waiting === 0 && count.away === 0;
    });
    // Rules that change nothing for these customers may come along, but they cost an hour.
    const ideas: RuleId[][] = [['own', 'ask', 'fleet'], ['own', 'ask', 'frank'], ['number', 'frank']];
    for (const idea of ideas) expect(perfect.map((plan) => name(plan.rules))).toContain(name(idea));
    for (const plan of perfect) expect(ideas.some((idea) => idea.every((rule) => plan.rules.includes(rule)))).toBe(true);
  });

  it('is never safe to cancel every booking for a car, unless nobody without a number gets in', () => {
    const risky = rules.filter((plan) => plan.rules.includes('car') && !plan.rules.includes('number'));
    expect(risky.some((plan) => isSafe(plan, 1))).toBe(false);
  });
});

describe('day 2, the review', () => {
  it('shows that the new test misses two bookings for one slot', () => {
    expect(testNotices('old', 2)).toBe(true);
    expect(testNotices('new', 2)).toBe(false);
    expect(testNotices('old', 1)).toBe(false);
  });

  it('is safe only with a real fix and the old test', () => {
    const safe = changes.filter((plan) => isSafe(plan, 2));
    expect(new Set(safe.map((plan) => `${plan.fix} ${plan.test}`))).toEqual(new Set(['number old', 'look old']));
  });

  it('matches the table in the plan', () => {
    const result = (fix: FixId) => {
      const plan: WeekPlan = { ...empty, rules: ['own', 'ask', 'fleet'], fix, test: 'old', replayed: true };
      const quiet = creditsAfter(plan, [2]) - creditsAfter(plan, []);
      return [hoursLeft(plan, 2), quiet, quiet - 5 * releaseOf(plan, 'snow').checks];
    };
    expect(result('number')).toEqual([0, 0, 0]);
    expect(result('look')).toEqual([2, 150, -150]);
  });

  it('leaves cases waiting when the cancel desk already fills Frank’s day', () => {
    const plan: WeekPlan = { ...empty, rules: ['number', 'frank'], fix: 'look', test: 'old' };
    expect(releaseOf(plan, 'week').waiting).toBe(10);
    expect(releaseOf({ ...plan, rules: ['own', 'ask', 'fleet'] }, 'snow').waiting).toBe(0);
  });
});

describe('day 3, the bill', () => {
  it('has the prices from the plan', () => {
    const bill = (...list: ToolId[]) => billOf({ ...empty, tools: list }, 'week');
    expect(bill()).toMatchObject({ cost: 1000, right: 99 });
    expect(bill('cache')).toMatchObject({ cost: 240, old: 10, right: 89 });
    expect(bill('cache', 'fresh')).toMatchObject({ cost: 250, right: 99 });
    expect(bill('router')).toMatchObject({ cost: 280, right: 99 });
    expect(bill('cap')).toMatchObject({ cost: 300, unanswered: 70 });
    expect(bill('router', 'night')).toMatchObject({ cost: 140, right: 0, late: 100 });
  });

  it('is won by a cache that forgets in time, or by a router', () => {
    for (const plan of tools.filter((one) => isSafe(one, 3))) {
      const list = plan.tools;
      expect(list.includes('router') || (list.includes('cache') && list.includes('fresh'))).toBe(true);
      expect(list).not.toContain('night');
    }
    expect(tools.filter((one) => isSafe(one, 3)).length).toBeGreaterThanOrEqual(2);
  });

  it('gives single answers that add up to the bill', () => {
    const list: ToolId[] = ['cache', 'fresh'];
    const cost = (question: Parameters<typeof answerQuestion>[1]) => answerQuestion(list, question).cost;
    expect(4 * cost('first') + 75 * cost('again') + cost('noon') + 20 * cost('hard')).toBe(250);
    expect(answerQuestion(['cache'], 'noon')).toEqual({ from: 'cache', cost: 0, result: 'old' });
  });
});

describe('the whole week', () => {
  const weeks = rules
    .filter((one) => isSafe(one, 1))
    .flatMap((one) =>
      changes
        .filter((two) => isSafe(two, 2))
        .flatMap((two) =>
          tools.filter((three) => isSafe(three, 3)).map((three): WeekPlan => ({ ...two, rules: one.rules, tools: three.tools })),
        ),
    )
    .map((plan) => {
      const week = creditsAfter(plan, DAYS);
      return { plan, week, snow: week + snowMoney(plan) };
    });
  const best = (key: 'week' | 'snow') => weeks.reduce((top, one) => (one[key] > top[key] ? one : top));

  it('has no plan that wins both before and after the snow', () => {
    const [quick, steady] = [best('week'), best('snow')];
    expect(quick.week).toBeGreaterThan(steady.week);
    expect(steady.snow).toBeGreaterThan(quick.snow);
    expect(weeks.some((one) => one.week === quick.week && one.snow === steady.snow)).toBe(false);
  });

  it('rewards different ideas in the quiet week and in the snow', () => {
    expect(best('week')).toMatchObject({ week: 800, plan: { fix: 'look', tools: ['cache', 'fresh'] } });
    expect(best('snow')).toMatchObject({ snow: 640, plan: { fix: 'number', tools: ['router'] } });
    expect(name(best('snow').plan.rules)).toBe('ask+fleet+own');
  });
});
