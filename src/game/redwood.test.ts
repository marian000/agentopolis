import { describe, expect, it } from 'vitest';
import { customerOf } from '../levels/redwood';
import { clientOf, everyPlan, everySituation, IDEAS, startWork, truthOf, visible, yesterdayOf, type Step } from '../sim/redwood';
import { another, clientIn, comparedOf, doStep, EXPECTED, heldDraft, nearest, newSave, noDraft, stateOf, tellStep, unpackSave, useRedwood, withIdea, withStep, workOf, type Draft, type Save } from './redwood';

const first = clientOf(0);
const proof = yesterdayOf(first).open[0]!;
const steps: readonly Step[] = [
  { do: 'open', id: proof }, { do: 'draw', sketch: truthOf(first) }, { do: 'ask', who: 'plan' }, { do: 'ask', who: 'lost' },
  { do: 'propose', parts: ['hourly'], guess: { value: 2000, sure: 70 }, open: 'room', proof },
];
const save: Save = { ...newSave, steps };

describe('the save of Redwood Print', () => {
  it('goes on from its steps after a reload', () => {
    const loaded = unpackSave(JSON.stringify(save))!;
    expect(workOf(loaded)).toEqual(workOf(save));
    expect(workOf(loaded)).toMatchObject({ asked: ['plan', 'lost'], proposal: { parts: ['hourly'] } });
    expect([newSave, { ...newSave, draft: { ...noDraft, begun: true } }, { ...save, steps: steps.slice(0, 2) }, save].map(stateOf)).toEqual(['new', 'open', 'open', 'done']);
  });

  it('refuses what it cannot read, and cleans choices that do not exist', () => {
    const empty = { run: 0, steps: [], past: [] };
    for (const text of [null, '', '{', '[]', '{"run":1}', JSON.stringify({ ...empty, run: 'x' }), JSON.stringify({ ...empty, past: [1] })]) expect(unpackSave(text), `${text}`).toBeNull();
    expect(unpackSave(JSON.stringify({ ...empty, draft: { begun: 1, parts: ['help', 'robot', 'assistant'], value: 500, sure: 1, open: 'all', proof: 'x' } }))!.draft).toEqual({ ...noDraft, parts: ['assistant', 'help'], value: 500 });
    expect(unpackSave(JSON.stringify({ ...empty, draft: { parts: ['hourly', 'board'] } }))!.draft).toEqual(noDraft);
  });

  it('keeps one line for a sketch that is only tried', () => {
    const draw: Step = { do: 'draw', sketch: truthOf(first) };
    expect(withStep([draw], draw)).toHaveLength(1);
    expect(withStep([draw, { do: 'ask', who: 'plan' }], draw)).toHaveLength(3);
  });

  it('saves every step at once, and counts only the first ending of a beginning', () => {
    useRedwood.setState(newSave);
    for (const step of steps) expect(doStep(step), step.do).toBeNull();
    expect(useRedwood.getState().past).toHaveLength(1);
    expect(doStep({ do: 'ask', who: 'greg' })).toBe('over');
    another(true);
    expect(workOf(useRedwood.getState())).toEqual(startWork);
    for (const step of steps) doStep(step);
    expect(useRedwood.getState().past).toHaveLength(1);
    another(false);
    expect(useRedwood.getState()).toMatchObject({ run: 1, steps: [], draft: noDraft });
    useRedwood.setState(newSave);
  });
});

describe('the choices at Redwood Print', () => {
  it('take a change in and out, and only what goes together', () => {
    expect(withIdea([], 'help')).toEqual(['help']);
    expect(withIdea(['help'], 'help')).toEqual([]);
    expect(withIdea(['hourly'], 'board')).toEqual(['board']);
    expect(withIdea(['assistant', 'hourly'], 'open')).toEqual(['assistant', 'open']);
    expect(withIdea(['assistant', 'help'], 'sort')).toBeNull();
    for (const parts of everyPlan) for (const idea of IDEAS) { const next = withIdea(parts, idea); if (next) expect(everyPlan).toContainEqual(next); }
  });

  it('propose only what still holds', () => {
    const work = workOf({ ...save, steps: steps.slice(0, 4) });
    const draft: Draft = { begun: true, parts: ['hourly'], value: 2000, sure: 70, open: 'room', proof };
    expect(tellStep(first, work, draft)).toEqual(steps[4]);
    for (const change of [{ value: null }, { sure: null }, { open: null }, { proof: null }, { open: 'time' }] as const) expect(tellStep(first, work, { ...draft, ...change })).toBeNull();
    expect(heldDraft(first, work, { ...draft, open: 'plan', proof: 99 })).toEqual({ ...draft, open: null, proof: null });
    expect(heldDraft(first, work, draft)).toEqual(draft);
  });

  it('call a guess right when no other answer was closer', () => {
    expect([-4000, -101, -99, 0, 260, 740, 760, 1600, 9000].map(nearest)).toEqual([-500, -500, 0, 0, 500, 500, 1000, 2000, 3000]);
    const one = comparedOf(clientIn(save), workOf(save))!;
    expect(EXPECTED).toContain(one.value);
    expect(one.close).toBe(nearest(one.came) === 2000);
  });

  it('give every open request a customer of its own, whose name says nothing', () => {
    for (let run = 0; run < everySituation.length; run++) {
      const client = clientOf(run);
      expect(new Set(visible(client, startWork).requests.map((_, i) => customerOf(client, i).name)).size).toBe(8);
    }
    const unusual = new Set<string>();
    for (let run = 0; run < everySituation.length; run++) { const day = yesterdayOf(clientOf(run)); day.open.forEach((id, i) => { if (day.requests[id]!.unusual) unusual.add(customerOf(clientOf(run), i).name); }); }
    expect(unusual.size).toBe(8);
  });
});
