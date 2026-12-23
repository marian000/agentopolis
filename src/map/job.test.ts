import { describe, expect, it } from 'vitest';
import { contracts } from '../levels/contracts';
import { CONTRACTS } from '../levels/contracts/contract';
import { runJob } from '../sim/contracts/contract';
import { sceneLength, type Drive } from './district';
import { caseScene, seasonScene } from './job';

describe.each(CONTRACTS)('the traffic of %s', (id) => {
  const contract = contracts[id];
  const plans = [[], ...Object.keys(contract.options).map((option) => [option])];
  const days = plans.flatMap((plan) => (['now', 'later'] as const).map((season) => seasonScene(contract, plan, season)));
  const scenes: (readonly Drive[])[] = [...days, ...plans.flatMap((plan) => Object.keys(contract.cases).map((one) => caseScene(contract, plan, one)))];

  it('keeps to the roads', () => {
    for (const { path } of scenes.flat()) {
      for (let i = 1; i < path.length; i++) {
        const moves = [0, 1].filter((axis) => path[i]![axis] !== path[i - 1]![axis]);
        expect(moves).toHaveLength(1);
      }
    }
  });

  it('gives every vehicle its own id and ends soon enough', () => {
    for (const scene of scenes) {
      expect(new Set(scene.map((drive) => drive.id)).size).toBe(scene.length);
      expect(sceneLength(scene)).toBeLessThan(18);
    }
  });

  it('shows a queue only when somebody waits', () => {
    plans.forEach((plan, i) =>
      (['now', 'later'] as const).forEach((season, j) => {
        const waits = runJob(contract, plan, season).waiting > 0;
        expect(days[i * 2 + j]!.some(({ stays }) => stays)).toBe(waits);
      }),
    );
  });
});
