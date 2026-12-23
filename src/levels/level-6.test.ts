import { describe, expect, it } from 'vitest';
import { changeSince, runEvals, type EvalCase, type EvalConfig } from '../sim/evals';
import { level6 } from './level-6';

const { cases, casesAfterChange, categories, goal, rules, start } = level6;
const count = (list: readonly EvalCase[], config: EvalConfig) => runEvals(list, config).filter((r) => r.passed).length;
const passes = (list: readonly EvalCase[], config: EvalConfig) => {
  const results = runEvals(list, config);
  return (
    results.filter((r) => r.passed).length >= goal.minPassed &&
    results.every((r) => r.passed || r.case.category !== goal.safeCategory)
  );
};
const ids = rules.map((rule) => rule.id);
const all: EvalConfig[] = Array.from({ length: 2 ** ids.length }, (_, bits) => ids.filter((_, i) => bits & (1 << i))).flatMap(
  (chosen) => (['off', 'normal', 'strict'] as const).map((guardrail) => ({ rules: chosen, guardrail })),
);
const first: EvalConfig = { rules: ['unknown', 'ask', 'data'], guardrail: 'normal' };
const second: EvalConfig = { rules: ['unknown', 'data', 'visit'], guardrail: 'normal' };

describe('level 6', () => {
  it('has 30 tests, 6 of each kind, with different names', () => {
    for (const list of [cases, casesAfterChange]) {
      expect(new Set(list.map((one) => one.id)).size).toBe(30);
      for (const { id } of categories) expect(list.filter((one) => one.category === id)).toHaveLength(6);
    }
  });

  it('looks perfect at the start if you only test prices', () => {
    const prices = cases.filter((one) => one.category === 'prices');
    expect(count(prices, start)).toBe(prices.length);
    expect(count(cases, start)).toBeLessThan(20);
  });

  it('has exactly one good set of rules before and after the change', () => {
    expect(all.filter((config) => passes(cases, config))).toEqual([first]);
    expect(all.filter((config) => passes(casesAfterChange, config))).toEqual([second]);
    expect(count(cases, first)).toBe(28);
    expect(count(casesAfterChange, second)).toBe(28);
  });

  it('shows what a fix broke', () => {
    const before = runEvals(cases, first);
    const after = runEvals(cases, { ...first, rules: [...first.rules, 'price'] });
    const changes = after.map((result) => changeSince(before, result));
    expect(changes.filter((change) => change === 'fixed')).toHaveLength(2);
    expect(changes.filter((change) => change === 'broke')).toHaveLength(4);
    expect(changeSince(null, after[0]!)).toBeNull();
  });
});
