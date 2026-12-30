import { describe, expect, it, vi } from 'vitest';
import {
  AFTER, apply, assumedIn, averageWeek, blank, clientOf, COST, endOf, everyPlan, everySituation, fitOf, gainOf, goTogether, HIDDEN, HOUR, isDrawn, minutesLeft, play, QUESTIONS, READ, refusalOf, replay, REQUESTS, ROUNDS,
  SENDS, startWork, truthOf, visible, WHEN, WHO, WORTH, yesterdayOf, type Client, type Parts, type Question, type Situation, type Sketch, type Step,
} from './redwood';

const sum = (all: readonly number[]) => all.reduce((a, b) => a + b, 0);
const mean = (all: readonly number[]) => sum(all) / all.length;
const guess = { value: 500, sure: 60 };
const plain: Situation = { heaps: false, odd: false, waits: true, fixed: false, careful: false, full: false };
const shops = everySituation.map((_, run) => clientOf(run));
const sketches: readonly Sketch[] = WHO.flatMap((who) => AFTER.flatMap((after) => WHEN.flatMap((when) => SENDS.map((sends) => ({ who, after, when, sends })))));
/** What each plan brings in each shop, in the order of `everySituation`. */
const gains = everySituation.map((situation) => everyPlan.map((parts) => gainOf(situation, parts)));
const best = gains.map((all) => Math.max(...all));
const top = sum(best);
const indexOf = (situation: Situation) => everySituation.findIndex((one) => JSON.stringify(one) === JSON.stringify(situation));
const nameOf = (parts: Parts) => parts.join('+') || 'nothing';
const planAt = (parts: Parts) => everyPlan.findIndex((one) => one.length === new Set(parts).size && one.every((idea) => parts.includes(idea)));

/* Players. Each knows the papers and what the people showed, through `visible`. */

/** What somebody reads in the eight requests, without knowing the shop. */
function read(client: Client): Pick<Situation, 'heaps' | 'odd' | 'waits'> {
  const { requests } = visible(client, play(client, yesterdayOf(client).open.map((id): Step => ({ do: 'open', id }))));
  return {
    heaps: requests.every(({ at }) => at <= 45 || (at >= 250 && at <= 290)),
    odd: requests.filter(({ open }) => open!.unusual).length > 2, waits: requests.filter(({ confirmed }) => confirmed !== null).length > 4,
  };
}
/** The plan that is best on average over every shop that looks like this one, for somebody who knows what plans bring. */
function informed(client: Client, asked: readonly Question[]) {
  const work = play(client, asked.map((who): Step => ({ do: 'ask', who })));
  const shown = visible(client, work).asked;
  const papers = read(client);
  const known = (who: Question) => shown.find((one) => one.who === who)!.shows;
  const facts = { fixed: known('plan'), careful: known('lost'), full: known('floor') };
  const same = everySituation.map((one, i) => ({ one, i })).filter(({ one }) => READ.every((key) => one[key] === papers[key]) && HIDDEN.every((key) => facts[key] === null || facts[key] === one[key]));
  const worth = everyPlan.map((_, plan) => sum(same.map(({ i }) => gains[i]![plan]!)));
  return worth.indexOf(Math.max(...worth));
}
/** Somebody new, who draws simple conclusions from the papers and two talks. */
function newcomer(client: Client, fixed: boolean, careful: boolean): Parts {
  const { heaps, waits, odd } = read(client);
  const writing: Parts = heaps ? [odd ? 'help' : 'assistant'] : [];
  if (!waits) return heaps ? writing : ['sort'];
  if (!fixed) return ['hourly', ...writing];
  return careful ? [...writing.filter((one) => one !== 'help'), 'help'] : [...writing, 'open'];
}
const share = (choose: (client: Client) => number) => sum(shops.map((client) => gains[indexOf(client.situation)]![choose(client)]!)) / top;

describe('a day at Redwood Print', () => {
  it('plays the same day for the same run, and every shop once before one comes back', () => {
    expect(new Set(shops.map(({ situation }) => JSON.stringify(situation))).size).toBe(everySituation.length);
    expect(clientOf(3)).toEqual(clientOf(3));
    expect(clientOf(-1).situation).toBeDefined();
    for (const client of shops) expect(yesterdayOf(client)).toEqual(yesterdayOf({ ...client }));
    expect(averageWeek({ ...plain }, ['sort'])).toEqual(averageWeek(plain, ['sort']));
  });

  it('never lets yesterday or a trial tell what is hidden', async () => {
    // Fresh rules for every hidden thing, so that no day comes from the same memory.
    for (const key of HIDDEN) {
      vi.resetModules();
      const again = await import('./redwood');
      for (const client of shops) {
        const other = { ...client, situation: { ...client.situation, [key]: !client.situation[key] } };
        expect(again.yesterdayOf(other)).not.toBe(yesterdayOf(client));
        const work = play(client, [...yesterdayOf(client).open.map((id): Step => ({ do: 'open', id })), { do: 'draw', sketch: { ...truthOf(client), when: 'plan' } }]);
        for (const parts of [['board'], ['hourly', 'assistant'], ['open']] as const) expect(again.visible(other, work, parts)).toEqual(visible(client, work, parts));
      }
    }
  });

  it('gives no habit to somebody who plays often', () => {
    for (const key of HIDDEN) for (let gap = 1; gap <= 16; gap++) {
      const same = shops.slice(gap).filter((one, i) => one.situation[key] === shops[i]!.situation[key]).length / (shops.length - gap);
      expect(same, `${key} after ${gap}`).toBeGreaterThan(0.2);
      expect(same, `${key} after ${gap}`).toBeLessThan(0.8);
    }
  });

  it('shows eight requests that are enough to read the shop', () => {
    for (let run = 0; run < everySituation.length * 10; run++) {
      const { heaps, odd, waits } = clientOf(run).situation;
      expect(read(clientOf(run))).toEqual({ heaps, odd, waits });
    }
  });

  it('shows the three things that can be read, in every day', () => {
    for (let run = 0; run < everySituation.length * 3; run++) {
      const client = clientOf(run);
      const { heaps, odd, waits } = client.situation;
      const { requests, open, lost } = yesterdayOf(client);
      expect(requests).toHaveLength(REQUESTS);
      expect(new Set(open).size).toBe(8);
      expect(open).toContain(lost);
      expect(requests[lost]!.ordered).toBe(false);
      expect(requests.filter((one) => one.unusual).length > 6).toBe(odd);
      expect(requests.filter((one) => !one.shelf).length > 15).toBe(waits);
      expect(requests.every(({ at }) => (at >= 5 && at <= 45) || (at >= 250 && at <= 290))).toBe(heaps);
      // The eight that can be opened are enough to see both kinds.
      const shown = open.map((id) => requests[id]!);
      expect(shown.some((one) => one.unusual) && shown.some((one) => !one.unusual) && shown.some((one) => one.shelf) && shown.some((one) => !one.shelf)).toBe(true);
      for (const one of requests) {
        expect(one.quote).toBeGreaterThan(one.at);
        expect(one.sent).toBe(one.confirmed ?? one.quote);
        expect(one.confirmed === null).toBe(one.shelf);
      }
    }
  });
});

describe('the drawing', () => {
  it('has exactly two that explain the whole day, in every shop', () => {
    for (const client of shops) {
      const day = yesterdayOf(client);
      const right = sketches.filter((one) => fitOf(day, replay(day, one, [])!) === REQUESTS);
      expect(right.map(({ when }) => when).sort()).toEqual(['desk', 'plan']);
      expect(right).toContainEqual(truthOf(client));
    }
  });

  it('lets the two disagree only about asking production every hour', () => {
    for (const client of shops.filter(({ situation }) => situation.waits)) {
      const day = yesterdayOf(client);
      const [plan, desk] = (['plan', 'desk'] as const).map((when) => replay(day, { ...truthOf(client), when }, ['hourly'])!.wait);
      expect(plan! - desk!).toBeGreaterThan(20);
      for (const parts of everyPlan.filter((one) => !one.includes('hourly'))) {
        expect(replay(day, { ...truthOf(client), when: 'plan' }, parts)!.sent).toEqual(replay(day, { ...truthOf(client), when: 'desk' }, parts)!.sent);
      }
    }
  });

  it('shows that a faster writer moves little when the quote waits for production', () => {
    const steady = shops.filter(({ situation }) => situation.waits && !situation.heaps && !situation.odd);
    const waits = (parts: Parts) => mean(steady.map((client) => replay(yesterdayOf(client), truthOf(client), parts)!.wait));
    // A quote or two may catch an earlier round, so this holds for the average of days, not for each of them.
    expect(waits(['assistant'])).toBeGreaterThan(waits([]) * 0.75);
    expect(steady).toContainEqual(shops[0]);
    for (const client of steady) {
      const day = yesterdayOf(client);
      const [before, after] = [replay(day, truthOf(client), [])!, replay(day, truthOf(client), ['assistant'])!];
      expect(after.sent.filter((one, i) => one === before.sent[i]).length).toBeGreaterThan(REQUESTS / 2);
      // Somebody who left the confirmation out sees the ten minutes that Paula asked for.
      expect(replay(day, { ...blank, who: 'none' }, ['assistant'])!.wait).toBeLessThan(10);
    }
  });

  it('runs only what is drawn, and never sends a quote before it is written', () => {
    const client = clientOf(0);
    const day = yesterdayOf(client);
    expect(replay(day, blank, [])).toBeNull();
    expect(isDrawn({ ...blank, who: 'all' })).toBe(false);
    for (const sketch of sketches) for (const parts of everyPlan) {
      const { sent } = replay(day, sketch, parts)!;
      sent.forEach((one, i) => expect(one).toBeGreaterThan(day.requests[i]!.at));
    }
    expect(ROUNDS).toContain(replay(day, { who: 'all', after: 'request', when: 'plan', sends: 'both' }, ['assistant'])!.sent[0]);
  });

  it('warns about the board by the drawing, and by what was seen once somebody looked', () => {
    const client = shops.find(({ situation }) => situation.waits && situation.fixed)!;
    const day = yesterdayOf(client);
    const [plan, desk] = (['plan', 'desk'] as const).map((when) => ({ ...truthOf(client), when }));
    expect(replay(day, plan!, ['board'])!.behind).toBe(0);
    expect(replay(day, desk!, ['board'])!.behind).toBeGreaterThan(0);
    expect(replay(day, desk!, ['board'], true)!.behind).toBe(0);
    expect(replay(day, plan!, ['board'], false)!.behind).toBeGreaterThan(0);
  });
});

describe('what a change brings', () => {
  it('has every idea in some best plan, and none in most', () => {
    const winners = gains.map((all, i) => everyPlan[all.indexOf(best[i]!)]!);
    for (const idea of ['assistant', 'hourly', 'board', 'open', 'sort', 'help'] as const) {
      const often = winners.filter((one) => one.includes(idea)).length;
      expect(often, idea).toBeGreaterThan(0);
      expect(often, idea).toBeLessThan(everySituation.length / 2);
    }
    // Sometimes nothing is worth a change, and sometimes Paula is right.
    expect(winners.filter((one) => !one.length).length).toBeGreaterThanOrEqual(4);
    expect(winners.filter((one) => nameOf(one) === 'assistant').length).toBeGreaterThanOrEqual(3);
    expect(new Set(winners.map(nameOf)).size).toBeGreaterThanOrEqual(10);
  });

  it('begins with a shop where the assistant moves little, then with one where Paula is nearly right', () => {
    const [first, second] = [shops[0]!, shops[1]!].map(({ situation }) => ({ all: best[indexOf(situation)]!, assistant: gainOf(situation, ['assistant']) }));
    expect(shops[0]!.situation).toEqual(plain);
    expect(first!.assistant).toBeLessThan(first!.all * 0.2);
    expect(second!.assistant).toBeGreaterThan(second!.all * 0.9);
    expect(second!.assistant).toBeGreaterThan(WORTH * 5);
  });

  it('has no plan that is good everywhere', () => {
    everyPlan.forEach((parts, plan) => {
      expect(sum(gains.map((all) => all[plan]!)) / top, nameOf(parts)).toBeLessThan(0.25);
      expect(gains.filter((all, i) => all[plan]! >= best[i]! - 1).length, nameOf(parts)).toBeLessThan(everySituation.length / 4);
    });
  });

  it('makes each hidden thing change the best plan, while yesterday stays the same', () => {
    for (const key of HIDDEN) {
      const loss = everySituation.map((one, i) => best[indexOf({ ...one, [key]: !one[key] })]! - gains[indexOf({ ...one, [key]: !one[key] })]![gains[i]!.indexOf(best[i]!)]!);
      expect(loss.filter((one) => one > WORTH).length, key).toBeGreaterThan(everySituation.length / 4);
    }
  });

  it('follows from the shop: rounds, promises and room', () => {
    // More rounds help only when Tanya, not the plan, is what they wait for.
    expect(averageWeek({ ...plain, fixed: true }, ['hourly']).wait).toBeCloseTo(averageWeek({ ...plain, fixed: true }, []).wait, 6);
    expect(averageWeek(plain, ['hourly']).wait).toBeLessThan(averageWeek(plain, []).wait - 30);
    // The board is right only while the plan stands still.
    expect(averageWeek(plain, ['board']).broken).toBeGreaterThan(averageWeek({ ...plain, fixed: true }, ['board']).broken * 3);
    // Who minds broken promises gives no order to a quote with a loose date.
    expect(gainOf({ ...plain, fixed: true, careful: true }, ['open'])).toBeLessThan(gainOf({ ...plain, fixed: true }, ['open']));
    // A full shop gains less from more orders.
    expect(gainOf({ ...plain, full: true }, ['hourly'])).toBeLessThan(gainOf(plain, ['hourly']));
    expect(averageWeek({ ...plain, heaps: true }, ['help']).greg).toBeLessThan(averageWeek({ ...plain, heaps: true }, []).greg);
  });
});

describe('ways to play', () => {
  it('rewards two good questions, and none alone is enough', () => {
    const inbox = share((client) => informed(client, []));
    expect(inbox).toBeLessThan(0.5);
    for (const who of ['paula', 'greg', 'habit'] as const) expect(share((client) => informed(client, [who])), who).toBeCloseTo(inbox, 6);
    for (const who of ['plan', 'lost', 'floor'] as const) {
      const one = share((client) => informed(client, [who]));
      expect(one, who).toBeGreaterThan(inbox + 0.1);
      expect(one, who).toBeLessThan(0.8);
    }
    for (const pair of [['plan', 'lost'], ['plan', 'floor'], ['lost', 'floor']] as const) {
      expect(share((client) => informed(client, pair)), pair.join()).toBeGreaterThan(0.78);
      expect(share((client) => informed(client, pair)), pair.join()).toBeLessThan(0.95);
    }
  });

  it('leaves somebody new who reads and asks far ahead of every fixed plan', () => {
    const fresh = share((client) => {
      const shown = visible(client, play(client, [{ do: 'ask', who: 'plan' }, { do: 'ask', who: 'lost' }])).asked;
      const [fixed, careful] = [shown.find(({ who }) => who === 'plan')!.shows!, shown.find(({ who }) => who === 'lost')!.shows!];
      return planAt(newcomer(client, fixed, careful));
    });
    const fixed = Math.max(...everyPlan.map((_, plan) => share(() => plan)));
    expect(fresh).toBeGreaterThan(fixed + 0.1);
  });

  it('never lets the hour uncover everything', () => {
    expect(COST.plan + COST.lost + COST.floor).toBeGreaterThan(HOUR);
    for (const client of shops.slice(0, 8)) {
      const work = play(client, QUESTIONS.map((who): Step => ({ do: 'ask', who })));
      expect(minutesLeft(work)).toBeGreaterThanOrEqual(0);
      const all = play(client, (['plan', 'lost', 'floor'] as const).map((who): Step => ({ do: 'ask', who })));
      expect(visible(client, all).asked.filter(({ shows }) => shows !== null)).toHaveLength(2);
    }
  });
});

describe('the steps', () => {
  const client = clientOf(0);
  const propose = (parts: Parts, open: Step & { do: 'propose' } extends { open: infer O } ? O : never): Step => ({ do: 'propose', parts, guess, open, proof: yesterdayOf(client).open[0]! });
  const draw: Step = { do: 'draw', sketch: truthOf(client) };
  const first = (shop: Client): Step => ({ do: 'open', id: yesterdayOf(shop).open[0]! });

  it('refuses what is not possible, and changes nothing then', () => {
    const { open } = yesterdayOf(client);
    const closed = Array.from({ length: REQUESTS }, (_, i) => i).find((id) => !open.includes(id))!;
    expect(refusalOf(client, startWork, { do: 'open', id: closed })).toBe('unknown');
    const opened = apply(client, startWork, { do: 'open', id: open[0]! });
    expect(refusalOf(client, opened, { do: 'open', id: open[0]! })).toBe('done');
    const asked = play(client, [{ do: 'ask', who: 'plan' }, { do: 'ask', who: 'lost' }]);
    expect(refusalOf(client, asked, { do: 'ask', who: 'plan' })).toBe('done');
    expect(refusalOf(client, asked, { do: 'ask', who: 'floor' })).toBe('time');
    expect(apply(client, asked, { do: 'ask', who: 'floor' })).toBe(asked);
    expect(refusalOf(client, startWork, propose(['assistant'], 'time'))).toBe('drawing');
    expect(refusalOf(client, apply(client, startWork, draw), propose(['assistant'], 'time'))).toBe('proof');
    // A drawing that explains nothing that was opened cannot stand behind a proposal.
    const late = yesterdayOf(client).requests.find(({ id, shelf }) => open.includes(id) && !shelf)!.id;
    const wrong = play(client, [{ do: 'open', id: late }, { do: 'draw', sketch: { ...blank, who: 'none' } }]);
    expect(visible(client, wrong).proofs).toEqual([]);
    expect(refusalOf(client, wrong, { do: 'propose', parts: [], guess, open: 'idle', proof: late })).toBe('proof');
    const drawn = play(client, [first(client), draw]);
    expect(refusalOf(client, drawn, propose(['hourly', 'board'], 'time'))).toBe('together');
    expect(refusalOf(client, drawn, propose(['assistant', 'sort', 'help'], 'time'))).toBe('together');
    expect(refusalOf(client, drawn, { do: 'propose', parts: [], guess: { value: NaN, sure: 50 }, open: 'idle', proof: open[0]! })).toBe('guess');
    expect(refusalOf(client, drawn, propose(['assistant'], 'nothing'))).toBe('assumed');
    const done = apply(client, drawn, propose(['assistant'], 'time'));
    expect(done.proposal).not.toBeNull();
    expect(refusalOf(client, done, draw)).toBe('over');
  });

  it('can always end: every plan has something to name, whatever was asked', () => {
    const asks = QUESTIONS.reduce<readonly (readonly Question[])[]>((all, who) => [...all, ...all.map((one) => [...one, who])], [[]]).filter((one) => sum(one.map((who) => COST[who])) <= HOUR);
    for (const asked of asks) for (const parts of everyPlan) {
      const work = play(client, [first(client), draw, ...asked.map((who): Step => ({ do: 'ask', who }))]);
      const [open] = assumedIn(work, parts);
      expect(endOf(client, apply(client, work, propose(parts, open!)))).not.toBeNull();
    }
    expect(everyPlan.every(goTogether)).toBe(true);
  });

  it('says at the end whether the unchecked thing was so', () => {
    for (const shop of shops) {
      const end = (parts: Parts, open: 'time' | 'plan' | 'idle') => endOf(shop, play(shop, [first(shop), { do: 'draw', sketch: truthOf(shop) }, { do: 'propose', parts, guess, open, proof: yesterdayOf(shop).open[0]! }]))!;
      expect(end(['sort'], 'time').held).toBe(!shop.situation.careful);
      expect(end(['board'], 'plan').held).toBe(shop.situation.fixed);
      expect(end(['hourly'], 'plan').held).toBe(!shop.situation.fixed);
      expect(end([], 'idle').held).toBe(best[indexOf(shop.situation)]! < WORTH);
      expect(end([], 'idle').gain).toBe(0);
    }
  });

  it('shows nothing hidden before somebody asked', () => {
    for (const shop of shops) {
      const fresh = visible(shop, apply(shop, startWork, draw), ['hourly']);
      expect(fresh.asked.every(({ shows, done }) => shows === null && !done)).toBe(true);
      expect(fresh.requests.every(({ open }) => open === null)).toBe(true);
      expect(fresh.left).toBeNull();
      expect(fresh.end).toBeNull();
      const habit = visible(shop, play(shop, [{ do: 'ask', who: 'habit' }, { do: 'ask', who: 'paula' }, { do: 'ask', who: 'greg' }]));
      expect(habit.asked.every(({ shows }) => shows === null)).toBe(true);
      const { left } = visible(shop, play(shop, [{ do: 'ask', who: 'lost' }]));
      const one = yesterdayOf(shop).requests[yesterdayOf(shop).lost]!;
      expect(left === null).toBe(shop.situation.careful);
      if (left !== null) expect(left > one.at && left < one.sent).toBe(true);
    }
  });

  it('is fair on average', () => {
    // Nobody can lose by leaving things as they are, and the best plan is worth looking for.
    expect(best.every((one) => one >= 0)).toBe(true);
    expect(mean(best)).toBeGreaterThan(500);
  });
});
