import { describe, expect, it } from 'vitest';
import { idleText, messageTexts, paperTexts } from '../levels/brightwater';
import { answerOf, everySituation, firstRule, messages, papers, startWork, type Rule, type Step } from '../sim/brightwater';
import { firstOrder, type Step as BuildStep } from '../sim/construction';
import type { Step as PilotStep } from '../sim/pilot';
import { another, answered, chooseOpening, clientIn, comparedOf, doStep, follows, newSave, noDraft, stateOf, takeOver, tellStep, unpackSave, useBrightwater, withStep, workOf, type Save } from './brightwater';

const plan = { rule: { ...firstRule, home: 'name', empty: 'joan', signed: true }, visit: 'running' } as const;
const steps: readonly Step[] = [
  { do: 'open', id: 'M-02' }, { do: 'ask', id: 'rosa', paper: 'M-02' }, { do: 'count', what: 'old' }, { do: 'plan', plan }, { do: 'support', what: 'refuse' },
  { do: 'tell', show: 'ines', guess: { value: 20, sure: 70 } },
];
const save: Save = { ...newSave, steps };
const built: readonly BuildStep[] = [
  { do: 'cut', cut: 'both' }, { do: 'build', order: { ...firstOrder, examples: ['48225'] } }, { do: 'lose' },
  { do: 'tell', scope: 'promised', show: ['green', 'lose'], guess: { value: 30, sure: 70 } },
];
const piloted: readonly PilotStep[] = [{ do: 'count', what: 'fixes' }, { do: 'tell', scale: 'keep', guess: { value: 20, sure: 70 } }];

describe('the save of Brightwater', () => {
  it('goes on from its steps after a reload', () => {
    const loaded = unpackSave(JSON.stringify(save))!;
    expect(workOf(loaded)).toEqual(workOf(save));
    expect(workOf(loaded)).toMatchObject({ phase: 'end', counts: ['old'], opened: ['M-02'], show: 'ines' });
    expect([newSave, { ...newSave, draft: { ...noDraft, begun: true } }, { ...save, steps: steps.slice(0, 2) }, save].map(stateOf)).toEqual(['new', 'open', 'open', 'done']);
  });

  it('refuses what it cannot read, and cleans choices that do not exist', () => {
    const empty = { run: 0, study: [], build: [], pilot: [], steps: [], past: [] };
    for (const text of [null, '', '{', '[]', '{"run":1}', JSON.stringify({ ...empty, run: 'x' }), JSON.stringify({ ...empty, past: [1] })]) expect(unpackSave(text), `${text}`).toBeNull();
    expect(unpackSave(JSON.stringify({ ...empty, opening: 'later', draft: { begun: 1, show: 3, value: 20, sure: 1 } }))).toMatchObject({ opening: 'call', draft: { ...noDraft, value: 20 } });
  });

  it('keeps one line for a rule that is only tried, and every line that was paid for', () => {
    const with2 = (empty: 'use' | 'register'): Step => ({ do: 'plan', plan: { ...plan, rule: { ...plan.rule, empty } } });
    expect(withStep([with2('use')], with2('use'))).toHaveLength(1);
    expect(withStep([with2('use')], with2('register'))).toHaveLength(1);
    const back = withStep([with2('register')], with2('use'));
    expect(back).toHaveLength(2);
    expect(workOf({ ...newSave, steps: back }).linked).toBe(true);
  });

  it('saves every step at once, and counts only the first ending of a beginning', () => {
    useBrightwater.setState(newSave);
    for (const step of steps) expect(doStep(step), step.do).toBeNull();
    expect(useBrightwater.getState().past).toHaveLength(1);
    expect(doStep({ do: 'compare' })).toBe('phase');
    another(true);
    expect(workOf(useBrightwater.getState())).toEqual(startWork({ opening: 'call' }));
    for (const step of steps) doStep(step);
    expect(useBrightwater.getState().past).toHaveLength(1);
    another(false);
    expect(useBrightwater.getState()).toMatchObject({ run: 1, steps: [], pilot: [] });
    useBrightwater.setState(newSave);
  });

  it('recommends only with something to show, unless the program always answers', () => {
    const client = clientIn(save);
    const work = workOf({ ...save, steps: steps.slice(0, 5) });
    const guess = { ...noDraft, value: 20, sure: 70 };
    expect(tellStep(client, work, guess)).toBeNull();
    expect(tellStep(client, work, { ...guess, show: 'rosa' })).toBeNull();
    expect(tellStep(client, work, { ...guess, show: 'ines' })).toMatchObject({ show: 'ines' });
    const one = comparedOf(client, workOf(save))!;
    expect(one.close).toBe(Math.abs(one.came - 20) <= 5);
  });
});

describe('after the pilot', () => {
  const before = { run: 2, study: [], build: built, steps: piloted };
  it('takes a finished pilot over, and never loses work on it', () => {
    useBrightwater.setState(newSave);
    takeOver({ ...before, steps: piloted.slice(0, 1) });
    expect(useBrightwater.getState().pilot).toEqual([]);
    takeOver(before);
    const now = useBrightwater.getState();
    expect(now).toMatchObject({ run: 2, build: built, pilot: piloted, steps: [] });
    expect(clientIn(now)).toMatchObject({ example: false });
    expect(clientIn(now).word).not.toBeNull();
    doStep({ do: 'open', id: 'L-14' });
    takeOver(before);
    expect(useBrightwater.getState().steps).toHaveLength(1);
    expect(follows(useBrightwater.getState(), { ...before, run: 3 })).toBe(false);
    useBrightwater.setState(newSave);
  });

  it('takes the first answer to Brightwater from Northline, and lets nobody change it here', () => {
    const study = [{ do: 'send', leads: { payroll: 'no', property: 'paid' }, evidence: ['threads', 'denise'], promise: { metric: 'person', scope: 'tracking', unclear: 'person' }, guess: { value: 20, sure: 70 } }] as unknown as Save['study'];
    expect(answered({ run: 0, study: [] })).toBeNull();
    if (answered({ run: 0, study }) !== 'paid') throw new Error('The first day was not taken over');
    useBrightwater.setState({ ...newSave, study });
    chooseOpening('no');
    expect(clientIn(useBrightwater.getState()).opening).toBe('paid');
    useBrightwater.setState(newSave);
    chooseOpening('no');
    expect(clientIn(useBrightwater.getState()).opening).toBe('no');
    useBrightwater.setState(newSave);
  });

  it('calls the part of somebody else an example', () => expect(clientIn(newSave)).toMatchObject({ example: true, word: null }));
});

describe('the texts of Brightwater', () => {
  it('call a choice idle only when it changes no answer', () => {
    const base: Rule = { ...firstRule, signed: true, gone: true, date: true };
    for (const meaning of [true, false]) for (const answers of ['program', 'file'] as const) for (const checks of [true, false]) {
      const rule: Rule = { ...base, meaning, answers, signed: checks, gone: checks };
      const others = { clause: { clause: true }, hand: { hand: true }, empty: { empty: 'joan' } } as const;
      for (const part of ['clause', 'hand', 'empty'] as const) if (idleText(rule, part)) for (const situation of everySituation) for (const one of messages) expect(answerOf(situation, { ...rule, ...others[part] }, one)).toEqual(answerOf(situation, rule, one));
    }
  });

  it('exist for every paper and message, and say before the reading nothing that only the paper says', () => {
    expect(Object.keys(paperTexts).sort()).toEqual(papers.map(({ id }) => id).sort());
    expect(Object.keys(messageTexts).sort()).toEqual(messages.map(({ id }) => id).sort());
    for (const { id, hand } of papers) if (hand) expect(paperTexts[id]![0]).not.toMatch(/hand/);
  });
});
