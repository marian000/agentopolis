import { describe, expect, it } from 'vitest';
import { factInfo, foundText, headText, lessonsOf, missedOf, peopleNames, rangeText, teamNames, tiltIn } from '../levels/harbor';
import { compared, endOf, EVERYBODY, FACTS, firmOf, isReady, lots, play, RUNS, SEATS, seenOf, START, TEAMS, visible, type Step } from '../sim/harbor';
import { another, choose, doStep, fill, leaveOut, newSave, noDraft, plan, press, runStep, sendStep, stateOf, unpackSave, useHarbor, workOf, type Save } from './harbor';

const half = [0, 1].reduce((rota, week) => fill({ run: 0 }, rota, null, week, 'lots'), EVERYBODY);
const steps: readonly Step[] = [
  { kind: 'ask', fact: 'drafts' }, { kind: 'run', rota: half, tilt: 'none' }, { kind: 'ask', fact: 'queue' },
  { kind: 'send', say: { parts: 'open', claims: 'more' }, choice: { keep: { parts: false, claims: true }, clean: true } },
];
const save: Save = { ...newSave, steps };

describe('the save of Harbor Appliances', () => {
  it('goes on from its steps after a reload', () => {
    const loaded = unpackSave(JSON.stringify(save))!;
    expect(workOf(loaded)).toEqual(workOf(save));
    expect(workOf(loaded)).toMatchObject({ asked: ['drafts', 'queue'], before: 1, sent: { choice: { clean: true } } });
    expect([newSave, { ...newSave, draft: { ...noDraft, begun: true } }, { ...save, steps: steps.slice(0, 2) }, save].map(stateOf)).toEqual(['new', 'open', 'open', 'done']);
  });

  it('refuses what it cannot read, and cleans choices that do not exist', () => {
    const empty = { run: 0, steps: [] };
    const broken = [null, {}, { kind: 'run', rota: { has: [], counts: [] }, tilt: 'none' }, { kind: 'run', rota: half, tilt: 'x' }, { kind: 'send', say: { parts: 'open' }, choice: {} }];
    for (const text of [null, '', '{', '[]', '{"run":1}', JSON.stringify({ ...empty, run: 'x' }), JSON.stringify({ ...empty, run: -1 }), ...broken.map((step) => JSON.stringify({ ...empty, steps: [step] }))]) expect(unpackSave(text), `${text}`).toBeNull();
    expect(unpackSave(JSON.stringify({ ...empty, draft: { begun: 1, rota: { has: [[]], counts: [] }, tilt: 'x', say: { parts: 'more', claims: 'x' }, keep: { claims: false, parts: 1 }, clean: 'no' } }))!.draft)
      .toEqual({ ...noDraft, say: { parts: 'more', claims: null }, keep: { parts: null, claims: false } });
    expect(unpackSave(JSON.stringify({ ...empty, draft: { ...noDraft, rota: half } }))!.draft.rota).toEqual(half);
  });

  it('saves every step at once, and begins again or somewhere else', () => {
    useHarbor.setState(newSave);
    for (const step of steps) expect(doStep(step), step.kind).toBeNull();
    expect(doStep({ kind: 'ask', fact: 'weeks' })).toBe('over');
    another(true);
    expect(workOf(useHarbor.getState())).toEqual(START);
    choose({ tilt: 'faster' });
    plan(half);
    expect(useHarbor.getState().draft).toMatchObject({ rota: half, tilt: null });
    another(false);
    expect(useHarbor.getState()).toEqual({ run: 1, steps: [], draft: noDraft });
    useHarbor.setState(newSave);
  });

  it('asks again for a guess and for the sentences when something new was found', () => {
    useHarbor.setState({ ...newSave, draft: { ...noDraft, tilt: 'none' } });
    doStep(steps[0]!);
    expect(useHarbor.getState().draft.tilt).toBeNull();
    doStep(steps[1]!);
    choose({ say: { parts: 'more', claims: 'less' }, keep: { parts: true, claims: false } });
    doStep(steps[2]!);
    expect(useHarbor.getState().draft).toMatchObject({ say: { parts: null, claims: null }, keep: { parts: true, claims: false } });
    // A step that was refused changes nothing.
    choose({ say: { parts: 'more', claims: 'less' } });
    expect(doStep({ kind: 'ask', fact: 'weeks' })).toBe('time');
    expect(useHarbor.getState().draft.say.parts).toBe('more');
    useHarbor.setState(newSave);
  });

  it('sends only a whole answer, and speaks of templates only to somebody who knows them', () => {
    expect(runStep(noDraft)).toBeNull();
    const whole = { ...noDraft, say: { parts: 'open', claims: 'less' }, keep: { parts: true, claims: false } } as const;
    expect(sendStep(noDraft, false)).toBeNull();
    expect(sendStep(whole, true)).toBeNull();
    expect(sendStep({ ...whole, clean: true }, true)).toMatchObject({ choice: { clean: true } });
    expect(sendStep({ ...whole, clean: true }, false)).toMatchObject({ choice: { clean: false } });
  });
});

describe('the plan at Harbor', () => {
  it('changes only what was pressed', () => {
    const one = press(EVERYBODY, 2, 1, 4);
    expect(one.has.flat(2).filter((has) => !has)).toHaveLength(1);
    expect(one.has[2]![1]![4]).toBe(false);
    expect(press(one, 2, 1, 4)).toEqual(EVERYBODY);
    expect(leaveOut(EVERYBODY, 3, 0).counts).toEqual([[true, true], [true, true], [true, true], [false, true]]);
    expect(fill({ run: 5 }, EVERYBODY, 1, 0, 'none').has.flat(2).filter((has) => !has)).toHaveLength(SEATS);
  });
  it('gives the other half exactly to those who lost the draw', () => {
    const swap = fill({ run: 0 }, half, null, 1, 'other');
    for (let team = 0; team < TEAMS; team++) {
      expect(swap.has[team]![0]).toEqual(lots({ run: 0 }, team));
      expect(swap.has[team]!.map((row) => row.map(Number)).reduce((a, b) => a.map((n, at) => n + b[at]!))).toEqual(Array(SEATS).fill(1));
    }
  });
  it('has a name for every seat', () => {
    expect(teamNames).toHaveLength(TEAMS);
    for (const team of peopleNames) expect(team).toHaveLength(SEATS);
    expect(new Set(peopleNames.flat()).size).toBe(TEAMS * SEATS);
  });
});

describe('what Harbor says', () => {
  it('never hides on which side of the price a range ends', () => {
    expect(rangeText({ low: 0.51, high: 2, fits: 'more' })).toContain('just over +0.5');
    expect(rangeText({ low: 0.49, high: 2, fits: 'open' })).toContain('just under +0.5');
    expect(rangeText({ low: -9, high: 9, fits: 'open' })).toBe('A reply saves somewhere from less than −6 to more than +6 minutes.');
  });
  it('shows the same before the end, whatever nobody has asked about', () => {
    for (let run = 0; run < RUNS; run += 5) {
      const firm = firmOf(run), other = { ...firm, saves: { parts: 9, claims: -9 }, habit: 0.9, queue: 9, teams: { team: 0, second: false, minutes: 9 }, weeks: 9, drafts: 0.9, letters: 99 };
      expect(visible(other, START)).toEqual(visible(firm, START));
      expect(compared(visible(other, START).seen, half, 'parts')).toEqual(compared(firm, half, 'parts'));
    }
  });
  it('tells at the end exactly what was going on and nobody had asked', () => {
    for (let run = 0; run < RUNS; run += 5) {
      const firm = firmOf(run), missed = missedOf(firm, { ...START, asked: ['drafts'] });
      expect(missed).toEqual(FACTS.filter((fact) => fact !== 'drafts' && firm[fact]));
      const seen = seenOf(firm, FACTS), quiet = { asked: {}, odd: null, week: 0 } as const;
      for (const fact of FACTS) { expect(factInfo[fact].asks).toBeTruthy(); expect(foundText(fact, seen) !== foundText(fact, quiet), `${run} ${fact}`).toBe(!!firm[fact]); }
    }
  });
  it('has something to say after every ending, and names a tilt only when there is one', () => {
    for (let run = 0; run < RUNS; run += 4) {
      const firm = firmOf(run), rota = [0, 1].reduce((all, week) => fill(firm, all, null, week, run % 8 ? (week ? 'none' : 'all') : 'lots'), EVERYBODY);
      expect(isReady(firm, rota)).toBe(true);
      const end = endOf(firm, play(firm, [{ kind: 'run', rota, tilt: 'none' }, { kind: 'send', say: { parts: 'more', claims: 'open' }, choice: { keep: { parts: true, claims: false }, clean: false } }]))!, text = lessonsOf(end);
      expect(text.length).toBeGreaterThanOrEqual(2);
      expect(text.join(' ').includes(tiltIn.faster) || text.join(' ').includes(tiltIn.slower)).toBe(end.tilt !== 'none');
      expect(headText(end)).toBeTruthy();
    }
  });
});
