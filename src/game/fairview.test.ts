import { describe, expect, it } from 'vitest';
import { KEEP, START, townOf, visible, type Step, type Want } from '../sim/fairview';
import { another, choose, doStep, keep, newSave, noDraft, pageOf, sayStep, stateOf, turnOf, unpackSave, useFairview, workOf, type Save } from './fairview';

const [found] = townOf(0).found, ink: Want = { ...found, back: 'ink' };
const look: Step = { kind: 'look', deed: 0, side: 'back' }, place: Step = { kind: 'place', place: 'reader' }, ask: Step = { kind: 'ask', want: ink }, say: Step = { kind: 'say', cause: 'side', kept: [1, 2], letter: 'known' };
const steps = [look, place, ask, say], save: Save = { ...newSave, steps };

describe('the save of Fairview Title', () => {
  it('goes on from its steps after a reload', () => {
    const full: Save = { ...save, before: [ink], draft: { begun: true, at: 'say', deed: 2, cause: 'blank', kept: [3, 9], letter: 'all' } };
    expect(unpackSave(JSON.stringify(full))).toEqual(full);
    expect([newSave, { ...newSave, draft: { ...noDraft, begun: true } }, { ...save, steps: [look] }, save].map(stateOf)).toEqual(['new', 'open', 'open', 'done']);
  });
  it('refuses what it cannot read, and cleans a draft that does not fit', () => {
    const empty = { run: 0, steps: [] };
    const broken = [null, {}, { kind: 'look', deed: 'x', side: 'back' }, { kind: 'look', deed: 0, side: 'x' }, { kind: 'place', place: 'x' }, { kind: 'ask' }, { kind: 'ask', want: { ...ink, time: 9 } }, { ...say, kept: 3 }, { ...say, kept: [1, 1] }, { ...say, cause: 'x' }, { ...say, letter: null }];
    for (const text of [null, '', '{', '[]', '{"run":1}', JSON.stringify({ ...empty, run: -1 }), ...broken.map((step) => JSON.stringify({ ...empty, steps: [step] }))]) expect(unpackSave(text), `${text}`).toBeNull();
    const clean = (draft: unknown) => unpackSave(JSON.stringify({ ...empty, draft }))!.draft;
    expect(clean({ begun: 1, at: 'x', deed: 4, cause: 'x', kept: [1, 2, 3, 4, 5, 6, 7], letter: 4 })).toEqual(noDraft);
    expect(unpackSave(JSON.stringify({ ...empty, before: [{}] }))!.before).toEqual([]);
  });
  it('saves every step at once, puts the new deed on the table, and asks again what happened', () => {
    useFairview.setState(newSave);
    for (const step of [look, place]) expect(doStep(step)).toBeNull();
    choose({ cause: 'side', letter: 'all', kept: [4] });
    expect(doStep(ask)).toBeNull();
    expect(useFairview.getState().draft).toMatchObject({ deed: 2, cause: null, letter: null, kept: [4] });
    expect(doStep(place)).toBe('known');
    expect(doStep(say)).toBeNull();
    expect(doStep(ask)).toBe('done');
    another(true);
    expect([useFairview.getState().run, workOf(useFairview.getState())]).toEqual([0, START]);
    useFairview.setState(newSave);
  });
  it('compares the two towns that begin alike, and only when the same question got another answer', () => {
    useFairview.setState({ ...newSave, steps: [place, ask, { kind: 'ask', want: { ...found, time: 7 } }, say] });
    another(false);
    const second: Want = { ...found, scanner: 0 }, now = (...asked: Want[]) => turnOf({ ...useFairview.getState(), steps: [place, ...asked.map((want): Step => ({ kind: 'ask', want }))] });
    expect(useFairview.getState()).toMatchObject({ run: 1, steps: [], draft: noDraft });
    expect(now(ink, second)).toEqual({ then: { ...found, time: 7 }, now: second });
    expect([now(ink), now(second, ink), now()]).toEqual([null, null, null]);
    another(true);
    expect(useFairview.getState().before).toHaveLength(2);
    another(false);
    expect([useFairview.getState().run, useFairview.getState().before]).toEqual([2, []]);
    useFairview.setState({ ...newSave, run: 1, before: [found, second] });
    expect(now(found, second)).toBeNull();
    useFairview.setState(newSave);
  });
  it('always opens a page that fits the work, whatever the draft says', () => {
    const at = (list: readonly Step[], where: 'ask' | 'say', begun = false) => pageOf(workOf({ steps: list }), { ...noDraft, at: where, begun });
    expect([at([], 'say'), at([], 'ask', true), at([look], 'say'), at([place], 'say'), at([place, ask], 'say'), at([place, ask], 'ask'), at(steps, 'ask')]).toEqual(['start', 'two', 'two', 'ask', 'say', 'ask', 'end']);
  });
  it('sends only a whole answer, and keeps no more crates than there is room for', () => {
    expect([sayStep(noDraft), sayStep({ ...noDraft, cause: 'unsure' }), sayStep({ ...noDraft, letter: 'all' })]).toEqual([null, null, null]);
    expect(sayStep({ ...noDraft, cause: 'side', kept: [1, 2], letter: 'known' })).toEqual(say);
    const full = Array.from({ length: KEEP }, (_, crate) => crate);
    expect([keep(full, 9), keep(full, 2), keep([], 4)]).toEqual([full, full.filter((crate) => crate !== 2), [4]]);
  });
});

it('says nothing about the truth before the end, whatever is on the table', () => {
  const show = (run: number) => visible(townOf(run), workOf({ steps: [look, { kind: 'look', deed: 0, side: 'scan' }, place] }));
  expect(show(0)).toEqual(show(1));
});
