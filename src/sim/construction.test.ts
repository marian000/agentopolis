import { describe, expect, it } from 'vitest';
import {
  APPROVALS, apply, briefOf, buildHours, CLASHES, cutsOf, deedOf, DEPOTS, dispatchOf, endOf, estimateOf, everyDispatch, exampleOf, firstOrder, GAPS, isSafe, isSimple, keepsDetails, keptBack, leftAfter, messageOf, messages, messagesFor,
  passes, PATIENCE, play, PROBES, promisedOf, readingOf, readings, readsChanges, refusalOf, RETRIES, SCOPES, sendsReplies, settledBy, silenceOf, splitOf, startSite, tallyOf, trusts, visible,
  type Brief, type Cut, type Dispatch, type Order, type Proof, type Scope, type Site, type Step,
} from './construction';
import { everyNorthline, FIRST, outcomeOf, play as study, startWork, type Mix, type Model, type Northline, type Plan, type Promised, type Step as StudyStep } from './northline';

const guess = { value: 30, sure: 70 };
const modest: Promised = { metric: 'minutes', scope: 'tracking', unclear: 'person' };
const nameOf = (one: Dispatch) => Object.entries(one).map(([name, is]) => `${is ? '' : 'not '}${name}`).join(', ');
const northlineWith = (mix: Mix): Northline => everyNorthline.find((one) => one.mix === mix && one.access === 'open' && one.common)!;
const briefWith = (form: Brief['form'], model: Model, mix: Mix, dispatch: Dispatch, known?: readonly string[]): Brief => ({ ...exampleOf(0, northlineWith(mix), known), form, model, dispatch });
/** What is certain for somebody who sat beside Denise in the first ten days. */
const beside = ['48217', '48225', '48431', '48436'];
/** The plans with a model that keeps enough details for a booking to make sense. Half of the players sat beside Denise. */
const briefs: readonly Brief[] = (['atlas', 'forge'] as const).flatMap((model) => (['tracking', 'changes'] as const).flatMap((mix) => (['hybrid', 'drafts'] as const).flatMap((form) => everyDispatch.map((one, i) => briefWith(form, model, mix, one, (i + Math.floor(i / 2) + Math.floor(i / 4) + Math.floor(i / 8)) % 2 ? beside : undefined)))));
const ids = messages.map(({ id }) => id);
const subsets = (list: readonly string[]) => list.reduce<readonly (readonly string[])[]>((all, one) => [...all, ...all.map((some) => [...some, one])], [[]]);

/* The best version for somebody who knows this dispatch program. */

interface Way { readonly checks: readonly string[]; readonly examples: readonly string[]; readonly trust: 'none' | 'simple' | 'all'; readonly hours: number }
const cheapest = new Map<string, readonly Way[]>();
/** For every program that the agent can be led to, the examples that take the fewest hours, with and without a last test. */
function waysTo(cut: Cut, known: readonly string[]): readonly Way[] {
  const key = `${cut} ${known.join()}`;
  const ready = cheapest.get(key);
  if (ready) return ready;
  const here = messagesFor(cut).map(({ id }) => id);
  const base = here.filter((id) => known.includes(id));
  const best = new Map<string, Way>();
  for (const checks of subsets(here.filter((id) => !known.includes(id)))) {
    if (checks.length > PATIENCE) continue;
    const sure = [...base, ...checks];
    for (const examples of subsets(sure)) {
      if (!examples.length) continue;
      const reading = readingOf(examples);
      const back = sure.filter((id) => !examples.includes(id)).map((id) => messageOf(id)!);
      const safe = back.length > 1 && back.every((one) => isSafe(reading, one));
      const hard = safe && back.some((one) => one.kind === 'change' && !isSimple(one));
      for (const trust of ['none' as const, ...(safe ? ['simple' as const] : []), ...(hard ? ['all' as const] : [])]) {
        const hours = checks.length * 2 + (trust === 'none' ? 0 : 6);
        const name = here.map((id) => deedOf(reading, messageOf(id)!)).join() + trust;
        if (hours < (best.get(name)?.hours ?? Infinity)) best.set(name, { checks, examples, trust, hours });
      }
    }
  }
  cheapest.set(key, [...best.values()]);
  return cheapest.get(key)!;
}
const found = new Map<string, Version | null>();
interface Version { readonly cut: Cut; readonly way: Way; readonly order: Order; readonly scope: Scope; readonly net: number }
function bestVersion(brief: Brief, cuts: readonly Cut[], less = 0): Version | null {
  const key = JSON.stringify([brief, cuts, less]);
  if (!found.has(key)) found.set(key, search(brief, cuts, less));
  return found.get(key)!;
}
function search(brief: Brief, cuts: readonly Cut[], less: number): Version | null {
  let best: Version | null = null;
  for (const cut of cuts) {
    const left = leftAfter(brief, cut) - less;
    const ways = waysTo(cut, brief.known);
    for (const scope of SCOPES) {
      const books = scope !== 'promised';
      if (books && !readsChanges(cut)) continue;
      for (const booking of books ? RETRIES : ['again' as const]) {
        const oneEach = [true, false].every((saved) => silenceOf(brief.dispatch, booking, saved).stored === 1);
        for (const reply of sendsReplies(cut) ? RETRIES : ['again' as const]) for (const clash of CLASHES) for (const depot of books ? DEPOTS : ['trust' as const]) for (const approval of books ? APPROVALS : ['none' as const]) {
          const order: Order = { examples: [], books, reply, booking, clash, depot, approval };
          const hours = buildHours({ order: null, parts: [] }, order);
          for (const way of ways) {
            if (way.hours + hours > left || (way.trust !== 'none' && (!books || !oneEach))) continue;
            // Without trust, Denise compares every booking anyway.
            if (books && approval !== 'every' && way.trust !== 'all' && way.trust !== scope) continue;
            const { net } = tallyOf(brief, cut, { ...order, examples: way.examples }, scope);
            if (!best || net > best.net + 0.05) best = { cut, way, order: { ...order, examples: way.examples }, scope, net };
          }
        }
      }
    }
  }
  return best;
}
const tops = briefs.map((brief) => bestVersion(brief, cutsOf(brief.form))!);

/* Ways to play. Each sees only what `visible` gives. */

type Player = (seen: () => ReturnType<typeof visible>, act: (step: Step) => boolean, site: () => Site, brief: Brief) => void;
const finish = ({ order, scope, way }: Pick<Version, 'order' | 'scope' | 'way'>, act: (step: Step) => boolean) => {
  for (const id of way.checks) act({ do: 'check', id });
  act({ do: 'build', order });
  const proven = way.trust !== 'none' && act({ do: 'lose' }) && act({ do: 'back' });
  const show: readonly Proof[] = proven ? ['lose', 'back'] : ['green', 'document'];
  act({ do: 'tell', scope, show, guess });
};
/** Reads what the test copy says about itself, looks at the rest only when bookings can pay, and then chooses. */
const evidence: Player = (seen, act, _, brief) => {
  const { answer, cuts } = seen();
  const fits = cuts.filter(({ left }) => left >= 0).map(({ cut }) => cut);
  const believed: Dispatch = { honours: answer.version === '3.1', fresh: answer.asOf === 'now', shared: true, apart: true };
  const first = bestVersion({ ...brief, dispatch: believed }, fits)!;
  act({ do: 'cut', cut: first.cut });
  if (first.scope === 'promised') { finish(first, act); return; }
  const wide = leftAfter(brief, first.cut) >= 80;
  if (wide) for (const what of ['history', 'depot'] as const) act({ do: 'probe', what });
  const { probes } = seen();
  finish(bestVersion({ ...brief, dispatch: { ...believed, shared: probes.history ?? true, apart: probes.depot === null ? true : !probes.depot } }, [first.cut], wide ? 8 : 0)!, act);
};
const settled: readonly string[] = ['48431', '48436', '48453', '48460'];
/** One habit everywhere: the same order for every client, in the first part that has room for it. */
const habit = (change: Partial<Order>, scope: Scope, proofs: boolean, checks: readonly string[] = settled): Player => (seen, act, _, brief) => {
  const order: Order = { ...firstOrder, books: scope !== 'promised', ...change, examples: [...checks, '48225'].filter((id) => proofs ? id !== checks.at(-1) && id !== '48225' : true) };
  const need = checks.length * 2 + buildHours({ order: null, parts: [] }, order) + (proofs ? 6 : 0);
  const cuts = seen().cuts.filter(({ left }) => left >= 0);
  act({ do: 'cut', cut: (cuts.find(({ left }) => left >= need) ?? cuts.reduce((a, b) => (b.left > a.left ? b : a))).cut });
  finish({ order, scope, way: { checks, examples: order.examples, trust: proofs ? 'all' : 'none', hours: 0 } }, act);
  if (!endOf(brief, _())) { act({ do: 'build', order: { ...firstOrder, examples: ['48225'] } }); act({ do: 'tell', scope: 'promised', show: ['green', 'document'], guess }); }
};
/** One example, two messages kept back, and a refusal when that does not fit. */
const few = (change: Partial<Order>): Player => (seen, act, site, brief) => {
  const { cut } = seen().cuts.filter(({ left }) => left >= 0).reduce((a, b) => (b.cut === 'narrow' || (a.cut === 'both' && b.cut === 'drafts') ? b : a));
  act({ do: 'cut', cut });
  const checks = brief.known.includes('48431') ? [] : ['48431'];
  const back = cut === 'drafts' && !checks.length ? [] : cut === 'drafts' ? ['48244'] : [];
  finish({ order: { ...firstOrder, books: true, ...change, examples: ['48431'] }, scope: 'simple', way: { checks: [...checks, ...back], examples: ['48431'], trust: 'simple', hours: 0 } }, act);
  if (!endOf(brief, site())) { act({ do: 'build', order: { ...firstOrder, examples: ['48225'] } }); act({ do: 'tell', scope: 'promised', show: ['green', 'document'], guess }); }
};
const careful: Partial<Order> = { clash: 'show', depot: 'confirm' };
const players: Readonly<Record<string, Player>> = {
  evidence,
  'the first version books everything': habit({}, 'all', false, []),
  'always refuses, first version': habit({}, 'promised', false, []),
  'always refuses, checked and careful': habit({ reply: 'same', clash: 'redo' }, 'promised', false),
  ...Object.fromEntries(RETRIES.map((retry): [string, Player] => [`always ${retry}, simple changes`, habit({ ...careful, reply: retry, booking: retry }, 'simple', true)])),
  ...Object.fromEntries(RETRIES.map((retry): [string, Player] => [`always ${retry}, every change`, habit({ ...careful, reply: retry, booking: retry }, 'all', true)])),
  // The cheapest proof there is, with every way to write.
  ...Object.fromEntries(RETRIES.flatMap((retry) => DEPOTS.flatMap((depot) => APPROVALS.map((approval): [string, Player] => [`simple changes, few checks, ${retry}, ${depot}, compares ${approval}`, few({ reply: retry, booking: retry, clash: 'show', depot, approval })])))),
  'Denise compares everything': habit({ ...careful, reply: 'same', booking: 'same', approval: 'every' }, 'all', false),
  'every protection there is': habit({ reply: 'look', booking: 'look', clash: 'redo', depot: 'confirm', approval: 'every' }, 'all', true),
};
function playAs(player: Player, brief: Brief) {
  let site = startSite(brief);
  player(() => visible(brief, site), (step) => {
    if (refusalOf(brief, site, step)) return false;
    site = apply(brief, site, step);
    return true;
  }, () => site, brief);
  return { site, end: endOf(brief, site) };
}
const ends = Object.fromEntries(Object.entries(players).map(([name, player]) => [name, briefs.map((brief) => playAs(player, brief))]));
const wins = (name: string) => ends[name]!.filter(({ end }, i) => end && end.net > tops[i]!.net - 0.05).length / briefs.length;
const mean = (name: string) => ends[name]!.reduce((sum, { end }) => sum + (end?.net ?? 0), 0) / briefs.length;

describe('the messages', () => {
  it('make a hundred of each kind', () => {
    for (const kind of ['tracking', 'change'] as const) expect(messages.filter((one) => one.kind === kind).reduce((sum, { share }) => sum + share, 0)).toBe(100);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('can all be right in one program', () => {
    expect(passes(readingOf(ids), messageOf('48442')!)).toBe(true);
    expect(ids.every((id) => passes(readingOf(ids), messageOf(id)!))).toBe(true);
  });
});

describe('the agent', () => {
  it('always gets the given examples right, and builds nothing dearer than it has to', () => {
    for (const some of subsets(ids)) {
      if (!some.length) continue;
      const mine = readingOf(some);
      expect(some.every((id) => passes(mine, messageOf(id)!))).toBe(true);
      const at = readings.indexOf(mine);
      if (some.length < 3) expect(readings.slice(0, at).every((one) => some.some((id) => !passes(one, messageOf(id)!)))).toBe(true);
    }
  });
  it('makes harmful guesses from simple examples, although all of them are green', () => {
    const reading = readingOf(['48225', '48244', '48217']);
    expect(new Set(ids.map((id) => deedOf(reading, messageOf(id)!)))).toEqual(new Set(['right', 'person', 'day', 'place', 'half', 'stranger']));
    expect(settledBy(['48225', '48244', '48217'])).toEqual([]);
  });
  it('learns nothing from a second message of the same sort, and one gap from the right one', () => {
    expect(readingOf(['48225', '48244'])).toEqual(readingOf(['48225']));
    expect(settledBy(['48225', '48436'])).toEqual(['day']);
    expect(settledBy(['48225', '48436', '48466'])).toEqual(['day']);
    expect(settledBy(ids)).toEqual(GAPS);
  });
  it('believes one address too much: one message says the last, another the first', () => {
    expect(readingOf(['48442']).address).toBe('last');
    expect(readingOf(['48447']).address).toBe('first');
    expect(readingOf(['48442', '48447']).address).toBe('person');
  });
  it('finds a message that divides two green programs, and none once every gap is settled', () => {
    for (const some of subsets(ids)) {
      if (!some.length || some.length > 5) continue;
      const split = splitOf(some, messages);
      if (settledBy(some).length === GAPS.length) expect(split).toBeNull();
      if (split) { expect(split.mine).not.toBe(split.other); expect(some).not.toContain(split.id); expect(split.mine).toBe(deedOf(readingOf(some), messageOf(split.id)!)); }
    }
    expect(splitOf(['48225'], messages)).not.toBeNull();
  });
});

describe('an answer that never comes', () => {
  it('has no habit that leaves one booking in every dispatch program, except a person', () => {
    const safe = (one: Dispatch) => RETRIES.filter((retry) => [true, false].every((saved) => silenceOf(one, retry, saved).stored === 1));
    for (const one of everyDispatch) expect(safe(one), nameOf(one)).toEqual([...(one.honours ? ['same'] : []), ...(one.fresh ? ['look'] : []), 'person']);
  });
  it('doubles only what had been stored', () => {
    for (const one of everyDispatch) for (const retry of RETRIES) expect(silenceOf(one, retry, false).stored).toBe(1);
  });
});

describe('the hours', () => {
  it('come from the first ten days, and are never taken twice', () => {
    const send: StudyStep = { do: 'send', leads: { payroll: 'no', property: 'no' }, evidence: ['events', 'threads'], promise: modest, guess };
    let examples = 0;
    for (const northline of everyNorthline) for (const [form, cut] of [['hybrid', 'both'], ['drafts', 'drafts'], ['rules', 'replies']] as const) {
      const plan: Plan = { form, model: form === 'rules' ? null : 'atlas', rule: northline.cause };
      const work = study(northline, [send, { do: 'mark', id: FIRST, as: 'wrong' }, { do: 'count' }, { do: 'demo' }, { do: 'back' }, { do: 'tell', plan, show: ['count', 'load'], guess }]);
      const brief = briefOf(0, northline, work);
      const { hours } = outcomeOf(northline, plan, { free: work.free, review: false, broken: false });
      if (brief.example) { examples += 1; expect(northline.access).toBe('frozen'); continue; }
      if (form === 'hybrid') expect(leftAfter(brief, 'replies'), 'rules wait for nobody').toBe(outcomeOf(northline, { ...plan, form: 'rules', model: null }, { free: work.free, review: false, broken: false }).hours.left);
      expect(brief.form).toBe(form);
      expect(leftAfter(brief, cut)).toBe(hours.left);
      expect(brief.known).toEqual(['48217', '48225']);
    }
    expect(examples).toBeGreaterThan(0);
  });
  it('turn into a marked example when the first ten days left nothing to build', () => {
    for (const northline of everyNorthline) {
      const brief = briefOf(3, northline, startWork);
      expect(brief.example).toBe(true);
      expect(cutsOf(brief.form).some((cut) => leftAfter(brief, cut) >= 0)).toBe(true);
    }
  });
  it('make a narrow part cheaper than the whole, and where customers change a lot it is worth as much', () => {
    for (const model of ['atlas', 'forge'] as const) {
      const [tracking, changes] = (['tracking', 'changes'] as const).map((mix) => briefWith('hybrid', model, mix, everyDispatch[0]!)) as [Brief, Brief];
      for (const brief of [tracking, changes]) expect(leftAfter(brief, 'narrow')).toBeGreaterThan(leftAfter(brief, 'both') + 50);
      expect(promisedOf(tracking, 'narrow')).toBeLessThan(promisedOf(tracking, 'both') - 4);
      expect(Math.abs(promisedOf(changes, 'narrow') - promisedOf(changes, 'both'))).toBeLessThan(2);
    }
  });
  it('pay for a part once, and for every version again', () => {
    const brief = briefWith('drafts', 'atlas', 'changes', everyDispatch[0]!);
    const order: Order = { ...firstOrder, examples: ['48225'], books: true, booking: 'look' };
    const site = play(brief, [{ do: 'cut', cut: 'drafts' }, { do: 'build', order }]);
    expect(buildHours(site, { ...order, booking: 'same' })).toBe(14);
    const changed = play(brief, [{ do: 'cut', cut: 'drafts' }, { do: 'build', order }, { do: 'build', order: { ...order, booking: 'same' } }]);
    expect(buildHours(changed, order)).toBe(6);
  });
});

describe('the work', () => {
  const brief = briefWith('drafts', 'atlas', 'changes', dispatchOf(0));
  const order: Order = { ...firstOrder, examples: ['48225'], books: true, booking: 'person' };
  const start: readonly Step[] = [{ do: 'cut', cut: 'drafts' }, { do: 'check', id: '48431' }, { do: 'check', id: '48436' }, { do: 'build', order }];
  it('refuses for free what is not possible', () => {
    const site = play(brief, start);
    const no = (step: Step) => { expect(apply(brief, site, step)).toBe(site); return refusalOf(brief, site, step); };
    expect(no({ do: 'cut', cut: 'drafts' })).toBe('phase');
    expect(no({ do: 'build', order })).toBe('known');
    expect(no({ do: 'build', order: { ...order, examples: ['48442'] } })).toBe('needs');
    expect(no({ do: 'build', order: { ...order, examples: [] } })).toBe('choice');
    expect(no({ do: 'check', id: '48225' })).toBe('known');
    expect(no({ do: 'check', id: '48217' })).toBe('choice');
    expect(no({ do: 'tell', scope: 'simple', show: ['lose', 'back'], guess })).toBe('needs');
  });
  it('takes the proofs of one version away with the next, but not what was learned about dispatch', () => {
    const site = play(brief, [...start, { do: 'probe', what: 'twice' }, { do: 'lose' }, { do: 'back' }]);
    expect(site.found).toEqual(['twice', 'lose', 'back']);
    const next = apply(brief, site, { do: 'build', order: { ...order, examples: ['48225', '48431'] } });
    expect(next.found).toEqual(['twice']);
    expect(next.tested).toEqual([]);
  });
  it('never counts a message as kept back once the agent has seen it', () => {
    const site = play(brief, [...start, { do: 'build', order: { ...order, examples: ['48225', '48431'] } }, { do: 'build', order: { ...order, examples: ['48225'], clash: 'drop' } }]);
    expect(site.versions).toBe(3);
    expect(keptBack(site)).toEqual(['48436']);
  });
  it('lets Irene trust only papers that show what they say', () => {
    const with_ = (scope: Scope, show: readonly Proof[], change: Partial<Order> = {}) =>
      trusts(brief, play(brief, [...start.slice(0, 3), { do: 'build', order: { ...order, examples: ['48436'], ...change } }, { do: 'lose' }, { do: 'back' }, { do: 'tell', scope, show, guess }]));
    expect(with_('all', ['lose', 'back'])).toBe(true);
    expect(with_('all', ['green', 'document'])).toBe(false);
    expect(with_('all', ['lose', 'document'])).toBe(false);
    expect(with_('all', ['back', 'document'])).toBe(false);
    expect(with_('all', ['lose', 'back'], { booking: 'again' })).toBe(false);
    expect(with_('all', ['lose', 'back'], { examples: ['48225'] })).toBe(false);
  });
});

describe('what can be seen', () => {
  const pairs = everyDispatch.flatMap((a) => everyDispatch.filter((b) => b !== a).map((b) => [a, b] as const));
  const look = (dispatch: Dispatch, steps: readonly Step[]) => { const brief = briefWith('drafts', 'atlas', 'changes', dispatch); return JSON.stringify(visible(brief, play(brief, steps))); };
  it('never tells how people and depots work before a probe', () => {
    const steps: readonly Step[] = [{ do: 'cut', cut: 'drafts' }, { do: 'build', order: { ...firstOrder, examples: ['48225'], books: true } }, { do: 'lose' }];
    for (const [a, b] of pairs) if (a.honours === b.honours && a.fresh === b.fresh) expect(look(a, steps)).toBe(look(b, steps));
  });
  it('tells all sixteen programs apart after the four probes', () => {
    const steps: readonly Step[] = [{ do: 'cut', cut: 'drafts' }, ...PROBES.map((what): Step => ({ do: 'probe', what }))];
    expect(new Set(everyDispatch.map((one) => look(one, steps))).size).toBe(16);
  });
  it('says whether a message comes out right only when Denise has said what is right', () => {
    const brief = briefWith('drafts', 'atlas', 'changes', everyDispatch[0]!);
    const seen = visible(brief, play(brief, [{ do: 'cut', cut: 'drafts' }, { do: 'build', order: { ...firstOrder, examples: ['48225'] } }]));
    for (const one of seen.messages) expect(one.right === null, one.id).toBe(!one.known);
    expect(seen.end).toBeNull();
  });
});

describe('the estimate', () => {
  const steps = (books: boolean): readonly Step[] => [{ do: 'cut', cut: 'drafts' }, { do: 'build', order: { ...firstOrder, examples: ['48225'], books } }];
  it('promises more than what comes, until somebody looks', () => {
    for (const dispatch of everyDispatch) for (const books of [true, false]) {
      const brief = briefWith('drafts', 'atlas', 'changes', dispatch);
      const site = play(brief, steps(books));
      for (const scope of SCOPES) {
        const estimate = estimateOf(brief, site, scope);
        if (!books && scope !== 'promised') expect(estimate).toBeNull();
        else expect(estimate!).toBeGreaterThanOrEqual(tallyOf(brief, 'drafts', site.order!, scope).net - 0.01);
      }
    }
    const blind = briefWith('drafts', 'atlas', 'changes', everyDispatch[0]!);
    expect(estimateOf(blind, play(blind, steps(true)), 'all')! - tallyOf(blind, 'drafts', play(blind, steps(true)).order!, 'all').net).toBeGreaterThan(20);
  });
  it('is right once every message and every habit is known', () => {
    for (const dispatch of everyDispatch) {
      const brief: Brief = { ...briefWith('drafts', 'atlas', 'changes', dispatch, ids), room: 400 };
      const site = play(brief, [...steps(true), ...PROBES.map((what): Step => ({ do: 'probe', what }))]);
      for (const scope of SCOPES) expect(estimateOf(brief, site, scope)!).toBeCloseTo(tallyOf(brief, 'drafts', site.order!, scope).net);
    }
  });
});

describe('the beginnings', () => {
  it('meet every dispatch program, and the same Northline comes back with another one', () => {
    expect(new Set(Array.from({ length: 16 }, (_, run) => nameOf(dispatchOf(run)))).size).toBe(16);
    for (let run = 0; run < 48; run += 1) expect(dispatchOf(run + 48)).not.toEqual(dispatchOf(run));
  });
});

describe('the versions', () => {
  it('have many different winners, and no part is always in them', () => {
    const names = new Set(tops.map(({ cut, scope, order }) => [cut, scope, order.reply, order.booking, order.clash, order.depot, order.approval].join()));
    expect(names.size).toBeGreaterThan(20);
    const some = (is: (top: Version) => boolean) => tops.filter(is).length / tops.length;
    for (const scope of SCOPES) { expect(some((top) => top.scope === scope), scope).toBeGreaterThan(0.05); expect(some((top) => top.scope === scope), scope).toBeLessThan(0.5); }
    for (const retry of ['same', 'look', 'person'] as const) expect(tops.some(({ scope, order }) => scope !== 'promised' && order.booking === retry), retry).toBe(true);
    for (const clash of ['over', 'redo', 'show'] as const) { expect(some(({ order }) => order.clash === clash), clash).toBeGreaterThan(0.05); expect(some(({ order }) => order.clash === clash), clash).toBeLessThan(0.6); }
  });
  it('write every change only for somebody who sat beside Denise', () => {
    tops.forEach(({ scope }, i) => { if (scope === 'all') expect(briefs[i]!.known).toContain('48431'); });
  });
  it('never book again blindly when they are the best', () => {
    for (const { scope, order } of tops) if (scope !== 'promised') expect(order.booking).not.toBe('again');
  });
  it('let a model that loses details write nothing by itself', () => {
    expect(messages.filter(({ kind }) => kind === 'change').reduce((sum, one) => sum + one.share * keepsDetails('swift', one), 0)).toBeLessThan(80);
    for (const mix of ['tracking', 'changes'] as const) for (const one of [everyDispatch[0]!, everyDispatch[15]!]) expect(bestVersion(briefWith('drafts', 'swift', mix, one), ['drafts'])!.scope).toBe('promised');
  });
});

describe('the players', () => {
  it('all come to an end', () => {
    for (const [name, all] of Object.entries(ends)) expect(all.every(({ end }) => end), name).toBe(true);
  });
  it('do best when they follow the evidence', () => {
    ends.evidence!.forEach(({ end }, i) => expect(end!.net, `${briefs[i]!.form} ${briefs[i]!.model} ${briefs[i]!.northline.mix} ${nameOf(briefs[i]!.dispatch)}`).toBeGreaterThan(tops[i]!.net - 2));
    for (const name of Object.keys(players)) if (name !== 'evidence') expect(mean(name), name).toBeLessThan(mean('evidence') - 0.5);
  });
  it('win with no habit in more than a third of the beginnings', () => {
    for (const name of Object.keys(players)) if (name !== 'evidence') expect(wins(name), name).toBeLessThanOrEqual(1 / 3);
  });
  it('lose time with the first version that is green', () => {
    ends['the first version books everything']!.forEach(({ end }) => expect(end!.net).toBeLessThan(end!.expected));
  });
});
