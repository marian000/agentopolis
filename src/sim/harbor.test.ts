import { describe, expect, it } from 'vitest';
import {
  apply, BEFORE, bestYear, compared, elsewhere, endOf, EVERYBODY, FACTS, firmOf, fortnight, hoursLeft, isReady, KINDS, leanOf, limitsOf, lots, PAST, play, reading, refusalOf, RUNS, SEATS, seenOf, START, SURE, TEAMS, tiltOf, truthOf, visible, WORTH, yearOf,
  type Choice, type Fact, type Firm, type Kind, type Limits, type PerKind, type Rota, type Seen, type Step, type Verdict,
} from './harbor';

const firms = Array.from({ length: RUNS }, (_, run) => firmOf(run));
const mean = (all: readonly number[]) => all.reduce((a, b) => a + b, 0) / all.length;
const team = [0, 1, 2, 3];

/* Rotas: what a team does in each week, and which weeks count. */
type Cell = 'all' | 'none' | 'lots' | 'flip';
const seatsOf = (firm: Firm, at: number, cell: Cell) => lots(firm, at).map((keeps) => (cell === 'all' ? true : cell === 'none' ? false : cell === 'lots' ? keeps : !keeps));
const rota = (firm: Firm, cells: readonly (readonly [Cell, Cell])[], out: number | null = null, late = false): Rota => ({ has: cells.map((two, at) => two.map((cell) => seatsOf(firm, at, cell))), counts: team.map((at) => [at !== out && !late, at !== out]) });
interface Way { readonly name: string; readonly family: string; readonly make: (firm: Firm) => Rota }
const ways: readonly Way[] = [null, 0, 1, 2, 3].flatMap((out) => {
  const way = (family: string, cells: readonly (readonly [Cell, Cell])[], late = false, more = ''): Way => ({ name: `${family}${more}${out === null ? '' : ` without ${out}`}`, family, make: (firm) => rota(firm, cells, out, late) });
  const same = (first: Cell, second: Cell) => team.map(() => [first, second] as const);
  const split = [1, 2, 3].flatMap((mate) => {
    const on = (at: number) => at === 0 || at === mate, cells = (a: readonly [Cell, Cell], b: readonly [Cell, Cell]) => team.map((at) => (on(at) ? a : b));
    return [way('teams', cells(['all', 'all'], ['none', 'none']), false, ` 0${mate}`), way('teams, second week', cells(['all', 'all'], ['none', 'none']), true, ` 0${mate}`), way('teams in turns', cells(['all', 'none'], ['none', 'all']), false, ` 0${mate}`)];
  });
  return [way('lots', same('lots', 'lots')), way('lots, second week', same('lots', 'lots'), true), way('lots, then swap', same('lots', 'flip')), way('weeks', same('all', 'none')), ...split];
});

/* How good a comparison is, whatever is true: the hours that a decision by it loses, over all that could be true. */
const TRUE: PerKind<readonly number[]> = { parts: [-0.5, 0, 0.2, 1, 1.4], claims: [-0.6, 0.1, 0.3, 1.1, 1.8] };
const below = (z: number) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), tail = 0.3989423 * Math.exp((-z * z) / 2) * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - tail : tail; };
const blind = KINDS.map((kind) => Math.min(mean(TRUE[kind].map((x) => Math.max(0, x - WORTH))), mean(TRUE[kind].map((x) => Math.max(0, WORTH - x)))));
const lines = new Map<string, { readonly rota: Rota; readonly zero: PerKind<number>; readonly slope: PerKind<number> }>();
function lineOf(firm: Firm, way: Way) {
  const key = `${firm.run} ${way.name}`, old = lines.get(key);
  if (old) return old;
  const made = way.make(firm), zero = { parts: leanOf(firm, made, 'parts', 0), claims: leanOf(firm, made, 'claims', 0) };
  const line = { rota: made, zero, slope: { parts: leanOf(firm, made, 'parts', 1) - zero.parts, claims: leanOf(firm, made, 'claims', 1) - zero.claims } };
  lines.set(key, line);
  return line;
}
const middle = ([a, b]: readonly [number, number]) => (a + b) / 2;
/** 0: decide without a comparison. 1: always decide right. `raw` believes the gap, `known` allows for what it has heard. */
function worthOf(firm: Firm, way: Way, limits: (kind: Kind) => Limits, how: 'raw' | 'known'): number {
  const { zero, slope, rota: made } = lineOf(firm, way);
  const lost = KINDS.map((kind) => {
    const { missing, added } = limits(kind), { doubt } = limitsOf(seenOf(firm, FACTS), made, kind), cut = how === 'raw' ? WORTH : WORTH * (1 - middle(missing)) + middle(added);
    return mean(TRUE[kind].map((x) => { const keep = 1 - below((cut - (zero[kind] + slope[kind] * x)) / (doubt / SURE)); return x > WORTH ? (1 - keep) * (x - WORTH) : keep * (WORTH - x); }));
  });
  return 1 - (lost[0]! + lost[1]!) / (blind[0]! + blind[1]!);
}
const openness = ({ missing, added, doubt }: Limits) => Math.min(9, (added[1] - added[0] + 2 * doubt + 1.2 * (missing[1] - missing[0])) / (1 - middle(missing)));
const wide = (seen: Seen, made: Rota) => openness(limitsOf(seen, made, 'parts')) + openness(limitsOf(seen, made, 'claims'));
/** Asks two things, takes the rota that leaves least open, and asks once more about what is still open. Uses only `Seen`. */
function careful(firm: Firm, first: readonly Fact[]): { readonly way: Way; readonly asked: readonly Fact[]; readonly worth: number } {
  const seen = seenOf(firm, first), way = ways.map((one) => ({ one, by: wide(seen, lineOf(firm, one).rota) })).reduce((a, b) => (b.by < a.by - 1e-9 ? b : a)), made = lineOf(firm, way.one).rota;
  const more = FACTS.filter((fact) => !first.includes(fact)).map((fact) => ({ fact, by: wide({ ...seen, asked: { ...seen.asked, [fact]: 'no' } }, made) })).filter(({ by }) => by < way.by - 0.05).sort((a, b) => a.by - b.by)[0];
  const asked = more ? [...first, more.fact] : first, after = seenOf(firm, asked);
  return { way: way.one, asked, worth: worthOf(firm, way.one, (kind) => limitsOf(after, made, kind), 'known') };
}
const nobody = (firm: Firm) => seenOf(firm, []);
const habits = firms.map((firm) => ways.map((way) => worthOf(firm, way, (kind) => limitsOf(nobody(firm), lineOf(firm, way).rota, kind), 'raw')));
const pairs = FACTS.flatMap((a, at) => FACTS.slice(at + 1).map((b) => [a, b] as const));
const swap = ways.find(({ name }) => name === 'lots, then swap')!, stay = ways.find(({ name }) => name === 'lots')!;

describe('Harbor: the old figures', () => {
  it('always say ten minutes and then eight', () => {
    for (const { before, now } of Object.values(PAST)) {
      expect(before.share * before.parts + (1 - before.share) * before.claims).toBeCloseTo(10, 2);
      expect(now.share * now.parts + (1 - now.share) * now.claims).toBeCloseTo(8, 2);
    }
  });
  it('never tell what is true, and neither does what spoils the comparison', () => {
    for (const story of ['slower', 'faster', 'split'] as const) for (const kind of KINDS) expect(new Set(firms.filter((firm) => firm.story === story).map((firm) => truthOf(firm, kind))).size, `${story} ${kind}`).toBe(2);
    for (const fact of FACTS) for (const kind of KINDS) for (const there of [true, false]) expect(new Set(firms.filter((firm) => !!firm[fact] === there).map((firm) => truthOf(firm, kind))).size, `${fact} ${kind}`).toBe(2);
  });
});

describe('Harbor: the work', () => {
  it('is the same for the same firm, rota and fortnight, and different in another one', () => {
    const firm = firms[3]!, made = swap.make(firm);
    expect(fortnight(firm, made, 2)).toEqual(fortnight(firm, made, 2));
    expect(fortnight(firm, made, 2).parts.gap).not.toBe(fortnight(firm, made, 3).parts.gap);
  });
  it('shows on average what the rules say, though each reply is worked through alone', () => {
    for (const firm of firms.filter((_, at) => at % 7 === 0)) for (const way of [stay, swap, ways.find(({ family }) => family === 'teams')!]) {
      const made = way.make(firm), all = Array.from({ length: 100 }, (_, draw) => fortnight(firm, made, draw));
      for (const kind of KINDS) expect(Math.abs(mean(all.map((one) => one[kind].gap)) - leanOf(firm, made, kind)), `${firm.run} ${way.name} ${kind}`).toBeLessThan(0.2);
    }
  });
  it('lets a shared draft make the gap smaller, and the queue make one out of nothing', () => {
    const plain: Firm = { ...firms[0]!, drafts: 0, habit: 0, queue: 0, teams: null, weeks: 0, saves: { parts: 1.4, claims: 1.8 }, fresh: team.map(() => Array<boolean>(SEATS).fill(false)) }, made = swap.make(plain);
    const gap = (firm: Firm) => mean(Array.from({ length: 40 }, (_, draw) => fortnight(firm, made, draw).claims.gap));
    expect(gap({ ...plain, drafts: 0.6 })).toBeLessThan(gap(plain) * 0.6);
    const useless = { ...plain, saves: { parts: 0, claims: 0 } };
    expect(Math.abs(gap(useless))).toBeLessThan(0.2);
    expect(gap({ ...useless, queue: 2 })).toBeGreaterThan(0.8);
    // With everybody on one side nobody is overtaken and nobody copies.
    expect(fortnight({ ...plain, queue: 2, drafts: 0.6 }, EVERYBODY).lost).toBe(0);
  });
  it('can make a good assistant look bad in a comparison that nothing spoils, and a bad one look good', () => {
    const plain = { ...firms[0]!, drafts: 0, habit: 0, queue: 0, teams: null, weeks: 0 }, made = ways.find(({ family }) => family === 'teams in turns')!.make(plain);
    const seen = (saves: number) => Array.from({ length: 200 }, (_, draw) => fortnight({ ...plain, saves: { parts: saves, claims: saves } }, made, draw).claims.gap);
    expect(seen(1).some((gap) => gap < WORTH)).toBe(true);
    expect(seen(0).some((gap) => gap > WORTH)).toBe(true);
  });
});

describe('Harbor: what a comparison can tell', () => {
  it('judges the same evidence alike, whatever is hidden', () => {
    for (const firm of firms) {
      const asked: readonly Fact[] = ['queue'], made = stay.make(firm), other: Firm = { ...firm, saves: { parts: 9, claims: -9 }, drafts: 0.99, habit: 0.99, teams: { team: 1, second: true, minutes: 9 }, weeks: 9, letters: 99 };
      expect(seenOf(other, asked)).toEqual(seenOf(firm, asked));
      for (const kind of KINDS) expect(limitsOf(seenOf(other, asked), made, kind)).toEqual(limitsOf(seenOf(firm, asked), made, kind));
    }
  });
  it('holds the truth nearly always, also when nobody was asked', () => {
    let out = 0, wrong = 0, n = 0;
    for (const firm of firms) for (const way of ways.filter((_, at) => at % 9 === firm.run % 9)) for (const asked of [[], ['drafts', 'queue'], [...FACTS]] as const) {
      const made = way.make(firm), seen = seenOf(firm, asked), one = fortnight(firm, made, firm.run);
      for (const kind of KINDS) { const { low, high, fits } = reading(limitsOf(seen, made, kind), one[kind].gap); n++; if (firm.saves[kind] < low || firm.saves[kind] > high) out++; if (fits !== 'open' && fits !== truthOf(firm, kind)) wrong++; }
    }
    expect(out / n).toBeLessThan(0.05);
    expect(wrong / n).toBeLessThan(0.02);
  });
  it('never becomes less sure through a question that finds nothing', () => {
    for (const firm of firms.slice(0, 20)) for (const way of ways.slice(0, 13)) for (const fact of FACTS) {
      const made = way.make(firm), seen = seenOf(firm, []);
      expect(wide({ ...seen, asked: { [fact]: 'no' } }, made)).toBeLessThanOrEqual(wide(seen, made) + 1e-9);
    }
  });
  it('is not sure of a comparison with one person on a side', () => {
    const firm = firms[0]!, seen = seenOf(firm, FACTS), made: Rota = { ...EVERYBODY, has: EVERYBODY.has.map((weeks, at) => weeks.map((week) => week.map((has, seat) => (at === 0 && seat === 1 ? false : has)))) };
    expect(limitsOf(seen, made, 'claims').doubt).toBeGreaterThan(2 * limitsOf(seen, swap.make(firm), 'claims').doubt);
  });
  it('knows how many drafts were copied only after a count', () => {
    const firm = firms.find((one) => one.drafts > 0)!, steps: readonly Step[] = [{ kind: 'ask', fact: 'drafts' }, { kind: 'run', rota: stay.make(firm), tilt: 'none' }], work = play(firm, steps), counted = apply(firm, work, { kind: 'count' });
    expect(visible(firm, work).shown!.parts.result.copied).toBeNull();
    const { result, limits } = visible(firm, counted).shown!.parts;
    expect(Math.abs(result.copied! - firm.drafts)).toBeLessThan(0.05);
    expect(limits.missing[1] - limits.missing[0]).toBeLessThan(visible(firm, work).shown!.parts.limits.missing[1] - visible(firm, work).shown!.parts.limits.missing[0]);
  });
});

describe('Harbor: no recipe', () => {
  const best = habits.map((all) => Math.max(...all));
  it('has no rota that is best in more than a third of the firms, or nearly the best in more than half', () => {
    for (let at = 0; at < ways.length; at++) {
      expect(habits.filter((all, firm) => all[at]! >= best[firm]! - 0.005).length / RUNS, ways[at]!.name).toBeLessThanOrEqual(1 / 3);
      expect(habits.filter((all, firm) => all[at]! >= best[firm]! - 0.1).length / RUNS, ways[at]!.name).toBeLessThanOrEqual(1 / 2);
    }
  });
  it('lets most kinds of rota be the best one somewhere', () => {
    const families = new Set(habits.map((all, firm) => ways[all.indexOf(best[firm]!)]!.family));
    expect(families.size).toBeGreaterThanOrEqual(6);
  });
  it('is won by asking and then planning, with what can be seen', () => {
    const habit = Math.max(...ways.map((_, at) => mean(habits.map((all) => all[at]!)))), asks = pairs.map((pair) => mean(firms.map((firm) => careful(firm, pair).worth)));
    expect(Math.max(...asks)).toBeGreaterThan(habit + 0.1);
    expect(Math.max(...asks)).toBeGreaterThan(0.85);
    // More than one pair of questions leads there.
    expect(asks.filter((one) => one > Math.max(...asks) - 0.05).length).toBeGreaterThanOrEqual(3);
    const blindly = mean(firms.map((firm) => { const way = ways.map((one) => ({ one, by: wide(nobody(firm), lineOf(firm, one).rota) })).sort((a, b) => a.by - b.by)[0]!.one; return worthOf(firm, way, (kind) => limitsOf(nobody(firm), lineOf(firm, way).rota, kind), 'known'); }));
    expect(Math.max(...asks)).toBeGreaterThan(blindly + 0.1);
  });
  it('makes the same questions lead to different rotas', () => {
    const plans = firms.map((firm) => careful(firm, ['habit', 'queue']).way.family), most = Math.max(...[...new Set(plans)].map((one) => plans.filter((plan) => plan === one).length));
    expect(new Set(plans).size).toBeGreaterThanOrEqual(3);
    expect(most / RUNS).toBeLessThan(0.6);
  });
});

/* Whole games, played with what the screen shows: two questions, a rota, two weeks, one more question, a sentence and a decision. */
const whole = firms.map((firm) => {
  const { way, asked } = careful(firm, ['drafts', 'habit']), made = way.make(firm), ask = (fact: Fact): Step => ({ kind: 'ask', fact });
  const work = play(firm, [...asked.slice(0, 2).map(ask), { kind: 'run', rota: made, tilt: 'none' }, ...asked.slice(2).map(ask)]), { seen, shown } = visible(firm, work);
  const each = <T>(f: (kind: Kind) => T): PerKind<T> => ({ parts: f('parts'), claims: f('claims') });
  const say = each((kind) => reading(shown![kind].limits, shown![kind].result.gap).fits), keep = each((kind) => { const { limits: { missing, added }, result: { gap } } = shown![kind]; return (gap - middle(added)) / (1 - middle(missing)) > WORTH; });
  const choice: Choice = { keep, clean: (seen.letters ?? 0) > 12 }, sent = apply(firm, work, { kind: 'send', say, choice }), silent = apply(firm, work, { kind: 'send', say: { parts: 'open', claims: 'open' }, choice });
  return { firm, say, ending: endOf(firm, sent)!, silent: endOf(firm, silent)! };
});

describe('Harbor: the year', () => {
  const choices: readonly Choice[] = [true, false].flatMap((parts) => [true, false].flatMap((claims) => [true, false].map((clean) => ({ keep: { parts, claims }, clean }))));
  it('has a firm for every decision', () => {
    const kinds = new Set(firms.map((firm) => { const { keep, clean } = choices.reduce((a, b) => (yearOf(firm, b) > yearOf(firm, a) ? b : a)); return keep.parts && keep.claims ? 'all' : keep.parts ? 'parts' : keep.claims ? 'claims' : clean ? 'stop, clean' : 'stop, leave'; }));
    expect([...kinds].sort()).toEqual(['all', 'claims', 'parts', 'stop, clean', 'stop, leave']);
  });
  it('knows its best decision', () => { for (const firm of firms) expect(bestYear(firm)).toBe(Math.max(...choices.map((choice) => yearOf(firm, choice)))); });
  it('loses for somebody who signs or stops without looking, though nothing punishes it', () => {
    const always = (keep: boolean) => mean(firms.map((firm) => bestYear(firm) - yearOf(firm, { keep: { parts: keep, claims: keep }, clean: false })));
    const decides = mean(whole.map(({ ending }) => ending.best - ending.year));
    expect(always(true)).toBeGreaterThan(3 * decides);
    expect(always(false)).toBeGreaterThan(3 * decides);
  });
  it('lets a whole game say something true about most replies, and seldom something wrong', () => {
    const said = whole.flatMap(({ firm, say }) => KINDS.map((kind) => ({ say: say[kind], truth: truthOf(firm, kind) })));
    expect(said.filter(({ say, truth }) => say === truth).length / said.length).toBeGreaterThan(0.5);
    expect(said.filter(({ say, truth }) => say !== 'open' && say !== truth).length / said.length).toBeLessThan(0.02);
  });
  it('tells somebody who always says “cannot tell” when the two weeks had shown more', () => {
    for (const { silent, say } of whole) for (const kind of KINDS) expect(silent.sentence[kind]).toBe(say[kind] === 'open' ? 'fair' : 'under');
    expect(whole.filter(({ silent }) => KINDS.some((kind) => silent.sentence[kind] === 'under')).length).toBeGreaterThan(RUNS / 2);
  });
});

describe('Harbor: the hours and the ending', () => {
  const firm = firms.find((one) => one.drafts > 0 && one.queue > 0)!, open: PerKind<Verdict> = { parts: 'open', claims: 'open' }, none: Choice = { keep: { parts: false, claims: false }, clean: false };
  it('counts the work that a rota costs also where nothing is compared', () => {
    const plain: Firm = { ...firms[0]!, saves: { parts: 1.4, claims: 1.8 } }, made = stay.make(plain), late: Rota = { ...made, counts: made.counts.map(() => [false, true]) };
    expect(fortnight(plain, late).lost).toBe(fortnight(plain, made).lost);
    expect(fortnight(plain, late).parts.dots.length).toBeLessThan(fortnight(plain, made).parts.dots.length);
  });
  it('allows two questions before the two weeks and one after them', () => {
    let work = play(firm, [{ kind: 'ask', fact: 'drafts' }, { kind: 'ask', fact: 'queue' }]);
    expect(refusalOf(firm, work, { kind: 'ask', fact: 'teams' })).toBe('time');
    expect(refusalOf(firm, work, { kind: 'count' })).toBe('first');
    expect(refusalOf(firm, work, { kind: 'run', rota: EVERYBODY, tilt: 'none' })).toBe('side');
    work = apply(firm, work, { kind: 'run', rota: stay.make(firm), tilt: 'faster' });
    expect(hoursLeft(work)).toBe(1);
    expect(refusalOf(firm, work, { kind: 'ask', fact: 'queue' })).toBe('again');
    work = apply(firm, work, { kind: 'count' });
    expect(refusalOf(firm, work, { kind: 'ask', fact: 'teams' })).toBe('time');
    // What was not used before is gone.
    expect(hoursLeft(play(firm, [{ kind: 'run', rota: stay.make(firm), tilt: 'none' }]))).toBe(1);
    expect(hoursLeft(START)).toBe(BEFORE);
  });
  it('says that there is nothing to count without telling more than was found', () => {
    const without = firms.find((one) => !one.drafts)!, unasked = play(firm, [{ kind: 'run', rota: stay.make(firm), tilt: 'none' }]);
    expect(refusalOf(firm, unasked, { kind: 'count' })).toBe('nothing');
    expect(refusalOf(without, play(without, [{ kind: 'run', rota: stay.make(without), tilt: 'none' }]), { kind: 'count' })).toBe('nothing');
  });
  it('judges the sentence by the evidence and the decision by the year', () => {
    const base: readonly Step[] = [{ kind: 'ask', fact: 'drafts' }, { kind: 'run', rota: stay.make(firm), tilt: 'none' }], { shown } = visible(firm, play(firm, base)), fits = { parts: reading(shown!.parts.limits, shown!.parts.result.gap).fits, claims: reading(shown!.claims.limits, shown!.claims.result.gap).fits };
    const fair = endOf(firm, play(firm, [...base, { kind: 'send', say: fits, choice: none }]))!;
    expect(fair.sentence).toEqual({ parts: 'fair', claims: 'fair' });
    expect(fair.year).toBe(fair.none);
    expect(fair.best).toBeGreaterThanOrEqual(fair.year);
    for (const kind of KINDS) { const { right, wrong, open: silent } = fair.tells[kind]; expect(right + wrong + silent).toBe(elsewhere(firm, stay.make(firm)).length); }
    const sure = endOf(firm, play(firm, [...base, { kind: 'send', say: { parts: fits.parts === 'open' ? 'more' : 'open', claims: 'open' }, choice: none }]))!;
    expect(sure.sentence.parts).toBe(fits.parts === 'open' ? 'over' : 'under');
    expect(endOf(firm, play(firm, [...base]))).toBeNull();
    expect(refusalOf(firm, play(firm, [...base, { kind: 'send', say: open, choice: none }]), { kind: 'count' })).toBe('over');
  });
  it('shows a tilt in every direction, and none, for a useless assistant', () => {
    expect(new Set(firms.flatMap((one) => ways.map((way) => tiltOf(one, way.make(one)))))).toEqual(new Set(['none', 'faster', 'slower']));
  });
  it('can be started from every rota that the player can press', () => {
    for (const one of firms) for (const way of ways) expect(isReady(one, way.make(one)), `${one.run} ${way.name}`).toBe(true);
    expect(isReady(firm, EVERYBODY)).toBe(false);
    expect(compared(firm, EVERYBODY, 'parts').people).toEqual([TEAMS * SEATS - new Set(firm.away.filter((one) => firm.away.filter((x) => x.team === one.team && x.seat === one.seat).length === 2).map((one) => one.team * SEATS + one.seat)).size, 0]);
  });
});
