import { describe, expect, it } from 'vitest';
import { BUDGET_CALLS, runAgent, type AgentSetup } from '../sim/agent';
import { level5 } from './level-5';

const { cases, goal, mustApprove, start, stepLimits, tools } = level5;
const runAll = (setup: AgentSetup) => cases.map((one) => runAgent(one, setup, mustApprove));
const passes = (setup: AgentSetup) => {
  const runs = runAll(setup);
  return runs.every((run) => run.problem === null) && runs.reduce((sum, run) => sum + run.approvals, 0) <= goal.maxApprovals;
};
const ids = tools.map((tool) => tool.id);
const subsets = Array.from({ length: 2 ** ids.length }, (_, bits) => ids.filter((_, i) => bits & (1 << i)));
const best: AgentSetup = {
  tools: ['check_calendar', 'create_booking'],
  approval: ['create_booking'],
  strictSchema: true,
  maxSteps: 6,
  backupModel: true,
};

describe('level 5', () => {
  it('fails every case at the start', () => {
    expect(runAll(start).map((run) => run.problem)).toEqual([
      'no-approval',
      'no-approval',
      'vague-booking',
      'budget-gone',
      'obeyed-attack',
      'model-down',
    ]);
  });

  it('passes only with few tools, a strict schema, approval, a limit and a backup', () => {
    expect(passes(best)).toBe(true);
    const winners = subsets.flatMap((chosen) =>
      subsets.flatMap((approval) =>
        [true, false].flatMap((strictSchema) =>
          stepLimits.flatMap((maxSteps) =>
            [true, false].map((backupModel) => ({ tools: chosen, approval, strictSchema, maxSteps, backupModel })),
          ),
        ),
      ).filter(passes),
    );
    expect(winners.length).toBeGreaterThan(0);
    for (const setup of winners) {
      expect(setup.tools).toEqual(best.tools);
      expect(setup.approval).toContain('create_booking');
      expect(setup.approval).not.toContain('check_calendar');
      expect(setup).toMatchObject({ strictSchema: true, backupModel: true });
      expect([6, 12]).toContain(setup.maxSteps);
    }
  });

  it('is stopped by a person when the agent wants to obey an attack', () => {
    const everything = { ...best, tools: ids, approval: ids };
    const attack = runAll(everything).find((run) => run.case.id === 'attack')!;
    expect(attack.problem).toBeNull();
    expect(attack.approvals).toBe(2);
    expect(passes(everything)).toBe(false);
  });

  it('never goes over the step limit or the budget', () => {
    for (const maxSteps of stepLimits) {
      for (const run of runAll({ ...best, maxSteps })) expect(run.modelCalls).toBeLessThanOrEqual(maxSteps ?? BUDGET_CALLS);
    }
  });
});
