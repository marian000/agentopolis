import { describe, expect, it } from 'vitest';
import {
  ACCESSES, AFTER, answerOf, apply, arrived, BEFORE, CANDIDATES, CAUSES, chanceOf, compare, endOf, EVIDENCE, everyNorthline, everyPlan, FINDINGS, FIRST, FORMS, heldOf, hoursLeft, KINDS, misleads, MODELS, northlineOf,
  outcomeOf, PEOPLE, play, priceOf, QUESTIONS, rangeOf, refusalOf, repairs, requests, resultOf, RULES, saysDelivered, shipmentOf, startWork, statusOf, visible, weekOf,
  type Candidate, type Evidence, type Finding, type Northline, type Outcome, type Plan, type Promised, type Rule, type Step, type Work,
} from './northline';
import { createRandom } from './random';

const every = requests.map(({ id }) => id);
const guess = { value: 30, sure: 70 };
const modest: Promised = { metric: 'minutes', scope: 'tracking', unclear: 'person' };
const nameOf = (one: Northline) => Object.values(one).join(' ');

const send = (evidence: readonly Evidence[], promise = modest): Step => ({ do: 'send', leads: { payroll: 'no', property: 'no' }, evidence, promise, guess });
const mark = (id: string): Step => ({ do: 'mark', id, as: 'wrong' });
const ask = (who: 'denise' | 'alan' | 'irene', what: 'show' | 'from' | 'fails' | 'approve', id = FIRST): Step => ({ do: 'ask', id, who, what });
const run = (model: Candidate, rule: Rule = 'api', set: readonly string[] = every): Step => ({ do: 'run', model, rule, set });
const demo: readonly Step[] = [{ do: 'demo' }, { do: 'back' }];
const tell = (plan: Plan, show: readonly Finding[]): Step => ({ do: 'tell', plan, show, guess });
const ideal = { free: 0, review: false, broken: false };

/** The best plan for somebody who knows everything and has these hours left. */
const bestWith = (northline: Northline, free: number) =>
  everyPlan.map((plan) => ({ plan, end: outcomeOf(northline, plan, { ...ideal, free }) })).reduce((a, b) => (compare(b.end, a.end) > 0 ? b : a));

/* Ways to play. Each sees only what `visible` gives. */

type Player = (seen: () => ReturnType<typeof visible>, act: (step: Step) => boolean, work: () => Work) => void;
const studied: Player = (_, act) => {
  act(send(['events', 'threads']));
  act(mark(FIRST));
  act(ask('alan', 'from'));
  act(ask('alan', 'approve'));
  act({ do: 'count' });
};
/** Chooses with what is known, as if it had been written down: nothing here reads the beginning itself. */
const decide: Player = (seen, act, work) => {
  for (const step of demo) act(step);
  const { meaning, access, week, misleading } = seen();
  const known: Northline = { cause: meaning!, access: access!, mix: week!.tracking > week!.change * 2 ? 'tracking' : 'changes', common: misleading! / week!.tracking > 0.05 };
  act(tell(bestWith(known, work().free).plan, ['count', 'load']));
};
const always = (plan: Plan, show: readonly Finding[]): Player => (_, act) => {
  studied(_, act, () => startWork);
  for (const step of demo) act(step);
  act(tell(plan, show));
};
const highest = (rule: (seen: ReturnType<typeof visible>) => Rule, evidence: readonly Evidence[], before: Player): Player => (seen, act, work) => {
  act(send(evidence));
  before(seen, act, work);
  for (const model of MODELS) act(run(model));
  const top = [...seen().runs].sort((a, b) => b.right - a.right)[0]!;
  for (const step of demo) act(step);
  act(tell({ form: 'hybrid', model: top.model as Plan['model'], rule: rule(seen()) }, ['bench', 'load']));
};
const nothing: Player = () => {};
const players: Readonly<Record<string, Player>> = {
  'follows the evidence': (seen, act, work) => { studied(seen, act, work); act(run('atlas')); act(run('forge')); decide(seen, act, work); },
  'opens everything first': (seen, act, work) => {
    studied(seen, act, work);
    for (const id of every) act({ do: 'open', id });
    for (const model of CANDIDATES) act(run(model));
    for (const what of QUESTIONS) act(ask('irene', what));
    act({ do: 'later', evidence: 'denise' });
    for (const model of CANDIDATES) act(run(model, seen().meaning ?? 'api'));
    decide(seen, act, work);
  },
  'the highest number, no request opened': highest(() => 'api', ['threads', 'denise'], nothing),
  'opens everything, the highest number': highest(({ meaning }) => meaning ?? 'api', ['events', 'threads'], (_, act) => { act(mark(FIRST)); act(ask('alan', 'from')); for (const id of every) act({ do: 'open', id }); }),
  'gives Ellen her 70%': (_, act) => { act(send(['threads', 'events'], { metric: 'share', scope: 'all', unclear: 'model' })); act(run('atlas')); for (const step of demo) act(step); act(tell({ form: 'auto', model: 'atlas', rule: 'api' }, ['bench', 'load'])); },
  'never asks who approves': (seen, act, work) => {
    act(send(['events', 'threads'])); act(mark(FIRST)); act(ask('alan', 'from')); act({ do: 'count' });
    for (const step of demo) act(step);
    const { meaning, week, misleading } = seen();
    act(tell(bestWith({ cause: meaning!, access: 'open', mix: week!.tracking > week!.change * 2 ? 'tracking' : 'changes', common: misleading! / week!.tracking > 0.05 }, work().free).plan, ['count', 'load']));
  },
  ...Object.fromEntries(FORMS.flatMap((form) => (form === 'stop' || form === 'rules' ? [null] : MODELS).map((model): [string, Player] => [`always ${form}, ${model}`, (seen, act, work) => {
    studied(seen, act, work);
    for (const step of demo) act(step);
    act(tell({ form, model, rule: form === 'stop' ? 'api' : seen().meaning! }, ['count', 'meaning']));
  }]))),
  ...Object.fromEntries(CAUSES.map((rule): [string, Player] => [`always the same repair, ${rule}`, always({ form: 'hybrid', model: 'atlas', rule }, ['count', 'load'])])),
};
function playAs(player: Player, northline: Northline) {
  let work = startWork;
  const refused: Step[] = [];
  player(() => visible(northline, work), (step) => {
    const no = refusalOf(northline, work, step);
    if (no) refused.push(step);
    else work = apply(northline, work, step);
    return !no;
  }, () => work);
  return { work, refused, end: endOf(northline, work) };
}
const ends = Object.fromEntries(Object.entries(players).map(([name, player]) => [name, everyNorthline.map((one) => playAs(player, one))])) as Readonly<Record<string, readonly { work: Work; refused: Step[]; end: Outcome | null }[]>>;
/** The most time that anybody could save here, with no hour spent on looking. */
const tops = everyNorthline.map((one) => bestWith(one, BEFORE - 6).end);
const wins = (name: string) => ends[name]!.filter(({ end }, i) => end && end.net > tops[i]!.net - 0.05 && end.hours.left >= 0).length;

describe('the shipments', () => {
  it('show the misleading status only where the customer still waits', () => {
    for (const northline of everyNorthline) {
      const strange = requests.filter((one) => misleads(northline, one));
      expect(strange).toHaveLength(northline.common ? 4 : 1);
      expect(strange[0]!.id).toBe(FIRST);
      for (const one of requests) expect(statusOf(shipmentOf(northline, one)), one.id).toBe(one.status);
    }
  });
  it('have scans in the order of time, and the last word of the API among them', () => {
    for (const northline of everyNorthline) for (const one of requests) {
      const { scans, parcels } = shipmentOf(northline, one);
      expect(scans.map(({ at }) => at)).toEqual(scans.map(({ at }) => at).sort());
      expect(new Set(scans.map(({ parcel }) => parcel)).size).toBe(parcels);
      expect(scans.some(({ event, at }) => event === one.status && at === one.at)).toBe(true);
    }
  });
  it('are repaired by the rule for their own cause, and no other rule is as good', () => {
    for (const northline of everyNorthline) {
      expect(repairs(northline, northline.cause)).toBe(true);
      expect(repairs(northline, 'api')).toBe(false);
      for (const rule of RULES.filter((one) => one !== northline.cause)) {
        const best = (is: Rule) => outcomeOf(northline, { form: 'hybrid', model: 'atlas', rule: is }, { ...ideal, free: 48 }).net;
        if (northline.access === 'open' && northline.common) expect(best(rule), `${nameOf(northline)} ${rule}`).toBeLessThan(best(northline.cause) - 1);
      }
    }
  });
  it('let only the rule about signatures hold a parcel that did arrive', () => {
    for (const northline of everyNorthline) for (const one of requests) {
      const shipment = shipmentOf(northline, one);
      if (one.status !== 'DELIVERED' || !arrived(shipment)) continue;
      for (const rule of RULES) expect(saysDelivered(shipment, rule) || rule === 'signer').toBe(true);
    }
  });
});

describe('the candidates', () => {
  const skill = (model: Candidate, kind: string) => requests.filter((one) => one.kind === kind).reduce((sum, one) => sum + (chanceOf(model, one) ?? 0), 0);
  it('are each better at something', () => {
    expect(skill('forge', 'change')).toBeGreaterThan(skill('atlas', 'change'));
    expect(skill('atlas', 'exception')).toBeGreaterThan(skill('forge', 'exception'));
    expect(priceOf('swift')).toBeLessThan(priceOf('atlas'));
    expect(1000 * priceOf('swift')).toBeCloseTo(0.64);
    expect(1000 * priceOf('atlas')).toBeCloseTo(4.8);
  });
  it('look better on the old labels than they are', () => {
    const northline = everyNorthline.find(({ common }) => common)!;
    const strange = requests.filter((one) => misleads(northline, one));
    const marks = Object.fromEntries(strange.map(({ id }) => [id, 'wrong' as const]));
    for (const model of CANDIDATES) {
      const test = { model, rule: 'api' as const, set: every, round: 0 };
      const old = resultOf(northline, test, {});
      const honest = resultOf(northline, test, marks);
      expect(old.right - honest.right).toBe(4);
      expect(resultOf(northline, { ...test, rule: northline.cause }, marks).right).toBe(old.right);
    }
  });
  it('do not always answer the same way, but the same run always does', () => {
    const northline = everyNorthline[0]!;
    const answers = Array.from({ length: 12 }, (_, round) => requests.map((one) => answerOf(northline, 'atlas', one, 'api', round)).join());
    expect(new Set(answers).size).toBeGreaterThan(1);
    expect(answerOf(northline, 'atlas', requests[2]!, 'api', 3)).toBe(answerOf(northline, 'atlas', requests[2]!, 'api', 3));
  });
  it('differ less than chance when 44 of 50 stands beside 46 of 50', () => {
    const [low, high] = rangeOf(44, 50);
    expect(low).toBeLessThan(92);
    expect(high).toBeGreaterThan(92);
    expect(rangeOf(0, 0)).toEqual([0, 100]);
  });
  it('are checked by Denise on exactly fifty requests', () => {
    for (const northline of everyNorthline) for (const model of CANDIDATES) for (const rule of RULES) {
      const { right, wrong, person } = heldOf(northline, model, rule);
      expect(right + wrong + person).toBe(50);
      expect(Math.min(right, wrong, person)).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('the work', () => {
  const anyStep = (random: () => number): Step => {
    const pick = <T,>(list: readonly T[]) => list[Math.floor(random() * list.length)]!;
    const plan = pick(everyPlan);
    return pick<() => Step>([
      () => ({ do: 'open', id: pick(every) }), () => ({ do: 'mark', id: pick(every.slice(0, 10)), as: pick(['right', 'wrong'] as const) }), () => ({ do: 'ask', id: FIRST, who: pick(PEOPLE), what: pick(QUESTIONS) }),
      () => ({ do: 'later', evidence: pick(EVIDENCE) }), () => ({ do: 'run', model: pick(CANDIDATES), rule: pick(RULES), set: every.slice(0, 1 + Math.floor(random() * 24)) }), () => ({ do: 'held', model: pick(CANDIDATES), rule: pick(RULES) }),
      () => ({ do: 'count' }), () => ({ do: 'promise', promise: { ...modest, metric: pick(['share', 'minutes', 'repeat'] as const) } }), () => (random() < 0.1 ? { do: 'demo' } : { do: 'back' }), () => tell(plan, [pick(FINDINGS), pick(FINDINGS)]),
    ])();
  };
  const walks = Array.from({ length: 240 }, (_, seed) => {
    const random = createRandom(seed);
    const steps: Step[] = [send([EVIDENCE[seed % 3]!, EVIDENCE[(seed + 1) % 3]!])];
    for (let i = 0; i < 70; i++) steps.push(anyStep(random));
    return { northline: northlineOf(seed), steps };
  });
  it('never spends more hours than there are, and a refused step changes nothing', () => {
    for (const { northline, steps } of walks) steps.reduce((work, step) => {
      const next = apply(northline, work, step);
      if (refusalOf(northline, work, step)) expect(next).toBe(work);
      expect(next.used).toBeLessThanOrEqual(BEFORE + AFTER);
      expect(next.used).toBeGreaterThanOrEqual(work.used);
      if (next.phase === 'work') expect(hoursLeft(next)).toBeGreaterThanOrEqual(0);
      return next;
    }, startWork);
  });
  it('goes on in the same way after it was saved', () => {
    for (const { northline, steps } of walks) {
      const half = JSON.parse(JSON.stringify(steps.slice(0, 35).reduce((work, step) => apply(northline, work, step), startWork))) as Work;
      expect(steps.slice(35).reduce((work, step) => apply(northline, work, step), half)).toEqual(play(northline, steps));
    }
  });
  it('can be finished from every point', () => {
    for (const { northline, steps } of walks) {
      let work = steps.slice(0, 40).reduce((now, step) => apply(northline, now, step), startWork);
      for (const step of [...demo, tell({ form: 'stop', model: null, rule: 'api' }, ['load', 'contra'])]) work = apply(northline, work, step);
      expect(work.phase).toBe('end');
      expect(endOf(northline, work)).not.toBeNull();
    }
  });
  it('gives no hidden fact away before somebody looked', () => {
    const blind = [send(['threads', 'denise']), mark(FIRST), run('atlas'), run('rules'), ask('alan', 'from'), ask('irene', 'show')] as const;
    for (const northline of everyNorthline) {
      const seen = (one: Northline, steps: readonly Step[]) => JSON.stringify(visible(one, play(one, steps)));
      for (const access of ACCESSES) expect(seen({ ...northline, access }, blind)).toBe(seen(northline, blind));
      // On the first day nothing tells the causes apart. Later the customer's own words may, and only they do.
      for (const cause of CAUSES) {
        expect(seen({ ...northline, cause }, [])).toBe(seen(northline, []));
        expect(seen({ ...northline, cause }, blind.slice(0, 4)).replace(`"why":"${cause}"`, '')).toBe(seen(northline, blind.slice(0, 4)).replace(`"why":"${northline.cause}"`, ''));
      }
      // Rare or common shows in the other requests, and in the count.
      const old = [send(['threads', 'denise']), mark(FIRST)];
      expect(seen({ ...northline, common: !northline.common }, old)).toBe(seen(northline, old));
    }
  });
  it('lets nobody contest a reply without something that speaks against it', () => {
    const northline = everyNorthline[0]!;
    const work = play(northline, [send(['threads', 'events']), { do: 'open', id: '48231' }]);
    expect(refusalOf(northline, work, mark('48231'))).toBe('nothing');
    expect(refusalOf(northline, work, mark('48266'))).toBe('closed');
    expect(refusalOf(northline, work, mark(FIRST))).toBeNull();
    expect(refusalOf(northline, work, run('atlas', 'place'))).toBe('needs');
  });
});

describe('the recommendation', () => {
  it('has a different best form in different places, also stopping', () => {
    const best = everyNorthline.map((one) => bestWith(one, 36).plan);
    const count = (fits: (plan: Plan) => boolean) => best.filter(fits).length;
    for (const form of ['rules', 'drafts', 'hybrid', 'stop'] as const) {
      expect(count((plan) => plan.form === form), form).toBeGreaterThan(0);
      expect(count((plan) => plan.form === form), form).toBeLessThanOrEqual(everyNorthline.length / 2);
    }
    expect(count(({ form }) => form === 'auto')).toBe(0);
    expect(count(({ model }) => model === 'atlas')).toBeGreaterThan(0);
    expect(count(({ model }) => model === 'forge')).toBeGreaterThan(0);
    // The false status is real, and sometimes too rare to repair.
    expect(count(({ form, rule }) => form !== 'stop' && rule === 'api')).toBeGreaterThan(0);
  });
  it('can be found everywhere by following the evidence, with hours to spare', () => {
    everyNorthline.forEach((one, i) => {
      const { end, refused, work } = ends['follows the evidence']![i]!;
      expect(refused, nameOf(one)).toEqual([]);
      expect(end!.net, nameOf(one)).toBeCloseTo(tops[i]!.net, 1);
      expect(work.early).toBe(true);
    });
  });
  it('is worse when everything is opened first, and the clock stops it', () => {
    const all = ends['opens everything first']!;
    const some = ends['follows the evidence']!;
    all.forEach(({ end, refused }, i) => {
      expect(refused.length).toBeGreaterThan(0);
      expect(compare(end!, some[i]!.end!)).toBeLessThan(0);
    });
    expect(all.filter(({ end }, i) => end!.net < some[i]!.end!.net - 1).length).toBeGreaterThanOrEqual(everyNorthline.length / 8);
  });
  it('never comes from the highest number', () => {
    // Once by luck: nobody waits for approval there, and the false status is too rare to repair. It still costs a review.
    expect(wins('the highest number, no request opened')).toBeLessThanOrEqual(1);
    ends['the highest number, no request opened']!.forEach(({ end }, i) => expect(compare(end!, ends['follows the evidence']![i]!.end!)).toBeLessThan(0));
    expect(wins('gives Ellen her 70%')).toBe(0);
  });
  it('is wrong in most places for somebody who skips one question', () => {
    expect(wins('never asks who approves')).toBeLessThan(everyNorthline.length / 2);
  });
  it('has no habit that is right in more than a third of the places', () => {
    for (const name of Object.keys(players)) {
      expect(ends[name]!.every(({ end }) => end), name).toBe(true);
      if (!['follows the evidence', 'opens everything first', 'never asks who approves'].includes(name)) expect(wins(name), name).toBeLessThanOrEqual(everyNorthline.length / 3);
    }
  });
  it('costs more when Mark sees no proof, or when Ellen was promised something else', () => {
    const northline: Northline = { cause: 'place', common: true, mix: 'changes', access: 'board' };
    const plan: Plan = { form: 'drafts', model: 'forge', rule: 'place' };
    const left = (promise: Promised, show: readonly Finding[]) => endOf(northline, play(northline, [send(['events', 'threads'], promise), mark(FIRST), ask('alan', 'from'), ...demo, tell(plan, show)]))!.hours.left;
    expect(left(modest, ['load', 'repeat'])).toBe(left(modest, ['load', 'meaning']) - 40);
    expect(left({ ...modest, metric: 'share' }, ['load', 'meaning'])).toBe(left(modest, ['load', 'meaning']) - 20);
  });
  it('never saves more time than the replies take today', () => {
    for (const northline of everyNorthline) {
      const week = weekOf(northline);
      expect(KINDS.reduce((sum, kind) => sum + week[kind], 0)).toBe(1000);
      for (const plan of everyPlan) {
        const { net, automatic, drafted, wrong } = outcomeOf(northline, plan, { ...ideal, free: 48 });
        expect(net).toBeLessThan((week.tracking * 3 + week.change * 5 + week.exception * 6) / 60);
        expect(automatic + drafted).toBeLessThanOrEqual(1000);
        expect(wrong).toBeLessThanOrEqual(automatic + drafted);
      }
    }
  });
  it('meets every Northline once before any comes back', () => {
    expect(new Set(Array.from({ length: everyNorthline.length }, (_, i) => nameOf(northlineOf(i)))).size).toBe(everyNorthline.length);
    expect(northlineOf(-1)).toBeDefined();
  });
});
