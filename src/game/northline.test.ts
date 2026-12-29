import { describe, expect, it } from 'vitest';
import { clientFile, messages } from '../levels/northline';
import { endOf, everyNorthline, FIRST, northlineOf, requests, startWork, type Step, type Work } from '../sim/northline';
import { calibration, comparedOf, couldSave, doStep, judgedOf, newSave, noDraft, planIn, sendStep, solvedPrice, stateOf, tellStep, unpackSave, useNorthline, workOf, type Draft, type Save } from './northline';

const monday: Draft = { ...noDraft, payroll: 'no', property: 'no', evidence: ['threads', 'events'], metric: 'minutes', scope: 'tracking', unclear: 'person', value: 30, sure: 70 };
const steps: readonly Step[] = [
  sendStep(monday)!, { do: 'mark', id: FIRST, as: 'wrong' }, { do: 'run', model: 'atlas', rule: 'api', set: requests.map(({ id }) => id), guess: { value: 85, sure: 90 } },
  { do: 'demo' }, { do: 'back' }, tellStep({ ...noDraft, form: 'rules', planRule: 'place', show: ['load', 'contra'], value: 20, sure: 50 })!,
];
const save: Save = { ...newSave, steps };

describe('the save of Northline', () => {
  it('goes on from its steps after a reload', () => {
    const loaded = unpackSave(JSON.stringify(save))!;
    expect(workOf(loaded)).toEqual(workOf(save));
    expect(workOf(loaded).phase).toBe('end');
    expect([newSave, { ...save, steps: steps.slice(0, 2) }, save].map(stateOf)).toEqual(['new', 'open', 'done']);
  });

  it('refuses what it cannot read, and cleans choices that do not exist', () => {
    for (const text of [null, '', '{', '[]', '{"run":0}', '{"run":0,"steps":[null],"past":[]}', '{"run":0,"steps":[],"past":[{}]}', '{"run":1.5,"steps":[],"past":[]}', '{"run":0,"steps":[{"do":"send"}],"past":[]}']) expect(unpackSave(text)).toBeNull();
    const odd = unpackSave(JSON.stringify({ ...newSave, draft: { ...monday, metric: 'stars', set: [FIRST, FIRST, 'x', 3], rule: 'luck', sure: 100 } }))!;
    expect(odd.draft).toEqual({ ...monday, metric: null, set: [FIRST], rule: 'api', sure: null });
  });

  it('saves at every step, and counts only the first ending of a beginning', () => {
    useNorthline.setState(newSave);
    for (const step of steps) expect(doStep(step)).toBeNull();
    expect(useNorthline.getState().past).toHaveLength(1);
    expect(doStep({ do: 'demo' })).toBe('phase');
    useNorthline.setState({ steps: [] });
    for (const step of steps) doStep(step);
    expect(useNorthline.getState().past).toHaveLength(1);
    expect(calibration(useNorthline.getState()).reduce((sum, { of }) => sum + of, 0)).toBe(3);
    useNorthline.setState(newSave);
  });
});

describe('what the player expected', () => {
  it('is compared with what came, in the unit of the guess', () => {
    const work = workOf(save);
    const [first, test, last] = comparedOf(0, work);
    expect(first!.came).toBeCloseTo(endOf(northlineOf(0), work)!.net);
    expect(last!.came).toBe(first!.came);
    expect(test!.came).toBeGreaterThan(0);
    expect(test!.came).toBeLessThanOrEqual(100);
    expect(judgedOf([first!, test!, last!]).map(({ sure }) => sure)).toEqual([70, 90, 50]);
  });

  it('calls stopping right exactly when nothing could have gone live', () => {
    everyNorthline.forEach((_, run) => {
      const { access } = northlineOf(run);
      expect(couldSave(run, 20)).toBe(access !== 'frozen');
      const stopped: Work = { ...startWork, phase: 'end', promise: { metric: 'minutes', scope: 'tracking', unclear: 'person' }, plan: { form: 'stop', model: null, rule: 'api' }, free: 20, guesses: [{ at: 'plan', guess: { value: 0, sure: 90 } }] };
      expect(comparedOf(run, stopped)[0]!.close).toBe(access === 'frozen');
    });
  });
});

describe('the desk', () => {
  it('lets a letter or a plan go only when it is whole', () => {
    for (const key of ['payroll', 'property', 'metric', 'scope', 'unclear', 'value', 'sure'] as const) expect(sendStep({ ...monday, [key]: null })).toBeNull();
    expect(sendStep({ ...monday, evidence: ['events'] })).toBeNull();
    expect(planIn({ ...noDraft, form: 'hybrid', planRule: 'api' })).toBeNull();
    // A model that was chosen before the player went back to rules is not part of the plan.
    expect(planIn({ ...noDraft, form: 'rules', model: 'atlas', planRule: 'api' })).toEqual({ form: 'rules', model: null, rule: 'api' });
    expect(tellStep({ ...noDraft, form: 'stop', show: ['load', 'access'], sure: 90 })).toMatchObject({ guess: { value: 0, sure: 90 } });
  });

  it('counts the work of the person in the price of a solved request', () => {
    expect(solvedPrice('rules', { right: 10, wrong: 2, person: 12, each: [] })).toBeCloseTo(3.5);
    expect(solvedPrice('rules', { right: 0, wrong: 2, person: 0, each: [] })).toBeNull();
  });

  it('has a message for every request, written as hard as the rules say', () => {
    const trade = /\b(Pls|LTL|plt|POD|redel|appt|FCA|ETA|dims)\b/;
    for (const { id, shorthand, depth } of requests) {
      const [, text] = messages[id]!;
      expect(trade.test(text), id).toBe(shorthand);
      if (!depth && !shorthand) expect(text.split(' ').length, id).toBeLessThan(13);
    }
  });

  it('gives a file to take home that a program can read', () => {
    everyNorthline.forEach((one) => {
      const list = JSON.parse(clientFile(one).split('\nDATA\n')[1]!) as { shipment: string; later: string; events: unknown[] }[];
      expect(list).toHaveLength(requests.length);
      expect(list.every(({ events }) => events.length > 1)).toBe(true);
      expect(list[0]!.later).toMatch(/^Next morning/);
    });
  });
});
