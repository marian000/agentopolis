import { describe, expect, it } from 'vitest';
import { CLOSE, EXPECTS, percent } from '../levels/westbridge';
import { KINDS, startWork, type Step } from '../sim/westbridge';
import { another, doStep, newSave, noDraft, startStep, stateOf, unpackSave, useWestbridge, workOf, type Save } from './westbridge';

const steps: readonly Step[] = [{ do: 'open', id: 1 }, { do: 'owen', topic: 'late' }, { do: 'rule', topic: 'new', when: 'mark' }, { do: 'fresh' }, { do: 'start', plan: { version: 'C', people: ['late'] }, expect: 80 }];
const save: Save = { ...newSave, steps };

describe('the save of Westbridge Furniture', () => {
  it('goes on from its steps after a reload', () => {
    const loaded = unpackSave(JSON.stringify(save))!;
    expect(workOf(loaded)).toEqual(workOf(save));
    expect(workOf(loaded)).toMatchObject({ opened: [1], asked: ['late'], standard: { new: 'mark' }, fresh: true, end: { expect: 80 } });
    expect([newSave, { ...newSave, draft: { ...noDraft, begun: true } }, { ...save, steps: steps.slice(0, 2) }, save].map(stateOf)).toEqual(['new', 'open', 'open', 'done']);
  });

  it('refuses what it cannot read, and cleans choices that do not exist', () => {
    const empty = { run: 0, steps: [] };
    for (const text of [null, '', '{', '[]', '{"run":1}', JSON.stringify({ ...empty, run: 'x' }), JSON.stringify({ ...empty, run: -1 }), JSON.stringify({ ...empty, steps: [null] })]) expect(unpackSave(text), `${text}`).toBeNull();
    expect(unpackSave(JSON.stringify({ ...empty, draft: { begun: 1, version: 'D', people: ['late', 'x'], expect: 81 } }))!.draft).toEqual({ ...noDraft, people: ['late'] });
  });

  it('saves every step at once, and begins again or somewhere else', () => {
    useWestbridge.setState(newSave);
    for (const step of steps) expect(doStep(step), step.do).toBeNull();
    expect(doStep({ do: 'fresh' })).toBe('over');
    another(true);
    expect(workOf(useWestbridge.getState())).toEqual(startWork);
    another(false);
    expect(useWestbridge.getState()).toMatchObject({ run: 1, steps: [], draft: noDraft });
    useWestbridge.setState(newSave);
  });

  it('starts only when a version and an expectation are chosen, or when people keep everything', () => {
    expect(startStep(noDraft)).toBeNull();
    expect(startStep({ ...noDraft, version: 'B' })).toBeNull();
    expect(startStep({ ...noDraft, version: 'B', expect: 65 })).toEqual({ do: 'start', plan: { version: 'B', people: [] }, expect: 65 });
    expect(startStep({ ...noDraft, people: KINDS })).toMatchObject({ plan: { people: KINDS } });
  });
});

describe('what Westbridge says at the end', () => {
  it('lets the player foresee every result, and never rounds a missed target up', () => {
    for (let share = 0; share <= 100; share++) expect(EXPECTS.some((one) => Math.abs(one - share) <= CLOSE), `${share}`).toBe(true);
    expect(percent(379, 400)).toBe(94);
    expect(percent(380, 400)).toBe(95);
  });
});
