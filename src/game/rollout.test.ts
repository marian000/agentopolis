import { expect, it } from 'vitest';
import { at, everyEarly, everyLate, forecast, KINDS, NOTHING_LATER, play, quarterOf, WEEKS, type Late, type Step } from '../sim/rollout';
import { dangersOf, draftOf, happenedIn, pilesOf } from './rollout';

const open: readonly Step[] = [{ do: 'try' }, ...KINDS.map((kind): Step => ({ do: 'open', kind }))];
const all: Late = { setting: true, tests: true, table: true, sam: 'guide', take: KINDS };

it('keeps only what may be chosen, also from a damaged save', () => {
  expect(draftOf(play(0, []), all)).toEqual({ ...NOTHING_LATER, setting: true, tests: true });
  expect(draftOf(play(0, [{ do: 'try' }, { do: 'open', kind: 'wrong' }]), all).take).toEqual(['wrong']);
  const visit = play(0, [...open, { do: 'early', plan: { setting: true, tests: false, take: ['right'] } }]);
  // A new wave needs its own slips, and nothing is built twice.
  expect(draftOf(visit, all)).toEqual({ ...all, setting: false, take: [] });
  // Whatever stands in the save, the cleaned plan can be played.
  for (const steps of [open, [...open, { do: 'early', plan: { setting: true, tests: true, take: [] } } as Step]]) {
    const plan = draftOf(play(0, steps), all);
    const after = play(0, [...steps, steps === open ? { do: 'early', plan: { setting: plan.setting, tests: plan.tests, take: plan.take } } : { do: 'late', plan }]);
    expect(steps === open ? after.early : after.late).toBeDefined();
  }
});

it('shows no pile before the reader was tried, and reads the slips again with what is built', () => {
  expect(pilesOf(play(0, []), NOTHING_LATER)).toEqual([]);
  const visit = play(0, open);
  const kinds = (draft: Late) => pilesOf(visit, draft).map(({ verdict, help }) => [verdict, help]);
  expect(kinds(NOTHING_LATER)).toEqual([['right', undefined], ['wrong', undefined], ['asks', undefined]]);
  expect(kinds({ ...NOTHING_LATER, setting: true })[1]).toEqual(['right', 'setting']);
  // By hand the reader is right too, at another price.
  expect(kinds({ ...NOTHING_LATER, take: ['wrong'] })[1]).toEqual(['right', 'hand']);
  expect(kinds({ ...NOTHING_LATER, table: true })[2]).toEqual(['right', 'table']);
});

it('says every danger that the calendar holds, and none where all goes well', () => {
  const quarter = quarterOf(0);
  const visit = play(0, open);
  let [good, bad] = [0, 0];
  for (const early of everyEarly(quarter)) for (const late of everyLate(quarter.next, early).filter((_, i) => i % 3 === 0)) {
    const next = play(0, [...open, { do: 'early', plan: early }, ...open]);
    const result = forecast(next, late);
    const dangers = dangersOf(result);
    if (result.ended !== undefined) expect(dangers).toEqual([{ what: 'ends', week: result.ended }]);
    else if (!result.holds) expect(dangers.some(({ what }) => what === 'later' || what === 'grows')).toBe(true);
    if (dangers.length) bad += 1;
    else { good += 1; expect([result.holds, result.waiting, result.owed]).toEqual([true, 0, 0]); }
    // Each week is told once, in order, and nothing is told of a week that has not come.
    const told = happenedIn(result, quarter, at.letter, at.news - 1).map(({ week }) => week);
    expect(told).toEqual([...told].sort((a, b) => a - b));
    expect(Math.max(0, ...told)).toBeLessThan(at.news);
    expect(happenedIn(result, quarter, 1, WEEKS).filter(({ what }) => what === 'ended')).toHaveLength(result.ended === undefined ? 0 : 1);
  }
  expect(Math.min(good, bad)).toBeGreaterThan(0);
  // In week 3 nothing on the screen may depend on who comes.
  expect(forecast(visit, all).weeks).toEqual(forecast(play(1, open), all).weeks);
});
