import { describe, expect, it } from 'vitest';
import { canDo, casesIn, hasProof, hoursOf, nextFor, roomsOf, weeksIdeas } from '../game/weeks';
import { newGame } from '../game/store';
import {
  apply, castOf, check, coming, countWeek, goalOf, isOver, KINDS, minutesFor, ODD_PAY, play, priceOf, PRICES, RENT, reply, resultOf, searchesOf, SHOPS, start, SUPPORTS, testsOf, WARES, wares, waresOf, ways, WISHES, works,
  type Cast, type Firm, type Move, type Offer, type Result, type Shop, type WishAnswer,
} from '../sim/weeks';
import { hints, ideas } from './help';
import { endStory, noraPiles, ownerSays, searchInfo, startStory, stopSays, testRows, wareInfo } from './weeks';

/* Every way to work: whom to visit first, what to sell on which terms, how to answer the wish, and with or without a test. */

interface Plan {
  readonly offer: Offer;
  readonly wish: WishAnswer;
  readonly test: boolean;
}
type Choice = Plan | 'visit' | null;

const plansFor = (shop: Shop): Choice[] => [
  null,
  'visit',
  ...waresOf[shop].flatMap((ware) =>
    PRICES.flatMap((price) => SUPPORTS.flatMap((support) =>
      (support === 'hour' ? WISHES : (['no'] as const)).flatMap((wish) => [true, false].map((test) => ({ offer: { ware, price, support }, wish, test })))))),
];

function work(run: number, first: Shop, choices: Readonly<Record<Shop, Choice>>): { firm: Firm; moves: readonly Move[] } {
  let firm = start(castOf(run));
  const moves: Move[] = [];
  const go = (move: Move) => {
    const next = apply(firm, move);
    if (!next) return;
    firm = next;
    moves.push(move);
  };
  while (!isOver(firm)) {
    for (const shop of [first, ...SHOPS.filter((one) => one !== first)]) {
      const choice = choices[shop];
      if (!choice) continue;
      go({ do: 'visit', shop });
      if (choice === 'visit' || firm.jobs[shop].trouble === 'unsafe') continue;
      go({ do: 'meet', shop });
      go({ do: 'sign', shop, offer: choice.offer, proof: true });
      go({ do: 'build', shop });
      if (choice.test) go({ do: 'test', shop });
      go({ do: 'fix', shop });
      if (!choice.test || firm.jobs[shop].tested) go({ do: 'launch', shop });
      go({ do: 'fix', shop });
      go({ do: 'wish', shop, answer: choice.wish });
    }
    go({ do: 'end' });
  }
  return { firm, moves };
}

interface Played {
  readonly choices: Readonly<Record<Shop, Choice>>;
  readonly firm: Firm;
  readonly moves: readonly Move[];
  readonly result: Result;
}
const RUNS = KINDS.map((_, run) => run);
const everyFirm = (run: number): Played[] =>
  SHOPS.flatMap((first) => plansFor('frank').flatMap((frank) => plansFor('nora').map((nora) => {
    const choices = { frank, nora };
    const { firm, moves } = work(run, first, choices);
    return { choices, firm, moves, result: resultOf(firm) };
  })));
const top = (all: readonly Played[], by: 'now' | 'later') => {
  const best = Math.max(...all.map(({ result }) => result[by]));
  return all.filter(({ result }) => result[by] === best);
};
const isPlan = (choice: Choice): choice is Plan => choice !== null && choice !== 'visit';
/** What sells fast and costs later. */
const isShortcut = (choice: Choice) =>
  isPlan(choice) && (choice.offer.ware === 'robot' || choice.offer.ware === 'search' || choice.offer.support === 'open' || !choice.test);
const isSigned = (firm: Firm, shop: Shop) => firm.jobs[shop].deal !== null;

describe.each(RUNS)('the first four weeks, play %i', (run) => {
  const cast = castOf(run);
  const all = everyFirm(run);

  it('is best now with a shortcut, and best later without one', () => {
    const later = top(all, 'later');
    for (const { choices } of top(all, 'now')) expect(SHOPS.some((shop) => isShortcut(choices[shop]))).toBe(true);
    for (const { choices, firm } of later) for (const shop of SHOPS) {
      expect(isSigned(firm, shop)).toBe(true);
      if (choices[shop] && isPlan(choices[shop]) && choices[shop].offer.ware !== 'advice') expect(isShortcut(choices[shop])).toBe(false);
    }
    expect(later[0]!.result.now).toBeLessThan(top(all, 'now')[0]!.result.now);
  });

  it('lets very different firms stand, and none that sells nothing', () => {
    const standing = all.filter(({ result }) => result.lasts === null);
    const sold = new Set(standing.map(({ firm }) => SHOPS.map((shop) => firm.jobs[shop].deal?.ware ?? 'none').join('+')));
    expect(sold.size).toBeGreaterThanOrEqual(2);
    const nothing = all.filter(({ firm }) => SHOPS.every((shop) => !isSigned(firm, shop)));
    for (const { result } of nothing) expect(result.lasts).not.toBeNull();
    // Two owners who call at any time are too much for one person.
    for (const { firm, result } of all) if (SHOPS.every((shop) => firm.jobs[shop].deal?.support === 'open' && firm.jobs[shop].deal?.ware !== 'advice')) expect(result.balance).toBeLessThan(0);
  });

  it('never starts better without a test, for any deal worth having', () => {
    const key = ({ choices }: Played, tested: boolean) => JSON.stringify(SHOPS.map((shop) => (isPlan(choices[shop]) ? { ...choices[shop], test: tested } : choices[shop])));
    const best = (test: boolean) => {
      const found = new Map<string, number>();
      for (const one of all) {
        // What costs money every week is better when it starts late, or never. So only good terms count here.
        const isFair = ({ offer, wish }: Plan) => offer.support === 'hour' && works(cast, offer.ware) && (wish === 'weekly' || wish === 'no');
        if (SHOPS.some((shop) => isPlan(one.choices[shop]) && (one.choices[shop].test !== test || !isFair(one.choices[shop])))) continue;
        found.set(key(one, true), Math.max(found.get(key(one, true)) ?? -Infinity, one.result.later));
      }
      return found;
    };
    const [tested, untested] = [best(true), best(false)];
    for (const [id, money] of untested) expect(tested.get(id)).toBeGreaterThanOrEqual(money);
  });

  it('never ends in debt within the four weeks, and can always go on', () => {
    for (const { firm, moves } of all) {
      expect(firm.bills.every(({ bank }) => bank >= 0)).toBe(true);
      expect(moves.filter((move) => move.do === 'end')).toHaveLength(4);
    }
  });

  it('counts the money twice and gets the same', () => {
    for (const { firm, moves, result } of all.filter((_, i) => i % 97 === 0)) {
      expect(play(run, moves)).toEqual(firm);
      let bank = 0;
      for (const { lines, bank: after } of result.bills) {
        bank += lines.reduce((sum, { amount }) => sum + amount, 0);
        expect(after).toBe(bank);
      }
    }
  });

  it('pays less than odd jobs for a client that was sold the wrong thing', () => {
    for (const { firm, result } of all) for (const shop of SHOPS) {
      const { deal } = firm.jobs[shop];
      if (deal && !works(cast, deal.ware)) expect(result.hourly[shop]).toBeLessThan(ODD_PAY);
    }
  });

  it('tells how it ended, and never what to do', () => {
    const answers = [wareInfo.codes, wareInfo.meaning, wareInfo.list, wareInfo.model].map(({ name }) => name.toLowerCase());
    for (const { firm, result } of all.filter((_, i) => i % 7 === 0)) {
      const { tone, title, text, think } = endStory(firm, result);
      expect(tone === 'good').toBe(result.lasts === null);
      expect(think).toMatch(/\?$/);
      for (const answer of answers) expect(`${title} ${text} ${think}`.toLowerCase()).not.toContain(answer);
    }
  });

  it('has hints that rule out nothing from the best firm', () => {
    const { best: _, ...rest } = newGame.weeks;
    const used = new Set(top(all, 'later').flatMap(({ moves }) => weeksIdeas({ ...rest, best: newGame.weeks.best, run, moves })));
    expect(Object.keys(ideas.weeks!)).toEqual(Object.keys(hints.weeks.not));
    for (const idea of Object.keys(hints.weeks.not)) expect(used).not.toContain(idea);
    const texts = [hints.weeks.look, hints.weeks.ask, ...Object.values(hints.weeks.not)].join(' ').toLowerCase();
    for (const { firm } of top(all, 'later')) for (const shop of SHOPS) expect(texts).not.toContain(wareInfo[firm.jobs[shop].deal!.ware].name.toLowerCase());
  });
});

describe('what can be seen before it goes wrong', () => {
  const casts = [0, 1, 2, 3, 4, 5].map(castOf);

  it('changes the reason from one play to the next', () => {
    expect(new Set(casts.map(({ frank, nora }) => `${frank} ${nora}`)).size).toBe(6);
  });

  it('shows the reason in the cases of the visit', () => {
    for (const cast of casts) {
      const searches = searchesOf(cast.nora);
      expect(searches.filter(({ kind }) => kind === cast.nora)).toHaveLength(4);
      for (const kind of KINDS) expect(searches.some((one) => one.kind === kind)).toBe(true);
      searches.forEach(({ at, kind }, i) => expect(at + minutesFor(kind)).toBeLessThan(searches[i + 1]?.at ?? 120));
      // Nobody tests with cases they have already seen.
      for (const { id } of testsOf(cast.nora)) {
        expect(searchInfo[id]).toBeDefined();
        expect(searches.map((one) => one.id)).not.toContain(id);
      }
    }
  });

  it('shows in the test what customers would meet', () => {
    for (const cast of casts) for (const ware of WARES) {
      const [seen, fresh] = [check(cast, ware, 'seen'), check(cast, ware, 'new')];
      expect(fresh.harm).toBe(seen.harm);
      if (seen.harm) continue;
      const share = (solved: readonly boolean[]) => solved.filter(Boolean).length / solved.length;
      expect(share(fresh.solved) >= 0.4).toBe(works(cast, ware));
    }
    for (const cast of casts) for (const shop of SHOPS) for (const ware of waresOf[shop]) {
      const { solved } = check(cast, ware, 'new');
      expect(testRows(shop, cast, ware, solved)).toHaveLength(solved.length);
    }
  });

  it('sells the wrong thing without proof, and the right thing only with it', () => {
    for (const cast of casts) for (const shop of SHOPS) {
      const good = waresOf[shop].filter((ware) => works(cast, ware) && !wares[ware].easy);
      expect(good.length).toBeGreaterThan(0);
      for (const ware of waresOf[shop]) {
        const offer: Offer = { ware, price: 'normal', support: 'hour' };
        expect(reply(cast, shop, offer, false).yes).toBe(wares[ware].easy);
        expect(reply(cast, shop, offer, true).yes).toBe(wares[ware].easy || good.includes(ware));
      }
    }
  });

  it('negotiates: every counter offer is one that the owner takes', () => {
    const heard = new Set<string>();
    for (const cast of casts) for (const shop of SHOPS) for (const ware of waresOf[shop]) for (const price of PRICES) for (const support of SUPPORTS) {
      const offer: Offer = { ware, price, support };
      const answer = reply(cast, shop, offer, true);
      if (answer.yes) continue;
      heard.add(answer.why);
      expect(ownerSays(shop, cast, offer, answer)).toMatch(/[.?]$/);
      if (answer.counter) expect(reply(cast, shop, answer.counter, true).yes).toBe(true);
    }
    expect([...heard].sort()).toEqual(['alone', 'other', 'price']);
  });

  it('gives proof only for a morning that was sorted to the end', () => {
    for (const cast of casts) for (const shop of SHOPS) {
      const piles = Object.fromEntries(casesIn(shop, cast).map(({ id, pile }) => [id, pile]));
      expect(hasProof(shop, cast, piles)).toBe(true);
      expect(hasProof(shop, cast, {})).toBe(false);
      expect(hasProof(shop, cast, { ...piles, [casesIn(shop, cast)[0]!.id]: 'else' })).toBe(false);
      if (shop === 'nora') expect(noraPiles(cast, piles)).toMatch(/^All sorted/);
    }
  });

  it('describes every stop without naming the pile', () => {
    for (const cast of casts) for (const { id, kind } of searchesOf(cast.nora)) for (const { stop } of ways[kind]) expect(stopSays(id, stop)).toMatch(/[.”]$/);
  });
});

describe('one week after the other', () => {
  const offer = (ware: Offer['ware'], support: Offer['support'] = 'hour', price: Offer['price'] = 'normal'): Offer => ({ ware, support, price });
  const at = (shop: Shop, ...steps: (Exclude<Move['do'], 'sign' | 'wish' | 'end'> | Offer | 'end')[]): Move[] =>
    steps.map((step): Move => (typeof step === 'object' ? { do: 'sign', shop, offer: step, proof: true } : step === 'end' ? { do: 'end' } : { do: step, shop }));

  it('starts with nothing, and leftover hours become odd jobs', () => {
    const firm = play(0, [{ do: 'end' }]);
    expect(firm).toMatchObject({ week: 2, bank: 30 * ODD_PAY, hours: 30 });
    expect(coming(firm).map(({ rent }) => rent)).toEqual([0, 0, 0, RENT]);
  });

  it('pays half first and half at the start, and then every week', () => {
    const first = play(0, at('frank', 'visit', 'meet', offer('list')));
    expect(first).toMatchObject({ hours: 22, bank: 100 });
    const live = play(0, at('frank', 'visit', 'meet', offer('list'), 'build', 'test', 'fix', 'launch'));
    expect(live).toMatchObject({ hours: 5, bank: 200 });
    expect(nextFor(live, 'frank')).toBe('runs');
    expect(coming(live)[1]).toMatchObject({ fees: 25, care: 0.5 });
    expect(countWeek(live.jobs.frank)).toBe(4);
    const next = apply(live, { do: 'end' })!;
    expect(next).toMatchObject({ hours: 29.5, bank: 235 });
    expect(nextFor(next, 'frank')).toBe('wish');
    expect(roomsOf(next, 'frank')).toEqual(['watch', 'meeting', 'workshop', 'after']);
  });

  it('spreads a long build over two weeks', () => {
    const firm = play(0, at('nora', 'visit', 'meet', offer('search'), 'build'));
    expect(firm).toMatchObject({ hours: 0, jobs: { nora: { built: 22 } } });
    expect(nextFor(firm, 'nora')).toBe('build');
    expect(canDo(firm, { do: 'build', shop: 'nora' })).toBe(false);
    expect(play(0, at('nora', 'visit', 'meet', offer('search'), 'build', 'end', 'build')).hours).toBe(26);
  });

  it('shows the mistake of the agents in a test, or to the customers', () => {
    const built = at('frank', 'visit', 'meet', offer('list'), 'build');
    expect(nextFor(play(0, [...built, ...at('frank', 'test')]), 'frank')).toBe('fix');
    expect(canDo(play(0, [...built, ...at('frank', 'test')]), { do: 'launch', shop: 'frank' })).toBe(false);
    const bad = play(0, [...built, ...at('frank', 'launch', 'fix')]);
    expect(bad).toMatchObject({ bank: 50, jobs: { frank: { live: null, trouble: 'slip' } } });
    expect(startStory('frank', bad)?.tone).toBe('costly');
    expect(nextFor(bad, 'frank')).toBe('wait');
    expect(nextFor(apply(bad, { do: 'end' })!, 'frank')).toBe('launch');
  });

  it('stops an AI that answers about safety, and what was paid counts for the next system', () => {
    const stopped = play(0, at('frank', 'visit', 'meet', offer('robot'), 'build', 'test', 'end', 'fix', 'launch'));
    expect(startStory('frank', stopped)?.tone).toBe('bad');
    expect(stopped.jobs.frank).toMatchObject({ deal: null, paid: 200, built: 12 });
    const again = [...at('frank', 'visit', 'meet', offer('robot'), 'build', 'test', 'end', 'fix', 'launch', 'meet', offer('model'), 'build', 'test', 'fix')];
    expect(play(0, again).jobs.frank).toMatchObject({ paid: 200, built: 21, slip: 'gone' });
    expect(play(0, [...again, ...at('frank', 'end', 'launch')]).jobs.frank).toMatchObject({ paid: 300, live: 3 });
  });

  it('never sells a system again that Frank had to switch off, and always leaves another way', () => {
    const steps = at('frank', 'visit', 'meet', offer('robot'), 'build', 'test', 'end', 'fix', 'launch', 'meet');
    for (const run of [0, 1, 2]) {
      const back = play(run, steps);
      expect(back.jobs.frank).toMatchObject({ meeting: true, deal: null, trouble: 'unsafe' });
      for (const price of PRICES) for (const support of SUPPORTS) expect(apply(back, { do: 'sign', shop: 'frank', offer: offer('robot', support, price), proof: true })).toBeNull();
      const others = waresOf.frank.filter((ware) => apply(back, { do: 'sign', shop: 'frank', offer: offer(ware), proof: true }));
      expect(others.length).toBeGreaterThan(0);
      expect(others).not.toContain('robot');
      // An old save that sold it twice goes on without the second sale.
      expect(play(run, [...steps, ...at('frank', offer('robot'), 'build')])).toEqual(back);
    }
  });

  it('takes the first half back for work that never ran', () => {
    const firm = play(0, at('frank', 'visit', 'meet', offer('list'), 'end', 'end', 'end', 'end'));
    expect(firm.bills.at(-1)!.lines).toContainEqual({ id: 'back', shop: 'frank', amount: -100 });
    expect(firm.bank).toBe(112 * ODD_PAY);
  });

  it('lets Nora count again after three weeks', () => {
    const firm = play(0, at('nora', 'visit', 'meet', offer('search'), 'build', 'end', 'build', 'test', 'fix', 'launch', 'end', 'end', 'end'));
    expect(startStory('nora', play(0, at('nora', 'visit', 'meet', offer('search'), 'build', 'end', 'build', 'test', 'fix', 'launch', 'end')))?.title).toMatch(/nobody has counted/);
    expect(coming(firm)[0]!.counts).toEqual([]);
    expect(firm.jobs.nora.over).toBe(true);
    expect(firm.lines).toContainEqual({ id: 'refund', shop: 'nora', amount: -priceOf(offer('search')) / 2 });
  });

  it('asks for a wish only when the contract has a limit', () => {
    const go = (support: Offer['support']) => play(0, at('nora', 'visit', 'meet', offer('codes', support), 'build', 'test', 'fix', 'launch', 'end'));
    const paid = apply(go('hour'), { do: 'wish', shop: 'nora', answer: 'weekly' })!;
    expect(paid.jobs.nora.wish).toBe('weekly');
    expect(coming(paid)[1]).toMatchObject({ fees: 45, care: 1.5 });
    expect(nextFor(go('open'), 'nora')).toBe('runs');
    expect(coming(go('open')).map(({ care }) => care)).toEqual([2.5, 4.5, 6.5, 6.5]);
  });

  it('knows how many hours the next step needs', () => {
    expect(Object.values(hoursOf).every((hours) => hours >= 0)).toBe(true);
    expect(goalOf('codes')).toBe(4);
  });

  it('stops deciding after four weeks', () => {
    const over = play(0, [{ do: 'end' }, { do: 'end' }, { do: 'end' }, { do: 'end' }]);
    for (const move of [{ do: 'end' }, { do: 'visit', shop: 'nora' }] as const) expect(apply(over, move)).toBeNull();
  });
});

it('has a cast for every play', () => {
  const casts: Cast[] = [castOf(0), castOf(1), castOf(2)];
  expect(casts.map(({ nora }) => nora)).toEqual([...KINDS]);
});
