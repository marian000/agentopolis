import { describe, expect, it } from 'vitest';
import {
  bankAfter, bankLater, canRun, emptyPlan, FIRM_CLIENTS, hoursUsed, kept, monthBill, MONTHS, MOVES, nextBill, TEAM_HOURS,
  type FirmClient, type FirmPlan, type Month, type MoveId,
} from '../sim/firm';
import { firmWarning, laterStory, monthStory } from './firm';

const subsets = <T,>(items: readonly T[]) => items.reduce<T[][]>((sets, item) => [...sets, ...sets.map((set) => [...set, item])], [[]]);
const at = <M extends Month>(ids: readonly FirmClient[], month: M) => Object.fromEntries(ids.map((id) => [id, month])) as Partial<Record<FirmClient, M>>;

/** Every plan that fits into the hours, also those that run out of money. */
function everyPlan(): FirmPlan[] {
  const plans: FirmPlan[] = [];
  for (const signed of subsets(FIRM_CLIENTS)) {
    if (!signed.length) continue;
    for (const first of subsets(signed)) for (const tests of subsets(signed)) {
      const one: FirmPlan = { ...emptyPlan, signed, improved: at(first, 1), tested: at(tests, 1) };
      if (hoursUsed(one, 1) > TEAM_HOURS) continue;
      for (const second of subsets(signed.filter((id) => !first.includes(id)))) for (const more of subsets(signed.filter((id) => !tests.includes(id)))) for (const job of [false, true]) {
        const two: FirmPlan = { ...one, improved: { ...one.improved, ...at(second, 2) }, tested: { ...one.tested, ...at(more, 2) }, job };
        if (hoursUsed(two, 2) > TEAM_HOURS) continue;
        for (const third of subsets(signed.filter((id) => !two.improved[id]))) {
          for (const moves of signed.reduce<Partial<Record<FirmClient, MoveId>>[]>((all, id) => all.flatMap((old) => MOVES.map((move) => ({ ...old, [id]: move }))), [{}])) {
            const three = { ...two, improved: { ...two.improved, ...at(third, 3) }, moves };
            if (hoursUsed(three, 3) <= TEAM_HOURS) plans.push(three);
          }
        }
      }
    }
  }
  return plans;
}

const plans = everyPlan();
const paid = plans.filter((plan) => MONTHS.every((month) => bankAfter(plan, month) >= 0));
const who = (plan: FirmPlan) => plan.signed.join('+');
const top = (list: readonly FirmPlan[], of: (plan: FirmPlan) => number) => list.reduce((best, plan) => (of(plan) > of(best) ? plan : best));

describe('three months of a firm', () => {
  it('tries thousands of plans', () => {
    expect(plans.length).toBeGreaterThan(5000);
    expect(paid.length).toBeGreaterThan(1000);
    expect(paid.length).toBeLessThan(plans.length / 2);
  });

  it('has a best plan now that is not the best later', () => {
    const now = Math.max(...paid.map((plan) => bankAfter(plan, 3)));
    const later = Math.max(...paid.map(bankLater));
    expect([now, later]).toEqual([450, 1040]);
    for (const plan of paid.filter((one) => bankAfter(one, 3) === now)) expect(bankLater(plan)).toBeLessThan(later * 0.6);
    for (const plan of paid.filter((one) => bankLater(one) === later)) expect(bankAfter(plan, 3)).toBeLessThan(now * 0.75);
  });

  it('has two good firms that work in different ways', () => {
    const small = top(paid.filter((plan) => who(plan) === 'hotel+books'), bankLater);
    const large = top(paid.filter((plan) => who(plan) === 'nora+hotel'), bankLater);
    expect(bankLater(small) - bankLater(large)).toBeLessThanOrEqual(50);
    // The large one makes everything cheaper. The small one leaves that out for the bookshop, and sells the hours.
    expect(Object.keys(large.improved).sort()).toEqual(['hotel', 'nora']);
    expect(large.job).toBe(false);
    expect(Object.keys(small.improved)).toEqual(['hotel']);
    expect(small.job).toBe(true);
  });

  it('lets people check where there are few questions, and not where there are many', () => {
    const withPeople = (id: FirmClient) => paid.filter((plan) => plan.moves[id] === 'people');
    expect(bankLater(top(withPeople('books'), bankLater))).toBe(1000);
    expect(bankLater(top(withPeople('nora'), bankLater))).toBeLessThan(500);
  });

  it('punishes signing everybody, but only later', () => {
    const three = paid.filter((plan) => plan.signed.length === 3);
    expect(bankAfter(top(three, (plan) => bankAfter(plan, 3)), 3)).toBe(450);
    expect(Math.max(...three.map(bankLater))).toBeLessThan(600);
    for (const plan of three.filter((one) => kept(one).length === 3)) expect(bankLater(plan)).toBeLessThan(200);
  });

  it('cannot be survived without making anything cheaper', () => {
    const lazy = paid.filter((plan) => Object.keys(plan.improved).length === 0);
    for (const plan of lazy) expect(bankLater(plan)).toBeLessThan(700);
    for (const plan of paid.filter((one) => one.signed.includes('nora') && !one.improved.nora)) expect(bankLater(plan)).toBeLessThan(500);
  });

  it('never leaves the player without a way on', () => {
    for (const plan of plans) if (bankAfter(plan, 1) >= 0 && bankAfter(plan, 2) >= 0) {
      const free = { ...plan, moves: Object.fromEntries(plan.signed.map((id) => [id, 'hope'])) } as FirmPlan;
      expect(canRun({ ...free, improved: Object.fromEntries(Object.entries(plan.improved).filter(([, month]) => month < 3)) }, 3)).toBe(true);
    }
  });

  it('never calls a month quiet when somebody gets wrong answers', () => {
    for (const plan of plans) if (monthBill(plan, 3).clients.some(({ wrong }) => wrong > 0)) expect(firmWarning(plan, 3).tone).not.toBe('plain');
  });

  it('has words for every month', () => {
    for (const plan of plans.filter((_, i) => i % 7 === 0)) {
      const texts = [...MONTHS.flatMap((month) => [firmWarning(plan, month), monthStory(plan, month)]), laterStory(plan, nextBill(plan))];
      for (const { title, text } of texts) expect(title + text).not.toMatch(/undefined|NaN|-\d/);
      for (const month of MONTHS) for (const { brings } of monthBill(plan, month).clients) expect(Number.isInteger(brings)).toBe(true);
    }
  });
});
