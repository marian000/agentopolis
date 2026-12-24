import { describe, expect, it } from 'vitest';
import { callOf, exampleMoves, isExample, yesterdayIdeas } from '../game/yesterday';
import { newGame } from '../game/store';
import { ODD_PAY, play, WISHES, type Firm, type Move, type Offer, type Shop, type WishAnswer } from '../sim/weeks';
import {
  apply, callers, CAUSES, checkFrom, agentLimit, count, endOf, FIXES, flaws, LOOKS, mayStart, pilotDays, pilotOf, playCall, priceAt, ring, RULE_CHOICES, UNTIL_THURSDAY, yesterday,
  type Call, type CallResult, type Cause, type Fix, type Rule, type Step,
} from '../sim/yesterday';
import { hints, ideas } from './help';
import { fixInfo, lastStory, linesOf, noteFrom, oldTest, requestInfo, yesterdayCell } from './yesterday';

/** A firm with one client, or with both, on the first Monday after the four weeks. */
const sell = (shop: Shop, ware: Offer['ware'], support: Offer['support'] = 'hour', wish: WishAnswer = 'no'): Move[] => [
  { do: 'visit', shop }, { do: 'meet', shop }, { do: 'sign', shop, offer: { ware, support, price: 'normal' }, proof: true },
  { do: 'build', shop }, { do: 'end' }, { do: 'build', shop }, { do: 'test', shop }, { do: 'fix', shop }, { do: 'launch', shop }, { do: 'end' }, { do: 'wish', shop, answer: wish },
];
const fourWeeks = (run: number, moves: readonly Move[]) => play(run, [...moves, { do: 'end' }, { do: 'end' }, { do: 'end' }, { do: 'end' }]);
const nora = fourWeeks(0, sell('nora', 'codes'));
const frank = fourWeeks(0, sell('frank', 'model'));

const right: Readonly<Record<Cause, Fix>> = { screen: 'move', merge: 'match', checks: 'check' };
const rules: readonly Rule[] = RULE_CHOICES.quick.flatMap((quick) => RULE_CHOICES.wrong.flatMap((wrong) => RULE_CHOICES.checking.map((checking) => ({ quick, wrong, checking }))));

/** Every set of repairs, each one as the agent wrote it or after its wrong line was sent back. */
const repairs: readonly (readonly Step[])[] = FIXES.reduce<Step[][]>((all, fix) => all.flatMap((steps) => [
  steps,
  [...steps, { do: 'take', fix }],
  ...(flaws[fix] === null ? [] : [[...steps, { do: 'send', fix, line: flaws[fix] } as const, { do: 'take', fix } as const]]),
]), [[]]);

interface Played {
  readonly steps: readonly Step[];
  readonly call: Call;
  readonly result: CallResult;
}
/** Every way to go through the week with one pilot, and every way with a second one after another repair. */
function everyWeek(run: number, firm: Firm): Played[] {
  const all: Played[] = [];
  const close = (steps: readonly Step[], call: Call) => {
    for (const last of ['start', 'off'] as const) {
      const end = apply(call, { do: last });
      if (end) all.push({ steps: [...steps, { do: last }], call: end, result: endOf(end, firm) });
    }
  };
  close([], ring(run, firm));
  for (const looks of [[], [{ do: 'look', look: 'watch' }], [{ do: 'look', look: 'compare' }]] as const) for (const steps of repairs) for (const rule of rules) {
    const first: Step[] = [...looks, ...steps, { do: 'pilot', rule }];
    const call = playCall(run, firm, first);
    if (call.pilot === null) {
      // Not enough hours for a pilot: only the end without one is left.
      if (rule === rules[0]) close(first, call);
      continue;
    }
    close(first, call);
    if (looks.length || mayStart(call)) continue;
    for (const fix of FIXES) {
      const second: Step[] = [...first, ...(flaws[fix] === null ? [] : [{ do: 'send', fix, line: flaws[fix] } as const]), { do: 'take', fix }, { do: 'pilot', rule }];
      const again = playCall(run, firm, second);
      if (again.pilots === 2) close(second, again);
    }
  }
  return all;
}

const calls = [nora, frank].flatMap((firm) => CAUSES.map((cause, run) => ({ cause, run, firm, shop: callers(firm)[0]! })));

describe.each(calls)('a call from $shop, because of $cause', ({ cause, run, firm, shop }) => {
  const all = everyWeek(run, firm);
  const call = ring(run, firm);
  const stay = all.filter(({ result }) => result.stays);

  it('looks the same from outside every time', () => {
    expect(call).toMatchObject({ shop, cause });
    expect(count(yesterday, cause, {}).quick).toBe(4);
    expect(yesterday.filter((_, i) => yesterdayCell(call, 'call', i).text === 'Quick')).toHaveLength(4);
    expect(count(yesterday, 'none', {})).toMatchObject({ quick: 12, wrong: 0 });
  });

  it('is repaired by one change only, and not as the agent first wrote it', () => {
    expect(stay.length).toBeGreaterThan(0);
    for (const { call: { fixes }, result } of all.filter(({ call: { end } }) => end === 'started')) {
      const isRight = fixes[right[cause]] !== undefined;
      const isRead = Object.values(fixes).every((version, i) => flaws[Object.keys(fixes)[i] as Fix] === null || version === 'sent');
      expect(result.stays).toBe(isRight && isRead);
    }
  });

  it('is worth repairing, and the truth is worth more than a useless start', () => {
    const best = (some: readonly Played[]) => Math.max(...some.map(({ result }) => result.firm.later));
    const off = all.filter(({ call: { end } }) => end === 'off');
    const useless = all.filter(({ call: { end }, result }) => end === 'started' && !result.stays);
    expect(best(stay)).toBeGreaterThan(best(off));
    if (useless.length) expect(best(off)).toBeGreaterThan(best(useless));
    for (const { result } of all) expect(result.firm.later).toBeLessThan(result.planned.later + (result.stays ? 0 : 1));
    // Looking first still beats leaving without a look.
    expect(best(stay.filter(({ call: { looks } }) => looks.length > 0))).toBeGreaterThan(best(off));
  });

  it('keeps every promise of the contract while the client leaves', () => {
    const lost = all.filter(({ call: { end }, result }) => end === 'started' && !result.stays);
    for (const { result, call: end } of lost) expect(lastStory(end, result).title).toMatch(/^All promises kept/);
    expect(oldTest(call, firm).filter(({ works }) => works)).toHaveLength(4);
    for (const { result: { paidWeeks, fees } } of lost) expect([paidWeeks, fees > 0]).toEqual([2, true]);
  });

  it('has hints that rule out nothing from the best week, and never name the repair', () => {
    const top = Math.max(...all.map(({ result }) => result.firm.later));
    const tried = new Set(all.flatMap(({ steps }) => ideasOf(steps)));
    for (const { steps, result } of all) if (result.firm.later === top) expect(ideasOf(steps)).toEqual([]);
    for (const idea of Object.keys(hints.yesterday.not)) expect(tried).toContain(idea);
    expect(Object.keys(ideas.yesterday!)).toEqual(Object.keys(hints.yesterday.not));
    const texts = [hints.yesterday.look, hints.yesterday.ask, ...Object.values(hints.yesterday.not)].join(' ').toLowerCase();
    expect(texts).not.toContain(fixInfo[shop][right[cause]].name.toLowerCase());
    function ideasOf(steps: readonly Step[]) {
      const moves = firm === nora ? sell('nora', 'codes') : sell('frank', 'model');
      return yesterdayIdeas({ ...newGame.yesterday, run, firm: { run: 0, moves: [...moves, { do: 'end' }, { do: 'end' }, { do: 'end' }, { do: 'end' }] }, steps });
    }
  });

  it('tells how it ended without telling what to do', () => {
    for (const { call: end, result } of all) {
      const { title, text, says, think } = lastStory(end, result);
      expect(think).toMatch(/\?$/);
      for (const fix of FIXES) expect(`${title} ${text} ${says} ${think}`.toLowerCase()).not.toContain(fixInfo[shop][fix].name.toLowerCase());
    }
  });
});

describe('finding the reason', () => {
  it('needs a look: two of them tell any two reasons apart, and the old test never does', () => {
    for (const firm of [nora, frank]) {
      const notes = (look: (typeof LOOKS)[number]) => CAUSES.map((_, run) => noteFrom(ring(run, firm), firm, look));
      expect(new Set(notes('watch')).size).toBe(3);
      expect(new Set(notes('compare')).size).toBe(3);
      expect(new Set(notes('test')).size).toBe(1);
      expect(notes('test')[0]).toMatch(/green/);
    }
  });

  it('shows a wrong answer as quick while the player only watches', () => {
    const call = ring(1, nora);
    expect(yesterdayCell(call, 'watch', 1)).toMatchObject({ text: '1 min', tone: 'good' });
    expect(yesterdayCell(call, 'compare', 1)).toMatchObject({ text: 'Wrong part', tone: 'bad' });
  });

  it('writes on each request what the rules use', () => {
    for (const shop of ['nora', 'frank'] as const) {
      yesterday.forEach(({ named }, i) => expect(requestInfo(shop, 'yesterday', i).named).toBe(named));
      pilotDays.forEach((day, d) => day.forEach(({ named }, i) => expect(requestInfo(shop, d, i).named).toBe(named)));
      const names = [yesterday, ...pilotDays].flatMap((day, d) => day.map((_, i) => requestInfo(shop, d === 0 ? 'yesterday' : d - 1, i).name));
      expect(new Set(names).size).toBe(36);
      // The rule on the wall and in the code catches the same requests as the rule in here, and the agent's limit catches none.
      for (const one of [yesterday, ...pilotDays].flat()) {
        expect(priceAt(shop, one) > checkFrom[shop]).toBe(one.price > checkFrom.nora);
        expect(priceAt(shop, one)).toBeLessThan(agentLimit[shop]);
      }
    }
  });

  it('shows the wrong line where the rules have it', () => {
    CAUSES.forEach((_, run) => {
      for (const firm of [nora, frank]) for (const fix of FIXES) {
        const call = ring(run, firm);
        const flaw = flaws[fix];
        if (flaw === null) continue;
        expect(linesOf(call, fix)[flaw]!.code).toMatch(/\[0\]$|price > \d+:$/);
        const sent = apply(call, { do: 'send', fix, line: flaw })!;
        expect(linesOf(sent, fix).map(({ code, sign }) => sign + code).join()).not.toMatch(/\+[^,]*(\[0\]|price >)/);
      }
    });
  });
});

describe('one step after the other', () => {
  const steps = (...all: Step[]) => playCall(1, nora, all);
  const strict: Rule = { quick: 8, wrong: 0, checking: 20 };

  it('has the hours that the contracts leave', () => {
    expect(ring(0, nora)).toMatchObject({ all: UNTIL_THURSDAY - 1, hours: 14 });
    const open = fourWeeks(0, sell('nora', 'codes', 'open'));
    expect(ring(0, open).hours).toBeLessThan(ring(0, nora).hours - 4);
    const busy = fourWeeks(0, sell('nora', 'codes', 'hour', 'free'));
    expect(ring(0, busy).hours).toBeLessThan(ring(0, nora).hours);
  });

  it('never goes below zero hours, and can always be ended', () => {
    for (const run of [0, 1, 2]) for (const looks of [[], [...LOOKS]]) for (const some of repairs) {
      const call = playCall(run, nora, [...looks.map((look) => ({ do: 'look', look }) as const), ...some, { do: 'pilot', rule: strict }]);
      expect(call.hours).toBeGreaterThanOrEqual(0);
      expect(apply(call, { do: 'off' })?.end).toBe('off');
    }
  });

  it('writes the rule down before the first answer, and starts only when it says yes', () => {
    const draft = steps({ do: 'take', fix: 'match' }, { do: 'pilot', rule: strict });
    expect(pilotOf(draft)).toMatchObject({ quick: 9, wrong: 2 });
    expect(apply(draft, { do: 'start' })).toBeNull();
    expect(apply(draft, { do: 'pilot', rule: { quick: 4, wrong: 4, checking: 60 } })).toBeNull();
    const better = steps({ do: 'take', fix: 'match' }, { do: 'pilot', rule: strict }, { do: 'send', fix: 'match', line: 1 }, { do: 'take', fix: 'match' }, { do: 'pilot', rule: strict });
    expect(better).toMatchObject({ pilots: 2, pilot: { day: 1 }, hours: 14 - 5 - 2 - 1 - 2 });
    expect(mayStart(better)).toBe(true);
    expect(endOf(apply(better, { do: 'start' })!, nora).stays).toBe(true);
  });

  it('takes an hour for a line that was fine, and changes nothing', () => {
    expect(steps({ do: 'send', fix: 'match', line: 2 })).toMatchObject({ hours: 13, sent: [] });
    expect(steps({ do: 'send', fix: 'move', line: 1 })).toMatchObject({ hours: 13, sent: [] });
  });

  it('can take a repair out again', () => {
    const call = steps({ do: 'take', fix: 'model' }, { do: 'pilot', rule: strict }, { do: 'remove', fix: 'model' });
    expect(call).toMatchObject({ fixes: {}, pilot: null, pilots: 1, hours: 6 });
    expect(apply(call, { do: 'remove', fix: 'model' })).toBeNull();
  });

  it('counts the money of the whole firm', () => {
    const off = endOf(apply(ring(0, nora), { do: 'off' })!, nora);
    expect(off).toMatchObject({ spent: 0, fees: 70, paidWeeks: 2, extra: 40 });
    // Six weeks of $35 are gone. The friend and one free hour every week bring a little back.
    expect(off.planned.later - off.firm.later).toBe(6 * 35 - 40 - 6 * ODD_PAY);
    const good = steps({ do: 'look', look: 'compare' }, { do: 'send', fix: 'match', line: 1 }, { do: 'take', fix: 'match' }, { do: 'pilot', rule: strict }, { do: 'start' });
    const end = endOf(good, nora);
    expect(end).toMatchObject({ stays: true, spent: 9, fees: 280, paidWeeks: 8, extra: 0 });
    expect(end.planned.later - end.firm.later).toBe(9 * ODD_PAY);
  });
});

describe('who calls', () => {
  it('is a client who pays for something that does what was promised', () => {
    expect(callers(nora)).toEqual(['nora']);
    expect(callers(frank)).toEqual(['frank']);
    expect(callers(fourWeeks(0, sell('frank', 'model', 'none')))).toEqual([]);
    expect(callers(fourWeeks(0, sell('nora', 'search')))).toEqual([]);
    expect(callers(fourWeeks(1, sell('nora', 'advice')))).toEqual([]);
    expect(callers(fourWeeks(0, []))).toEqual([]);
  });

  it('is each of two clients in turn, and each reason comes from both', () => {
    const both = play(0, [
      ...exampleMoves.slice(0, 8),
      { do: 'visit', shop: 'frank' }, { do: 'meet', shop: 'frank' }, { do: 'sign', shop: 'frank', offer: { ware: 'list', price: 'normal', support: 'hour' }, proof: true },
      { do: 'build', shop: 'frank' }, { do: 'test', shop: 'frank' }, { do: 'fix', shop: 'frank' }, { do: 'launch', shop: 'frank' }, { do: 'end' }, { do: 'end' }, { do: 'end' },
    ]);
    expect(callers(both)).toHaveLength(2);
    expect(new Set([0, 1, 2, 3, 4, 5].map((run) => `${ring(run, both).shop} ${ring(run, both).cause}`)).size).toBe(6);
  });

  it('is Nora with an example, for a player without such a client', () => {
    expect(isExample(newGame.yesterday)).toBe(true);
    expect(callOf(newGame.yesterday)).toMatchObject({ call: { shop: 'nora', hours: 14 }, result: null });
    expect(isExample({ ...newGame.yesterday, firm: { run: 0, moves: [{ do: 'end' }, { do: 'end' }, { do: 'end' }, { do: 'end' }] } })).toBe(true);
    expect(isExample({ ...newGame.yesterday, firm: { run: 0, moves: exampleMoves } })).toBe(false);
  });

  it('stays only worth it on good terms', () => {
    const open = fourWeeks(0, sell('nora', 'codes', 'open'));
    const best = playCall(0, open, [{ do: 'take', fix: 'move' }, { do: 'pilot', rule: { quick: 8, wrong: 0, checking: 20 } }, { do: 'start' }]);
    const result = endOf(best, open);
    expect(result.stays).toBe(true);
    expect(result.firm.later).toBeLessThan(endOf(apply(ring(0, open), { do: 'off' })!, open).firm.later);
    expect(lastStory(best, result).think).toMatch(/contract/);
    expect(WISHES).toContain('no');
  });
});
