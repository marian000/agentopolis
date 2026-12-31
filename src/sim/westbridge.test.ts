import { describe, expect, it } from 'vitest';
import {
  AGAIN, answerOf, apply, burdenOf, CHEAP, clientFrom, clientOf, COUNT, endOf, fitting, gradedOf, gradesOf, HOURS, hoursLeft, isRight, KIND_OF, KINDS, marked, oldReply, OPEN, outcomeOf, OWEN, owenOn, PERSON, play, refusalOf, RULES_FOR,
  RUNS, scoreOf, sideOf, SLIP, stands, startWork, TOPICS, TOPIC_OF, VERSIONS, visible, WEEK, weekOf, wouldSend, type Case, type Client, type Kind, type OldCase, type Plan, type Side, type Standard, type Step, type Topic,
  type Version, type When, type Work,
} from './westbridge';

const firms = Array.from({ length: RUNS }, (_, run) => clientOf(run));
const some = firms.filter((_, at) => at % 12 === 0);
const subsets = <T,>(all: readonly T[]) => Array.from({ length: 2 ** all.length }, (_, bits) => all.filter((__, at) => bits & (1 << at)));
const plans: readonly Plan[] = VERSIONS.flatMap((version) => subsets(KINDS).map((people) => ({ version, people })));
const everybody: Plan = { version: 'A', people: KINDS };
const rulesOf = (client: Client): Standard => client.situation.truth;
const mean = (all: readonly number[]) => all.reduce((a, b) => a + b, 0) / all.length;
/** The worst tenth. */
const worst = (all: readonly number[]) => mean([...all].sort((a, b) => a - b).slice(0, Math.round(all.length / 10)));
const most = (all: readonly string[]) => Math.max(...Object.values(all.reduce<Record<string, number>>((sum, one) => ({ ...sum, [one]: (sum[one] ?? 0) + 1 }), {})));

/* What a plan costs in every firm that a player may believe in. Every request is counted once for each possible truth. */

type Belief = Readonly<Record<Topic, readonly When[]>>;
const WEIGHT: Readonly<Record<When, number>> = { always: 2, mark: 2, cheap: 2, never: 2, either: 1 };
interface Costs { readonly base: number; readonly of: Readonly<Record<string, number>> }
const add = (client: Client, kind: Kind, answers: (one: Case, id: number) => ReturnType<typeof answerOf>, each: number): Costs => {
  let base = 0;
  const of: Record<string, number> = {};
  client.week.forEach((one, id) => {
    if (one.kind !== kind) return;
    base += each;
    for (const part of answers(one, id)) {
      if (part.topic === 'slip') { base += SLIP; continue; }
      for (const when of RULES_FOR) for (const asked of [[], [part.topic]]) {
        // `!` marks what nobody has decided and Owen was not asked about.
        if (stands({ truth: { ...client.situation.truth, [part.topic]: when }, open: part.topic }, asked, part.topic, part.side, one)) continue;
        const key = part.topic + (asked.length ? '' : '!') + when;
        of[key] = (of[key] ?? 0) + (part.side === 'no' ? AGAIN : client.situation.harm[part.topic]);
      }
    }
  });
  return { base, of };
};
const says = (topic: Topic, when: When | undefined, one: Case): Side => (!when || when === 'either' ? 'yes' : sideOf(topic, when, one));
const cache = new Map<string, Costs>();
const costs = (client: Client, kind: Kind, who: Version | 'people', standard: Standard): Costs => {
  const topic = TOPIC_OF[kind];
  const key = [client.run, kind, who, who === 'people' && standard[topic], who === 'people' && kind === 'damage' && standard.day].join();
  const known = cache.get(key);
  if (known) return known;
  const made = who !== 'people' ? add(client, kind, (_, id) => answerOf(client, who, 'week', id), 0)
    : add(client, kind, (one) => {
      const side = says(topic, standard[topic], one);
      return [{ topic, side }, ...(topic === 'new' && side === 'yes' && one.day ? [{ topic: 'day', side: says('day', standard.day, one) } as const] : [])];
    }, PERSON);
  cache.set(key, made);
  return made;
};
/** What nobody has decided weighs the same for whoever has not heard of it, so a belief is about what is right only. `asked` says what counts as decided. */
const expected = (client: Client, { version, people }: Plan, standard: Standard, belief: Belief, asked: readonly Topic[]) => KINDS.reduce((sum, kind) => {
  const { base, of } = costs(client, kind, people.includes(kind) ? 'people' : version, standard);
  return sum + base + TOPICS.reduce((all, topic) => {
    const sign = client.situation.open === topic && !asked.includes(topic) ? '!' : '';
    const weight = belief[topic].reduce((one, when) => one + WEIGHT[when], 0);
    return all + belief[topic].reduce((one, when) => one + ((of[topic + sign + when] ?? 0) * WEIGHT[when]) / weight, 0);
  }, 0);
}, 0);
const truthOf = (client: Client) => Object.fromEntries(TOPICS.map((topic) => [topic, [client.situation.truth[topic]]])) as unknown as Belief;
const cheapest = (client: Client, standard: Standard, belief: Belief) => plans.reduce((best, plan) => (expected(client, plan, standard, belief, TOPICS) < expected(client, best, standard, belief, TOPICS) ? plan : best));

/** Another week of the same firm, with other requests and other slips. A player can expect it, but not the week that comes. */
const guess = firms.map(({ run, situation }) => clientFrom(run + 10 * RUNS, situation));
const best = firms.map((client) => cheapest(client, rulesOf(client), truthOf(client)));
const least = firms.map((client, at) => expected(client, best[at]!, rulesOf(client), truthOf(client), TOPICS));
const today = firms.map((client) => expected(client, everybody, {}, truthOf(client), []));
/** What a choice brings: 0 is going on as today, 1 is the best with everything known. */
const gain = (client: Client, { plan, standard, asked }: Choice) => (today[client.run]! - expected(client, plan, standard, truthOf(client), asked)) / (today[client.run]! - least[client.run]!);

/* Players */

interface Choice { readonly plan: Plan; readonly standard: Standard; readonly asked: readonly Topic[] }
/** Writes what is least dangerous among the rules that still fit, and nothing where anything would fit. Then takes the plan that should cost least. */
function decide({ run }: Client, belief: Belief, asked: readonly Topic[]): Choice {
  const client = guess[run]!;
  let standard: Standard = {};
  for (const topic of TOPICS) if (belief[topic].length < RULES_FOR.length) {
    const written = belief[topic].map((when) => ({ ...standard, [topic]: when }));
    standard = written.reduce((a, b) => (expected(client, everybody, b, belief, TOPICS) < expected(client, everybody, a, belief, TOPICS) ? b : a));
  }
  return { standard, asked, plan: cheapest(client, standard, belief) };
}
/** Somebody who was told everything about these topics and nothing about the others. */
const knows = (client: Client, topics: readonly Topic[]) =>
  decide(client, Object.fromEntries(TOPICS.map((topic) => [topic, topics.includes(topic) ? [client.situation.truth[topic]] : RULES_FOR])) as unknown as Belief, topics);
type Cells = readonly ((one: OldCase) => boolean)[];
/** A cheap one without the mark and a dear one with it tell most rules apart. A reply that held back tells whether both ways are right. */
const telling: Cells = [(one) => one.price < CHEAP && !marked(TOPIC_OF[one.kind], one) && one.sent === 'yes', (one) => one.price >= CHEAP && marked(TOPIC_OF[one.kind], one) && one.sent === 'yes', (one) => one.sent === 'no'];
const anything: Cells = [() => true, () => true, () => true, () => true];
/** Opens old cases, topic by topic, and goes to Owen when a case says that nobody decided. Knows only what `visible` gives. */
function reads(client: Client, order: readonly Topic[], cells: Cells) {
  let work: Work = startWork;
  for (const topic of order) for (const cell of cells) {
    if (fitting(client, work, topic).length === 1) break;
    const next = client.old.find((one) => one.kind === KIND_OF[topic] && cell(one) && !work.opened.includes(one.id));
    if (!next || refusalOf(work, { do: 'open', id: next.id })) break;
    work = apply(work, { do: 'open', id: next.id });
    if (visible(client, work).cases[next.id]!.outcome === 'nobody') { work = apply(work, { do: 'owen', topic }); break; }
  }
  return work;
}
const beliefs = (client: Client, work: Work) => Object.fromEntries(TOPICS.map((topic) => [topic, fitting(client, work, topic)])) as unknown as Belief;
const played = (order: (client: Client) => readonly Topic[], cells: Cells) => firms.map((client) => {
  const work = reads(client, order(client), cells);
  return gain(client, decide(client, beliefs(client, work), work.asked));
});
const by = (worth: (client: Client, topic: Topic) => number) => (client: Client) => [...TOPICS].sort((a, b) => worth(client, b) - worth(client, a));
const often = ({ situation: { mix } }: Client, topic: Topic) => mix[KIND_OF[topic]] + (topic === 'day' ? mix.damage / 2 : 0);
/** How often it comes up, times what a wrong promise costs. Both can be seen for free. */
const stake = by((client, topic) => often(client, topic) * client.situation.harm[topic]);

describe('the firm', () => {
  it('is the same for the same run, and every one comes once before one comes back', () => {
    expect(new Set(firms.map(({ situation }) => JSON.stringify(situation))).size).toBe(RUNS);
    expect(clientOf(RUNS + 3)).toEqual(clientOf(3));
    expect(clientOf(-1)).toEqual(clientOf(RUNS - 1));
  });

  it('has the requests that its facts promise', () => {
    for (const { situation: { mix }, old, fresh, week } of firms) for (const kind of KINDS) {
      const many = (all: readonly Case[]) => all.filter((one) => one.kind === kind).length;
      expect([many(old), many(fresh), many(week)]).toEqual([mix[kind], mix[kind], (mix[kind] * WEEK) / COUNT]);
    }
    expect(firms[0]!.old).toHaveLength(COUNT);
  });

  it('begins with three firms that teach different things', () => {
    const [falls, stays, open] = firms;
    const right = (client: Client) => VERSIONS.map((version) => scoreOf(client, version, 'old', rulesOf(client)));
    expect(right(falls!)[0]).toBe(Math.min(...right(falls!)));
    expect(falls!.situation.truth.day).toBe('never');
    expect(right(stays!)[0]).toBe(Math.max(...right(stays!)));
    expect(best[0]!.version).not.toBe('A');
    expect(best[1]!.version).toBe('A');
    expect([falls!.situation.open, stays!.situation.open]).toEqual([null, null]);
    expect(open!.situation.open).not.toBe(null);
    // The same quarrel over a new piece has another cause in the second firm.
    expect(falls!.situation.truth.new).not.toBe(stays!.situation.truth.new);
  });
});

describe('the old grades', () => {
  it('put version A first everywhere, with 37 of 40, which is not 95%', () => {
    for (const client of firms) {
      const [a, ...others] = VERSIONS.map((version) => scoreOf(client, version, 'old', {}));
      expect(a).toBe(37);
      expect(a! / COUNT).toBeLessThan(0.95);
      for (const other of others) expect(other).toBeLessThan(a!);
    }
  });

  it('put the right version first in some firms and the wrong one in most', () => {
    const stays = firms.filter((client) => scoreOf(client, 'A', 'old', rulesOf(client)) >= Math.max(...VERSIONS.map((version) => scoreOf(client, version, 'old', rulesOf(client))))).length;
    expect(stays).toBeGreaterThan(RUNS / 5);
    expect(stays).toBeLessThan(RUNS / 2);
  });

  it('come from two people who are the same in every firm, disagree often, and agree on every day that is named', () => {
    for (const client of some) for (const version of VERSIONS) client.old.forEach((one, id) => {
      const parts = answerOf(client, version, 'old', id);
      const [harriet, vince] = [wouldSend('harriet', parts, one), wouldSend('vince', parts, one)];
      if (one.kind === 'where') expect(harriet).toBe(vince);
      else if (one.kind !== 'damage') expect(harriet).toBe(parts[0]!.topic === 'slip' ? vince : !vince);
    });
    const agreeAndWrong = firms.filter((client) => client.old.some((one, id) => {
      const parts = answerOf(client, 'A', 'old', id);
      return wouldSend('harriet', parts, one) && wouldSend('vince', parts, one) && parts.some((part) => part.topic !== 'slip' && !isRight(part.topic, client.situation.truth[part.topic], part.side, one));
    })).length;
    expect(agreeAndWrong).toBeGreaterThan(RUNS / 2);
  });
});

describe('new cases', () => {
  it('stay without a grade where nobody wrote a rule, unless the answer has nothing to do with the question', () => {
    for (const client of some) for (const version of VERSIONS) {
      gradesOf(client, version, 'fresh', {}).forEach((grade, id) => expect(grade).toBe(answerOf(client, version, 'fresh', id)[0]!.topic === 'slip' ? false : null));
      expect(gradedOf(client, version, 'fresh', rulesOf(client))).toBe(COUNT);
      expect(gradedOf(client, version, 'old', {})).toBe(COUNT);
    }
  });
});

describe('a rule about some words', () => {
  it('changes the grades of answers that say these words or the opposite, and of no others', () => {
    for (const client of some) for (const topic of TOPICS) {
      const touched = new Set<string>();
      for (const version of VERSIONS) {
        const before = gradesOf(client, version, 'old', {});
        for (const when of RULES_FOR) gradesOf(client, version, 'old', { [topic]: when }).forEach((grade, id) => {
          if (grade === before[id]) return;
          expect(answerOf(client, version, 'old', id).some((part) => part.topic === topic)).toBe(true);
          touched.add(client.old[id]!.kind);
        });
      }
      expect(touched.has(KIND_OF[topic])).toBe(true);
    }
  });

  it('about a day reaches answers to two kinds of request', () => {
    const kinds = new Set(firms[0]!.old.filter((_, id) => answerOf(firms[0]!, 'A', 'old', id).some((part) => part.topic === 'day')).map(({ kind }) => kind));
    expect([...kinds].sort()).toEqual(['damage', 'where']);
  });

  it('never saves an answer to another question', () => {
    for (const client of some) for (const version of VERSIONS) client.fresh.forEach((_, id) => {
      if (answerOf(client, version, 'fresh', id)[0]!.topic === 'slip') for (const when of RULES_FOR) expect(gradesOf(client, version, 'fresh', { new: when, money: when, late: when, day: when })[id]).toBe(false);
    });
  });
});

describe('what can be known', () => {
  it('is the same in firms that differ only in what is right, until somebody opens a case', () => {
    for (const { run, situation } of some) {
      const others = RULES_FOR.map((when) => clientFrom(run, { ...situation, truth: { new: when, money: when, late: when, day: when } }));
      others.push(clientFrom(run, { ...situation, open: 'late' }), clientFrom(run, { ...situation, open: null }));
      for (const work of [startWork, play([{ do: 'rule', topic: 'new', when: 'mark' }, { do: 'fresh' }])]) for (const one of others) expect(visible(one, work)).toEqual(visible(others[0]!, work));
      const opened = others.map((one) => visible(one, play([{ do: 'open', id: 0 }])).cases);
      expect(new Set(opened.map((cases) => cases[0]!.outcome)).size).toBeGreaterThan(1);
      for (const cases of opened) expect(cases.slice(1)).toEqual(opened[0]!.slice(1));
    }
  });

  it('keeps a photo apart from the stock', () => {
    const pieces = firms.flatMap(({ week }) => week.filter((one) => one.kind === 'damage'));
    for (const photo of [true, false]) for (const stock of [true, false]) expect(pieces.filter((one) => one.photo === photo && one.stock === stock).length / pieces.length).toBeCloseTo(0.25, 1);
    expect(firms.every(({ old }) => old.every((one) => one.kind === 'damage' || !one.photo))).toBe(true);
  });

  it('never tells that a case was saved by luck before it is opened', () => {
    for (const one of visible(firms[0]!, startWork).cases) expect(one).not.toHaveProperty('luck');
  });

  it('is enough to settle every topic with three cases that are well chosen, or with Owen', () => {
    for (const client of firms) for (const topic of TOPICS) {
      const { open, truth } = client.situation;
      if (open === topic) { expect(owenOn(client, topic)).toBe(truth[topic]); continue; }
      const opened = telling.map((cell) => client.old.find((one) => one.kind === KIND_OF[topic] && cell(one) && !one.luck)!.id);
      expect(fitting(client, { opened, asked: [] }, topic)).toEqual([truth[topic]]);
    }
  });

  it('never contradicts what is right, luck included', () => {
    for (const client of firms) {
      const all = client.old.map(({ id }) => id);
      for (const topic of TOPICS) expect(fitting(client, { opened: all, asked: TOPICS }, topic)).toContain(client.situation.truth[topic]);
      expect(client.old.filter((one) => outcomeOf(client, one) === 'luck').every((one) => !isRight(TOPIC_OF[one.kind], client.situation.truth[TOPIC_OF[one.kind]], one.sent, one))).toBe(true);
    }
  });

  it('is not shortened by Owen, who decides only what nobody has decided', () => {
    for (const client of firms) for (const topic of TOPICS) if (client.situation.open !== topic) {
      expect(owenOn(client, topic)).toBe('decided');
      expect(fitting(client, { opened: [], asked: [topic] }, topic)).toEqual(RULES_FOR);
    }
  });
});

describe('the work', () => {
  it('has no time for everything', () => {
    expect(TOPICS.length * telling.length * OPEN).toBeGreaterThan(HOURS);
    expect(hoursLeft(play([{ do: 'open', id: 1 }, { do: 'owen', topic: 'new' }]))).toBe(HOURS - OPEN - OWEN);
  });

  it('refuses what is not possible, and then changes nothing', () => {
    const plan: Plan = { version: 'B', people: [] };
    const full = play(Array.from({ length: HOURS / OPEN }, (_, id) => ({ do: 'open', id }) as const));
    const locked = play([{ do: 'fresh' }]);
    const over = apply(locked, { do: 'start', plan, expect: 80 });
    const cases: readonly [Work, Step, string][] = [
      [startWork, { do: 'start', plan, expect: 80 }, 'first'], [startWork, { do: 'open', id: COUNT }, 'unknown'], [play([{ do: 'open', id: 1 }]), { do: 'open', id: 1 }, 'done'],
      [full, { do: 'open', id: 30 }, 'time'], [full, { do: 'owen', topic: 'new' }, 'time'], [locked, { do: 'rule', topic: 'new', when: 'mark' }, 'locked'], [locked, { do: 'open', id: 1 }, 'locked'],
      [locked, { do: 'fresh' }, 'done'], [startWork, { do: 'rule', topic: 'new', when: null }, 'done'], [locked, { do: 'start', plan, expect: 101 }, 'unknown'], [locked, { do: 'start', plan, expect: Number.NaN }, 'unknown'],
      [over, { do: 'fresh' }, 'over'],
    ];
    for (const [work, step, refusal] of cases) {
      expect(refusalOf(work, step)).toBe(refusal);
      expect(apply(work, step)).toBe(work);
    }
  });

  it('lets a rule be changed and taken back for free until the new cases are graded', () => {
    const work = play([{ do: 'rule', topic: 'new', when: 'mark' }, { do: 'rule', topic: 'new', when: 'never' }, { do: 'rule', topic: 'day', when: 'cheap' }, { do: 'rule', topic: 'new', when: null }]);
    expect(work).toMatchObject({ standard: { day: 'cheap' }, spent: 0 });
    expect('new' in work.standard).toBe(false);
  });
});

describe('the first week', () => {
  it('counts every request once, and is what the players of these tests expect of it', () => {
    for (const client of some) for (const plan of plans.filter((_, at) => at % 7 === 0)) for (const standard of [{}, rulesOf(client), { new: 'never', day: 'cheap' } as const]) {
      const week = weekOf(client, plan, { standard, asked: [] });
      expect(week.people + week.answered).toBe(WEEK);
      expect(week.right).toBeLessThanOrEqual(week.answered);
      expect(burdenOf(week)).toBeCloseTo(expected(client, plan, standard, truthOf(client), []), 6);
    }
  });

  it('never rewards a standard that was bent, whatever it did to the scores', () => {
    for (const client of some) for (const plan of plans) {
      const honest = expected(client, plan, rulesOf(client), truthOf(client), TOPICS);
      for (const topic of TOPICS) for (const when of [undefined, ...RULES_FOR]) expect(expected(client, plan, { ...rulesOf(client), [topic]: when }, truthOf(client), TOPICS)).toBeGreaterThanOrEqual(honest);
    }
  });

  it('shows old mistakes with people too, until somebody writes the rule', () => {
    for (const client of firms) {
      const before = weekOf(client, everybody, startWork);
      const after = weekOf(client, everybody, { standard: rulesOf(client), asked: TOPICS });
      expect(after.lost + after.needless).toBe(0);
      expect(before.brokenByPeople).toBe(Object.values(before.broken).reduce((a, b) => a + b, 0));
      if (Object.values(client.situation.truth).some((when) => when !== 'always' && when !== 'either')) expect(before.lost).toBeGreaterThan(0);
    }
  });

  it('compares the chosen version with the old winner on the same requests', () => {
    const client = firms[0]!;
    const work = play([{ do: 'rule', topic: 'day', when: 'never' }, { do: 'fresh' }, { do: 'start', plan: { version: 'C', people: ['damage'] }, expect: 80 }]);
    const end = endOf(client, work)!;
    expect(end.first.people).toBe(end.week.people);
    expect(end.first.answered).toBe(end.week.answered);
    expect(end).toMatchObject({ unwritten: ['new', 'money', 'late'], unsure: ['day'], against: [], undecided: null, expect: 80 });
    // Only what names a day, and what is wrong anyway, could be graded.
    expect(end.scores.graded).toBeLessThan(COUNT);
    expect(endOf(client, startWork)).toBe(null);
  });
});

describe('ways to play', () => {
  const smart = played(stake, telling);

  it('reward somebody who chooses what to settle and which cases to open', () => {
    expect(mean(smart)).toBeGreaterThan(0.9);
    expect(worst(smart)).toBeGreaterThan(0.6);
  });

  it('lose to that when cases are opened from the top, or topics in a fixed order', () => {
    for (const other of [played(stake, anything), played(() => TOPICS, telling), played(() => TOPICS, anything)]) {
      expect(mean(other)).toBeLessThan(mean(smart) - 0.05);
      expect(worst(other)).toBeLessThan(worst(smart) - 0.15);
    }
  });

  it('do not include believing the old grades, sending every quarrel to people, or settling only the quarrels', () => {
    expect(mean(firms.map((client) => gain(client, { plan: { version: 'A', people: [] }, standard: {}, asked: [] })))).toBeLessThan(0.4);
    for (const version of VERSIONS) expect(mean(firms.map((client) => gain(client, { plan: { version, people: ['damage', 'back', 'late'] }, standard: {}, asked: [] })))).toBeLessThan(0.4);
    const quarrels = firms.map((client) => gain(client, knows(client, ['new', 'money', 'late'])));
    expect(worst(quarrels)).toBeLessThan(worst(smart));
  });

  it('do not include a plan and a standard that are always the same, not even the most careful ones', () => {
    // A mean over firms adds up kind by kind, so all 625 standards with all 48 plans can be tried.
    const span = firms.map((_, at) => today[at]! - least[at]!);
    const table = new Map<string, number>();
    const cost = (kind: Kind, who: Version | 'people', standard: Standard) => {
      const key = [kind, who, who === 'people' && standard[TOPIC_OF[kind]], who === 'people' && kind === 'damage' && standard.day].join();
      if (!table.has(key)) table.set(key, mean(firms.map((client, at) => {
        const { base, of } = costs(client, kind, who, standard);
        const { truth, open } = client.situation;
        return (base + TOPICS.reduce((sum, topic) => sum + (of[topic + (open === topic ? '!' : '') + truth[topic]] ?? 0), 0)) / span[at]!;
      })));
      return table.get(key)!;
    };
    const start = mean(firms.map((_, at) => today[at]! / span[at]!));
    let top = -Infinity;
    for (const a of RULES_FOR) for (const b of RULES_FOR) for (const c of RULES_FOR) for (const d of RULES_FOR) for (const { version, people } of plans) {
      const standard = { new: a, money: b, late: c, day: d };
      top = Math.max(top, start - KINDS.reduce((sum, kind) => sum + cost(kind, people.includes(kind) ? 'people' : version, standard), 0));
    }
    expect(top).toBeGreaterThan(0);
    expect(top).toBeLessThan(0.6);
    expect(most(best.map((plan) => JSON.stringify(plan)))).toBeLessThan(RUNS / 3);
  });

  it('do not include accepting both ways everywhere, which only makes the grades look good', () => {
    const both: Standard = { new: 'either', money: 'either', late: 'either', day: 'either' };
    for (const client of some) {
      expect(scoreOf(client, 'A', 'old', both)).toBe(COUNT);
      expect(weekOf(client, everybody, { standard: both, asked: [] })).toEqual(weekOf(client, everybody, startWork));
    }
    expect(mean(firms.map((client) => gain(client, { plan: { version: 'A', people: [] }, standard: both, asked: [] })))).toBeLessThan(0.4);
  });

  it('make somebody pay for promising what nobody has decided, even when Owen would have allowed it', () => {
    for (const client of firms.filter(({ situation: { open } }) => open)) {
      const { truth, open } = client.situation;
      const [asked, not] = [[open!], []].map((one) => weekOf(client, everybody, { standard: { [open!]: truth[open!] }, asked: one }));
      expect(asked!.undecided).toBe(0);
      expect(not!.undecided > 0).toBe(truth[open!] !== 'never');
      expect(not!.lost).toBeGreaterThanOrEqual(asked!.lost);
    }
  });

  it('need every version somewhere, and people for every kind somewhere, but never for all of them everywhere', () => {
    for (const version of VERSIONS) expect(best.filter((plan) => plan.version === version).length).toBeGreaterThan(RUNS / 5);
    for (const kind of KINDS) {
      const many = best.filter(({ people }) => people.includes(kind)).length;
      expect(many).toBeGreaterThan(RUNS / 10);
      expect(many).toBeLessThan((RUNS * 9) / 10);
    }
    expect(best.filter(({ people }) => people.length === KINDS.length).length).toBeLessThan(RUNS / 10);
  });

  it('have no two topics that are the best to settle in more than a third of the firms', () => {
    const pairs = subsets(TOPICS).filter((one) => one.length === 2);
    const winners = firms.map((client) => pairs.map((topics) => ({ topics, worth: gain(client, knows(client, topics)) })).reduce((a, b) => (b.worth > a.worth ? b : a)).topics.join());
    expect(most(winners)).toBeLessThan(RUNS / 3);
    for (const topics of pairs) expect(mean(firms.map((client) => gain(client, knows(client, topics))))).toBeLessThan(0.8);
  });

  it('are not helped by a warning that everything is wrong: holding back everywhere is never free', () => {
    for (const client of firms) if (Object.values(client.situation.truth).some((when) => when === 'always')) {
      const never: Standard = { new: 'never', money: 'never', late: 'never', day: 'never' };
      expect(weekOf(client, everybody, { standard: never, asked: [] }).needless).toBeGreaterThan(0);
    }
  });
});

it('knows how the old reply is read', () => {
  for (const one of firms[0]!.old) expect(oldReply(one)[0]).toEqual({ topic: TOPIC_OF[one.kind], side: one.sent });
});
