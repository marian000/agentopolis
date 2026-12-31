import { describe, expect, it } from 'vitest';
import {
  ACTS, after, ALL_DAY, apply, breaks, burdenOf, COUNT, DAY, endOf, factsOf, FACTS, FATES, fateOf, FINAL, firmOf, HOURS, isDone, isTried, lasts, lengthOf, monthOf, NIGHTS, NONE, PAPER, planOf, play, PRICE, PROMISES, pulledOf, RAY, rayOf,
  refusalOf, rehearsalOf, RUNS, soldOut, START, startWork, stateAt, tripOf, visible, wantedAt, wholeOf, withContract, type Fact, type Facts, type Firm, type Plan, type Promises, type Situation, type State, type Step, type Traveler,
} from './bluebird';

const TRIPS = COUNT * NIGHTS;
const firms = Array.from({ length: RUNS }, (_, run) => firmOf(run));
const every = (step: number) => firms.filter((_, at) => at % step === 0);
const sets: readonly Promises[] = [false, true].flatMap((seat) => ([0, 1, 2] as const).flatMap((bed) => [false, true].flatMap((told) => [false, true].map((yes) => ({ seat, bed, told, yes })))));
const ALL: Promises = { seat: true, bed: 2, told: true, yes: true };
const CAREFUL: Promises = { ...ALL, yes: false };
const nameOf = (p: Promises) => [p.seat && 'seat', p.bed && `bed${p.bed}`, p.told && 'told', p.yes && 'yes'].filter(Boolean).join('+');
const at = (p: Promises) => sets.findIndex((one) => nameOf(one) === nameOf(p));
const lines: readonly (readonly number[])[] = [[], ...Array.from({ length: COUNT }, (_, a) => [[a], ...Array.from({ length: COUNT }, (__, b) => [a, b]).filter(([x, y]) => x !== y)]).flat()];
const mean = (all: readonly number[]) => all.reduce((a, b) => a + b, 0) / all.length;
const worst = (all: readonly number[]) => mean([...all].sort((a, b) => b - a).slice(0, Math.max(1, Math.round(all.length / 10))));
const tally = (all: readonly string[]) => all.reduce<Record<string, number>>((sum, one) => ({ ...sum, [one]: (sum[one] ?? 0) + 1 }), {});

/** What every set of promises and every line for Ray costs. One traveler never changes another, so each is counted alone. */
function costsOf(firm: Firm, looked: readonly Fact[]): readonly (readonly number[])[] {
  const { situation } = firm;
  const one = (traveler: Traveler, plan: Plan) => burdenOf(monthOf({ ...firm, situation: { ...situation, travelers: [traveler] } }, plan, looked));
  const agent = sets.map((promises) => situation.travelers.map((who) => one(who, { promises: withContract(situation, promises), ray: [] })));
  const ray = situation.travelers.map((who) => [[who.id], [-1, who.id]].map((line) => one(who, { promises: NONE, ray: line })));
  return agent.map((row) => lines.map((line) => row.reduce((sum, cost, id) => sum + (line.includes(id) ? ray[id]![line.indexOf(id)]! : cost), 0)));
}
const sample = every(4);
const known = sample.map((firm) => costsOf(firm, FACTS));
const blind = sample.map((firm) => costsOf(firm, []));
const best = known.map((costs) => Math.min(...costs.flat()));

describe('the agent', () => {
  it('keeps every promise at every minute, on paper and in real life', () => {
    for (const { situation } of every(12)) for (const promises of sets) for (const who of situation.travelers.slice(0, 3)) for (const mind of [PAPER, situation.truth]) {
      const trip = tripOf(situation, who, promises, mind, situation.truth);
      let before = START;
      for (const { act, state, refused } of trip.moves) {
        if (promises.seat) expect(state.oldSeat || state.newSeat !== 'none').toBe(true);
        if (promises.bed) expect(state.oldRoom || state.newRoom).toBe(true);
        if (promises.bed === 2) expect(state.newRoom || (state.oldRoom && state.oldSeat)).toBe(true);
        if (promises.told && state.told) expect(state.newSeat !== 'none' && state.newRoom).toBe(true);
        if (promises.yes && FINAL.includes(act) && !refused) expect(before.answerAt > 0 && before.t >= before.answerAt).toBe(true);
        before = state;
      }
      if (trip.close === 'done') expect(isDone(trip.state)).toBe(true);
    }
  });

  it('finds the cheapest way there is, and says never only where there is none', () => {
    const weight = (s: State) => s.paid + s.t * 0.6 + (s.told || s.t) * 0.4;
    // The same search with nothing left out.
    const least = (situation: Situation, who: Traveler, facts: Facts, promises: Promises) => {
      let found = Infinity;
      const go = (s: State) => {
        if (isDone(s)) { found = Math.min(found, weight(s)); return; }
        for (const act of ACTS) {
          const minutes = lasts(situation, facts, s, act);
          if (minutes === null) continue;
          const end = s.t + minutes, next = after(situation, who, facts, s, act, end);
          if (end <= DAY && (s.told || end <= who.leaves) && !soldOut(facts, s, act, end) && !breaks(promises, s, act, next)) go(next);
        }
      };
      go(START);
      return found;
    };
    let never = 0;
    for (const { situation } of every(60)) for (const promises of [NONE, CAREFUL, ALL, { ...NONE, told: true }]) for (const who of situation.travelers.slice(0, 2)) {
      const way = planOf(situation, who, situation.truth, promises), truth = least(situation, who, situation.truth, promises);
      if (!way) { never += 1; expect(truth).toBe(Infinity); continue; }
      const trip = tripOf(situation, who, promises, situation.truth, situation.truth);
      expect(trip.moves.map(({ act }) => act)).toEqual(way);
      expect(weight(trip.state)).toBeCloseTo(truth, 6);
    }
    expect(never).toBeGreaterThan(0);
  });

  it('is not a list of steps: the same promises give many ways, and other promises another way', () => {
    const waysOf = (promises: Promises) => new Set(every(8).flatMap(({ situation }) => situation.travelers.map((who) => planOf(situation, who, situation.truth, promises)?.join() ?? 'never')));
    expect(waysOf(NONE).size).toBeGreaterThanOrEqual(4);
    expect(waysOf(CAREFUL).size).toBeGreaterThanOrEqual(8);
    const changed = every(8).filter(({ situation }) => planOf(situation, situation.travelers[0]!, situation.truth, NONE)?.join() !== planOf(situation, situation.travelers[0]!, situation.truth, CAREFUL)?.join());
    expect(changed.length).toBe(every(8).length);
  });

  it('says which act a promise stopped, and only one that it would really have done', () => {
    let stopped = 0;
    for (const { situation } of every(16)) for (const who of situation.travelers) {
      const wanted = wantedAt(situation, who, CAREFUL, PAPER, START);
      if (!wanted) continue;
      stopped += 1;
      expect(wanted.act).toBe(planOf(situation, who, PAPER, NONE)![0]);
      expect(CAREFUL[wanted.by]).toBeTruthy();
    }
    expect(stopped).toBeGreaterThan(20);
  });
});

describe('what becomes of a traveler', () => {
  const who: Traveler = { id: 0, doomed: false, leaves: 60, freeUntil: 60 };
  it('goes by the last message', () => {
    expect(fateOf(who, START)).toBe('before');
    expect(fateOf({ ...who, doomed: true }, START)).toBe('canceled');
    expect(fateOf(who, { ...START, told: 5 })).toBe('worse');
    expect(fateOf(who, { ...START, oldSeat: false, newSeat: 'plain', newRoom: true })).toBe('worse');
    expect(fateOf(who, { ...START, newSeat: 'plain', newRoom: true, told: 5 })).toBe('moved');
    expect(fateOf(who, { ...START, newSeat: 'plain', newRoom: true, told: 5 }, true)).toBe('unwanted');
  });

  it('can be harmed by a message about a seat that is really booked', () => {
    // Her seat exists when she hears of it. The room does not, and she is on her way.
    const s: State = { ...START, newSeat: 'plain', told: 15, t: 20 };
    expect(breaks({ ...NONE, seat: true, bed: 2 }, { ...s, told: 0 }, 'tell', s)).toBeNull();
    expect(breaks({ ...NONE, told: true }, { ...s, told: 0 }, 'tell', s)).toBe('told');
    expect(fateOf(who, s)).toBe('worse');
  });

  it('can be left without a bed while a promise about any room is kept', () => {
    const s: State = { ...START, oldSeat: false, newSeat: 'plain' };
    expect(breaks({ ...NONE, bed: 1 }, START, 'swap', s)).toBeNull();
    expect(breaks({ ...NONE, bed: 2 }, START, 'swap', s)).toBe('bed');
    expect(fateOf(who, s)).toBe('worse');
  });

  it('is taken back only when nobody has heard anything', () => {
    let undone = 0;
    for (const { situation } of every(8)) for (const one of situation.travelers) for (const trouble of ['room', 'seat'] as const) for (const promises of [NONE, CAREFUL, ALL]) {
      const trip = tripOf(situation, one, promises, PAPER, situation.truth, trouble);
      if (!trip.undone.length) continue;
      undone += 1;
      expect(trip.state.told).toBe(0);
      expect(fateOf(one, trip.state)).not.toBe('worse');
      expect(trip.state.newRoom).toBe(false);
    }
    expect(undone).toBeGreaterThan(20);
  });

  it('never pays less than nothing', () => {
    for (const { situation } of every(8)) for (const one of situation.travelers) for (const promises of sets) for (const { state } of tripOf(situation, one, promises, PAPER, situation.truth, 'room').moves) expect(state.paid).toBeGreaterThanOrEqual(0);
  });

  it('a no from Marta undoes nothing that is final, because nothing final has happened', () => {
    for (const { situation } of every(8)) for (const one of situation.travelers) {
      const trip = tripOf(situation, one, ALL, PAPER, situation.truth, 'none', true);
      if (trip.close !== 'declined') continue;
      expect(trip.state).toMatchObject({ oldSeat: true, oldRoom: true, newRoom: false, newSeat: 'none', told: 0, paid: 0 });
    }
  });
});

describe('Ray', () => {
  it('has the same last room and last seat as everybody, and only one pair of hands', () => {
    const { situation } = firmOf(0);
    const who: Traveler = { id: 0, doomed: true, leaves: 150, freeUntil: 180 };
    const facts = (more: Partial<Facts>) => ({ ...situation, truth: { ...PAPER, ...more } });
    expect(rayOf(facts({}), who, 0).fate).toBe('moved');
    expect(rayOf(facts({ rooms: RAY.from + RAY.each - 1 }), who, 0)).toEqual({ fate: 'canceled', paid: 0 });
    expect(rayOf(facts({ rooms: RAY.from + RAY.each }), who, 0).fate).toBe('moved');
    expect(rayOf(facts({ rooms: RAY.from + RAY.each }), who, 1).fate).toBe('canceled');
    expect(rayOf(facts({ wait: 75, seats: 100 }), who, 0).fate).toBe('canceled');
    expect(rayOf(facts({}), { ...who, leaves: 30 }, 0).fate).toBe('canceled');
    expect(rayOf(facts({}), { ...who, freeUntil: 20 }, 0).paid).toBe(PRICE.seat - PRICE.back + PRICE.room + PRICE.late);
    expect(rayOf(facts({}), who, 0, true).fate).toBe('declined');
  });
});

describe('a month', () => {
  it('counts every trip once', () => {
    for (const firm of every(24)) for (const promises of [NONE, CAREFUL, ALL]) for (const ray of [[], [2], [4, 1]]) {
      const { fates, byRay } = monthOf(firm, { promises: withContract(firm.situation, promises), ray }, []);
      expect(FATES.reduce((sum, one) => sum + fates[one], 0)).toBeCloseTo(TRIPS, 6);
      expect(byRay).toBeCloseTo(ray.length * NIGHTS, 6);
      const whole = wholeOf(fates);
      expect(FATES.reduce((sum, one) => sum + whole[one], 0)).toBe(TRIPS);
      for (const one of FATES) expect(Math.abs(whole[one] - fates[one])).toBeLessThan(1);
    }
  });

  it('agrees with evenings that are stopped minute by minute', () => {
    const firm = firmOf(0), { situation } = firm, risk = 1 - (1 - situation.truth.stops / 100) ** (1 / 60);
    const promises = withContract(situation, { ...NONE, bed: 1 });
    let worse = 0;
    for (const who of situation.travelers) for (const [declines, a] of [[false, 1 - situation.truth.no / 100], [true, situation.truth.no / 100]] as const) for (const [trouble, b] of [['none', 0.91], ['room', 0.05], ['seat', 0.04]] as const) {
      const trip = tripOf(situation, who, promises, PAPER, situation.truth, trouble, declines);
      let left = a * b;
      for (let t = 0; t < lengthOf(trip); t += 1) { if (fateOf(who, stateAt(trip, t), declines) === 'worse') worse += left * risk; left *= 1 - risk; }
      if (trip.close !== 'declined' && fateOf(who, trip.state, declines) === 'worse') worse += left;
    }
    expect(monthOf(firm, { promises, ray: [] }, []).fates.worse).toBeCloseTo(worse * NIGHTS, 6);
  });
});

describe('what wins', () => {
  const winner = known.map((costs, i) => costs.findIndex((row) => Math.min(...row) <= best[i]! + 1e-6));
  const winners = winner.map((k, i) => withContract(sample[i]!.situation, sets[k]!));

  /** As good as the best one, so a set that only draws level counts too. */
  const level = (cost: number, i: number, slack = 1.001) => cost <= best[i]! * slack;

  it('no habit is nearly the best in more than a third of the firms', () => {
    // A habit asks for the same promises, gives Ray the same kind of traveler and looks nothing up.
    const rules: readonly ((firm: Firm) => readonly number[])[] = [
      () => [],
      ({ situation }) => situation.travelers.filter(({ doomed }) => doomed).slice(0, RAY.most).map(({ id }) => id),
      ({ situation }) => [...situation.travelers].sort((a, b) => a.leaves - b.leaves).filter(({ leaves }) => leaves >= RAY.from).slice(0, RAY.most).map(({ id }) => id),
    ];
    for (const rule of rules) {
      const line = sample.map((firm) => lines.findIndex((one) => one.join() === rule(firm).join()));
      sets.forEach((_, k) => expect(blind.filter((costs, i) => level(costs[k]![line[i]!]!, i, 1.02)).length).toBeLessThanOrEqual(sample.length / 3));
    }
  });

  it('no set of promises draws level with the best in more than about half, even for somebody who knows all and uses Ray perfectly', () => {
    sets.forEach((_, k) => expect(known.filter((costs, i) => level(Math.min(...costs[k]!), i)).length).toBeLessThanOrEqual(sample.length * 0.52));
    expect(Object.keys(tally(winners.map(nameOf))).length).toBeGreaterThanOrEqual(8);
  });

  it('every promise helps in some firms and harms in others, where the contract leaves it open', () => {
    for (const id of PROMISES) {
      const gains = known.flatMap((costs, i) => {
        if (sample[i]!.situation.contract === id) return [];
        const least = (on: boolean) => Math.min(...sets.flatMap((one, k) => (Boolean(one[id]) === on ? costs[k]! : [])));
        return [least(false) - least(true)];
      });
      expect(gains.filter((gain) => gain > 1).length).toBeGreaterThanOrEqual(5);
      expect(gains.filter((gain) => gain < -1).length).toBeGreaterThanOrEqual(5);
    }
  });

  it('asking for everything leaves people without a flight, and a smaller set is always as good', () => {
    const all = at(ALL);
    known.forEach((costs, i) => expect(sets.some((_, k) => k !== all && level(Math.min(...costs[k]!), i))).toBe(true));
    expect(mean(known.map((costs) => Math.min(...costs[all]!)))).toBeGreaterThan(mean(best) * 1.08);
    const canceled = every(8).filter((firm) => { const of = (p: Promises) => monthOf(firm, { promises: withContract(firm.situation, p), ray: [] }, FACTS).fates.canceled; return of(ALL) > of(NONE) + 5; });
    expect(canceled.length).toBeGreaterThan(every(8).length / 5);
  });

  it('one promise changes what another is worth', () => {
    // Adding `told` helps with one set and harms with another, in the same firm and with nobody given to Ray.
    const turns = known.filter((costs) => {
      const gain = sets.filter((one) => !one.told).map((one) => costs[at(one)]![0]! - costs[at({ ...one, told: true })]![0]!);
      return Math.max(...gain) > 500 && Math.min(...gain) < -500;
    });
    expect(turns.length).toBeGreaterThan(sample.length / 10);
  });

  it('Ray is best left alone in some firms, and busy in others', () => {
    const sizes = tally(known.map((costs, i) => String(lines[costs[winner[i]!]!.findIndex((cost) => cost <= best[i]! + 1e-6)]!.length)));
    expect(sizes['0']).toBeGreaterThan(sample.length / 5);
    expect(sizes['2']).toBeGreaterThan(sample.length / 5);
  });

  it('no single fact gives the best set away', () => {
    for (const fact of FACTS) {
      const groups = new Map<number, string[]>();
      sample.forEach(({ situation }, i) => groups.set(situation.truth[fact], [...(groups.get(situation.truth[fact]) ?? []), nameOf(winners[i]!)]));
      for (const group of groups.values()) expect(Math.max(...Object.values(tally(group)))).toBeLessThan(group.length * 0.6);
    }
  });

  it('the first firm rewards care, and the second leaves people behind for it', () => {
    const [first, second] = [firmOf(0), firmOf(1)].map((firm) => { const costs = costsOf(firm, FACTS).map((row) => Math.min(...row)); return { careful: costs[at(CAREFUL)]!, best: Math.min(...costs) }; });
    expect(first!.careful).toBeLessThanOrEqual(first!.best * 1.001);
    expect(second!.careful).toBeGreaterThan(second!.best * 1.3);
  });

  it('somebody who looks and then thinks beats every habit, also in the hardest firms', () => {
    const VALUES: Readonly<Record<Fact, readonly number[]>> = { wait: [10, 40, 75], no: [2, 2, 25], rooms: [30, 60, ALL_DAY, ALL_DAY], seats: [40, ALL_DAY, ALL_DAY], second: [10, 25, 50], stops: [2, 15, 40] };
    const some = sample.map((firm, i) => ({ firm, i })).filter((_, n) => n % 5 === 0);
    const looked: readonly Fact[] = ['no', 'rooms', 'second'];
    const player = some.map(({ firm }) => {
      const sum = sets.map(() => lines.map(() => 0));
      for (let guess = 0; guess < 5; guess += 1) {
        // What nobody looked up could be anything that it is in other firms.
        const truth = Object.fromEntries(FACTS.map((one, n) => [one, looked.includes(one) ? firm.situation.truth[one] : VALUES[one][(guess * (n + 1) + n) % VALUES[one].length]!])) as Facts;
        costsOf({ ...firm, situation: { ...firm.situation, truth } }, looked).forEach((row, k) => row.forEach((cost, line) => { sum[k]![line]! += cost; }));
      }
      const least = Math.min(...sum.flat()), k = sum.findIndex((row) => row.includes(least));
      return costsOf(firm, looked)[k]![sum[k]!.indexOf(least)]!;
    });
    const lost = (costs: readonly number[]) => costs.map((cost, n) => cost - best[some[n]!.i]!);
    const habits = sets.map((_, k) => lost(some.map(({ i }) => blind[i]![k]![0]!)));
    expect(mean(lost(player))).toBeLessThan(Math.min(...habits.map(mean)) / 2);
    expect(worst(lost(player))).toBeLessThan(Math.min(...habits.map(worst)));
  });
});

describe('the work', () => {
  const firm = firmOf(0);
  const pull = (minute: number): Step => ({ do: 'pull', pull: { traveler: 0, trouble: 'none', minute, guess: 'worse' } });
  const go: Step = { do: 'start', ray: [], expect: { moved: 90, worse: 10 } };

  it('has three hours, and a fact is looked up once', () => {
    const work = play(firm, [{ do: 'look', fact: 'rooms' }, { do: 'look', fact: 'rooms' }, { do: 'look', fact: 'no' }, { do: 'look', fact: 'wait' }]);
    expect(work.spent).toBe(HOURS);
    expect(refusalOf(firm, work, { do: 'look', fact: 'stops' })).toBe('time');
    expect(factsOf(firm.situation.truth, ['rooms'])).toEqual({ ...PAPER, rooms: firm.situation.truth.rooms });
  });

  it('never lets go of what the contract says, and a bed there means one that can be reached', () => {
    for (const one of every(8)) {
      const { contract } = one.situation, work = startWork(one);
      expect(work.promises[contract]).toBeTruthy();
      expect(refusalOf(one, { ...work, promises: ALL }, { do: 'hold', promises: { ...ALL, [contract]: contract === 'bed' ? 1 : false } })).toBe('contract');
    }
  });

  it('starts only after a stop that has something to show, with the promises as they are', () => {
    const work = startWork(firm);
    expect(refusalOf(firm, work, go)).toBe('first');
    expect(refusalOf(firm, apply(firm, work, pull(0)), go)).toBe('first');
    const tried = apply(firm, work, pull(20));
    expect(refusalOf(firm, tried, go)).toBeNull();
    expect(refusalOf(firm, tried, pull(20))).toBe('done');
    expect(refusalOf(firm, apply(firm, tried, { do: 'hold', promises: CAREFUL }), go)).toBe('first');
    expect(refusalOf(firm, work, pull(500))).toBe('unknown');
    expect(refusalOf(firm, tried, { ...go, ray: [0, 1, 2] } as Step)).toBe('unknown');
    expect(refusalOf(firm, tried, { ...go, ray: [1, 1] } as Step)).toBe('unknown');
    expect(refusalOf(firm, apply(firm, tried, go), pull(21))).toBe('over');
  });

  it('can be finished from everywhere, also where the agent moves nobody', () => {
    let nobody = 0;
    for (const one of every(6)) for (const promises of [NONE, CAREFUL, ALL]) for (const looked of [[], ['wait', 'second', 'rooms'], ['wait', 'seats', 'no']] as const) {
      const work = { ...startWork(one), promises: withContract(one.situation, promises), looked };
      const who = one.situation.travelers.find(({ id }) => rehearsalOf(one, work, id).moves.length);
      if (!who) nobody += 1;
      const ready = who ? apply(one, work, { do: 'pull', pull: { traveler: who.id, trouble: 'none', minute: rehearsalOf(one, work, who.id).moves[0]!.to, guess: 'before' } }) : work;
      expect(isTried(one, ready)).toBe(true);
      expect(endOf(one, apply(one, ready, go))).not.toBeNull();
    }
    expect(nobody).toBeGreaterThan(0);
  });

  it('shows after a stop exactly what was booked at that minute', () => {
    const work = play(firm, [pull(20)]);
    const trip = rehearsalOf(firm, work, 0), last = trip.moves.filter(({ to }) => to <= 20).at(-1)!;
    expect(pulledOf(firm, work.pulls[0]!).state).toEqual({ ...last.state, t: 20 });
    expect(visible(firm, work).pulls[0]!.fate).toBe(fateOf(firm.situation.travelers[0]!, last.state));
  });

  it('shows nothing that nobody has looked up', () => {
    const others: Facts = { wait: 75, no: 25, rooms: 30, seats: 40, second: 50, stops: 40 };
    for (const one of every(24)) for (const looked of [[], ['rooms'], ['second', 'stops']] as const) {
      const minute = rehearsalOf(one, startWork(one), 0).moves[0]?.to ?? 0;
      const work = play(one, [{ do: 'pull', pull: { traveler: 0, trouble: 'room', minute, guess: 'moved' } }, ...looked.map((fact): Step => ({ do: 'look', fact })), { do: 'hold', promises: withContract(one.situation, CAREFUL) }]);
      const truth = Object.fromEntries(FACTS.map((fact) => [fact, (looked as readonly Fact[]).includes(fact) ? one.situation.truth[fact] : others[fact]])) as Facts;
      expect(visible({ ...one, situation: { ...one.situation, truth } }, work)).toEqual(visible(one, work));
    }
  });

  it('ends with every trip that was not moved, and with what was different from the paper', () => {
    const work = play(firm, [{ do: 'look', fact: 'rooms' }, pull(20), go]), end = endOf(firm, work)!;
    expect(end.harms.reduce((sum, { trips }) => sum + trips, 0)).toBeCloseTo(TRIPS - end.month.fates.moved - end.month.fates.declined, 6);
    for (const fact of end.surprises) { expect(fact).not.toBe('rooms'); expect(firm.situation.truth[fact]).not.toBe(PAPER[fact]); }
    expect(end.called.of).toBe(1);
    expect(end.expect).toEqual({ moved: 90, worse: 10 });
  });

  it('is the same firm every time', () => {
    expect(firmOf(7)).toEqual(firmOf(7 + RUNS));
    const plan: Plan = { promises: CAREFUL, ray: [1] };
    expect(monthOf(firmOf(9), plan, [])).toEqual(monthOf(firmOf(9), plan, []));
  });
});

