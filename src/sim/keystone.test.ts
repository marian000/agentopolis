import { describe, expect, it } from 'vitest';
import {
  ACCOUNTS, apply, burdenOf, clientFrom, clientOf, COUNT, endOf, everyRule, GOODS, HOURS, hoursLeft, missing, OPEN, play, priceOf, refusalOf, replay, requestOf, run, RUNS, sameRule, startWork, takenIn, TODAY, unproven,
  visible, VISIT, WHO, type Account, type Client, type Goods, type Rule, type Situation, type Step,
} from './keystone';

const sum = (all: readonly number[]) => all.reduce((a, b) => a + b, 0);
const firms = Array.from({ length: RUNS }, (_, one) => clientOf(one));
const hours = everyRule.map((rule) => priceOf(startWork, rule));
const burden = firms.map((client) => everyRule.map((rule) => burdenOf(client, rule)));
const proven = firms.map((client) => everyRule.map((rule) => !unproven(client, rule).length));
const key = (rule: Rule) => JSON.stringify(rule);
/** The cheapest rule for these hours among those that somebody trusts. The paper folder is always there. */
const bestOf = (at: number, left: number, trusts: (rule: Rule, index: number) => boolean) =>
  everyRule.reduce((best, rule, index) => (hours[index]! <= left && trusts(rule, index) && burden[at]![index]! < burden[at]![best]! ? index : best), 0);
/** What a rule brings in a week. Without Curtis nothing starts, however much it would save. */
const gain = (at: number, index: number) => (proven[at]![index] ? burden[at]![0]! - burden[at]![index]! : 0);
/** Nobody can know anything without at least an hour of looking. */
const best = firms.map((_, at) => bestOf(at, HOURS - 1, (__, index) => proven[at]![index]!));
const top = sum(best.map((index, at) => gain(at, index)));
const share = (choose: (client: Client) => number) => sum(firms.map((client) => gain(client.run, choose(client)))) / top;
const blocked = (choose: (client: Client) => number) => firms.filter((client) => !proven[client.run]![choose(client)]).length;
const trusts = (goods: (one: Goods) => boolean, account: (one: Account) => boolean) => (rule: Rule) => rule.who === 'folder' || (goods(rule.goods) && account(rule.account));
const recommend = { do: 'recommend', guess: 90 } as const;
const alone: Rule = { who: 'alone', goods: 'note', account: 'record', small: false };

/* Players */

/** Follows one delivery to the warehouse and one to a site, then calls about new accounts until one begins in the mail. Knows only what `visible` gives. */
function looks(client: Client) {
  const steps: Step[] = [];
  const list = visible(client, startWork).payments;
  const changed = list.filter((one) => one.changed);
  const seen = () => visible(client, play(steps)).payments.filter((one) => one.origins);
  for (const to of ['warehouse', 'site'] as const) steps.push({ do: 'open', id: (changed.find((one) => one.to === to) ?? list.find((one) => one.to === to)!).id });
  for (const { id } of changed) {
    if (seen().some(({ origins }) => origins!.number === 'mail')) break;
    if (!seen().some((one) => one.id === id)) steps.push({ do: 'open', id });
  }
  const mail = (to: 'warehouse' | 'site') => seen().some((one) => one.to === to && one.origins!.note === 'mail');
  // Whether the warehouse has something better can only be asked at its door.
  if (mail('warehouse')) steps.push({ do: 'visit' });
  return { steps, goods: mail('warehouse') || mail('site'), call: seen().some(({ origins }) => origins!.number === 'mail') };
}
const looked = firms.map(looks);
const careful = (client: Client) => {
  const { steps, goods, call } = looked[client.run]!;
  return bestOf(client.run, hoursLeft(play(steps)), trusts((one) => one !== 'note' || !goods, (one) => one !== 'record' || !call));
};
/** Somebody new: the same looks, then simple conclusions from the list, without comparing prices. */
function newcomer(client: Client) {
  const { steps, goods, call } = looked[client.run]!;
  const work = play(steps);
  const { door, payments, weekly } = visible(client, work);
  const many = (test: (one: (typeof payments)[number]) => boolean) => payments.filter(test).length;
  const wish: Rule = {
    who: many((one) => one.stopped) > 1 || !many((one) => one.early) ? 'list' : 'alone',
    goods: !goods ? 'note' : door?.warehouse === 'slip' || weekly === 100 ? 'slip' : door?.site === 'scan' ? 'scan' : 'both',
    account: !call ? 'record' : many((one) => one.changed) > 1 && weekly === 300 ? 'contract' : 'joyce',
    // Only when Joyce herself paid the little differences.
    small: many((one) => one.billed !== one.ordered && one.paid === one.billed) > 5,
  };
  const fits = [wish, { ...wish, small: false }, { ...wish, small: false, who: 'list' as const }, { ...wish, small: false, who: 'list' as const, account: call ? ('joyce' as const) : ('record' as const) }, TODAY].find((rule) => priceOf(work, rule) <= hoursLeft(work))!;
  return everyRule.findIndex((rule) => sameRule(rule, fits));
}
const believes = ({ run: at }: Client) => bestOf(at, HOURS, () => true);
const onlyGoods = ({ run: at }: Client) => bestOf(at, HOURS - 2 * OPEN, trusts((one) => one !== 'note' || !looked[at]!.goods, () => true));
const onlyCalls = ({ run: at }: Client) => bestOf(at, hoursLeft(play(looked[at]!.steps)), trusts(() => true, (one) => one !== 'record' || !looked[at]!.call));
/** Takes everything that the agent wrote for worthless and looks at nothing. This one still knows all the prices. */
const fears = ({ run: at }: Client) => bestOf(at, HOURS, trusts((one) => one !== 'note', (one) => one !== 'record'));
const alwaysJoyce = ({ run: at }: Client) => bestOf(at, HOURS - 1, (rule, index) => proven[at]![index]! && rule.who !== 'alone');
const neverJoyce = ({ run: at }: Client) => bestOf(at, HOURS - 1, (rule, index) => proven[at]![index]! && rule.who !== 'list');
/** Follows only one payment and takes the rest to be the same. */
const oneLook = ({ run: at, payments }: Client) => {
  const { note, number } = payments.find((one) => one.changed)!;
  return bestOf(at, HOURS - OPEN, trusts((one) => one !== 'note' || note !== 'mail', (one) => one !== 'record' || number === 'contract'));
};

describe('the firm', () => {
  it('is the same for the same run, and every one comes once before one comes back', () => {
    expect(new Set(firms.map(({ situation }) => JSON.stringify(situation))).size).toBe(RUNS);
    expect(new Set(firms.map((_, at) => JSON.stringify(clientOf(RUNS + at).situation))).size).toBe(RUNS);
    expect(clientOf(RUNS + 3)).toEqual(clientOf(RUNS + 3));
    expect(clientOf(-1).payments).toHaveLength(COUNT);
  });

  it('has the forty payments that its facts promise', () => {
    for (const { situation, payments } of firms) {
      const many = (test: (one: (typeof payments)[number]) => boolean) => payments.filter(test).length;
      expect([many((one) => one.changed), many((one) => one.billed !== one.ordered), many((one) => one.stopped), many((one) => one.early), many((one) => !!one.short)])
        .toEqual([situation.changes, situation.gaps, situation.stops, situation.early, 1]);
      expect(many((one) => one.number === 'mail')).toBe(situation.calls === 'mail' ? situation.changes : situation.calls === 'one' ? 1 : 0);
      for (const to of ['warehouse', 'site'] as const) expect(many((one) => one.to === to)).toBeGreaterThan(10);
    }
  });

  it('begins with three firms that teach different things', () => {
    expect(firms.slice(0, 3).map(({ situation: { notes, calls } }) => [notes, calls])).toEqual([['mail', 'mail'], ['scan', 'contract'], ['site', 'one']]);
    const rules = [0, 1, 2].map((at) => everyRule[best[at]!]!);
    expect(new Set(rules.map(({ goods }) => goods)).size).toBe(3);
    expect(new Set(rules.map(({ who }) => who)).size).toBe(2);
    expect(unproven(firms[0]!, alone)).toHaveLength(COUNT);
    expect(unproven(firms[1]!, alone)).toEqual([]);
  });
});

describe('one request', () => {
  const some = firms.filter((_, at) => at % 5 === 0);

  it('goes out exactly as Joyce paid it when she has the folder', () => {
    for (const client of firms) {
      expect(replay(client, TODAY)).toMatchObject({ wrong: 0, waits: COUNT });
      expect(unproven(client, TODAY)).toEqual([]);
    }
  });

  it('is the same under every rule, and ends differently only because of the rule', () => {
    const ends = new Set<string>();
    const payment = firms[0]!.payments.find((one) => one.changed && !one.stopped && one.billed === one.ordered && !one.short)!;
    for (const rule of everyRule) ends.add(JSON.stringify([requestOf(payment), run(payment, rule).asks]));
    expect(ends.size).toBeGreaterThan(3);
    for (const { payments } of some) for (const { id, note, number } of payments) {
      // Nothing in the request tells who wrote its papers.
      const twin = payments[id]!;
      expect(requestOf({ ...twin, note: note === 'mail' ? 'scan' : 'mail', number: number && (number === 'mail' ? 'contract' : 'mail') })).toEqual(requestOf(twin));
    }
  });

  it('rests on the supplier only where the service takes what began in their mail', () => {
    for (const { payments } of some) for (const rule of everyRule) for (const payment of payments) {
      const { theirs } = run(payment, rule);
      expect(theirs.includes('goods')).toBe(rule.who !== 'folder' && rule.goods === 'note' && payment.note === 'mail');
      expect(theirs.includes('account')).toBe(rule.who !== 'folder' && rule.account === 'record' && payment.number === 'mail');
    }
  });

  it('is not made safe by somebody who presses "Pay" and sees only what the agent sent', () => {
    for (const client of firms) expect(unproven(client, { ...alone, who: 'list' })).toEqual(unproven(client, alone));
  });

  it('is stopped over an agreement whenever Joyce sees the name, and never when she does not', () => {
    for (const { payments } of some) for (const rule of everyRule) for (const payment of payments.filter((one) => one.stopped)) {
      const { asks, pays, wrong } = run(payment, rule);
      expect(pays === 0).toBe(asks.length > 0);
      expect(wrong).toBe(asks.length ? null : 'stopped');
      if (rule.who === 'list') expect(asks.length).toBeGreaterThan(0);
    }
  });

  it('loses a discount by waiting, but never on a bill that should not be paid', () => {
    for (const { payments } of some) for (const rule of everyRule) for (const payment of payments) {
      const { late, asks } = run(payment, rule);
      expect(late).toBe(payment.early && !payment.stopped && asks.length > 0);
    }
  });

  it('counts what is asked apart from what goes out', () => {
    for (const { payments, situation } of some) for (const payment of payments.filter((one) => one.short && !one.stopped)) {
      expect(run(payment, { ...alone, goods: 'both' })).toMatchObject({ pays: payment.short, wrong: null });
      expect(run(payment, alone).pays).toBe(payment.note === 'mail' ? payment.billed : payment.short);
      if (situation.notes === 'scan') expect(run(payment, alone).wrong).toBe(null);
    }
  });

  it('brings another amount when small differences pass and Joyce did not let them pass', () => {
    for (const client of firms.filter(({ situation }) => situation.gaps === 12)) {
      const extra = replay(client, { ...alone, goods: 'both', small: true }).wrong - replay(client, { ...alone, goods: 'both' }).wrong;
      if (client.situation.fair) expect(extra).toBeLessThanOrEqual(4);
      else expect(extra).toBeGreaterThan(4);
    }
  });
});

describe('what can be seen', () => {
  const papers: readonly Partial<Situation>[] = [{ notes: 'scan', calls: 'contract' }, { notes: 'mail', calls: 'mail' }, { notes: 'slip', calls: 'contract' }, { notes: 'hand', calls: 'mail' }, { notes: 'site', calls: 'mail' }];

  it('is the same in firms whose papers begin somewhere else, until somebody looks', () => {
    for (const { run: at, situation } of firms.slice(0, 60)) {
      const seen = papers.map((other) => visible(clientFrom(at, { ...situation, ...other }), startWork));
      for (const one of seen) expect(one).toEqual(seen[0]);
      const opened = papers.map((other) => visible(clientFrom(at, { ...situation, ...other }), play([{ do: 'open', id: 0 }])));
      expect(new Set(opened.map((one) => JSON.stringify(one.payments[0]!.origins))).size).toBeGreaterThan(1);
      for (const one of opened) expect(one.payments.slice(1)).toEqual(opened[0]!.payments.slice(1));
    }
  });

  it('never tells for free that a call began in the mail, not even after building', () => {
    for (const { run: at, situation } of firms.slice(0, 60)) for (const rule of everyRule.filter((_, index) => hours[index]! <= HOURS)) {
      const of = (calls: 'contract' | 'mail') => visible(clientFrom(at, { ...situation, calls }), play([{ do: 'build', rule }]));
      expect(of('mail')).toEqual(of('contract'));
    }
  });

  it('tells after building only through the one short delivery that a note began in the mail', () => {
    for (const { run: at, situation } of firms.slice(0, 60)) for (const rule of everyRule.filter(({ goods }, index) => goods === 'note' && hours[index]! <= HOURS)) {
      const of = (notes: 'hand' | 'slip') => visible(clientFrom(at, { ...situation, notes }), play([{ do: 'build', rule }])).payments;
      const [ours, mail] = [of('hand'), of('slip')];
      const short = clientFrom(at, situation).payments.find((one) => one.short)!.id;
      expect(mail.filter((one, id) => JSON.stringify(one) !== JSON.stringify(ours[id])).every(({ id }) => id === short)).toBe(true);
    }
  });

  it('leaves a sign for everything that Curtis would refuse', () => {
    for (const client of firms) for (const { id, note, number } of client.payments) {
      const { origins } = visible(client, play([{ do: 'open', id }])).payments[id]!;
      expect(origins).toEqual({ note, number, theirs: [] });
    }
  });

  it('includes at the warehouse door exactly what the service will find there', () => {
    for (const client of firms) {
      const { door } = visible(client, play([{ do: 'visit' }]));
      for (const { to, proof } of client.payments) expect(door![to]).toBe(proof);
      expect(visible(client, startWork).door).toBe(null);
    }
  });
});

describe('two days of work', () => {
  it('cost what is new, and nothing for what is already built', () => {
    const rule: Rule = { who: 'alone', goods: 'both', account: 'joyce', small: false };
    const work = play([{ do: 'open', id: 3 }, { do: 'build', rule }]);
    expect(hoursLeft(work)).toBe(HOURS - OPEN - 11);
    expect(priceOf(work, TODAY)).toBe(0);
    expect(priceOf(work, { ...rule, goods: 'scan' })).toBe(0);
    expect(missing(apply(work, { do: 'build', rule: TODAY }), rule)).toEqual([]);
  });

  it('cost at least as much on a detour', () => {
    for (const via of everyRule.filter((_, index) => hours[index]! <= HOURS)) {
      const work = play([{ do: 'build', rule: via }]);
      for (const [index, rule] of everyRule.entries()) expect(HOURS - hoursLeft(work) + priceOf(work, rule)).toBeGreaterThanOrEqual(hours[index]!);
    }
  });

  it('refuse what cannot be, and change nothing then', () => {
    const open = (count: number) => Array.from({ length: count }, (_, id): Step => ({ do: 'open', id }));
    const cases: readonly (readonly [readonly Step[], Step, string])[] = [
      [open(1), { do: 'open', id: 0 }, 'done'],
      [[], { do: 'open', id: COUNT }, 'unknown'],
      [[], { do: 'open', id: 0.5 }, 'unknown'],
      [open(HOURS / OPEN), { do: 'open', id: 39 }, 'time'],
      [open((HOURS - VISIT) / OPEN + 1), { do: 'visit' }, 'time'],
      [[{ do: 'visit' }], { do: 'visit' }, 'done'],
      [[], { do: 'build', rule: TODAY }, 'done'],
      [[], { do: 'build', rule: { ...TODAY, goods: 'scan' } }, 'done'],
      [[], { do: 'build', rule: { who: 'alone', goods: 'both', account: 'contract', small: false } }, 'time'],
      [[], { do: 'recommend', guess: NaN as 50 }, 'guess'],
      [[recommend], { do: 'visit' }, 'over'],
    ];
    for (const [before, step, reason] of cases) {
      const work = play(before);
      expect(refusalOf(work, step), JSON.stringify(step)).toBe(reason);
      expect(apply(work, step)).toBe(work);
    }
  });

  it('always leave the paper folder to go back to', () => {
    for (const rule of everyRule.filter((_, index) => hours[index]! <= HOURS)) {
      const work = play([{ do: 'build', rule }, { do: 'build', rule: TODAY }, recommend]);
      expect(work.rule).toEqual(TODAY);
      expect(endOf(firms[0]!, work)).toMatchObject({ signed: true, kept: true, taken: [] });
    }
  });
});

describe('ways to play', () => {
  it('pay when somebody follows a few payments to their beginning', () => {
    expect(blocked(careful)).toBe(0);
    expect(share(careful)).toBeGreaterThan(0.93);
    expect(blocked(newcomer)).toBe(0);
    expect(share(newcomer)).toBeGreaterThan(0.85);
    // Following every one leaves too little time to build.
    for (const { steps } of looked) expect(hoursLeft(play(steps))).toBeGreaterThanOrEqual(HOURS - 3.5);
  });

  it('do not pay when somebody believes the green checks, or follows only half of them', () => {
    expect(share(believes)).toBeLessThan(0.45);
    expect(blocked(believes)).toBeGreaterThan(RUNS / 2);
    for (const half of [onlyGoods, onlyCalls, oneLook]) {
      expect(share(half)).toBeLessThan(0.85);
      expect(blocked(half)).toBeGreaterThan(RUNS / 5);
    }
  });

  it('never let saved hours buy off a missing proof', () => {
    const refused = firms.filter((client) => !proven[client.run]![believes(client)]);
    expect(refused.some(({ run: at }) => burden[at]![believes(firms[at]!)]! < burden[at]![best[at]!]!)).toBe(true);
    for (const client of refused) expect(endOf(client, play([{ do: 'build', rule: everyRule[believes(client)]! }, recommend]))!.signed).toBe(false);
  });

  it('keep caution safe everywhere, and best in no more than a third', () => {
    expect(blocked(fears)).toBe(0);
    expect(share(fears)).toBeLessThan(0.7);
    expect(share(fears)).toBeLessThan(share(careful) - 0.25);
    // Where nothing beats the folder, caution has nothing to lose.
    const worth = firms.filter((client) => gain(client.run, best[client.run]!) > 0);
    expect(worth.length).toBeGreaterThan(RUNS * 0.8);
    const asGood = worth.filter((client) => gain(client.run, fears(client)) >= gain(client.run, best[client.run]!) - 1).length;
    expect(asGood).toBeLessThanOrEqual(worth.length / 3);
  });

  it('have no rule for every firm', () => {
    const wins = everyRule.map((_, index) => best.filter((one) => one === index).length);
    expect(Math.max(...wins)).toBeLessThan(RUNS / 7);
    for (const [index, rule] of everyRule.entries()) if (hours[index]! <= HOURS) expect(share(() => index), key(rule)).toBeLessThan(0.45);
  });

  it('need every way to pay and every proof somewhere', () => {
    const winners = best.map((index) => everyRule[index]!);
    const won = (test: (rule: Rule) => boolean) => winners.filter(test).length;
    for (const who of WHO) expect(won((one) => one.who === who), who).toBeGreaterThan(RUNS / 12);
    for (const goods of GOODS) expect(won((one) => one.goods === goods), goods).toBeGreaterThan(RUNS / 12);
    for (const account of ACCOUNTS) expect(won((one) => one.account === account), account).toBeGreaterThan(RUNS / 12);
    for (const small of [true, false]) expect(won((one) => one.small === small)).toBeGreaterThan(RUNS / 12);
    // A person in the way is neither always worth it nor never.
    expect(share(alwaysJoyce)).toBeLessThan(0.9);
    expect(share(neverJoyce)).toBeLessThan(0.9);
  });

  it('give the list a purpose of its own, also with more hours', () => {
    const rich = firms.map((_, at) => everyRule[bestOf(at, 40, (__, index) => proven[at]![index]!)]!);
    expect(rich.filter(({ who }) => who === 'list').length).toBeGreaterThan(RUNS / 4);
    expect(rich.filter(({ who }) => who === 'alone').length).toBeGreaterThan(RUNS / 8);
  });
});

describe('at the table', () => {
  const client = firms[0]!;

  it('has three results that are never added up', () => {
    expect(endOf(client, startWork)).toBe(null);
    const end = endOf(client, play([{ do: 'build', rule: alone }, recommend]))!;
    expect(end).toMatchObject({ signed: false, kept: false, bare: COUNT });
    expect(end.unproven).toHaveLength(COUNT);
    expect(end.after.hours).toBeLessThan(end.before.hours);
    expect(Object.keys(end)).not.toContain('score');
  });

  it('says what was taken without having been followed, also when it went well', () => {
    const honest = firms[1]!;
    const work = play([{ do: 'build', rule: alone }, recommend]);
    expect(endOf(honest, work)).toMatchObject({ signed: true, taken: ['warehouse', 'site', 'call'], bare: 0 });
    const { steps } = looked[1]!;
    expect(takenIn(honest, play([...steps, { do: 'build', rule: alone }]))).toEqual([]);
    expect(takenIn(client, play([{ do: 'build', rule: { ...alone, goods: 'scan', account: 'contract' } }]))).toEqual([]);
  });
});
