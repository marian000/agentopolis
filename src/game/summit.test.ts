import { describe, expect, it } from 'vitest';
import { endOf, startWork, TODAY, type Step, type Version } from '../sim/summit';
import { another, clientIn, comparedOf, doStep, newSave, noDraft, stateOf, tellStep, unpackSave, useSummit, withField, workOf, type Draft, type Save } from './summit';

const version: Version = { how: 'one', route: false, check: 'rule', keep: ['account'] };
const steps: readonly Step[] = [
  { do: 'open', id: 1 }, { do: 'log' }, { do: 'visit', who: 'linda' }, { do: 'build', version }, { do: 'release', share: 100, back: 'missed', guess: 70 },
];
const save: Save = { ...newSave, steps };

describe('the save of Summit Home Warranty', () => {
  it('goes on from its steps after a reload', () => {
    const loaded = unpackSave(JSON.stringify(save))!;
    expect(workOf(loaded)).toEqual(workOf(save));
    expect(workOf(loaded)).toMatchObject({ opened: [1], log: true, visits: ['linda'], version, release: { share: 100 } });
    expect([newSave, { ...newSave, draft: { ...noDraft, begun: true } }, { ...save, steps: steps.slice(0, 2) }, save].map(stateOf)).toEqual(['new', 'open', 'open', 'done']);
  });

  it('refuses what it cannot read, and cleans choices that do not exist', () => {
    const empty = { run: 0, steps: [], past: [] };
    for (const text of [null, '', '{', '[]', '{"run":1}', JSON.stringify({ ...empty, run: 'x' }), JSON.stringify({ ...empty, past: [1] })]) expect(unpackSave(text), `${text}`).toBeNull();
    expect(unpackSave(JSON.stringify({ ...empty, draft: { begun: 1, version: { how: 'magic', route: 1, check: 'rule', keep: ['contact', 'x', 'account'] }, share: 100, back: 'later', sure: 1 } }))!.draft)
      .toEqual({ ...noDraft, version: { how: TODAY.how, route: false, check: 'rule', keep: ['account', 'contact'] }, share: 100 });
  });

  it('saves every step at once, and counts only the first ending of a beginning', () => {
    useSummit.setState(newSave);
    for (const step of steps) expect(doStep(step), step.do).toBeNull();
    expect(useSummit.getState().past).toHaveLength(1);
    expect(doStep({ do: 'log' })).toBe('over');
    another(true);
    expect(workOf(useSummit.getState())).toEqual(startWork);
    for (const step of steps) doStep(step);
    expect(useSummit.getState().past).toHaveLength(1);
    another(false);
    expect(useSummit.getState()).toMatchObject({ run: 1, steps: [], draft: noDraft });
    useSummit.setState(newSave);
  });
});

describe('the choices at Summit', () => {
  it('take a field in and out, always in the same order', () => {
    expect(withField([], 'parts')).toEqual(['parts']);
    expect(withField(['parts'], 'account')).toEqual(['account', 'parts']);
    expect(withField(['account', 'parts'], 'parts')).toEqual(['account']);
  });

  it('ask for a start only when something was built', () => {
    const draft: Draft = { ...noDraft, begun: true, version, share: 500, back: 'wrong', sure: 90 };
    expect(tellStep(workOf({ steps: steps.slice(0, 4) }), draft)).toEqual({ do: 'release', share: 500, back: 'wrong', guess: 90 });
    for (const change of [{ share: null }, { back: null }, { sure: null }] as const) expect(tellStep(workOf({ steps: steps.slice(0, 4) }), { ...draft, ...change })).toBeNull();
    const left = tellStep(startWork, noDraft)!;
    expect(left).toMatchObject({ do: 'release' });
    expect(comparedOf(clientIn(save), workOf({ steps: [left] }))).toBeNull();
    expect(comparedOf(clientIn(save), workOf(save))).toEqual({ sure: 70, close: endOf(clientIn(save), workOf(save))!.held });
  });
});
