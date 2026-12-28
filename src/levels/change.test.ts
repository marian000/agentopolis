import { describe, expect, it } from 'vitest';
import { changeIdeas } from '../game/change';
import {
  apply, BETTER, bestRelease, boxCounts, canDo, CHANGES, dayCounts, endOf, eveningOf, everyRelease, everySeen, factOf, factShown, FIRST_TRY, fitsOf, HALF_HOURS, hotelDay, isReadable, isWrong, ODD_JOB, outcomeAt, outcomeOf, play, reasonsFor, replayed, RETRY_SPLITS, startChecks, weekSplits, WINS, WRONG_PART,
  type ChangeId, type Fact, type Release, type Seen, type Step, type TestKind, type Truth,
} from '../sim/change';
import { changeInfo } from './change';
import { hints, ideas } from './help';

/*
 * The search below knows the rules, but not the truth of the evening. A read or a replay leaves some truths out and
 * never makes one of the others more likely, so what the player knows is a list of truths that are still possible.
 * The new model has nothing to do with the hotel or the dates, so it is counted apart.
 */

const both = [true, false];
const truths: readonly Truth[] = both.flatMap((books) => both.flatMap((own) => both.flatMap((asks) => both.map((keeps) => ({ books, own, asks, keeps, better: true })))));
const facts: readonly Fact[] = ['books', 'own', 'keeps'];
const changeOf: Readonly<Record<Fact, ChangeId>> = { books: 'prepare', own: 'memory', keeps: 'reader' };
const releases = everyRelease.filter((release) => !release.includes('model'));
const hotelReleases = releases.filter((release) => release.length > 0 && !release.includes('reader'));
const mean = (list: readonly number[]) => list.reduce((sum, one) => sum + one, 0) / list.length;
const nameOf = (release: Release) => release.join('+') || 'nothing';

/* Nora's model */

const choose = (n: number, k: number): number => (k === 0 ? 1 : (choose(n - 1, k - 1) * n) / k);
const chance = (wins: number, p: number) => choose(RETRY_SPLITS, wins) * p ** wins * (1 - p) ** (RETRY_SPLITS - wins);
/** What the new model brings on average, for somebody who thinks that it is better with this chance. */
const modelWorth = (seen: Seen, better: number) => weekSplits(seen) * WRONG_PART * (2 * (better * WINS.better + (1 - better) * WINS.worse) - 1);
/** What another 100 requests add, on average. */
const retryGain = (seen: Seen) => Array.from({ length: RETRY_SPLITS + 1 }, (_, wins) => {
  const good = BETTER * chance(wins, WINS.better);
  const bad = (1 - BETTER) * chance(wins, WINS.worse);
  return (good + bad) * Math.max(0, modelWorth(seen, good / (good + bad)));
}).reduce((sum, one) => sum + one, 0) - Math.max(0, modelWorth(seen, BETTER));

/* The hotel and the dates */

type Check = { readonly do: 'read'; readonly fact: Fact } | { readonly do: 'replay'; readonly release: Release } | { readonly do: 'test'; readonly kind: TestKind } | { readonly do: 'retry' };
const checkName = (check: Check) => (check.do === 'read' ? `read ${check.fact}` : check.do);

interface World { readonly seen: Seen; readonly possible: readonly Truth[]; readonly worth: ReadonlyMap<string, ReadonlyMap<Truth, number>> }
const worldOf = (seen: Seen): World => {
  const possible = truths.filter((truth) => seen.proof === 'none' || truth[seen.proof]);
  return { seen, possible, worth: new Map(releases.map((release) => [nameOf(release), new Map(possible.map((truth) => [truth, outcomeAt({ ...seen, ...truth }, release).total]))])) };
};
const worlds = everySeen.map(worldOf);
const worthOf = ({ worth }: World, release: Release, known: readonly Truth[]) => mean(known.map((truth) => worth.get(nameOf(release))!.get(truth)!));
const wisest = (world: World, known: readonly Truth[], among = releases) => among.reduce((best, release) => (worthOf(world, release, known) > worthOf(world, best, known) ? release : best));

/** The truths that are still possible, split by what the check shows. A replay takes the reader along, it costs nothing. */
function splitBy({ seen }: World, known: readonly Truth[], tests: readonly TestKind[], check: Check): readonly (readonly Truth[])[] {
  const groups = new Map<string, Truth[]>();
  for (const truth of known) {
    const shown = check.do === 'read' ? String(truth[check.fact]) : check.do === 'replay' ? JSON.stringify(replayed({ ...seen, ...truth }, { release: [...check.release, 'reader'], tests })) : '';
    groups.set(shown, [...(groups.get(shown) ?? []), truth]);
  }
  return [...groups.values()];
}

interface Best { readonly value: number; readonly checks: readonly Check[] }
/** The best way to spend what is left, and every first check that reaches it. */
function searcher(world: World) {
  const { seen } = world;
  const gain = retryGain(seen);
  const seenBefore = new Map<string, Best>();
  const search = (known: readonly Truth[], left: number, tests: readonly TestKind[], retried: boolean): Best => {
    const key = [known.map((truth) => truths.indexOf(truth)), left, [...tests].sort(), retried].join('|');
    const old = seenBefore.get(key);
    if (old) return old;
    let best: { value: number; checks: Check[] } = { value: worthOf(world, wisest(world, known), known) + left * ODD_JOB, checks: [] };
    const box = boxCounts(seen, tests);
    const checks: Check[] = left === 0 ? [] : [
      ...facts.filter((fact) => isReadable(seen, changeOf[fact])).map((fact) => ({ do: 'read' as const, fact })),
      ...hotelReleases.map((release) => ({ do: 'replay' as const, release })),
      ...(left > 1 ? (['move', 'double'] as const).filter((kind) => box[kind] === 0).map((kind) => ({ do: 'test' as const, kind })) : []),
      ...(retried ? [] : [{ do: 'retry' as const }]),
    ];
    for (const check of checks) {
      const next = check.do === 'test' ? [...tests, check.kind] : tests;
      const parts = check.do === 'test' || check.do === 'retry' ? [known] : splitBy(world, known, tests, check);
      if (parts.length < 2 && (check.do === 'read' || check.do === 'replay')) continue;
      const value = parts.reduce((sum, part) => sum + (part.length / known.length) * search(part, left - 1, next, retried || check.do === 'retry').value, 0) + (check.do === 'retry' ? gain : 0);
      if (value > best.value + 1e-6) best = { value, checks: [check] };
      else if (best.checks.length > 0 && value > best.value - 1e-6) best.checks.push(check);
    }
    seenBefore.set(key, best);
    return best;
  };
  return search;
}

const answers = worlds.map((world) => ({ world, best: searcher(world)(world.possible, HALF_HOURS, [], false) }));

/** Always the same checks, in the same order, and then a rule for the release. A check that shows nothing is left out. */
function follow(world: World, checks: readonly Check[], rule: (known: readonly Truth[]) => Release, model: 'wise' | 'always' | 'never' = 'wise'): number {
  const go = (known: readonly Truth[], left: number, tests: readonly TestKind[], rest: readonly Check[]): number => {
    const [check, ...others] = rest;
    if (!check || left === 0) return worthOf(world, rule(known), known) + left * ODD_JOB;
    if (check.do === 'test') return boxCounts(world.seen, tests)[check.kind] > 0 ? go(known, left, tests, others) : go(known, left - 1, [...tests, check.kind], others);
    const parts = check.do === 'read' && !isReadable(world.seen, changeOf[check.fact]) ? [known] : splitBy(world, known, tests, check);
    if (parts.length < 2) return go(known, left, tests, others);
    return parts.reduce((sum, part) => sum + (part.length / known.length) * go(part, left - 1, tests, others), 0);
  };
  const worth = modelWorth(world.seen, BETTER);
  return go(world.possible, HALF_HOURS, [], checks) + (model === 'always' ? worth : model === 'wise' ? Math.max(0, worth) : 0);
}

const everything: Release = ['prepare', 'send', 'memory', 'reader'];
const reads: readonly Check[] = facts.map((fact) => ({ do: 'read', fact }));
const replayAll: Check = { do: 'replay', release: ['prepare', 'send', 'memory'] };
const tests: readonly Check[] = [{ do: 'test', kind: 'move' }, { do: 'test', kind: 'double' }];

const habits: Readonly<Record<string, (world: World) => number>> = {
  'release everything': (world) => follow(world, [], () => everything, 'always'),
  'release nothing': (world) => follow(world, [], () => [], 'never'),
  'decide without looking': (world) => follow(world, [], (known) => wisest(world, known)),
  'read, judge one by one': (world) => follow(world, reads, (known) => everything.filter((change) => worthOf(world, [change], known) > 0)),
  'read, judge together': (world) => follow(world, reads, (known) => wisest(world, known)),
  'one change only': (world) => follow(world, reads, (known) => wisest(world, known, releases.filter((release) => release.length < 2)), 'never'),
  'never without the desk': (world) => follow(world, reads, (known) => wisest(world, known, releases.filter((release) => !release.includes('send')))),
  'one replay of all': (world) => follow(world, [replayAll], (known) => wisest(world, known)),
  'replay all, then read': (world) => follow(world, [replayAll, ...reads], (known) => wisest(world, known)),
  'fill the box, then replay all': (world) => follow(world, [...tests, replayAll], (known) => wisest(world, known)),
};
const bestValue = ({ world, best }: (typeof answers)[number]) => best.value + Math.max(0, modelWorth(world.seen, BETTER));
const lost = Object.fromEntries(Object.entries(habits).map(([name, habit]) => [name, answers.map((answer) => bestValue(answer) - habit(answer.world))]));

const everyTruth = truths.flatMap((truth) => both.map((better) => ({ ...truth, better })));
const everyCell = worlds.flatMap(({ seen, possible }) => possible.map((truth) => ({ ...seen, ...truth })));
const totalOf = (evening: Seen & Truth, ...release: Release) => outcomeAt(evening, release).total;
const evenings = Array.from({ length: 4000 }, (_, run) => eveningOf(run));
const share = <T>(list: readonly T[], test: (one: T) => boolean) => list.filter(test).length / list.length;

describe('the evenings', () => {
  it('are the same for the same number', () => {
    for (const run of [0, 1, 17]) expect(eveningOf(run)).toEqual(evenings[run]);
  });

  it('show everything that can be seen, and an agent never proves something false', () => {
    const key = ({ full, shared, box, proof }: Seen) => [full, shared, box, proof].join();
    expect(new Set(evenings.map(key))).toEqual(new Set(everySeen.map(key)));
    for (const evening of evenings) if (evening.proof !== 'none') expect(evening[evening.proof]).toBe(true);
  });

  it('give no sign of the truth before the first check', () => {
    for (const fact of ['books', 'own', 'asks', 'keeps', 'better'] as const) {
      const expected = fact === 'better' ? BETTER : 0.5;
      const open = evenings.filter((evening) => evening.proof !== fact);
      for (const part of [open.filter((one) => one.full), open.filter((one) => !one.full), open.filter((one) => one.shared), open.filter((one) => !one.shared), ...(['none', 'move', 'double'] as const).map((box) => open.filter((one) => one.box === box))]) {
        expect(Math.abs(share(part, (one) => one[fact]) - expected), fact).toBeLessThan(0.05);
      }
    }
  });

  it('begin with two good changes that break a booking, and old messages that do not show it', () => {
    const first = eveningOf(0);
    expect(outcomeOf(first, ['prepare']).total).toBeGreaterThan(0);
    expect(outcomeOf(first, ['send']).total).toBeGreaterThan(0);
    expect(outcomeOf(first, ['prepare', 'send']).total).toBeLessThan(0);
    const pair: Release = ['prepare', 'send'];
    expect(replayed(first, { release: pair, tests: [] }).handled.some(isWrong)).toBe(false);
    expect(replayed(first, { release: pair, tests: ['move'] }).handled.some(isWrong)).toBe(true);
  });
});

describe('every message', () => {
  const days = everyCell.flatMap((evening) => hotelReleases.map((release) => ({ evening, release, ...hotelDay(evening, release) })));

  it('is handled once, for a guest of its own', () => {
    for (const { evening, handled } of days) {
      const counts = dayCounts(evening);
      expect(handled).toHaveLength(counts.question + counts.move + counts.double);
      expect(new Set(handled.map((one) => one.guest)).size).toBe(handled.length);
    }
  });

  it('goes past the front desk only when it is finished and the release sends it', () => {
    for (const { release, handled } of days) for (const one of handled) expect(one.direct).toBe(one.finished && release.includes('send'));
  });

  it('is wrong only when nobody read it, and never when it is an easy question', () => {
    for (const { release, handled, wrong } of days) {
      if (!release.includes('send')) expect(wrong).toBe(0);
      for (const one of handled) {
        if (one.kind === 'question') expect(one.fault).toBeUndefined();
        if (one.booked) expect(one.to).toBe(one.guest);
        if (one.kind === 'move' && one.finished) expect(one.fault === undefined).toBe(one.booked && one.to === one.guest);
      }
    }
  });

  it('carries the name of another guest only when replies are reused and not kept apart', () => {
    for (const { evening, release, handled } of days) {
      expect(handled.some((one) => one.to !== one.guest)).toBe(release.includes('memory') && release.includes('prepare') && !evening.own);
    }
  });
});

describe('the changes together', () => {
  it('make good changes bad: the first two help alone, and the pair loses when the booking book stays as it was', () => {
    for (const evening of everyCell) {
      const [prepare, send, pair] = [totalOf(evening, 'prepare'), totalOf(evening, 'send'), totalOf(evening, 'prepare', 'send')];
      expect(prepare).toBeGreaterThan(0);
      if (evening.books) expect(pair).toBeGreaterThan(send);
      else expect(pair).toBeLessThan(send);
      // An assistant that never asks for help also sends half answers, and they can cost more than the desk saves.
      if (!evening.asks) continue;
      expect(send).toBeGreaterThan(0);
      if (evening.books) expect(pair).toBeGreaterThan(prepare);
    }
  });

  it('break again when replies are reused for the wrong guest', () => {
    for (const evening of everyCell.filter((one) => one.books)) {
      const more = totalOf(evening, 'prepare', 'send', 'memory') - totalOf(evening, 'prepare', 'send');
      expect(more > 0).toBe(evening.own);
    }
  });

  it('leave no release that is right on most evenings', () => {
    const best = worlds.flatMap((world) => world.possible.map((truth) => nameOf(wisest(world, [truth]))));
    expect(new Set(best).size).toBeGreaterThanOrEqual(8);
    for (const name of new Set(best)) expect(share(best, (one) => one === name), name).toBeLessThan(0.25);
  });
});

describe('ways to check', () => {
  const average = (name: string) => mean(lost[name]!);

  it('never beat the best plan', () => {
    for (const [name, list] of Object.entries(lost)) for (const one of list) expect(one, name).toBeGreaterThan(-1e-6);
  });

  it('cost a lot when somebody releases everything, nothing or one thing, or judges the changes one by one', () => {
    for (const name of ['release everything', 'release nothing', 'one change only', 'read, judge one by one']) expect(average(name), name).toBeGreaterThan(70);
    expect(average('never without the desk')).toBeGreaterThan(40);
    for (const name of ['release everything', 'release nothing', 'decide without looking', 'read, judge one by one', 'one change only', 'never without the desk']) expect(Math.min(...lost[name]!), name).toBeGreaterThan(ODD_JOB);
  });

  it('are worth the time: the same reads, judged together, save most of the loss', () => {
    expect(average('read, judge together')).toBeLessThan(average('decide without looking') / 2);
    expect(average('read, judge together')).toBeLessThan(average('read, judge one by one') / 5);
  });

  it('that are good habits still miss something on most evenings', () => {
    for (const name of ['read, judge together', 'one replay of all', 'replay all, then read', 'fill the box, then replay all']) {
      expect(average(name), name).toBeGreaterThan(2);
      expect(share(lost[name]!, (one) => one < 1), name).toBeLessThan(0.5);
    }
  });

  it('always begin with a check, and not always with the same one', () => {
    const first = answers.map(({ best }) => new Set(best.checks.map(checkName)));
    for (const one of first) expect(one.size).toBeGreaterThan(0);
    for (const name of ['read books', 'read own', 'read keeps', 'replay', 'test', 'retry']) {
      const often = share(first, (one) => one.has(name));
      expect(often, name).toBeGreaterThan(0);
      expect(often, name).toBeLessThan(0.7);
    }
  });

  it('can show every wrong reply and every wrong date before the release, in the time there is', () => {
    for (const evening of everyCell) {
      const missing = (['move', 'double'] as const).filter((kind) => boxCounts(evening)[kind] === 0);
      expect(missing.length + 1).toBeLessThanOrEqual(HALF_HOURS);
      for (const release of releases) {
        const { wrong, dates } = outcomeAt(evening, release);
        const { handled, slips } = replayed(evening, { release, tests: missing });
        const faults = (list: typeof handled) => new Set(list.filter(isWrong).map((one) => one.fault));
        expect(faults(handled)).toEqual(faults(hotelDay(evening, release).handled));
        expect(faults(handled).size > 0).toBe(wrong > 0);
        expect(slips === false).toBe(dates < 0);
      }
    }
  });

  it('try the new model again only where many parts depend on it', () => {
    for (const { world, best } of answers) if (world.seen.full) expect(best.checks.map(checkName)).not.toContain('retry');
    for (const seen of everySeen) expect(retryGain(seen) > ODD_JOB).toBe(!seen.full);
  });
});

describe('Nora’s new model', () => {
  it('looked better in the first 100 requests, by three', () => {
    expect(FIRST_TRY.both + FIRST_TRY.none + FIRST_TRY.newer + FIRST_TRY.older).toBe(100);
    expect(FIRST_TRY.both + FIRST_TRY.newer).toBe(87);
    expect(FIRST_TRY.both + FIRST_TRY.older).toBe(84);
  });

  it('can look good and be worse, in a second try and in the week after it', () => {
    for (const better of both) {
      const some = evenings.filter((evening) => evening.better === better);
      for (const sample of ['retry', 'week'] as const) {
        const won = share(some, (evening) => evening[sample].newer > evening[sample].older);
        expect(won).toBeGreaterThan(0.1);
        expect(won).toBeLessThan(0.9);
      }
      const wins = mean(some.map(({ retry }) => retry.newer / (retry.newer + retry.older)));
      expect(Math.abs(wins - (better ? WINS.better : WINS.worse))).toBeLessThan(0.02);
    }
  });

  it('is counted in the samples that were drawn, and changes nothing at the hotel', () => {
    for (const evening of evenings.slice(0, 100)) {
      expect(evening.retry.newer + evening.retry.older).toBe(RETRY_SPLITS);
      expect(evening.week.newer + evening.week.older).toBe(weekSplits(evening));
      const [without, withIt] = [outcomeOf(evening, ['send']), outcomeOf(evening, ['send', 'model'])];
      expect(withIt.total - without.total).toBe((evening.week.newer - evening.week.older) * WRONG_PART);
      expect({ ...withIt, model: 0, total: 0 }).toEqual({ ...without, total: 0 });
    }
  });
});

const runWhere = (test: (seen: Seen & Truth) => boolean) => evenings.findIndex(test);
const kinds: readonly TestKind[] = ['move', 'double'];
const everyStep: readonly Step[] = [
  ...CHANGES.map((change) => ({ do: 'read' as const, change })), ...kinds.map((kind) => ({ do: 'test' as const, kind })),
  ...everyRelease.map((release) => ({ do: 'replay' as const, release })), { do: 'retry' },
];

describe('the evening, step by step', () => {
  const pair: Release = ['prepare', 'send'];

  it('spends a half hour on every check, and changes nothing when a step is not possible', () => {
    for (const run of [0, 1, 2, 3, 4, 5]) for (const one of everyStep) for (const two of everyStep) {
      const before = play(run, [one]);
      const after = apply(before, two);
      if (canDo(before, two)) expect(after.left).toBe(before.left - 1);
      else expect(after).toBe(before);
    }
    const tired = play(0, [{ do: 'retry' }, { do: 'read', change: 'prepare' }, { do: 'replay', release: pair }]);
    expect(tired.left).toBe(0);
    for (const step of everyStep) expect(canDo(tired, step)).toBe(false);
    const signed = apply(tired, { do: 'sign', release: ['send'] });
    expect(signed.signed).toEqual(['send']);
    expect(apply(signed, { do: 'sign', release: [] })).toBe(signed);
  });

  it('offers the same steps whatever the truth is', () => {
    const bySeen = new Map<string, string>();
    evenings.slice(0, 600).forEach(({ full, shared, box, proof }, run) => {
      const key = [full, shared, box, proof].join();
      const offered = everyStep.map((step) => canDo(startChecks(run), step)).join();
      expect(offered).toBe(bySeen.get(key) ?? offered);
      bySeen.set(key, offered);
    });
  });

  it('shows in the code only what is written there', () => {
    const run = runWhere((one) => one.proof === 'none' && one.shared && !one.books);
    expect(CHANGES.filter((change) => canDo(startChecks(run), { do: 'read', change }))).toEqual(['prepare', 'memory', 'reader']);
    expect(factOf).not.toHaveProperty('send');
    expect(factShown(startChecks(run), 'prepare')).toBeUndefined();
    expect(factShown(play(run, [{ do: 'read', change: 'prepare' }]), 'prepare')).toBe(false);
    const proved = runWhere((one) => one.proof === 'books');
    expect(factShown(startChecks(proved), 'prepare')).toBe(true);
    expect(canDo(startChecks(proved), { do: 'read', change: 'prepare' })).toBe(false);
  });

  it('finds in a replay only what the box holds', () => {
    for (const seen of everySeen) for (const truth of everyTruth) {
      const other = { ...seen, ...truth, asks: !truth.asks, books: !truth.books, own: !truth.own };
      const show = (evening: Seen & Truth) => JSON.stringify(replayed(evening, { release: ['prepare', 'send', 'memory'], tests: [] }).handled);
      if (seen.box === 'none') expect(show({ ...seen, ...truth })).toBe(show(other));
    }
  });

  it('keeps a replay valid until the hotel changes or a test is added', () => {
    const start = play(0, [{ do: 'replay', release: pair }]);
    const replay = start.replays[0]!;
    expect(fitsOf(start, replay, ['prepare', 'send', 'model', 'reader'])).toBe('current');
    expect(fitsOf(start, replay, ['send'])).toBe('other');
    expect(fitsOf(apply(start, { do: 'test', kind: 'move' }), replay, pair)).toBe('fewer');
    expect(canDo(start, { do: 'replay', release: pair })).toBe(false);
    expect(canDo(start, { do: 'replay', release: [...pair, 'model'] })).toBe(false);
    // Nora's old slips are new, so the reader makes it another replay, once.
    expect(canDo(start, { do: 'replay', release: [...pair, 'reader'] })).toBe(true);
    expect(canDo(play(0, [{ do: 'replay', release: ['reader'] }]), { do: 'replay', release: ['reader'] })).toBe(false);
  });

  it('can be tried again after a test was added', () => {
    const more = play(0, [{ do: 'replay', release: pair }, { do: 'test', kind: 'move' }]);
    expect(canDo(more, { do: 'replay', release: pair })).toBe(true);
  });

  it('reads Nora’s slips only when she uses the same reader', () => {
    const [shared, alone] = [runWhere((one) => one.shared), runWhere((one) => !one.shared)];
    expect(canDo(startChecks(shared), { do: 'replay', release: ['reader'] })).toBe(true);
    expect(canDo(startChecks(alone), { do: 'replay', release: ['reader'] })).toBe(false);
    expect(replayed(evenings[shared]!, { release: ['reader'], tests: [] }).slips).toBe(evenings[shared]!.keeps);
    expect(replayed(evenings[alone]!, { release: [...pair, 'reader'], tests: [] })).not.toHaveProperty('slips');
  });

  it('remembers on what each change was signed', () => {
    const release: Release = ['prepare', 'send', 'memory', 'model', 'reader'];
    const reasons = (steps: readonly Step[], change: ChangeId) => reasonsFor(play(0, steps), release, change);
    expect(reasons([], 'send')).toEqual(['word']);
    expect(reasons([], 'memory')).toEqual(['proof']);
    expect(reasons([{ do: 'read', change: 'prepare' }], 'prepare')).toEqual(['read']);
    expect(reasons([{ do: 'retry' }], 'model')).toEqual(['retry']);
    expect(reasons([{ do: 'replay', release }], 'send')).toEqual(['gaps']);
    expect(reasons([{ do: 'test', kind: 'move' }, { do: 'replay', release }], 'send')).toEqual(['replay']);
    expect(reasons([{ do: 'replay', release: pair }], 'send')).toEqual(['word']);
    expect(reasons([{ do: 'replay', release }], 'reader')).toEqual(['replay']);
    const alone = runWhere((one) => !one.shared);
    expect(reasonsFor(startChecks(alone), release, 'reader')).toEqual(['alone']);
  });

  it('counts the money from what happened, and the free half hours', () => {
    expect(endOf(startChecks(0))).toBeUndefined();
    for (let run = 0; run < 60; run++) for (const release of everyRelease) {
      const { outcome, free, earned, best } = endOf(play(run, [{ do: 'retry' }, { do: 'sign', release }]))!;
      expect(outcome.total).toBe(outcome.saved - outcome.wrong + outcome.model + outcome.dates);
      expect(free).toBe((HALF_HOURS - 1) * ODD_JOB);
      expect(earned).toBe(outcome.total + free);
      expect(best).toBeGreaterThanOrEqual(outcome.total);
    }
    expect(outcomeOf(evenings[0]!, [])).toEqual({ saved: 0, wrong: 0, model: 0, dates: 0, total: 0 });
    expect(endOf(play(0, [{ do: 'sign', release: bestRelease(evenings[0]!) }]))!.earned).toBe(endOf(play(0, [{ do: 'sign', release: [] }]))!.best + HALF_HOURS * ODD_JOB);
  });
});

describe('the hints', () => {
  const { look, ask, not } = hints.change;
  const texts = [look, ask, ...Object.values(not), ...Object.values(ideas.change!)];

  it('rule out only what no best plan does', () => {
    expect(Object.keys(ideas.change!)).toEqual(Object.keys(not));
    expect(Object.keys(not)).toEqual(['blind', 'nothing']);
    for (const { best } of answers) expect(best.checks.length).toBeGreaterThan(0);
    // Whatever was found out, one of the changes always brings more than nothing.
    for (const evening of everyCell) expect(Math.max(...CHANGES.filter((change) => change !== 'model').map((change) => totalOf(evening, change)))).toBeGreaterThan(0);
    for (const world of worlds) for (const known of [world.possible, ...world.possible.map((truth) => [truth])]) expect(wisest(world, known)).not.toEqual([]);
  });

  it('see an idea only when there is one', () => {
    const [fresh, checked] = [startChecks(0), play(0, [{ do: 'retry' }])];
    expect(changeIdeas(fresh, [])).toEqual([]);
    expect(changeIdeas(fresh, ['send'])).toEqual(['blind']);
    expect(changeIdeas(checked, [])).toEqual(['nothing']);
    expect(changeIdeas(checked, ['send'])).toEqual([]);
  });

  it('never name a change, or a client that one of them is for', () => {
    for (const text of texts) {
      expect(text).not.toMatch(/hotel|desk|booking|repl(y|ies)|model|date|slip|\d/i);
      for (const { name, where } of Object.values(changeInfo)) for (const word of [name, where]) expect(text).not.toContain(word);
    }
  });
});
