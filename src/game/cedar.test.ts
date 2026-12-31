import { describe, expect, it } from 'vitest';
import { headText, kindText, lessonsOf, looksWrong, paperText } from '../levels/cedar';
import { arriving, ASKS, endOf, firmOf, HOURS, play, proposalsOf, RUNS, SLIPS, START, TEN, TODAY, visible, wrongWith, type Plan, type Step } from '../sim/cedar';
import { another, choose, compare, doStep, newSave, noDraft, pageOf, press, sendStep, stateOf, unpackSave, useCedar, workOf, type Save } from './cedar';

const plan: Plan = { on: ['lives', 'paidfor'], checks: ['meter', 'paid'], all: true };
const say: Step = { kind: 'say', said: 'approve' }, ten = Array<Step>(TEN).fill(say), sit: Step = { kind: 'sit', plan }, yes = { meter: 'yes', paid: 'yes', merged: 'yes', note: 'yes', letter: 'yes' } as const;
const steps: readonly Step[] = [{ kind: 'look' }, ...ten, { kind: 'ask', ask: 'reopen' }, sit, ...ten, { kind: 'send', stops: yes }];
const save: Save = { ...newSave, steps };

describe('the save of Cedar Basin', () => {
  it('goes on from its steps after a reload', () => {
    const loaded = unpackSave(JSON.stringify(save))!;
    expect(workOf(loaded)).toEqual(workOf(save));
    expect(workOf(loaded)).toMatchObject({ asked: ['reopen'], sits: 1, plan, sent: yes });
    expect([newSave, { ...newSave, draft: { ...noDraft, begun: true } }, { ...save, steps: steps.slice(0, 3) }, save].map(stateOf)).toEqual(['new', 'open', 'open', 'done']);
  });

  it('refuses what it cannot read, and cleans a screen that does not exist', () => {
    const empty = { run: 0, steps: [] };
    const broken = [null, {}, { kind: 'say', said: 'maybe' }, { kind: 'ask', ask: 'x' }, { kind: 'sit', plan: { on: ['x'], checks: [], all: true } }, { kind: 'sit', plan: { on: ['meter', 'meter'], checks: [], all: true } }, { kind: 'send', stops: { meter: 'yes', note: true } }];
    for (const text of [null, '', '{', '[]', '{"run":1}', JSON.stringify({ ...empty, run: 'x' }), JSON.stringify({ ...empty, run: -1 }), ...broken.map((step) => JSON.stringify({ ...empty, steps: [step] }))]) expect(unpackSave(text), `${text}`).toBeNull();
    const clean = (draft: unknown) => unpackSave(JSON.stringify({ ...empty, draft }))!.draft;
    expect(clean({ begun: 1, at: 'x', plan: { on: ['meter', 'lives', 'paid', 'note'], checks: [], all: true }, say: { meter: 'time', paid: 'x' } })).toEqual({ ...noDraft, say: { ...noDraft.say, meter: 'time' } });
    expect(clean({ ...noDraft, plan: { on: [], checks: [], all: false } }).plan).toEqual(TODAY);
    expect(clean({ ...noDraft, plan }).plan).toEqual(plan);
  });

  it('saves every step at once, and begins again or somewhere else', () => {
    useCedar.setState(newSave);
    for (const step of steps) expect(doStep(step), step.kind).toBeNull();
    expect(doStep({ kind: 'ask', ask: 'late' })).toBe('over');
    another(true);
    expect(workOf(useCedar.getState())).toEqual(START);
    another(false);
    expect(useCedar.getState()).toEqual({ run: 1, steps: [], draft: noDraft });
    useCedar.setState(newSave);
  });

  it('asks again what Janet should hear when the screen or the knowledge has changed', () => {
    useCedar.setState(newSave);
    for (const step of ten) doStep(step);
    for (const step of [{ kind: 'ask', ask: 'late' }, sit] as const) {
      choose({ say: yes });
      expect(doStep(step)).toBeNull();
      expect(sendStep(useCedar.getState().draft)).toBeNull();
    }
    choose({ say: yes });
    expect(sendStep(useCedar.getState().draft)).toEqual({ kind: 'send', stops: yes });
    // A step that was refused changes nothing.
    expect(doStep({ kind: 'ask', ask: 'late' })).not.toBeNull();
    expect(useCedar.getState().draft.say).toEqual(yes);
    useCedar.setState(newSave);
  });

  it('always opens a page that fits the work, whatever the draft says', () => {
    const firm = firmOf(0), work = (list: readonly Step[]) => play(firm, list), at = (list: readonly Step[], where: 'past' | 'desk' | 'seat', begun = false) => pageOf(firm, work(list), { ...noDraft, at: where, begun });
    expect([at([], 'desk'), at([], 'past', true), at([say], 'past')]).toEqual(['start', 'chair', 'chair']);
    expect([at(ten, 'past'), at(ten, 'desk'), at(ten, 'seat')]).toEqual(['past', 'desk', 'desk']);
    const sat = [...ten, sit], done = [...sat, ...arriving(firm, plan).map(() => say)];
    expect([at(sat, 'seat'), at(sat, 'desk'), at(done, 'seat'), at(done, 'past'), at(done, 'desk')]).toEqual(['again', 'desk', 'letter', 'letter', 'desk']);
    expect(at([...done, { kind: 'send', stops: yes }], 'desk')).toBe('end');
  });
});

describe('the screen in work', () => {
  it('has only as many fields as there are places', () => {
    const two = press(press(TODAY, 'lives', 2), 'note', 2);
    expect(two.on).toEqual(['lives', 'note']);
    expect(press(two, 'paid', 2)).toEqual(two);
    expect(press(two, 'lives', 2).on).toEqual(['note']);
  });
  it('sends everything to Eric when nothing is compared', () => {
    const some = { ...compare(compare(TODAY, 'paid'), 'meter'), all: false };
    expect(some.checks).toEqual(['meter', 'paid']);
    expect(compare(some, 'paid')).toEqual({ on: [], checks: ['meter'], all: false });
    expect(compare(compare(some, 'paid'), 'meter')).toEqual(TODAY);
  });
});

describe('what Cedar Basin says', () => {
  it('has a reason in the papers for every proposal, wrong or only odd', () => {
    for (let run = 0; run < RUNS; run += 6) for (const c of proposalsOf(firmOf(run), 1)) {
      const text = paperText(c);
      expect(text.endsWith('It was right.'), text).toBe(!wrongWith(c));
      expect(text === 'It was right.').toBe(!wrongWith(c) && !looksWrong(c));
    }
  });
  it('shows on the desk nothing that nobody has found out', () => {
    for (let run = 0; run < RUNS; run += 5) {
      const { seen } = visible(firmOf(run), play(firmOf(run), ten));
      expect([seen.good, seen.typed, seen.late, seen.opened, ...SLIPS.map((slip) => seen.slips[slip])]).toEqual([null, null, null, 0, 0, 0, 0, 0, 0]);
    }
    expect(ASKS.length).toBeGreaterThan(HOURS);
  });
  it('has something to say after every ending, and never praises a screen that stops nothing', () => {
    const heads = new Set<string>();
    for (let run = 0; run < RUNS; run += 3) for (const own of [TODAY, plan, { on: ['note'], checks: SLIPS, all: false }] as const) {
      const firm = firmOf(run), end = endOf(firm, play(firm, [...ten, { kind: 'sit', plan: own }, ...arriving(firm, own).map(() => say), { kind: 'send', stops: yes }]))!, head = headText(end);
      heads.add(head);
      const lessons = lessonsOf(end).join(' ');
      expect(lessons).toBeTruthy();
      // An unfinished pile is no proof that nothing better was possible.
      if (end.week.unread) expect(/No screen that|Every mistake of this week/.test(lessons) || /Nobody could|say no now/.test(head)).toBe(false);
      if (lessons.includes('No screen that')) expect(end.least).toBeGreaterThan(0);
      expect(head === 'He still cannot see it').toBe(end.week.homes >= end.before.homes);
      for (const slip of SLIPS) expect(kindText(firm, own, end, slip).startsWith(`${end.week.cut[slip]} of`)).toBe(end.week.cut[slip] > 0);
    }
    expect(heads.size).toBeGreaterThanOrEqual(4);
  });
});
