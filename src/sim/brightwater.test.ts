import { describe, expect, it } from 'vitest';
import {
  AGREEMENT, ALL, answerOf, apply, assumedIn, clientOf, COUNTS, EMPTIES, endOf, estimateOf, everySituation, firstPlanOf, firstRule, HOMES, hoursLeft, joanOn, known, messageOf, messages, papers, PIECES, planHours, play, refusalOf,
  refusedBy, situationOf, startWork, supports, SUPPORTS, truthOf, verdictOf, visible, VISITS, weekOf, weekWith, type Client, type Opening, type Piece, type Plan, type Rule, type Situation, type Step, type Visit, type Work,
} from './brightwater';
import { exampleOf, firstOrder, play as build, type Cut, type Order, type Scope } from './construction';
import { northlineOf } from './northline';
import { cases, pilotOf, play as playPilot, type Step as PilotStep } from './pilot';

const guess = { value: 20, sure: 70 };
const flags = [true, false];
const mean = (all: readonly number[]) => all.reduce((sum, one) => sum + one, 0) / all.length;
const FACTS = Object.keys(everySituation[0]!) as (keyof Situation)[];
const calm: Situation = { estate: false, late: false, single: false, old: false, drafts: false, vague: false, grave: false, busy: false };
const client = (change: Partial<Client> = {}): Client => ({ ...clientOf(0), situation: calm, ...change });

/* Every rule and every way to send somebody. Their hours do not touch each other, so they are counted apart. */

const rules: readonly Rule[] = HOMES.flatMap((home) => flags.flatMap((date) => flags.flatMap((signed) => flags.flatMap((gone) => flags.flatMap((hand) => EMPTIES.flatMap((empty) =>
  flags.flatMap((meaning) => flags.flatMap((clause) => (['program', 'file'] as const).map((answers) => ({ home, date, signed, gone, hand, empty, meaning, clause, answers }))))))))))
  .filter(({ signed, gone, hand, empty, meaning, clause, answers }) => (empty === 'use' || signed || gone) && (meaning || !clause) && (answers === 'program' || !hand));
const at = (rule: Partial<Rule>) => rules.findIndex((one) => (Object.keys(firstRule) as (keyof Rule)[]).every((key) => one[key] === { ...firstRule, ...rule }[key]));
const ground = client();
const worth = everySituation.map((situation) => {
  const none = weekWith(ground, { rule: firstRule, visit: 'line' }, situation).net;
  return rules.map((rule) => weekWith(ground, { rule, visit: 'line' }, situation).net - none);
});
const begins: readonly (readonly [Piece, Opening])[] = [['replies', 'call'], ['none', 'paid'], ['address', 'call'], ['address', 'no'], ['every', 'paid'], ['every', 'no']];
interface Start { readonly client: Client; readonly plans: readonly { readonly rule: number; readonly visit: Visit; readonly hours: number }[]; readonly sent: readonly Readonly<Record<Visit, number>>[] }
const starts: readonly Start[] = begins.map(([piece, opening]) => {
  const one: Client = { ...clientOf(0, { opening }), piece };
  return {
    client: one, plans: rules.flatMap((rule, i) => (opening === 'no' && !rule.meaning ? [] : VISITS.map((visit) => ({ rule: i, visit, hours: planHours(one, { rule, visit }) })))),
    sent: everySituation.map((situation) => Object.fromEntries(VISITS.map((visit) => [visit, weekWith(one, { rule: firstRule, visit }, situation).net])) as Record<Visit, number>),
  };
});
const valueOf = ({ sent }: Start, s: number, { rule, visit }: { readonly rule: number; readonly visit: Visit }) => worth[s]![rule]! + sent[s]![visit];

/* Players. Each sees only what `visible` gives. */

type Seen = ReturnType<typeof visible>;
const LOOKS: readonly Step[] = [{ do: 'open', id: AGREEMENT }, { do: 'sit' }, { do: 'compare' }, ...COUNTS.map((what): Step => ({ do: 'count', what }))];
/** The situations that look exactly like what has been seen. */
const fitting = ({ papers: shown, luis, register, counts }: Seen) => everySituation.map((one, i) => ({ one, i })).filter(({ one }) => {
  const agreement = shown.find(({ id }) => id === AGREEMENT)!.open;
  return (!agreement || agreement.asOne === one.estate) && (!luis || (luis.grave === one.grave && luis.minutes < 600 === one.busy)) && (!register || register.late === one.late)
    && counts.every(({ what, count }) => count === null || Math.round(weekOf(one).reduce((sum, n, i) => sum + (messages[i]!.of === what ? n : 0), 0)) === count);
}).map(({ i }) => i);
/** The plan that is best on average, for somebody who knows only this. */
function choose(start: Start, seen: Seen, hours: number) {
  const possible = fitting(seen);
  let best = { value: -Infinity, plan: start.plans[0]! };
  for (const plan of start.plans) {
    if (plan.hours > hours) continue;
    let sum = 0;
    for (const s of possible) sum += valueOf(start, s, plan);
    if (sum > best.value + 1e-9) best = { value: sum, plan };
  }
  return best.plan;
}
function looking(start: Start, situation: Situation, looks: readonly Step[]) {
  const one = { ...start.client, situation };
  const work = play(one, looks);
  return choose(start, visible(one, work), hoursLeft(one, work));
}
/** Turns every switch until the paper promises most, after these looks. */
function dreaming(start: Start, situation: Situation, looks: readonly Step[]) {
  const one = { ...start.client, situation };
  const work = play(one, looks);
  const on = (plan: Plan) => estimateOf(one, { ...work, plan }).net;
  const base = on({ rule: firstRule, visit: 'piece' });
  const ruled = rules.map((rule) => on({ rule, visit: 'piece' }) - base);
  const sent = Object.fromEntries(VISITS.map((visit) => [visit, on({ rule: firstRule, visit })])) as Record<Visit, number>;
  return start.plans.filter(({ hours }) => hours <= hoursLeft(one, work) - (looks.length || one.opening !== 'paid' ? 0 : 2)).reduce((a, b) => (ruled[b.rule]! + sent[b.visit] > ruled[a.rule]! + sent[a.visit] + 1e-9 ? b : a));
}
const games = starts.flatMap((start) => everySituation.map((_, s) => ({ start, s })));
/** For somebody who knows everything and still pays for finding it out. */
const researchOf = ({ client: one }: Start) => one.room - hoursLeft({ ...one, room: one.room }, play(one, LOOKS)) - planHours(one, firstPlanOf(one));
const research = new Map(starts.map((start) => [start, researchOf(start)]));
const tops = games.map(({ start, s }) => start.plans.reduce((best, plan) => {
  if (plan.hours > start.client.room - research.get(start)!) return best;
  const net = valueOf(start, s, plan);
  return net > best.net + 0.05 || (Math.abs(net - best.net) <= 0.05 && plan.hours < best.plan.hours) ? { plan, net } : best;
}, { plan: start.plans[0]!, net: -Infinity }));
const cheap = (rule: Partial<Rule>, visit: Visit) => ({ client: { opening } }: Start) => ({ rule: at(opening === 'no' ? { ...rule, meaning: true } : rule), visit });
const all: Partial<Rule> = { date: true, signed: true, gone: true };
const players: Readonly<Record<string, (start: Start, s: number) => { readonly rule: number; readonly visit: Visit }>> = {
  evidence: (start, s) => looking(start, everySituation[s]!, LOOKS),
  'evidence, but opens no paper': (start, s) => looking(start, everySituation[s]!, LOOKS.slice(1)),
  'reads the agreement and nothing else': (start, s) => looking(start, everySituation[s]!, LOOKS.slice(0, 1)),
  'looks at nothing': (start, s) => looking(start, everySituation[s]!, []),
  'believes the paper': (start, s) => dreaming(start, everySituation[s]!, []),
  'changes nothing': cheap({}, 'piece'),
  'takes the newest paper that holds': cheap(all, 'phone'),
  'drops every other name': cheap({ home: 'name' }, 'phone'),
  'drops every other name and checks the rest': cheap({ ...all, home: 'name', empty: 'joan' }, 'running'),
  'counts the houses as one': cheap({ ...all, home: 'both', empty: 'joan' }, 'running'),
  'always asks the register': cheap({ ...all, home: 'name', empty: 'register' }, 'running'),
  'searches by meaning': cheap({ home: 'name', meaning: true, clause: true, date: true }, 'piece'),
  'leaves everything to Joan and Luis': cheap({ home: 'name', answers: 'file' }, 'line'),
};
const cache = new Map<string, readonly number[]>();
function endsOf(name: string) {
  if (!cache.has(name)) {
    // Somebody who looks at nothing decides alike wherever the beginning looks alike.
    const same = new Map<string, { readonly rule: number; readonly visit: Visit }>();
    const blind = ['looks at nothing', 'believes the paper'].includes(name);
    cache.set(name, games.map(({ start, s }) => {
      const key = blind ? `${starts.indexOf(start)} ${JSON.stringify(visible({ ...start.client, situation: everySituation[s]! }, startWork(start.client)))}` : '';
      const plan = (blind && same.get(key)) || players[name]!(start, s);
      same.set(key, plan);
      return valueOf(start, s, plan);
    }));
  }
  return cache.get(name)!;
}
const wins = (name: string) => endsOf(name).filter((net, i) => net > tops[i]!.net - 0.05).length / games.length;

/**
 * Somebody new, who knows no message from later and no other situation. They look at everything, read every paper that names
 * the home, and ask Joan only where the paper that would go first has an empty field.
 */
function reading(start: Start, s: number) {
  const one = { ...start.client, situation: everySituation[s]! };
  let work = play(one, [...papers.map(({ id }): Step => ({ do: 'open', id })), ...LOOKS]);
  const mine = new Map<string, ReturnType<typeof truthOf>>(known.map((message) => {
    const out: string[] = [];
    for (;;) {
      const { papers: shown } = visible(one, work);
      const asOne = shown.find(({ id }) => id === AGREEMENT)!.open!.asOne!;
      const first = shown.filter(({ id, house, flat, from, signed, gone, open }) => !out.includes(id) && message.topic in open!.says && from <= message.on && signed !== false && gone !== true
        && (house === message.house ? !flat || flat === message.flat : asOne && !flat))
        .sort((a, b) => Number(b.open!.hand) - Number(a.open!.hand) || b.from - a.from)[0];
      if (!first) return [message.id, { paper: null, payer: null }] as const;
      if (first.signed === null || first.gone === null) {
        const before = work.asked.find(({ paper }) => paper === first.id);
        if (!before) work = apply(one, work, { do: 'ask', id: message.id, paper: first.id });
        const said = visible(one, work).messages.flatMap(({ asked }) => asked).find(({ paper }) => paper === first.id);
        if (said?.holds === 'signed' || said?.holds === 'gone') { out.push(first.id); continue; }
      }
      return [message.id, { paper: first.id, payer: first.open!.says[message.topic]! }] as const;
    }
  }));
  const left = hoursLeft(one, work);
  const on = (plan: Plan) => weekWith(one, plan, everySituation[s], { truth: ({ id }) => mine.get(id)!, calm: false, only: known }).net;
  const base = on({ rule: firstRule, visit: 'line' });
  const ruled = rules.map((rule) => on({ rule, visit: 'line' }) - base);
  const best = start.plans.filter(({ hours }) => hours <= left).reduce((a, b) => (ruled[b.rule]! + start.sent[s]![b.visit] > ruled[a.rule]! + start.sent[s]![a.visit] + 1e-9 ? b : a));
  return { best, asked: work.asked.length };
}

describe('the beginnings', () => {
  it('meet every situation once', () => {
    expect(new Set(Array.from({ length: 256 }, (_, run) => JSON.stringify(situationOf(run)))).size).toBe(256);
    expect(situationOf(256)).toEqual(situationOf(0));
    expect(everySituation).toContainEqual(situationOf(-1));
  });
  it('have the same number of messages, and each kind is sometimes frequent', () => {
    for (const one of everySituation) { const week = weekOf(one); expect(week.reduce((a, b) => a + b, 0)).toBeCloseTo(ALL); expect(week.every((n) => n > 0)).toBe(true); }
    for (const what of COUNTS) { const i = messages.findIndex(({ of }) => of === what); expect(weekOf({ ...calm, [what]: true })[i]).toBeGreaterThan(weekOf(calm)[i]! * 5); }
  });
  it('start with the piece that was built at Northline, or say that it is an example', () => {
    const made = (cut: Cut, change: Partial<Order>, scope: Scope, run = 0) => {
      const brief = { ...exampleOf(run, northlineOf(run)), known: ['48217', '48225', '48431', '48436', '48453', '48460'] };
      const site = build(brief, [{ do: 'cut', cut }, { do: 'build', order: { ...firstOrder, examples: ['48431', '48436', '48453', '48460'], ...change } }, { do: 'tell', scope, show: ['green', 'document'], guess }]);
      return { brief, site, client: clientOf(run, { brief, site }) };
    };
    expect(clientOf(3)).toMatchObject({ piece: 'address', example: true });
    expect(made('replies', { reply: 'person', examples: ['48217'] }, 'promised').client).toMatchObject({ piece: 'replies', example: false, doubles: false });
    const booked = made('narrow', { books: true, booking: 'person', clash: 'show', approval: 'none' }, 'simple');
    expect(booked.client, 'without the two proofs Denise compares everything').toMatchObject({ piece: 'every', example: false });
    expect(clientOf(0, { brief: booked.brief, site: { ...booked.site, phase: 'work' } }).example).toBe(true);
    expect(made('narrow', { books: true, booking: 'again', clash: 'show' }, 'simple').client.doubles).toBe(true);
  });
});

describe('what Northline leaves behind', () => {
  const pilot = pilotOf(0);
  const told: PilotStep = { do: 'tell', scale: 'keep', guess };
  const day: readonly PilotStep[] = [{ do: 'day', scale: 'keep' }, { do: 'watch' }, { do: 'watch' }, { do: 'watch' }];
  const after = (steps: readonly PilotStep[], opening: Opening = 'paid', run = 0) => { const own = run ? pilotOf(run) : pilot; return clientOf(0, { opening, pilot: own, work: playPilot(own, steps) }); };
  it('is two things that Mark says, and nothing without a pilot', () => {
    expect(clientOf(0).word).toBe(null);
    expect(after([]).word, 'a pilot that is not finished').toBe(null);
    expect(after([told]).word!.alone).toBe(false);
    const alone = Array.from({ length: 40 }, (_, run) => { const own = pilotOf(run); return clientOf(run, { pilot: own, work: playPilot(own, [{ do: 'follow', id: '49118' }, { do: 'count', what: 'fixes' }, { do: 'change', what: 'owner' }, { do: 'change', what: 'out' }, ...day, told]) }).word!.alone; });
    expect(new Set(alone), 'watching is not enough: somebody has to solve it').toEqual(new Set([true, false]));
    expect(after([{ do: 'day', scale: 'keep' }, { do: 'watch' }, { do: 'help' }, { do: 'watch' }, told]).word!.alone).toBe(false);
  });
  it('shortens the way to Peter when both are good, and opens no paper', () => {
    const cost = (word: Client['word'], opening: Opening) => { const one = client({ word, opening }); return hoursLeft(one, startWork(one)) - hoursLeft(one, play(one, [{ do: 'compare' }])); };
    expect([cost(null, 'paid'), cost({ saves: true, alone: false }, 'paid'), cost({ saves: true, alone: true }, 'paid'), cost(null, 'call')]).toEqual([2, 2, 1, 3]);
    expect(visible(client({ word: { saves: true, alone: true } }), startWork(client())).papers.every(({ open }) => !open)).toBe(true);
  });
  it('is a bigger offer after a pilot with more work left open, and always one', () => {
    const offers = Array.from({ length: 40 }, (_, run) => after([{ do: 'follow', id: cases[0]!.id }, { ...told, scale: 'widen' }], 'call', run).offer);
    for (const one of offers) { expect(one).toBeGreaterThanOrEqual(3); expect(one).toBeLessThanOrEqual(7); }
    expect(Math.max(...offers)).toBeGreaterThan(Math.min(...offers) + 1);
    expect(clientOf(0).offer).toBe(3);
  });
  it('costs hours here, is answered once, and is counted apart', () => {
    const one = client();
    const work = play(one, [{ do: 'support', what: 'take' }]);
    expect(hoursLeft(one, work)).toBe(one.room - supports.take.hours);
    expect(refusalOf(one, work, { do: 'support', what: 'refuse' })).toBe('known');
    const end = endOf(one, play(one, [{ do: 'support', what: 'take' }, { do: 'tell', show: refusedBy(one, work)[0] ?? null, guess }]))!;
    expect(end.support).toBe(one.offer);
    expect(end.net).toBe(weekWith(one, firstPlanOf(one)).net);
  });
});

describe('the paper that decides', () => {
  const truth = (change: Partial<Situation>, id: string) => truthOf({ ...calm, ...change }, messageOf(id)!);
  it('is sometimes the one of the neighbours', () => {
    expect(truth({}, 'rosa')).toEqual({ paper: 'L-14', payer: 'look' });
    expect(truth({ estate: true }, 'rosa')).toEqual({ paper: 'A-31', payer: 'landlord' });
  });
  it('is never unsigned, withdrawn or from after the damage, and what was agreed by hand goes first', () => {
    for (const situation of everySituation) for (const one of messages) {
      const { paper } = truthOf(situation, one);
      if (!paper) continue;
      const found = papers.find(({ id }) => id === paper)!;
      expect(found.signed && !found.gone && found.from <= one.on).toBe(true);
    }
    expect(truth({}, 'rosa-tap').paper).toBe('L-14');
    expect(truth({}, 'lena').paper).toBe('H-30');
    expect(truth({ estate: true }, 'dana-window').paper).toBe('H-12');
  });
  it('does not exist for somebody, whatever the situation', () => {
    for (const situation of everySituation) expect(truthOf(situation, messageOf('dana')!).paper).toBe(null);
  });
  it('is not the newest one found, for most messages', () => {
    const newest = known.filter((one) => verdictOf(answerOf(calm, firstRule, one), truthOf(calm, one)) === 'right');
    expect(newest.length).toBeLessThan(known.length / 2);
  });
});

describe('an answer', () => {
  it('that is right from the wrong paper is luck and saves nothing', () => {
    expect(verdictOf({ payer: 'landlord', paper: 'A-47' }, { payer: 'landlord', paper: 'A-31' })).toBe('luck');
    const lucky = rules.flatMap((rule) => everySituation.slice(0, 32).flatMap((situation) => known.filter((one) => verdictOf(answerOf(situation, rule, one), truthOf(situation, one)) === 'luck')));
    expect(lucky.length).toBeGreaterThan(0);
    const only = { truth: (one: (typeof messages)[number]) => truthOf(calm, one), calm: false, only: [messageOf('ed')!] };
    const week = weekWith(client(), { rule: firstRule, visit: 'line' }, calm, { ...only, truth: () => ({ paper: 'L-14', payer: 'landlord' }) });
    expect(week.verdicts.luck).toBeGreaterThan(0);
    expect(week.saved).toBe(0);
    expect(week.joan).toBeCloseTo((week.verdicts.luck * 10) / 60);
  });
  it('gets worse with more papers, somewhere, and a read of the clause repairs it', () => {
    const rule = { ...firstRule, home: 'name' as const };
    const answer = (more: Partial<Rule>) => verdictOf(answerOf(calm, { ...rule, ...more }, messageOf('rosa')!), truthOf(calm, messageOf('rosa')!));
    expect([answer({}), answer({ meaning: true }), answer({ meaning: true, clause: true })]).toEqual(['right', 'wrong', 'right']);
  });
  it('is found by meaning where the words fail, but not for every word', () => {
    const find = (id: string, meaning: boolean) => answerOf(calm, { ...firstRule, home: 'name', gone: true, empty: 'register', meaning, clause: true }, messageOf(id)!).payer;
    expect([find('omar', false), find('omar', true)]).toEqual([null, 'landlord']);
    expect(find('omar-draught', true)).toBe(null);
  });
  it('has three outcomes for every test, and an empty field is not a no', () => {
    const seen = new Set(rules.flatMap((rule) => known.flatMap((one) => answerOf(calm, rule, one).found.map(({ fits }) => fits))));
    expect(seen).toEqual(new Set(['yes', 'no', 'unknown']));
    const heat = (empty: Rule['empty'], late = false) => answerOf({ ...calm, late }, { ...firstRule, home: 'name', signed: true, empty }, messageOf('ines')!);
    expect(heat('use').paper).toBe('A-40');
    expect(heat('joan')).toMatchObject({ payer: null, why: 'empty' });
    expect(heat('register').paper).toBe('L-22');
    expect(heat('register', true).paper, 'a register that is behind').toBe('A-40');
  });
  it('is never a mistake when Joan gives it herself', () => {
    for (const situation of everySituation) for (const home of HOMES) expect(weekWith(ground, { rule: { ...firstRule, home, answers: 'file' }, visit: 'line' }, situation).verdicts).toMatchObject({ right: 0, luck: 0, wrong: 0 });
  });
});

describe('a visit', () => {
  const lost = (visit: Visit, change: Partial<Situation> = {}, more: Partial<Client> = {}) => { const { lost: hours, late, unheard } = weekWith({ ...client(more), situation: { ...calm, ...change } }, { rule: firstRule, visit }); return { ...hours, late, unheard, waited: hours.late }; };
  it('never waits for an answer about who pays', () => {
    for (const visit of VISITS) { const some = rules.map((rule) => { const { lost: { wrong: _, ...hours } } = weekWith(client(), { rule, visit }); return JSON.stringify(hours); }); expect(new Set(some).size).toBe(1); }
  });
  it('is sent by the piece for nothing, because no address ever changes here', () => {
    expect(lost('piece', {}, { piece: 'address' }).trips).toBeGreaterThan(10);
    expect(lost('piece', {}, { piece: 'none' })).toEqual(lost('piece', {}, { piece: 'address' }));
    expect(lost('piece', { grave: true }, { piece: 'address' }).trips).toBeLessThan(lost('piece', {}, { piece: 'address' }).trips);
    expect(lost('piece', { grave: true }, { piece: 'every' }).waits).toBeGreaterThan(lost('piece', {}, { piece: 'every' }).waits);
  });
  it('is booked twice only by a piece that has no memory, until somebody repairs it', () => {
    expect(lost('piece', {}, { doubles: true }).twice).toBeGreaterThan(0);
    expect(lost('phone', {}, { doubles: true }).twice).toBe(0);
    expect(planHours(client({ doubles: true }), { rule: firstRule, visit: 'phone' })).toBe(planHours(client(), { rule: firstRule, visit: 'phone' }) + 1);
  });
  it('waits when Luis has no time', () => {
    for (const visit of ['phone', 'line'] as const) { expect(lost(visit, { grave: true }).late).toBeCloseTo(0); expect(lost(visit, { grave: true, busy: true }).late).toBeGreaterThan(10); expect(lost(visit, { busy: true }).unheard).toBeGreaterThan(0); }
  });
});

describe('the work', () => {
  const open = (id: string): Step => ({ do: 'open', id });
  const ask = (id: string, paper: string | null): Step => ({ do: 'ask', id, paper });
  const plan = (rule: Partial<Rule>, visit: Visit = 'piece'): Step => ({ do: 'plan', plan: { rule: { ...firstRule, ...rule }, visit } });
  const no = (one: Client, steps: readonly Step[], step: Step) => { const work = play(one, steps); expect(apply(one, work, step)).toBe(work); return refusalOf(one, work, step); };
  it('refuses for free what is not possible', () => {
    const one = client();
    expect(no(one, [], open('X'))).toBe('choice');
    expect(no(one, [open('A-31')], open('A-31'))).toBe('known');
    expect(no(one, [], ask('rosa', 'A-31')), 'a paper that nobody has read').toBe('needs');
    expect(no(one, [], ask('rosa', null))).toBe('needs');
    expect(no(one, [open('A-31')], ask('ed-pipe', 'A-31')), 'a message from later').toBe('choice');
    expect(no(one, [open('A-31'), ask('rosa', 'A-31')], ask('rosa', 'A-31'))).toBe('known');
    expect(no(one, [open('L-14'), open('A-31'), ask('rosa', 'L-14')], ask('rosa', 'A-31')), 'she has already said it').toBe('known');
    expect(no(one, [], { do: 'sit' }), 'after a call').toBe('known');
    expect(no(client({ opening: 'no' }), [], { do: 'count', what: 'vague' })).toBe('known');
    expect(no(one, [], { do: 'tell', show: null, guess: { value: 1, sure: 50 } })).toBe('choice');
    expect(no(one, [plan({ home: 'both', date: true, signed: true, gone: true, hand: true, empty: 'register' })], plan({ home: 'both', date: true, signed: true, gone: true, hand: true, empty: 'register', meaning: true, clause: true }))).toBe('hours');
  });
  it('gives the hours of an idea back, but not of the link to the register', () => {
    const one = client();
    expect(hoursLeft(one, play(one, [plan({ hand: true, date: true }), plan({})]))).toBe(one.room);
    expect(hoursLeft(one, play(one, [plan({ signed: true, empty: 'register' }), plan({})]))).toBe(one.room - 4);
    expect(hoursLeft(one, play(one, [plan({ signed: true, empty: 'register' }), plan({}), plan({ signed: true, empty: 'register' })]))).toBe(one.room - 6);
  });
  it('lets Joan say what is wrong with one paper, and never which one decides', () => {
    const says = (id: string, paper: string | null, change: Partial<Situation> = {}) => joanOn({ ...calm, ...change }, messageOf(id)!, paper);
    expect([says('rosa', 'A-31'), says('rosa', 'A-31', { estate: true }), says('rosa', 'P-01'), says('rosa-tap', 'A-47'), says('ines', 'A-40'), says('tom', 'A-36'), says('lena', 'A-47'), says('dana', null), says('rosa', null)])
      .toEqual(['home', 'decides', 'silent', 'date', 'signed', 'gone', 'first', 'decides', 'first']);
  });
  it('cannot take out what the other supplier has built', () => {
    const one = client({ opening: 'no' });
    expect(startWork(one).plan.rule.meaning).toBe(true);
    expect(no(one, [], plan({ home: 'name' }))).toBe('choice');
    expect(planHours(one, { rule: { ...firstRule, meaning: true }, visit: 'piece' })).toBe(0);
  });
  it('is a report for a paid analysis, and can still always end', () => {
    const paid = client({ opening: 'paid' });
    expect(no(paid, [], { do: 'tell', show: 'omar', guess })).toBe('report');
    const spent = papers.flatMap(({ id }) => [open(id), ...known.map((one) => ask(one.id, id))]);
    const work = play(paid, spent);
    expect(hoursLeft(paid, work)).toBe(2);
    expect(refusalOf(paid, work, { do: 'sit' })).toBe('report');
    const done = play(paid, [...spent, { do: 'count', what: 'old' }, { do: 'count', what: 'single' }, { do: 'tell', show: 'omar', guess }]);
    expect(endOf(paid, done)).not.toBe(null);
  });
  it('never has the hours for everything, in any opening', () => {
    const full: Plan = { rule: { home: 'both', date: true, signed: true, gone: true, hand: true, empty: 'register', meaning: true, clause: true, answers: 'program' }, visit: 'phone' };
    for (const { client: one } of starts) expect(planHours(one, full)).toBeGreaterThan(one.room);
  });
  it('shows Karen only an answer that the program really refuses', () => {
    const one = client();
    const show = (id: string) => endOf(one, play(one, [plan({ home: 'name' }), { do: 'tell', show: id, guess }]))?.shown;
    expect(show('rosa')).toBe(undefined);
    const steps = [plan({ home: 'name', signed: true, empty: 'joan' })];
    const refused = refusedBy(one, play(one, steps));
    expect(refused).toContain('dana');
    expect(endOf(one, play(one, [...steps, { do: 'tell', show: 'dana', guess }]))!.shown).toBe('owner');
    expect(endOf(one, play(one, [...steps, { do: 'tell', show: 'omar', guess }]))!.shown).toBe('missed');
    expect(endOf(one, play(one, [plan({ home: 'name', answers: 'file' }), { do: 'tell', show: 'dana', guess }]))!.shown).toBe('file');
  });
});

describe('what can be seen', () => {
  const look = (situation: Situation, steps: readonly Step[], opening: Opening = 'paid') => { const one: Client = { ...clientOf(0, { opening }), situation, room: 200 }; return JSON.stringify(visible(one, play(one, steps))); };
  const same = (steps: readonly Step[], opening?: Opening) => new Set(everySituation.map((one) => look(one, steps, opening))).size;
  const ruled = (rule: Partial<Rule>): Step => ({ do: 'plan', plan: { rule: { ...firstRule, ...rule }, visit: 'phone' } });
  it('is the same in every situation until somebody looks, whatever the plan', () => {
    for (const steps of [[], [ruled({})], [ruled({ home: 'both', signed: true, gone: true, empty: 'joan', meaning: true })], papers.filter(({ id }) => id !== AGREEMENT).map(({ id }): Step => ({ do: 'open', id }))]) expect(same(steps)).toBe(1);
  });
  it('gives after the opening only what that opening brings', () => {
    expect(same([], 'call')).toBe(4);
    expect(same([], 'no')).toBe(2);
  });
  it('shows with one look only what belongs to it, and with all of them everything', () => {
    const shows: readonly (readonly [Step, readonly (keyof Situation)[]])[] = [[{ do: 'open', id: AGREEMENT }, ['estate']], [{ do: 'sit' }, ['grave', 'busy']], [{ do: 'compare' }, ['late']]];
    for (const [step, facts] of shows) for (const one of FACTS) expect(look({ ...calm, [one]: true }, [step]) !== look(calm, [step]), `${step.do} ${one}`).toBe(facts.includes(one));
    for (const what of COUNTS) expect(look({ ...calm, [what]: true }, [{ do: 'count', what }])).not.toBe(look(calm, [{ do: 'count', what }]));
    for (const one of ['estate', 'late', 'grave', 'busy'] as const) for (const what of COUNTS) expect(look({ ...calm, [one]: true }, [{ do: 'count', what }])).toBe(look(calm, [{ do: 'count', what }]));
    expect(same(LOOKS)).toBe(256);
  });
  it('says whether the register is behind only after somebody compared it, whatever the rule', () => {
    const register = rules.filter(({ empty }) => empty === 'register');
    expect(register.length).toBeGreaterThan(100);
    for (const rule of register) {
      const steps = [ruled(rule)];
      expect(look({ ...calm, late: true }, steps, 'no')).toBe(look(calm, steps, 'no'));
    }
    expect(look({ ...calm, late: true }, [ruled({ home: 'name', signed: true, empty: 'register', meaning: true }), { do: 'compare' }], 'no')).toContain('"late":true');
  });
  it('gives nothing away through any rule', () => {
    const all: Situation = { estate: true, late: true, single: true, old: true, drafts: true, vague: true, grave: true, busy: true };
    for (const rule of rules) expect(look(all, [ruled(rule)])).toBe(look(calm, [ruled(rule)]));
  });
  it('says with one count nothing about the others', () => {
    for (const what of COUNTS) for (const other of COUNTS) if (what !== other) expect(look({ ...calm, [other]: true }, [{ do: 'count', what }]), `${what} ${other}`).toBe(look(calm, [{ do: 'count', what }]));
  });
  it('says nothing about who would be right, nor about the messages from later', () => {
    const text = look(calm, []);
    for (const { id } of messages.filter(({ later }) => later)) expect(text).not.toContain(`"${id}"`);
    expect(visible(client(), startWork(client())).papers.every(({ open }) => open === null)).toBe(true);
    expect(visible(client(), startWork(client())).papers.find(({ id }) => id === 'A-40')!.signed).toBe(null);
  });
});

describe('the estimate', () => {
  it('names what it takes for granted, and stops when somebody has looked', () => {
    const one = client({ opening: 'paid', room: 200 });
    expect(assumedIn(one, startWork(one))).toEqual([...COUNTS, 'answers', 'luis', 'later']);
    expect(assumedIn(one, play(one, LOOKS))).toEqual(['answers', 'later']);
    expect(assumedIn(one, play(one, [{ do: 'plan', plan: { rule: { ...firstRule, signed: true, empty: 'register' }, visit: 'line' } }]))).toContain('register');
  });
  it('promises too much for a plan that nobody has checked', () => {
    for (const situation of everySituation) { const one = client({ situation }); expect(estimateOf(one, startWork(one)).net).toBeGreaterThan(weekWith(one, firstPlanOf(one)).net + 20); }
  });
  it('is right for the known messages once Joan has seen them all, with any rule', () => {
    everySituation.forEach((situation, s) => {
      const one = client({ situation, room: 200 });
      const steps: readonly Step[] = [...papers.map(({ id }): Step => ({ do: 'open', id })), ...LOOKS, ...known.map(({ id }): Step => ({ do: 'ask', id, paper: truthOf(situation, messageOf(id)!).paper }))];
      const work: Work = play(one, steps);
      for (let i = s % 13; i < rules.length; i += 53) {
        const plan: Plan = { rule: rules[i]!, visit: VISITS[(s + i) % 4]! };
        const now = apply(one, work, { do: 'plan', plan });
        expect(assumedIn(one, now)).toEqual(['later']);
        const real = weekWith(one, plan, situation, { truth: (message) => truthOf(situation, message), calm: false, only: known });
        expect(estimateOf(one, now)).toEqual(real);
      }
    });
  });
  it('does not count on a paper that Joan has refused, neither for an answer nor for a file', () => {
    const one = client({ opening: 'paid' });
    for (const answers of ['program', 'file'] as const) {
      const steps: readonly Step[] = [{ do: 'plan', plan: { rule: { ...firstRule, answers }, visit: 'piece' } }, { do: 'open', id: 'P-01' }, ...['A-31', 'A-47', 'A-36'].map((id): Step => ({ do: 'open', id }))];
      const before = play(one, steps);
      const after = play(one, [...steps, { do: 'ask', id: 'rosa', paper: 'A-31' }]);
      expect(estimateOf(one, after).net, answers).toBeLessThanOrEqual(estimateOf(one, before).net);
    }
    expect(assumedIn(one, play(one, [{ do: 'plan', plan: { rule: { ...firstRule, answers: 'file' }, visit: 'piece' } }]))).toContain('answers');
  });
});

describe('the plans', () => {
  const some = (is: (rule: Rule, visit: Visit) => boolean) => tops.filter(({ plan: { rule, visit } }) => is(rules[rule]!, visit)).length / tops.length;
  it('have many different winners, and always one that saves something', () => {
    expect(new Set(tops.map(({ plan: { rule, visit } }) => `${rule} ${visit}`)).size).toBeGreaterThan(50);
    for (const { net } of tops) expect(net).toBeGreaterThan(0);
  });
  it('use every idea somewhere, and none in nearly all', () => {
    const ideas: Readonly<Record<string, (rule: Rule, visit: Visit) => boolean>> = {
      name: ({ home }) => home === 'name', both: ({ home }) => home === 'both', date: ({ date }) => date, signed: ({ signed }) => signed, gone: ({ gone }) => gone, hand: ({ hand }) => hand,
      use: ({ empty }) => empty === 'use', joan: ({ empty }) => empty === 'joan', register: ({ empty }) => empty === 'register', meaning: ({ meaning }) => meaning, clause: ({ clause }) => clause, file: ({ answers }) => answers === 'file',
      ...Object.fromEntries(VISITS.map((visit) => [visit, (_: Rule, used: Visit) => used === visit])),
    };
    for (const [name, is] of Object.entries(ideas)) { expect(some(is), name).toBeGreaterThan(0.01); expect(some(is), name).toBeLessThan(0.86); }
  });
  it('change with what was built at Northline, and not only by its hours', () => {
    const differ = (a: number, b: number) => {
      expect(starts[a]!.client.opening).toBe(starts[b]!.client.opening);
      return everySituation.filter((_, s) => valueOf(starts[a]!, s, tops[b * 256 + s]!.plan) < tops[a * 256 + s]!.net - 0.5 || planHours(starts[a]!.client, { rule: rules[tops[b * 256 + s]!.plan.rule]!, visit: tops[b * 256 + s]!.plan.visit }) > starts[a]!.client.room - research.get(starts[a]!)!).length / 256;
    };
    expect(differ(0, 2)).toBeGreaterThan(0.2);
    expect(differ(1, 4)).toBeGreaterThan(0.2);
  });
  it('take the piece from Northline sometimes as it is, sometimes repaired, sometimes not at all', () => {
    for (const piece of PIECES) {
      const mine = tops.filter((_, i) => games[i]!.start.client.piece === piece).map(({ plan }) => plan.visit);
      for (const is of [['piece'], ['running', 'phone'], ['line']] as Visit[][]) expect(mine.some((one) => is.includes(one)), `${piece} ${is.join()}`).toBe(true);
    }
  });
  it('are worth more than the support contract sometimes, and sometimes less', () => {
    const chosen = new Set<string>();
    const start = starts[2]!;
    everySituation.forEach((_, s) => {
      const best = (room: number) => start.plans.reduce((top, plan) => (plan.hours <= room ? Math.max(top, valueOf(start, s, plan)) : top), -Infinity);
      const all = SUPPORTS.map((what) => best(start.client.room - research.get(start)! - supports[what].hours) + 5 * supports[what].part);
      chosen.add(SUPPORTS[all.indexOf(Math.max(...all))]!);
    });
    expect(chosen).toEqual(new Set(SUPPORTS));
  });
  it('depend on every fact', () => {
    for (const fact of FACTS) {
      const changed = games.filter(({ start, s }, i) => { const other = everySituation.findIndex((one) => FACTS.every((key) => one[key] === (key === fact ? !everySituation[s]![key] : everySituation[s]![key]))); return valueOf(start, other, tops[i]!.plan) < tops[games.findIndex((game) => game.start === start && game.s === other)]!.net - 0.5; });
      expect(changed.length / games.length, fact).toBeGreaterThan(0.1);
    }
  });
});

describe('the players', () => {
  it('do best when they look first', () => {
    const best = mean(endsOf('evidence'));
    for (const name of Object.keys(players)) if (name !== 'evidence') expect(mean(endsOf(name)), name).toBeLessThan(best - 2);
    expect(mean(tops.map(({ net }, i) => net - endsOf('evidence')[i]!))).toBeLessThan(2);
  });
  it('lose without opening a paper, also when they count everything', () => {
    expect(mean(endsOf('evidence, but opens no paper'))).toBeLessThan(mean(endsOf('evidence')) - 5);
  });
  it('come close to the best when they are new, but read the papers and ask Joan about the empty fields', () => {
    const some = games.map((game, i) => ({ ...game, i })).filter(({ i }) => i % 23 === 0);
    const read = some.map(({ start, s, i }) => { const { best, asked } = reading(start, s); return { asked, net: valueOf(start, s, best), top: tops[i]!.net }; });
    const counted = some.map(({ start, s }) => valueOf(start, s, dreaming(start, everySituation[s]!, LOOKS)));
    expect(mean(read.map(({ asked }) => asked))).toBeGreaterThan(1);
    expect(mean(read.map(({ net, top }) => top - net))).toBeLessThan(6);
    expect(mean(counted), 'the same counts, but nobody reads or asks').toBeLessThan(mean(read.map(({ net }) => net)) - 20);
  });
  it('lose when they turn switches and believe the paper', () => {
    expect(mean(endsOf('believes the paper'))).toBeLessThan(0);
  });
  it('win with no habit in more than a tenth of the beginnings', () => {
    for (const name of Object.keys(players)) if (!name.startsWith('evidence') && !name.startsWith('reads')) expect(wins(name), name).toBeLessThan(0.1);
  });
});
