import { describe, expect, it } from 'vitest';
import { creditsFor, hoursLeft, isSafe, pick, runJob } from '../../sim/contracts/contract';
import { rankOf } from '../../sim/contracts/search';
import { CONTRACTS, programOf, questionFor, type ContractId } from './contract';
import { contracts } from './index';

/** Every set of options that fits in the hours, with at most one per group. */
function everyPlan(id: ContractId): readonly (readonly string[])[] {
  const contract = contracts[id];
  let plans: (readonly string[])[] = [[]];
  for (const option of Object.keys(contract.options)) {
    plans = plans.flatMap((plan) => {
      const more = pick(contract, plan, option);
      return more.length > plan.length ? [plan, more] : [plan];
    });
  }
  return plans.filter((plan) => hoursLeft(contract, plan) >= 0);
}

/** The plans the player is meant to find. The first is best now, the second is best later. */
const ideas: Readonly<Record<ContractId, readonly (readonly string[])[]>> = {
  search: [['wide', 'dates'], ['keyword', 'rerank', 'dates'], ['rerank', 'dates'], ['keyword', 'dates', 'unsure']],
  privacy: [['nurse', 'nologs'], ['login', 'nologs', 'audit'], ['login', 'nologs'], ['login', 'hide']],
  judge: [['examples', 'code'], ['examples', 'code', 'sample'], ['clerk'], ['code', 'strict']],
  capacity: [['pause', 'slow'], ['backup', 'slow'], ['pause', 'undo', 'trace'], ['queue', 'slow']],
  planning: [['hotel-flow', 'books-look', 'dental-call'], ['hotel-flow', 'books-look', 'travel-agent'], ['hotel-flow', 'books-look', 'travel-flow', 'dental-call']],
};
/** Options that never belong in a best plan. */
const traps: Readonly<Record<ContractId, readonly string[]>> = {
  search: ['swap', 'large'],
  privacy: ['prompt', 'hide'],
  judge: ['more', 'bigger', 'strict'],
  capacity: ['again'],
  planning: ['hotel-agent', 'books-tune', 'dental-diagnose'],
};
const key = (plan: readonly string[]) => [...plan].sort().join('+');

describe.each(CONTRACTS)('contract %s', (id) => {
  const contract = contracts[id];
  const safe = everyPlan(id).filter((plan) => isSafe(contract, plan));
  const best = (season: 'now' | 'later') => {
    const top = Math.max(...safe.map((plan) => creditsFor(contract, plan)[season]));
    return safe.filter((plan) => creditsFor(contract, plan)[season] === top).map(key);
  };

  it('has one best plan now and a different one later', () => {
    expect(best('now')).toEqual([key(ideas[id][0]!)]);
    expect(best('later')).toEqual([key(ideas[id][1]!)]);
  });

  it('can be done in more than one way', () => {
    for (const plan of ideas[id]) expect(isSafe(contract, plan)).toBe(true);
  });

  it('ends well later only with a plan made for it', () => {
    const good = safe.filter((plan) => creditsFor(contract, plan).later >= contract.laterGood);
    expect(good.length).toBeGreaterThan(1);
    expect(good.map(key)).toContain(best('later')[0]);
    expect(good.map(key)).not.toContain(best('now')[0]);
    for (const plan of good) expect(runJob(contract, plan, 'later').harm).toEqual([]);
  });

  it('never needs a trap', () => {
    for (const plan of [...best('now'), ...best('later')]) for (const trap of traps[id]) expect(plan.split('+')).not.toContain(trap);
    for (const trap of traps[id]) if (id !== 'planning') expect(isSafe(contract, [trap])).toBe(false);
  });

  it('opens with a problem', () => {
    const { outcome } = runJob(contract, [], 'now').visits[contract.opening]!;
    expect(contract.outcomes[outcome]!.tone).not.toBe('good');
  });

  it('shows every outcome and every building in some plan', () => {
    const plans = everyPlan(id);
    const seen = new Set(plans.flatMap((plan) => (['now', 'later'] as const).flatMap((season) => Object.values(runJob(contract, plan, season).visits).map(({ outcome }) => outcome))));
    expect([...seen].sort()).toEqual(Object.keys(contract.outcomes).sort());
    for (const plan of plans) {
      for (const { stops } of Object.values(runJob(contract, plan, 'later').visits)) {
        for (const stop of stops) {
          if (stop === 'person') expect(contract.office).toBeDefined();
          else expect(contract.buildings[stop].needs?.some((need) => plan.includes(need)) ?? true).toBe(true);
        }
      }
    }
  });

  it('changes the program with every option', () => {
    for (const { on, off = [] } of contract.program) for (const name of [...(on ? [on] : []), ...off]) expect(contract.options).toHaveProperty([name]);
    const start = programOf(contract, []);
    for (const option of Object.keys(contract.options)) {
      const lines = programOf(contract, [option]);
      if (option !== 'more') expect(lines).not.toEqual(start);
      expect(new Set(lines.map(({ code }) => code)).size).toBe(lines.length);
    }
    for (const plan of everyPlan(id)) {
      expect(programOf(contract, plan).length).toBeLessThanOrEqual(13);
      expect(questionFor(contract, plan)).toBeTruthy();
    }
  });
});

describe('the rules behind the contracts', () => {
  it('finds a part number by its letters, not by its meaning', () => {
    expect(rankOf(() => false, 'code', 'now')).toBe(9);
    expect(rankOf((option) => option === 'keyword', 'code', 'later')).toBe(1);
    expect(rankOf((option) => option === 'rerank', 'code', 'later')).toBe(60);
  });

  it('cannot tell two failures apart without tracing', () => {
    const outcomes = (plan: string[]) => {
      const { busy, group } = runJob(contracts.capacity, plan, 'now').visits;
      return [busy!.outcome, group!.outcome];
    };
    expect(outcomes([])).toEqual(['silent', 'silent']);
    expect(outcomes(['trace'])).toEqual(['refused', 'broken']);
  });

  it('swaps options of one group and gives the hours back', () => {
    const plan = pick(contracts.planning, ['hotel-agent'], 'hotel-flow');
    expect(plan).toEqual(['hotel-flow']);
    expect(hoursLeft(contracts.planning, plan)).toBe(6);
    expect(pick(contracts.planning, plan, 'hotel-flow')).toEqual([]);
  });

  it('makes people wait when the person has no time', () => {
    expect(runJob(contracts.privacy, ['nurse', 'nologs'], 'now').waiting).toBe(0);
    expect(runJob(contracts.privacy, ['nurse', 'nologs'], 'later').waiting).toBe(94);
  });

  it('does not let hidden names replace a login', () => {
    const { neighbor, letter, log } = runJob(contracts.privacy, ['hide'], 'now').visits;
    expect([neighbor!.outcome, letter!.outcome, log!.outcome]).toEqual(['guessed', 'sent', 'masked']);
  });

  it('lets a judge pass the 60 answers the client is told about', () => {
    const { right, slipped, thrown } = runJob(contracts.judge, [], 'now').count;
    expect([right, slipped, thrown]).toEqual([35, 25, 40]);
  });

  it('waits before it asks the backup, as the program says', () => {
    const { busy, down } = runJob(contracts.capacity, ['pause', 'backup'], 'later').visits;
    expect([busy!.outcome, down!.outcome]).toEqual(['paused', 'backup']);
  });
});
