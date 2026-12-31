import { describe, expect, it } from 'vitest';
import { isClosest, lessonsOf, MOVED, promiseShort, travelerNames, TRIPS, WORSE } from '../levels/bluebird';
import { COUNT, endOf, firmOf, NONE, PAPER, PROMISES, RAY, RUNS, startWork, visible, withContract, type Step, type Work } from '../sim/bluebird';
import { another, doStep, firmIn, newSave, noDraft, startStep, stateOf, unpackSave, useBluebird, withRay, workOf, type Save } from './bluebird';

const held = { ...NONE, seat: true, told: true };
const steps: readonly Step[] = [{ do: 'look', fact: 'rooms' }, { do: 'hold', promises: held }, { do: 'pull', pull: { traveler: 0, trouble: 'none', minute: 20, guess: 'before' } }, { do: 'start', ray: [3], expect: { moved: 80, worse: 5 } }];
const save: Save = { ...newSave, steps };

describe('the save of Bluebird Travel', () => {
  it('goes on from its steps after a reload', () => {
    const loaded = unpackSave(JSON.stringify(save))!;
    expect(workOf(loaded)).toEqual(workOf(save));
    expect(workOf(loaded)).toMatchObject({ looked: ['rooms'], promises: held, end: { ray: [3], expect: { moved: 80, worse: 5 } } });
    expect([newSave, { ...newSave, draft: { ...noDraft, begun: true } }, { ...save, steps: steps.slice(0, 2) }, save].map(stateOf)).toEqual(['new', 'open', 'open', 'done']);
  });

  it('refuses what it cannot read, and cleans choices that do not exist', () => {
    const empty = { run: 0, steps: [] };
    for (const text of [null, '', '{', '[]', '{"run":1}', JSON.stringify({ ...empty, run: 'x' }), JSON.stringify({ ...empty, run: -1 }), JSON.stringify({ ...empty, steps: [null] })]) expect(unpackSave(text), `${text}`).toBeNull();
    expect(unpackSave(JSON.stringify({ ...empty, draft: { begun: 1, ray: [1, 1, 9, 'x', 2, 3], moved: 81, worse: 5 } }))!.draft).toEqual({ ...noDraft, ray: [1, 2], worse: 5 });
  });

  it('saves every step at once, keeps only the last of several promises, and begins again or somewhere else', () => {
    useBluebird.setState(newSave);
    for (const step of steps) expect(doStep(step), step.do).toBeNull();
    expect(doStep({ do: 'look', fact: 'no' })).toBe('over');
    another(true);
    expect(workOf(useBluebird.getState())).toEqual(startWork(firmIn(newSave)));
    for (const told of [true, false, true]) expect(doStep({ do: 'hold', promises: { ...NONE, seat: true, told } })).toBeNull();
    expect(useBluebird.getState().steps).toHaveLength(1);
    expect(workOf(useBluebird.getState()).promises.told).toBe(true);
    // Back to where it began, and the step before is not brought back by a reload.
    expect(doStep({ do: 'hold', promises: { ...NONE, seat: true } })).toBeNull();
    expect(workOf(useBluebird.getState()).promises).toEqual({ ...NONE, seat: true });
    another(false);
    expect(useBluebird.getState()).toMatchObject({ run: 1, steps: [], draft: noDraft });
    useBluebird.setState(newSave);
  });

  it('starts only when both numbers are said and fit into the month', () => {
    expect(startStep(noDraft)).toBeNull();
    expect(startStep({ ...noDraft, moved: 80 })).toBeNull();
    expect(startStep({ ...noDraft, moved: 120, worse: 5 })).toBeNull();
    expect(startStep({ ...noDraft, moved: 80, worse: 0, ray: [2] })).toEqual({ do: 'start', ray: [2], expect: { moved: 80, worse: 0 } });
  });

  it('gives Ray no more than he can take, in the order of the player', () => {
    expect([4, 1, 2].reduce(withRay, [] as readonly number[])).toEqual([4, 1]);
    expect(withRay([4, 1], 4)).toEqual([1]);
    expect(RAY.most).toBe(2);
  });
});

describe('what Bluebird says at the end', () => {
  it('has an answer on the screen that comes closest, for every result', () => {
    for (let value = 0; value <= TRIPS; value++) for (const all of [MOVED, WORSE]) expect(all.some((one) => isClosest(all, one, value))).toBe(true);
    expect(isClosest(MOVED, 80, 71)).toBe(true);
    expect(isClosest(MOVED, 80, 69)).toBe(false);
    expect(travelerNames).toHaveLength(COUNT);
  });

  it('never names a promise that the player did not ask for', () => {
    for (let run = 0; run < RUNS; run += 16) for (const promises of [NONE, { ...NONE, told: true }, { ...NONE, bed: 2 as const, yes: true }]) {
      const firm = firmOf(run);
      const work: Work = { ...startWork(firm), promises: withContract(firm.situation, promises), end: { ray: [], expect: { moved: 80, worse: 5 } } };
      const text = lessonsOf(firm, work, endOf(firm, work)!).join(' ');
      for (const id of PROMISES) if (!promises[id]) expect(text, `${run} ${id}`).not.toContain(promiseShort[id]);
    }
  });

  it('shows the same rehearsal, whatever nobody has looked up', () => {
    for (let run = 0; run < RUNS; run += 16) for (const trouble of ['none', 'room', 'seat'] as const) {
      const firm = firmOf(run);
      const other = { ...firm, situation: { ...firm.situation, truth: PAPER } };
      expect(visible(other, startWork(other), trouble), `${run} ${trouble}`).toEqual(visible(firm, startWork(firm), trouble));
    }
  });
});
