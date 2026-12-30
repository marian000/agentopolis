import { describe, expect, it } from 'vitest';
import { endOf, startWork, TODAY, type Rule, type Step } from '../sim/keystone';
import { another, clientIn, comparedOf, doStep, newSave, noDraft, stateOf, tellStep, unpackSave, useKeystone, workOf, type Save } from './keystone';

const rule: Rule = { who: 'alone', goods: 'scan', account: 'joyce', small: false };
const steps: readonly Step[] = [{ do: 'open', id: 1 }, { do: 'visit' }, { do: 'build', rule }, { do: 'recommend', guess: 70 }];
const save: Save = { ...newSave, steps };

describe('the save of Keystone Supply', () => {
  it('goes on from its steps after a reload', () => {
    const loaded = unpackSave(JSON.stringify(save))!;
    expect(workOf(loaded)).toEqual(workOf(save));
    expect(workOf(loaded)).toMatchObject({ opened: [1], visited: true, rule, guess: 70 });
    expect([newSave, { ...newSave, draft: { ...noDraft, begun: true } }, { ...save, steps: steps.slice(0, 2) }, save].map(stateOf)).toEqual(['new', 'open', 'open', 'done']);
  });

  it('refuses what it cannot read, and cleans choices that do not exist', () => {
    const empty = { run: 0, steps: [], past: [] };
    for (const text of [null, '', '{', '[]', '{"run":1}', JSON.stringify({ ...empty, run: 'x' }), JSON.stringify({ ...empty, run: -1 }), JSON.stringify({ ...empty, past: [1] })]) expect(unpackSave(text), `${text}`).toBeNull();
    expect(unpackSave(JSON.stringify({ ...empty, draft: { begun: 1, rule: { who: 'magic', goods: 'both', account: 7, small: 1 }, sure: 1 } }))!.draft).toEqual({ ...noDraft, rule: { ...TODAY, goods: 'both' } });
  });

  it('saves every step at once, and counts only the first ending of a beginning', () => {
    useKeystone.setState(newSave);
    for (const step of steps) expect(doStep(step), step.do).toBeNull();
    expect(useKeystone.getState().past).toHaveLength(1);
    expect(doStep({ do: 'visit' })).toBe('over');
    another(true);
    expect(workOf(useKeystone.getState())).toEqual(startWork);
    for (const step of steps) doStep(step);
    expect(useKeystone.getState().past).toHaveLength(1);
    another(false);
    expect(useKeystone.getState()).toMatchObject({ run: 1, steps: [], draft: noDraft });
    useKeystone.setState(newSave);
  });

  it('asks how sure the player is only when something was built', () => {
    const built = workOf({ steps: steps.slice(0, 3) });
    expect(tellStep(built, { sure: null })).toBeNull();
    expect(tellStep(built, { sure: 90 })).toEqual({ do: 'recommend', guess: 90 });
    const left = tellStep(startWork, noDraft)!;
    expect(comparedOf(clientIn(save), workOf({ steps: [left] }))).toBeNull();
    expect(comparedOf(clientIn(save), workOf(save))).toEqual({ sure: 70, close: endOf(clientIn(save), workOf(save))!.signed });
  });
});
