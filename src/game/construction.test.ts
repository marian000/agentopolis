import { describe, expect, it } from 'vitest';
import { letters } from '../levels/construction';
import { programOf } from '../levels/construction-as-code';
import { firstOrder, messageOf, messages, readings, startSite, type Step } from '../sim/construction';
import { everyNorthline, northlineOf, type Step as StudyStep } from '../sim/northline';
import { another, briefIn, comparedOf, doStep, follows, newSave, noDraft, siteOf, stateOf, takeOver, tellStep, unpackSave, useConstruction, type Save } from './construction';
import { noDraft as noStudy, sendStep, tellStep as tellEllen, workOf } from './northline';

const steps: readonly Step[] = [
  { do: 'cut', cut: 'both' }, { do: 'build', order: { ...firstOrder, examples: ['48225'] } }, { do: 'lose' },
  { do: 'tell', scope: 'promised', show: ['green', 'lose'], guess: { value: 30, sure: 70 } },
];
const save: Save = { ...newSave, steps };
const days: readonly StudyStep[] = [
  sendStep({ ...noStudy, payroll: 'no', property: 'no', evidence: ['threads', 'denise'], metric: 'minutes', scope: 'both', unclear: 'person', value: 30, sure: 70 })!, { do: 'demo' }, { do: 'back' },
  tellEllen({ ...noStudy, form: 'drafts', model: 'forge', planRule: 'api', show: ['load', 'contra'], value: 20, sure: 50 }) ?? { do: 'demo' },
];

/** A Northline where new programs may go live at once. */
const free = everyNorthline.findIndex((_, run) => northlineOf(run).access === 'open');

describe('the save of the construction', () => {
  it('goes on from its steps after a reload', () => {
    const loaded = unpackSave(JSON.stringify(save))!;
    expect(siteOf(loaded)).toEqual(siteOf(save));
    expect(siteOf(loaded).phase).toBe('end');
    expect([newSave, { ...save, steps: steps.slice(0, 2) }, save].map(stateOf)).toEqual(['new', 'open', 'done']);
  });

  it('refuses what it cannot read, and cleans choices that do not exist', () => {
    for (const text of [null, '', '{', '[]', '{"run":0}', '{"run":0,"study":[],"steps":[null],"past":[]}', '{"run":0,"study":[null],"steps":[],"past":[]}', '{"run":0,"study":[],"steps":[],"past":[{}]}', '{"run":0.5,"study":[],"steps":[],"past":[]}',
      '{"run":0,"study":[],"steps":[{"do":"cut","cut":"both"},{"do":"build"}],"past":[]}']) expect(unpackSave(text), String(text)).toBeNull();
    const odd = unpackSave(JSON.stringify({ ...newSave, draft: { cut: 'half', order: { examples: ['48225', '48225', 'x', 3], books: 'yes', reply: 'shout', clash: 'redo' }, scope: 'all', show: ['green', 'luck', 'document', 'lose'], value: 30, sure: 100 } }))!;
    expect(odd.draft).toEqual({ ...noDraft, order: { ...firstOrder, examples: ['48225'], clash: 'redo' }, scope: 'all', show: ['lose', 'green'], value: 30 });
  });

  it('saves every step at once, and counts only the first ending of a beginning', () => {
    useConstruction.setState(newSave);
    for (const step of steps) expect(doStep(step)).toBeNull();
    expect(useConstruction.getState().past).toHaveLength(1);
    expect(doStep({ do: 'lose' })).toBe('phase');
    another(true);
    expect(siteOf(useConstruction.getState())).toEqual(startSite(briefIn(newSave)));
    for (const step of steps) doStep(step);
    expect(useConstruction.getState().past).toHaveLength(1);
    another(false);
    expect(useConstruction.getState()).toMatchObject({ run: 1, study: [], steps: [] });
    useConstruction.setState(newSave);
  });

  it('begins an order with a message that is already certain', () => {
    useConstruction.setState(newSave);
    doStep({ do: 'cut', cut: 'both' });
    const { examples } = useConstruction.getState().draft.order;
    expect(examples).toHaveLength(1);
    expect(siteOf(useConstruction.getState()).known).toContain(examples[0]);
    useConstruction.setState(newSave);
  });
});

describe('after the ten days', () => {
  it('takes the recommendation over once it is given, and never loses work on it', () => {
    useConstruction.setState(newSave);
    takeOver({ run: free, steps: days.slice(0, 2) });
    expect(useConstruction.getState().study).toEqual([]);
    expect(workOf({ run: free, steps: days }).phase).toBe('end');
    takeOver({ run: free, steps: days });
    const taken = useConstruction.getState();
    expect(taken).toMatchObject({ run: free, study: days, steps: [] });
    expect(briefIn(taken)).toMatchObject({ form: 'drafts', model: 'forge', rule: 'api', example: false });
    expect(briefIn(taken).known).toEqual(expect.arrayContaining(['48431', '48436']));
    doStep({ do: 'cut', cut: 'changes' });
    takeOver({ run: free, steps: days });
    expect(useConstruction.getState().steps).toHaveLength(1);
    expect(follows(useConstruction.getState(), { run: free + 1, steps: days })).toBe(false);
    useConstruction.setState(newSave);
  });

  it('calls somebody else’s plan an example', () => {
    expect(briefIn(newSave).example).toBe(true);
  });

  it('compares the guess with what came', () => {
    const one = comparedOf(briefIn(save), siteOf(save))!;
    expect(one.close).toBe(Math.abs(one.came - 30) <= 5);
    expect(tellStep({ ...noDraft, scope: 'all', show: ['green'], value: 0, sure: 50 })).toBeNull();
    expect(tellStep({ ...noDraft, scope: 'all', show: ['green', 'lose'], value: 0, sure: 50 })).toMatchObject({ guess: { value: 0, sure: 50 } });
  });
});

describe('the messages', () => {
  it('say what the rules say about them', () => {
    expect(Object.keys(letters).sort()).toEqual(messages.map(({ id }) => id).sort());
    for (const { id, kind, known, subject, day, address, two } of messages) {
      const one = letters[id]!;
      expect(one.subject.includes(id), id).toBe(subject);
      expect(one.subject.includes(id) || one.text.includes(id), id).toBe(true);
      expect(one.from.includes('@'), id).toBe(!known);
      expect(!!one.second, id).toBe(two);
      if (two) expect(one.text, id).toContain(one.second!);
      if (kind === 'tracking') continue;
      expect(!!one.day, id).toBe(day);
      expect(!!one.other, id).toBe(address !== null);
      if (address) expect(one.text.indexOf(one.to) < one.text.indexOf(one.other!) ? 'first' : 'last', id).toBe(address);
    }
  });

  it('have a program of their own for every reading', () => {
    const seen = new Set(readings.map((reading) => programOf(reading, firstOrder, 'change').join('\n')));
    expect(seen.size).toBe(readings.length);
    expect(messageOf('48225')!.kind).toBe('change');
  });
});
