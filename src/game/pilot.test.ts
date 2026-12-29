import { describe, expect, it } from 'vitest';
import { dealtText, storyOf } from '../levels/pilot';
import { firstOrder, type Step as BuildStep } from '../sim/construction';
import { cases, CHANGES, pilotOf, SCALES, sideBySide, startWork, TROUBLES, whoDeals, type Step } from '../sim/pilot';
import { siteOf } from './construction';
import { another, comparedOf, doStep, follows, newSave, noDraft, pilotIn, stateOf, takeOver, tellStep, unpackSave, usePilot, workOf, type Save } from './pilot';

const steps: readonly Step[] = [
  { do: 'follow', id: '49118' }, { do: 'count', what: 'fixes' }, { do: 'change', what: 'owner' }, { do: 'day', scale: 'keep' }, { do: 'watch' }, { do: 'help' }, { do: 'watch' },
  { do: 'tell', scale: 'keep', guess: { value: 20, sure: 70 } },
];
const save: Save = { ...newSave, steps };
const built: readonly BuildStep[] = [
  { do: 'cut', cut: 'both' }, { do: 'build', order: { ...firstOrder, examples: ['48225'] } }, { do: 'lose' },
  { do: 'tell', scope: 'promised', show: ['green', 'lose'], guess: { value: 30, sure: 70 } },
];

describe('the save of the pilot', () => {
  it('goes on from its steps after a reload', () => {
    const loaded = unpackSave(JSON.stringify(save))!;
    expect(workOf(loaded)).toEqual(workOf(save));
    expect(workOf(loaded)).toMatchObject({ phase: 'end', counts: ['fixes'], changes: ['owner'] });
    expect(workOf({ ...save, steps: steps.slice(0, 5) }).phase).toBe('day');
    expect([newSave, { ...newSave, draft: { ...noDraft, begun: true } }, { ...save, steps: steps.slice(0, 2) }, save].map(stateOf)).toEqual(['new', 'open', 'open', 'done']);
  });

  it('refuses what it cannot read, and cleans choices that do not exist', () => {
    const empty = { run: 0, study: [], build: [], steps: [], past: [] };
    for (const text of [null, '', '{', '[]', '{"run":0}', ...[{ steps: [null] }, { build: [null] }, { past: [{}] }, { run: 0.5 }, { study: null }].map((odd) => JSON.stringify({ ...empty, ...odd }))]) expect(unpackSave(text), String(text)).toBeNull();
    expect(unpackSave(JSON.stringify({ ...empty, draft: { begun: 'yes', scale: 'double', value: -10, sure: 100 } }))!.draft).toEqual({ ...noDraft, value: -10 });
  });

  it('saves every step at once, and counts only the first ending of a beginning', () => {
    usePilot.setState(newSave);
    for (const step of steps) expect(doStep(step), step.do).toBeNull();
    expect(usePilot.getState().past).toHaveLength(1);
    expect(doStep({ do: 'both' })).toBe('phase');
    another(true);
    expect(workOf(usePilot.getState())).toEqual(startWork(pilotOf(0)));
    for (const step of steps) doStep(step);
    expect(usePilot.getState().past).toHaveLength(1);
    another(false);
    expect(usePilot.getState()).toMatchObject({ run: 1, study: [], build: [], steps: [] });
    usePilot.setState(newSave);
  });

  it('compares the guess with what came', () => {
    const one = comparedOf(pilotIn(save), workOf(save))!;
    expect(one.close).toBe(Math.abs(one.came - 20) <= 5);
    expect(tellStep({ ...noDraft, scale: 'keep', value: 0 })).toBeNull();
    expect(tellStep({ ...noDraft, scale: 'keep', value: 0, sure: 50 })).toMatchObject({ scale: 'keep', guess: { value: 0, sure: 50 } });
  });
});

describe('after the construction', () => {
  it('takes a finished construction over, and never loses work on it', () => {
    usePilot.setState(newSave);
    takeOver({ run: 2, study: [], steps: built.slice(0, 2) });
    expect(usePilot.getState().build).toEqual([]);
    const before = { run: 2, study: [], steps: built };
    expect(siteOf(before).phase).toBe('end');
    takeOver(before);
    expect(usePilot.getState()).toMatchObject({ run: 2, build: built, steps: [] });
    expect(pilotIn(usePilot.getState()).example).toBe(false);
    doStep({ do: 'follow', id: '49104' });
    takeOver(before);
    expect(usePilot.getState().steps).toHaveLength(1);
    expect(follows(usePilot.getState(), { ...before, run: 3 })).toBe(false);
    usePilot.setState(newSave);
  });

  it('calls somebody else’s pilot an example', () => {
    expect(pilotIn(newSave).example).toBe(true);
  });
});

describe('the stories of the pilot', () => {
  it('exist for every shipment, also where only replies were built', () => {
    const sum = (one: Readonly<Record<string, number>>) => Object.values(one).reduce((a, b) => a + b);
    for (const { id, evening } of cases) for (const replies of [true, false]) expect(Number(storyOf(id, replies).at.slice(0, 2)) >= 18, id).toBe(evening);
    for (const { id } of cases) expect(storyOf(id, true).plan).toMatch(/^(A reply|Nothing)/);
    expect(sum(sideBySide.hand)).toBeLessThan(sum(sideBySide.program));
  });

  it('tell who dealt with every trouble of a day', () => {
    for (let run = 0; run < 64; run++) for (const change of [null, ...CHANGES]) for (const scale of SCALES.filter((one) => one !== 'stop')) for (const trouble of TROUBLES) {
      const changes = change ? [change] : [];
      const who = whoDeals(pilotOf(run), { changes, scale }, trouble);
      expect(dealtText(trouble, who, { denise: 20, gail: 20 }, changes.includes('owner')).length, `${trouble} ${who}`).toBeGreaterThan(0);
    }
  });
});
