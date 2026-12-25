import { describe, expect, it } from 'vitest';
import { holidayIdeas, holidayOf, isExample } from '../game/holiday';
import { newGame, type HolidayWork } from '../game/store';
import { exampleMoves } from '../game/yesterday';
import { countsAt, goesTo, papersAt, stepsOf } from '../map/holiday';
import {
  apply, AWAY, awayWeek, BACK, DAY_KINDS, dayBefore, DEALS, endOf, guests, HANDS, pack, playDay, playHoliday, playWeek, PREPARE, rehearse, rehearsals, SAM_MINUTES, tally, TROUBLES, weekOf,
  type Deal, type Hand, type Holiday, type HolidayResult, type Step,
} from '../sim/holiday';
import { play, runTo, type Firm, type Move, type Offer, type Shop } from '../sim/weeks';
import { hints } from './help';
import { dayText, guestText, holidayStory, recordText, samSays } from './holiday';

const sell = (shop: Shop, ware: Offer['ware'], support: Offer['support'] = 'hour'): Move[] => [
  { do: 'visit', shop }, { do: 'meet', shop }, { do: 'sign', shop, offer: { ware, support, price: 'normal' }, proof: true },
  { do: 'build', shop }, { do: 'end' }, { do: 'build', shop }, { do: 'test', shop }, { do: 'fix', shop }, { do: 'launch', shop }, { do: 'end' }, { do: 'end' }, { do: 'end' }, { do: 'end' },
];
const nora = play(0, exampleMoves);
const frank = play(0, sell('frank', 'model'));
const open = play(0, sell('nora', 'codes', 'open'));

/** The steps that lead to a handover. */
const stepsTo = ([clear, unclear, money]: readonly Hand[], deals: readonly Deal[] = [], hasSam = true): Step[] => [
  ...(hasSam ? [{ do: 'hire' } as const] : []),
  { do: 'hand', sort: 'clear', to: clear! }, { do: 'hand', sort: 'unclear', to: unclear! }, { do: 'hand', sort: 'money', to: money! },
  ...deals.map((deal) => ({ do: 'agree', deal }) as const),
];
const allDeals = DEALS.reduce<Deal[][]>((all, deal) => all.flatMap((some) => [some, [...some, deal]]), [[]]);
const allHands = HANDS.flatMap((clear) => HANDS.flatMap((unclear) => HANDS.map((money) => [clear, unclear, money] as const)));

interface Played {
  readonly key: string;
  readonly holiday: Holiday;
  readonly result: HolidayResult;
}
/** Every handover that the hours allow, with both ways to come back. */
function everyHoliday(run: number, firm: Firm): Played[] {
  const all: Played[] = [];
  for (const hasSam of [true, false]) for (const hands of allHands) for (const deals of allDeals) {
    if (!hasSam && (hands.some((hand) => hand === 'review' || hand === 'sam') || deals.some((deal) => deal !== 'lock' && deal !== 'record'))) continue;
    for (const first of ['on', 'check'] as const) {
      const holiday = playHoliday(run, firm, [...stepsTo(hands, deals, hasSam), { do: 'leave' }, { do: 'back', first }]);
      if (holiday.handover.deals.length < deals.length) continue;
      all.push({ key: `${hands} ${deals}`, holiday, result: endOf(holiday, firm) });
    }
  }
  return all;
}
const later = ({ result }: Played) => result.firm.later;
const best = (all: readonly Played[]) => all.reduce((one, two) => (later(two) > later(one) ? two : one));
const closed = (run: number, firm: Firm) => endOf(playHoliday(run, firm, [{ do: 'close' }]), firm);
const find = (all: readonly Played[], key: string) => best(all.filter((one) => one.key === key));

const careful = 'system,review,review lock,check,stop,shop,record';
const firms = [['Nora', nora], ['Frank', frank]] as const;

describe.each(firms)('a holiday from %s', (_name, firm) => {
  /** The three weeks, and once more the new price list, when the supplier takes it back. */
  const weeks = [0, 1, 2, 3].map((run) => everyHoliday(run, firm));
  const stay = closed(0, firm).firm.later;

  it('fails in at least one week for every simple idea', () => {
    for (const key of ['system,system,system ', 'review,review,review ', 'sam,sam,sam ', 'system,you,you ']) {
      expect([key, weeks.slice(0, 3).some((all) => { const { result } = find(all, key); return !result.stays && result.firm.later < stay; })]).toEqual([key, true]);
    }
  });

  it('goes well in more than one way, and no way is the best every time', () => {
    const winners = weeks.map((all) => best(all).key);
    expect(new Set(winners).size).toBeGreaterThan(1);
    for (const all of weeks) {
      const good = all.filter(({ result }) => result.friend && result.firm.later > stay);
      expect(new Set(good.map(({ holiday }) => Object.values(holiday.handover.hands).join())).size).toBeGreaterThan(1);
    }
    const top = weeks.map((all) => later(best(all)));
    const keys = weeks[0]!.map(({ key }) => key);
    expect(keys.some((key) => weeks.every((all, i) => later(find(all, key)) === top[i]))).toBe(false);
  });

  it('goes well with a careful plan in every week, for less money', () => {
    for (const all of weeks) {
      const one = find(all, careful);
      expect(one.result).toMatchObject({ stays: true, friend: true, broken: 0 });
      expect(later(one)).toBeLessThan(later(best(all)));
    }
  });

  it('never makes more than the same firm without a holiday', () => {
    for (const all of weeks) expect(later(best(all))).toBeLessThan(endOf(playHoliday(0, firm, [{ do: 'close' }]), firm).planned.later);
  });

  // One day cannot show every small mistake, as in real life. But nobody loses the client without a warning.
  it('shows in a rehearsal every failure that costs the client', () => {
    for (const [run, all] of weeks.entries()) for (const { key, holiday, result: { week, broken, stays, stale } } of all) {
      const seen = (['normal', TROUBLES[run % 3]!] as const).flatMap((kind) => rehearse(holiday, kind).done.map(({ fate }) => fate));
      if (week!.stolen) expect([key, seen.includes('stolen')]).toEqual([key, true]);
      // An old price list that is still there on Monday is a matter of looking, not of the handover.
      if (!stays && !stale) expect([key, broken, seen.some((fate) => ['wrong', 'waits', 'lost', 'stolen'].includes(fate))]).toEqual([key, broken, true]);
    }
  });

  it('is worth a check only when the old prices are still in the system', () => {
    for (const [run, all] of weeks.entries()) for (const one of all.filter(({ holiday: { first } }) => first === 'check')) {
      const on = all.find(({ key, holiday }) => key === one.key && holiday.first === 'on' && holiday.handover.sam === one.holiday.handover.sam)!;
      if (one.result.stays && run === 0) expect(later(one)).toBeGreaterThan(later(on));
      else expect(later(one)).toBeLessThanOrEqual(later(on));
    }
  });

  it('never rules out an idea of a best plan in a hint', () => {
    for (const all of weeks) {
      const top = later(best(all));
      for (const { holiday: { handover }, result } of all.filter((one) => later(one) === top)) {
        const hands = Object.values(handover.hands);
        expect(result.friend).toBe(true);
        expect([hands.includes('you'), hands.every((hand) => hand === 'system'), hands.every((hand) => hand === 'sam')]).toEqual([false, false, false]);
      }
    }
    expect(Object.keys(hints.holiday.not)).toEqual(['wait', 'alone', 'sam']);
  });
});

describe('the rules of a day', () => {
  const day = (hands: readonly Hand[], deals: readonly Deal[], kind: (typeof DAY_KINDS)[number]) => rehearse({ ...pack(0, nora), handover: { sam: true, hands: { clear: hands[0]!, unclear: hands[1]!, money: hands[2]! }, deals } }, kind);

  it('needs a right to stop, not only somebody who sees it', () => {
    const seen = day(['system', 'review', 'review'], ['check'], 'prices');
    expect(seen).toMatchObject({ noticed: true, stopped: false });
    expect(dayText(seen)).toMatch(/could not stop/);
    const stopped = day(['system', 'review', 'review'], ['check', 'stop'], 'prices');
    expect(stopped.done.some(({ fate }) => fate === 'wrong')).toBe(false);
    // Without a look at the prices nobody knows it on the first day.
    expect(day(['system', 'review', 'review'], ['stop'], 'prices')).toMatchObject({ noticed: false, stopped: false });
  });

  it('does not find an old price by careful reading alone', () => {
    const wrong = (deals: readonly Deal[]) => day(['review', 'review', 'review'], ['pause', ...deals], 'prices').done.filter(({ fate }) => fate === 'wrong').length;
    expect(wrong([])).toBeGreaterThan(0);
    expect(wrong(['check'])).toBe(0);
  });

  it('stops a trick in the code, and not in the prompt', () => {
    const stolen = (hands: readonly Hand[], deals: readonly Deal[]) => day(hands, deals, 'trick').done.some(({ fate }) => fate === 'stolen');
    expect(stolen(['system', 'review', 'review'], [])).toBe(true);
    expect(stolen(['system', 'review', 'review'], ['lock'])).toBe(false);
    expect(stolen(['system', 'review', 'sam'], [])).toBe(false);
  });

  it('reads eight drafts with care, and then only looks at them', () => {
    const { done } = day(['review', 'review', 'review'], [], 'normal');
    expect(done.map(({ skimmed }) => skimmed)).toEqual(done.map((_, i) => i >= 8));
    expect(done.some(({ fate, skimmed }) => fate === 'wrong' && skimmed)).toBe(true);
    expect(day(['review', 'review', 'review'], ['pause'], 'normal').done.some(({ fate }) => fate === 'wrong')).toBe(false);
  });

  it('never works more minutes than Sam has, and counts every request once', () => {
    for (const minutes of [0, 5, 42, SAM_MINUTES]) for (const hands of allHands) for (const deals of allDeals) for (const trouble of TROUBLES) {
      const days = playWeek(trouble, { sam: true, hands: { clear: hands[0], unclear: hands[1], money: hands[2] }, deals }, minutes);
      for (const { used } of days) expect(used).toBeLessThanOrEqual(minutes);
      const { all, right, late, shop, wrong, open: never, stolen } = tally(days);
      expect(all).toBe(weekOf(trouble).reduce((sum, { tasks }) => sum + tasks.length, 0));
      expect(right + late + shop + wrong + never + stolen).toBe(all);
    }
  });
});

describe('the firm and the holiday', () => {
  it('starts with the player in the middle of everything', () => {
    expect(dayBefore().done.filter(({ by }) => by === 'you')).toHaveLength(5);
  });

  it('counts the rent once, keeps the promises, and earns no odd jobs in the week away', () => {
    const holiday = playHoliday(0, nora, [...stepsTo(['system', 'review', 'review']), { do: 'leave' }, { do: 'back', first: 'on' }]);
    const { firm } = endOf(holiday, nora);
    expect(firm.bills.map(({ week }) => week)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    for (const { lines } of firm.bills) expect(lines.filter(({ id }) => id === 'rent').length).toBeLessThanOrEqual(1);
    expect(firm.bills[AWAY - 1]!.lines.some(({ id, amount }) => id === 'odd' && amount > 0)).toBe(false);
    expect(firm.bills[PREPARE - 1]!.lines).toContainEqual(expect.objectContaining({ id: 'sam', amount: -90 }));
    expect(firm.bills.slice(0, PREPARE - 1)).toEqual(endOf(holiday, nora).planned.bills.slice(0, PREPARE - 1));
    expect(firm.bills[BACK]!.lines.some(({ id }) => id === 'weekly')).toBe(false);
  });

  it('lets every firm go on, also one that promised too much', () => {
    expect(guests(open)).toEqual(['nora']);
    expect(pack(0, open).minutes).toBeLessThan(pack(0, nora).minutes);
    for (const run of [0, 1, 2, 3]) {
      const end = closed(run, open);
      expect(end).toMatchObject({ stays: true, week: null, friend: false });
      expect(end.firm.later).toBeGreaterThan(0);
    }
    expect(guests(play(0, [{ do: 'end' }, { do: 'end' }, { do: 'end' }, { do: 'end' }]))).toEqual([]);
  });

  it('skips a step that is not possible', () => {
    const start = pack(0, nora);
    expect(apply(start, { do: 'hand', sort: 'clear', to: 'sam' })).toBeNull();
    expect(apply(start, { do: 'agree', deal: 'stop' })).toBeNull();
    expect(apply(start, { do: 'back', first: 'on' })).toBeNull();
    expect(playHoliday(0, nora, [{ do: 'leave' }, { do: 'hire' }, { do: 'look' }]).handover.sam).toBe(false);
    const tired = playHoliday(0, nora, Array.from({ length: 40 }, (_, i): Step => ({ do: 'rehearse', day: DAY_KINDS[i % 4]! })));
    expect(tired.hours).toBeGreaterThanOrEqual(0);
    expect(apply(tired, { do: 'leave' })).not.toBeNull();
  });

  it('is an example with Nora for a player without a client', () => {
    const work: HolidayWork = newGame.holiday;
    expect(isExample(work)).toBe(true);
    expect(holidayOf(work)).toMatchObject({ holiday: { shop: 'nora', trouble: 'prices' }, result: null });
    const own = { ...work, from: { run: 0, firm: { run: 0, moves: exampleMoves }, steps: [] } };
    expect(isExample(own)).toBe(false);
    // Whoever switched the system off in week 5 has no client left here.
    expect(isExample({ ...own, from: { ...own.from, steps: [{ do: 'off' }] } })).toBe(true);
    expect(holidayIdeas(work)).toEqual(['wait']);
  });

  it('knows the way of every rehearsal', () => {
    const steps: Step[] = [{ do: 'rehearse', day: 'normal' }, { do: 'hire' }, { do: 'hand', sort: 'money', to: 'sam' }, { do: 'rehearse', day: 'normal' }];
    const [before, after] = rehearsals(0, nora, steps);
    expect(dayText(before!.result)).toMatch(/wait on your desk/);
    expect(after!.result.done.filter(({ fate }) => fate === 'waits').length).toBeLessThan(before!.result.done.filter(({ fate }) => fate === 'waits').length);
    // A day is repeated only after a change.
    expect(rehearsals(0, nora, [...steps, { do: 'rehearse', day: 'normal' }])).toHaveLength(2);
    // The week starts from one quiet day, just as the rehearsal does.
    expect(playDay(weekOf('rush')[0]!, runHandover, 114).done).toHaveLength(16);
  });
  const runHandover = pack(0, nora).handover;
});

describe('what is left on the Monday after', () => {
  const back = (run: number, hands: readonly Hand[], deals: readonly Deal[], hasSam = true) => {
    const holiday = playHoliday(run, nora, [...stepsTo(hands, deals, hasSam), { do: 'leave' }]);
    return { holiday, days: awayWeek(holiday) };
  };

  it('has a record only if somebody kept one, and it tells the old list from the new one', () => {
    const without = back(0, ['system', 'review', 'review'], ['check']);
    expect(recordText(without.holiday, without.days)).toEqual([]);
    const lists = [0, 1, 2, 3].map((run) => { const { holiday, days } = back(run, ['system', 'review', 'review'], ['record']); return recordText(holiday, days)[0]; });
    expect(lists).toEqual(['Price list in the system today: the old one.', ...Array(3).fill('Price list in the system today: the right one.')]);
  });

  it('hears from Sam what Sam saw', () => {
    const says = (...args: Parameters<typeof back>) => { const { holiday, days } = back(...args); return samSays(holiday, days); };
    expect(says(0, ['system', 'review', 'review'], ['check'])).toMatch(/permission/);
    expect(says(0, ['system', 'review', 'review'], ['check', 'stop'])).toMatch(/still off/);
    expect(says(3, ['system', 'review', 'review'], ['check', 'stop'])).toMatch(/switched it on/);
    expect(says(1, ['review', 'review', 'review'], [])).toMatch(/looked the same/);
    expect(says(1, ['sam', 'sam', 'sam'], [])).toMatch(/never enough/);
    expect(says(2, ['system', 'system', 'system'], [], false)).toMatch(/Nobody was here/);
  });

  it('follows one customer, who comes back or does not', () => {
    const last = (...args: Parameters<typeof back>) => guestText(back(...args).days, 4);
    expect(last(1, ['system', 'review', 'review'], [])).toMatch(/friend/);
    expect(last(1, ['system', 'you', 'you'], [])).toMatch(/not come back/);
    expect(guestText(back(1, ['system', 'you', 'you'], []).days, 0)).toBeNull();
  });

  it('asks about the money when the holiday was fine and the firm was not', () => {
    const steps: Step[] = [...stepsTo(['system', 'review', 'review']), { do: 'leave' }, { do: 'back', first: 'on' }];
    const holiday = playHoliday(1, nora, steps);
    expect(holidayStory(holiday, endOf(holiday, nora))).toMatchObject({ tone: 'good', think: expect.stringMatching(/price list/) });
    expect(runTo(nora, PREPARE).week).toBe(PREPARE);
  });
});

describe('the drawing of a day', () => {
  it('brings every paper to its place, and counts the same as the rules', () => {
    for (const hands of allHands) for (const deals of [[], ['shop'], ['lock', 'check', 'stop', 'shop', 'pause', 'record']] as const) for (const trouble of TROUBLES) {
      for (const day of playWeek(trouble, { sam: true, hands: { clear: hands[0], unclear: hands[1], money: hands[2] }, deals }, 60)) {
        const papers = papersAt(day, stepsOf(day));
        expect(papers.every(({ isDone }) => isDone)).toBe(true);
        expect(papers.map(({ place }) => place)).toEqual(day.done.map((one) => goesTo(one)));
        const { out, minutes } = countsAt(day, stepsOf(day), papers);
        expect(out).toBe(day.done.filter(({ fate }) => fate !== 'waits' && fate !== 'lost' && fate !== 'shop').length);
        expect(minutes).toBe(day.used);
      }
    }
  });

  it('starts at the door, and lets the player finish the work of yesterday', () => {
    const day = dayBefore();
    expect(papersAt(day, 0, { isHere: true }).every(({ place }) => place === 'door')).toBe(true);
    expect(papersAt(day, stepsOf(day), { isHere: true }).every(({ place }) => place === 'out')).toBe(true);
    expect(countsAt(day, 0, papersAt(day, 0)).minutes).toBe(0);
  });
});
