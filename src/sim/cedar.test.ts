import { describe, expect, it } from 'vitest';
import {
  apply, arriving, ASKS, endOf, estimateOf, evidenceOf, faceOf, FIELDS, firmOf, firstOdd, holds, HOURS, hoursLeft, leastHomes, minutesFor, OPEN, plansFor, play, promiseOf, proposalsOf, refusalOf, RUNS, SEARCH, secondOdd, seenOf, SETTLE, SLIPS, stageOf, START, stopsOf, TELLS, TEN, tensOf, TODAY, USUAL, visible, WEEK, weekWith, wrongWith,
  type Ask, type Case, type Firm, type Outcome, type PerSlip, type Plan, type Promised, type Slip, type Step,
} from './cedar';

const firms = Array.from({ length: RUNS }, (_, run) => firmOf(run));
const mean = (all: readonly number[]) => all.reduce((a, b) => a + b, 0) / all.length;
const each = <T>(f: (slip: Slip) => T): PerSlip<T> => ({ meter: f('meter'), paid: f('paid'), merged: f('merged'), note: f('note'), letter: f('letter') });
/** One number, only to compare screens here. The game shows the three results apart. */
const burdenOf = ({ homes, waited, minutes }: Outcome) => homes + waited * 0.05 + minutes * 0.001;
const say: Step = { kind: 'say', said: 'approve' }, ten = Array.from({ length: TEN }, () => say);
const sit = (plan: Plan): Step => ({ kind: 'sit', plan }), ask = (one: Ask): Step => ({ kind: 'ask', ask: one });

/* Every screen in every second firm. */
const some = firms.filter((_, at) => at % 2 === 0), wide = plansFor(3), narrow = new Set(plansFor(2).map((plan) => JSON.stringify(plan)));
const fits = wide.map((plan) => narrow.has(JSON.stringify(plan)));
const table = some.map((firm) => { const cases = proposalsOf(firm, 0); return wide.map((plan, at) => (firm.places === 3 || fits[at] ? burdenOf(weekWith(firm, plan, cases)) : null)); });
const now = some.map((firm) => burdenOf(weekWith(firm, TODAY))), best = table.map((row) => Math.min(...row.filter((x) => x !== null)));
/** 0: today's screen. 1: the best screen of this firm. A screen that does not fit changes nothing. */
const share = (at: number, plan: number) => { const x = table[at]![plan]!; return x === null ? 0 : (now[at]! - x) / (now[at]! - best[at]!); };
const near = (plan: number) => some.filter((_, at) => share(at, plan) > 0.9).length / some.length;

describe('Cedar Basin: the papers', () => {
  it('hold as many mistakes as the firm makes, and each is read from the papers', () => {
    for (const firm of firms) for (const month of [0, 1, 2]) {
      const cases = proposalsOf(firm, month);
      expect(cases.length).toBe(WEEK);
      for (const slip of SLIPS) {
        expect(cases.filter((c) => wrongWith(c) === slip).length, `${firm.run} ${slip}`).toBe(firm.slips[slip]);
        // A mistake never has only one of its facts, and what looks like one is there too.
        for (const c of cases.filter((one) => wrongWith(one) === slip)) expect(firstOdd(c, slip) && secondOdd(c, slip)).toBe(true);
        expect(cases.filter((c) => !wrongWith(c) && firstOdd(c, slip)).length).toBeGreaterThan(0);
      }
    }
  });
  it('never let what goes wrong tell the rest of the firm', () => {
    for (const slip of SLIPS) for (const there of [true, false]) {
      const like = firms.filter((firm) => firm.slips[slip] > 0 === there);
      expect(new Set(like.map((firm) => firm.typed[slip])).size, slip).toBe(2);
      expect(new Set(like.map((firm) => firm.late)).size).toBe(2);
      expect(new Set(like.map((firm) => firm.minutes)).size).toBe(4);
      expect(new Set(like.map((firm) => firm.alike[slip])).size).toBe(4);
    }
  });
});

describe('Cedar Basin: what can be seen', () => {
  it('stops a mistake only where a fact that does not fit reaches Eric', () => {
    for (const firm of firms.slice(0, 12)) for (const c of proposalsOf(firm, 0).filter((one) => wrongWith(one))) for (const plan of wide.filter((_, at) => at % 37 === 0)) {
      const slip = wrongWith(c)!, sent = plan.all || plan.checks.some((check) => firm.typed[check] && firstOdd(c, check)), fact = TELLS[slip].some((field) => plan.on.includes(field)) || (plan.checks.includes(slip) && firm.typed[slip]);
      expect(['both', 'one'].includes(evidenceOf(firm, plan, c))).toBe(sent && fact);
    }
  });
  it('shows nothing of any mistake on the old screen', () => {
    for (const firm of firms) for (const slip of SLIPS) expect(holds(firm, TODAY, slip)).toBe(false);
    for (const firm of firms) expect(weekWith(firm, TODAY).homes).toBe(SLIPS.reduce((n, slip) => n + firm.slips[slip], 0));
  });
  it('asks for a search where only one of two facts is there, also when the proposal is right', () => {
    const firm: Firm = { ...firms[0]!, typed: each(() => true) }, right = proposalsOf(firm, 0).find((c) => !wrongWith(c) && firstOdd(c, 'meter'))!, more = (on: Plan['on']) => minutesFor(firm, { on, checks: [], all: true }, right) - minutesFor(firm, { on, checks: [], all: true }, { ...right, meter: right.bill });
    expect(more(['meter'])).toBeCloseTo(SEARCH);
    expect(more(['meter', 'lives'])).toBeCloseTo(SETTLE);
    expect(more(['paid'])).toBe(0);
  });
  it('sends what a program stops into the same queue', () => {
    for (const firm of some) for (const slip of SLIPS.filter((one) => firm.typed[one])) {
      const without = weekWith(firm, TODAY), checked = weekWith(firm, { ...TODAY, checks: [slip] });
      expect(checked.stopped).toBeGreaterThan(0);
      expect(checked.need).toBeGreaterThan(without.need);
    }
  });
  it('lets a program do nothing with a paper that it cannot read', () => {
    for (const firm of some) for (const slip of SLIPS.filter((one) => !firm.typed[one])) expect(weekWith(firm, { ...TODAY, checks: [slip] })).toEqual(weekWith(firm, TODAY));
  });
  it('makes unread proposals go out in one firm and wait in another', () => {
    for (const firm of some) {
      const plan: Plan = { on: ['note', 'letter'], checks: ['meter', 'paid', 'merged'], all: true }, goes = weekWith({ ...firm, late: 'goes' }, plan), waits = weekWith({ ...firm, late: 'waits' }, plan);
      expect(goes.unread).toBe(waits.unread);
      expect(goes.waited).toBe(0);
      expect(waits.homes).toBeLessThanOrEqual(goes.homes);
      expect(waits.waited > 0).toBe(waits.unread > 0);
      expect(goes.minutes).toBeLessThanOrEqual(firm.minutes);
    }
  });
});

describe('Cedar Basin: no recipe', () => {
  it('has no screen that is nearly the best in more than a third of the firms', () => {
    expect(Math.max(...wide.map((_, at) => near(at)))).toBeLessThanOrEqual(1 / 3);
    expect(Math.max(...wide.map((_, plan) => mean(some.map((__, at) => share(at, plan)))))).toBeLessThan(0.65);
  });
  it('loses in most firms with a program that compares everything, and with a screen that shows as much as it can', () => {
    const everything = wide.map((plan, at) => ({ plan, at })).filter(({ plan }) => plan.checks.length === SLIPS.length), full = wide.map((plan, at) => ({ plan, at })).filter(({ plan }) => plan.on.length >= 2 && !plan.checks.length);
    for (const { at } of [...everything, ...full]) expect(near(at)).toBeLessThan(0.25);
  });
  it('needs every field, every comparison and both queues somewhere', () => {
    const winners = table.map((row, at) => wide[row.indexOf(best[at]!)]!);
    for (const field of FIELDS) expect(winners.some((plan) => plan.on.includes(field)), field).toBe(true);
    for (const slip of SLIPS) expect(winners.some((plan) => plan.checks.includes(slip)), slip).toBe(true);
    expect(new Set(winners.map((plan) => plan.all)).size).toBe(2);
    expect(new Set(winners.map((plan) => JSON.stringify(plan))).size).toBeGreaterThan(some.length / 3);
  });
  it('lets some firms have no screen that stops everything, and the ending knows it', () => {
    const least = some.slice(0, 20).map(leastHomes);
    expect(least.some((homes) => homes > 0)).toBe(true);
    expect(least.some((homes) => homes === 0)).toBe(true);
  });
});

/* A player who asks, takes what was found for the whole firm, and builds the screen that is best for that. */
function plays(asks: readonly Ask[], step: number, trial = false): readonly number[] {
  return some.flatMap((firm, at) => {
    if (at % step) return [];
    // Somebody who sits down at a screen with every comparison only to see what the program can read and what comes.
    const probe: Plan = { on: firm.places === 3 ? ['lives', 'paidfor', 'whose'] : ['lives', 'whose'], checks: SLIPS, all: true }, stopped = new Set<Slip>(), met = new Set<Slip>();
    let work = play(firm, [...ten, ...asks.map(ask)]);
    if (trial) {
      for (work = apply(firm, work, sit(probe)); stageOf(firm, work) === 'again'; work = apply(firm, work, say)) {
        const face = visible(firm, work).face!, found = (slip: Slip) => face.stops.some((one) => one.slip === slip);
        for (const { slip } of face.stops) stopped.add(slip);
        if (found('meter') && face.lives !== face.name) met.add('meter');
        if (found('paid') && face.paidfor === 'this') met.add('paid');
        if (found('merged') && face.whose === 'same') met.add('merged');
      }
      expect(refusalOf(firm, work, sit(TODAY))).toBeNull();
    }
    const { seen, followed } = visible(firm, work), shown = (slip: Slip) => met.has(slip) || followed!.some((one) => one.wrong === slip), week = (n: number) => Math.round((n / 40) * 220);
    const guess: Firm = {
      run: 7, minutes: seen.minutes, places: seen.places, late: seen.late ?? 'goes', typed: seen.typed ?? each((slip) => USUAL.typed[slip] || stopped.has(slip)),
      slips: each((slip) => (seen.opened ? Math.max(shown(slip) ? 3 : 0, Math.round((seen.slips[slip] * WEEK) / seen.opened)) : shown(slip) ? 8 : 2)),
      alike: each((slip) => (seen.good ? week(seen.good.filter((c) => firstOdd(c, slip)).length) : 16)),
      partly: each((slip) => (TELLS[slip][0] === TELLS[slip][1] ? 0 : seen.good ? week(seen.good.filter((c) => secondOdd(c, slip) && !firstOdd(c, slip)).length) : 8)),
    };
    const cases = proposalsOf(guess, 5), chosen = wide.reduce((a, plan, i) => { if (firm.places === 2 && !fits[i]) return a; const by = burdenOf(weekWith(guess, plan, cases)); return by < a.by ? { by, i } : a; }, { by: Infinity, i: 0 });
    return [share(at, chosen.i)];
  });
}

describe('Cedar Basin: finding out', () => {
  it('is worth it, and no single question is enough', () => {
    const blind = mean(plays([], 3)), alone = (['reopen', 'good', 'known', 'late'] as const).map((one) => mean(plays([one], 3))), three = mean(plays(['reopen', 'more', 'known'], 3));
    expect(three).toBeGreaterThan(0.88);
    expect(three).toBeGreaterThan(blind + 0.15);
    for (const one of alone) expect(one).toBeLessThan(0.87);
  }, 30_000);
  it('is not replaced by trying a screen, which costs an hour too', () => {
    const three = mean(plays(['reopen', 'more', 'known'], 3)), trial = mean(plays(['reopen', 'more'], 3, true));
    expect(trial).toBeLessThan(three);
  }, 30_000);
  it('can miss a rare mistake in sixty old approvals, and says how many were opened', () => {
    const missed = firms.filter((firm) => SLIPS.some((slip) => firm.slips[slip] > 0 && !seenOf(firm, ['reopen']).slips[slip])), still = firms.filter((firm) => SLIPS.some((slip) => firm.slips[slip] > 0 && !seenOf(firm, ['reopen', 'more']).slips[slip]));
    expect(missed.length).toBeGreaterThan(0);
    expect(still.length).toBeLessThan(missed.length / 2);
    expect(seenOf(firms[0]!, ['reopen', 'more']).opened).toBe(120);
  });
  it('tells nothing that nobody asked for', () => {
    const changed = (firm: Firm): Firm => ({ ...firm, typed: each((slip) => !firm.typed[slip]), late: firm.late === 'goes' ? 'waits' : 'goes' });
    for (const firm of firms) for (const asked of [[], ['reopen'], ['good']] as const) expect(seenOf(changed(firm), asked)).toEqual(seenOf(firm, asked));
    for (const firm of firms) for (const plan of wide.filter((_, at) => at % 97 === 0)) expect(estimateOf(seenOf(changed(firm), ['good']), plan)).toEqual(estimateOf(seenOf(firm, ['good']), plan));
    expect(estimateOf(seenOf(firms[0]!, []), TODAY).settling).toBeNull();
  });
  it('never reads the week that is counted', () => {
    const { good } = seenOf(firms[0]!, ['good']), counted = new Set(proposalsOf(firms[0]!, 0).map((c) => c.id));
    for (const c of [...good!, ...tensOf(firms[0]!).first, ...tensOf(firms[0]!).second]) expect(counted.has(c.id) && c.id >= 0).toBe(false);
  });
  it('usually tells whether Eric will get through, once papers and right ones were tried, but not always', () => {
    const right = some.flatMap((firm) => { const seen = seenOf(firm, ['good', 'known']); return wide.filter((plan, at) => at % 53 === 0 && plan.on.length <= firm.places).map((plan) => { const { reading, settling } = estimateOf(seen, plan); return reading + settling! <= firm.minutes === weekWith(firm, plan).need <= firm.minutes; }); });
    expect(right.filter(Boolean).length / right.length).toBeGreaterThan(0.85);
    expect(right.every(Boolean)).toBe(false);
  });
});

describe('Cedar Basin: ten proposals', () => {
  it('say what the program found, so that both facts are really there', () => {
    for (const firm of firms.filter((one) => one.typed.paid)) {
      const plan: Plan = { on: ['paidfor'], checks: ['paid'], all: true }, full = proposalsOf(firm, 0).filter((c) => firstOdd(c, 'paid'));
      for (const c of full) expect(faceOf(firm, plan, c).stops).toEqual([{ slip: 'paid', fact: c.paid }]);
      // The money alone never tells which contract it was for.
      if (firm.slips.paid) expect(new Set(full.map((c) => c.paidfor)).size).toBe(2);
    }
  });
  it('have two that look the same and end differently', () => {
    for (const firm of firms) {
      const { first, twins: [bad, right] } = tensOf(firm), a = first[bad]!, b = first[right]!;
      expect(faceOf(firm, TODAY, a)).toEqual(faceOf(firm, TODAY, b));
      expect(wrongWith(a)).not.toBeNull();
      expect(wrongWith(b)).toBeNull();
      expect(evidenceOf(firm, TODAY, a)).toBe('none');
      expect(Math.abs(bad - right)).toBeGreaterThanOrEqual(3);
      expect(faceOf(firm, TODAY, a, true)).not.toEqual(faceOf(firm, TODAY, b, true));
    }
  });
  it('show one kind of mistake, and the places cannot be learned by heart', () => {
    const at = firms.map((firm) => tensOf(firm).first.flatMap((c, i) => (wrongWith(c) ? [i] : [])).join());
    for (const firm of firms) { const { first, second } = tensOf(firm); expect([first.length, second.length]).toEqual([TEN, TEN]); expect(new Set(first.map(wrongWith).filter(Boolean)).size).toBe(1); expect(first.filter(wrongWith).length).toBe(2); expect(new Set([...first, ...second].map((c) => c.id)).size).toBeLessThan(2 * TEN); }
    expect(Math.max(...at.map((one) => at.filter((x) => x === one).length))).toBeLessThan(RUNS / 10);
  });
  it('show only what stands on the screen, until the papers are looked for', () => {
    const firm = firms[4]!, start = visible(firm, START);
    expect(Object.keys(start.face!).sort()).toEqual(['bill', 'days', 'letters', 'name', 'owed', 'stops']);
    expect([start.followed, start.twins]).toEqual([null, null]);
    expect(Object.keys(visible(firm, play(firm, [{ kind: 'look' }])).face!)).toEqual(expect.arrayContaining([...FIELDS]));
    // The next one is closed again.
    expect(visible(firm, play(firm, [{ kind: 'look' }, say])).face).not.toHaveProperty('meter');
    expect(visible(firm, play(firm, ten)).followed!.filter((one) => one.wrong).length).toBe(2);
  });
});

describe('Cedar Basin: the work', () => {
  const plan: Plan = { on: ['lives'], checks: ['meter'], all: true }, stops = each((): Promised => 'no'), send: Step = { kind: 'send', stops };
  it('goes from the chair to the desk, to the own screen, to the letter and to the end', () => {
    for (const firm of firms) {
      let work = START;
      expect(stageOf(firm, work)).toBe('chair');
      expect([refusalOf(firm, work, ask('reopen')), refusalOf(firm, work, sit(plan)), refusalOf(firm, work, send)]).toEqual(['first', 'first', 'first']);
      work = play(firm, ten);
      expect(stageOf(firm, work)).toBe('desk');
      expect([refusalOf(firm, work, say), refusalOf(firm, work, { kind: 'look' }), refusalOf(firm, work, send)]).toEqual(['later', 'later', 'first']);
      work = apply(firm, work, sit(plan));
      expect(stageOf(firm, work)).toBe('again');
      work = play(firm, [...ten, sit(plan), ...ten]);
      expect(stageOf(firm, work)).toBe('letter');
      work = apply(firm, work, send);
      expect(stageOf(firm, work)).toBe('end');
      for (const step of [say, send, sit(plan), ask('late')]) expect(refusalOf(firm, work, step)).toBe('over');
    }
  });
  it('has few hours, few looks and few new screens', () => {
    const firm = firms[0]!, desk = play(firm, ten);
    expect(refusalOf(firm, desk, ask('more'))).toBe('first');
    const used = play(firm, [...ten, ask('reopen'), ask('more'), ask('known')]);
    expect(hoursLeft(used)).toBe(0);
    expect(ASKS.length).toBeGreaterThan(HOURS);
    expect([refusalOf(firm, used, ask('late')), refusalOf(firm, used, ask('known'))]).toEqual(['time', 'again']);
    const looked = play(firm, Array.from({ length: OPEN }, (): Step[] => [{ kind: 'look' }, say]).flat());
    expect(refusalOf(firm, looked, { kind: 'look' })).toBe('time');
    expect(refusalOf(firm, play(firm, [{ kind: 'look' }]), { kind: 'look' })).toBe('again');
    expect(refusalOf(firm, play(firm, [...ten, ask('reopen'), ask('known'), sit(plan)]), sit(plan))).toBeNull();
    // Another screen of one's own takes an hour, the first one does not.
    expect(hoursLeft(play(firm, [...ten, sit(plan)]))).toBe(HOURS);
    expect(refusalOf(firm, play(firm, [...ten, ask('reopen'), ask('known'), sit(plan), sit(plan)]), sit(plan))).toBe('time');
    expect(refusalOf(firm, desk, sit({ on: FIELDS.slice(0, firm.places + 1), checks: [], all: true }))).toBe('places');
    expect(refusalOf(firm, desk, sit({ on: [], checks: [], all: false }))).toBe('nothing');
  });
  it('counts the round that was played, also after its last proposal', () => {
    const firm = firms.find((one) => one.typed.meter)!, own: Plan = { on: ['lives'], checks: ['meter'], all: false }, came = arriving(firm, own), done = visible(firm, play(firm, [...ten, sit(own), ...came.map(() => say)]));
    expect(came.length).toBeLessThan(TEN);
    expect([done.stage, done.at, done.of, done.face]).toEqual(['letter', came.length, came.length, null]);
  });
  it('always has a next step, whatever was done before', () => {
    const steps: readonly Step[] = [say, { kind: 'look' }, ...ASKS.map(ask), sit(plan), sit({ on: [], checks: ['note'], all: false }), send];
    for (const firm of some) {
      let work = START, seed = firm.run + 1;
      for (let i = 0; i < 60 && stageOf(firm, work) !== 'end'; i++) {
        const open = steps.filter((step) => !refusalOf(firm, work, step));
        expect(open.length, `${firm.run} ${JSON.stringify(work)}`).toBeGreaterThan(0);
        seed = (seed * 1103515245 + 12345) % 2147483648;
        work = apply(firm, work, open[seed % open.length]!);
      }
      expect(['chair', 'desk'].includes(stageOf(firm, work))).toBe(false);
    }
  });
  it('can be finished with every screen, also one to which nothing comes', () => {
    let empty = 0;
    for (const firm of firms.slice(0, 40)) for (const one of wide.filter((other, at) => at % 61 === firm.run && other.on.length <= firm.places)) {
      const came = arriving(firm, one), work = play(firm, [...ten, sit(one), ...came.map(() => say), send]);
      if (!came.length) empty++;
      expect(endOf(firm, work), `${firm.run} ${JSON.stringify(one)}`).not.toBeNull();
    }
    expect(empty).toBeGreaterThan(0);
  }, 30_000);
});

describe('Cedar Basin: the ending', () => {
  it('does not promise protection when one more mistake no longer fits into the week', () => {
    let tight = 0;
    for (const firm of some.filter((one) => one.late === 'goes')) for (const plan of wide.filter((other, at) => at % 7 === 0 && other.on.length <= firm.places)) {
      const { need, unread } = weekWith(firm, plan);
      if (!unread && need > firm.minutes - 1) { tight++; for (const slip of SLIPS) if (plan.checks.includes(slip) && firm.typed[slip] && !plan.on.includes(TELLS[slip][1])) expect(holds(firm, plan, slip)).toBe(false); }
    }
    expect(tight).toBeGreaterThan(0);
  });
  const finish = (firm: Firm, plan: Plan, stops: PerSlip<Promised>) => endOf(firm, play(firm, [...ten, sit(plan), ...arriving(firm, plan).map(() => say), { kind: 'send', stops }]))!;
  it('judges the letter by the screen, not by what happened to occur', () => {
    for (const firm of some.slice(0, 15)) for (const plan of wide.filter((other, at) => at % 701 === 0 && other.on.length <= firm.places)) {
      const truth = each((slip) => promiseOf(firm, plan, slip)), right = finish(firm, plan, truth), wrong = finish(firm, plan, each((slip): Promised => (truth[slip] === 'yes' ? 'no' : 'yes'))), open = finish(firm, plan, each((): Promised => 'time'));
      // “Only if he gets that far” is too much where nothing shows it, and too careful where there is time.
      expect([open.over, open.under, open.open]).toEqual([SLIPS.filter((slip) => truth[slip] === 'no'), [], SLIPS.filter((slip) => truth[slip] === 'yes')]);
      expect([right.over, right.under, right.open]).toEqual([[], [], []]);
      expect([...wrong.over, ...wrong.under].sort()).toEqual([...SLIPS].sort());
      // The week never shows a mistake that the screen was said to stop.
      for (const slip of SLIPS) if (truth[slip] === 'yes') expect(right.week.cut[slip], `${firm.run} ${slip}`).toBe(0);
    }
  });
  it('never calls it a miss that nothing on the screen could show', () => {
    for (const firm of some.slice(0, 15)) {
      const { first, second } = finish(firm, { on: ['lives'], checks: ['paid'], all: false }, each((): Promised => 'no'));
      for (const one of first) expect(one.evidence).toBe('none');
      for (const one of second) expect(one.said === null).toBe(one.evidence === 'unsent');
    }
  });
  it('keeps the three results apart, and never does worse than the least', () => {
    for (const firm of some.slice(0, 15)) {
      const ending = finish(firm, { on: ['lives', 'note'], checks: ['meter'], all: true }, each((): Promised => 'no'));
      // What nobody has read is no protection, so only screens that Eric can finish are compared with the least.
      if (!ending.week.unread) expect(ending.least).toBeLessThanOrEqual(ending.week.homes);
      expect(ending.before.homes).toBeGreaterThan(0);
      expect(Object.keys(ending)).not.toContain('score');
    }
  });
  it('draws every firm the same way again', () => {
    for (const firm of firms) { expect(firmOf(firm.run + RUNS)).toEqual(firm); expect(proposalsOf(firm, 0)).toEqual(proposalsOf(firm, 0)); }
    const one: Case = proposalsOf(firms[0]!, 0)[0]!;
    expect(stopsOf(firms[0]!, { on: [], checks: SLIPS, all: true }, one)).toEqual(stopsOf(firms[0]!, { on: [], checks: [...SLIPS], all: true }, one));
  });
});
