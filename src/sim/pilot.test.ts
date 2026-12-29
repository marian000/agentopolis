import { describe, expect, it } from 'vitest';
import { exampleOf, firstOrder, play as build, promisedOf, type Cut, type Order, type Scope, type Step as BuildStep } from './construction';
import { northlineOf } from './northline';
import {
  apply, assumedIn, averageOf, cases, CHANGES, changeHours, COUNTS, dayOf, endOf, estimateOf, everySituation, KEPT, MINUTES, paidFor, pilotOf, play, refusalOf, SCALES, sideBySide, situationOf, SLOWER, startWork, SUPPORT,
  TROUBLES, visible, weeksOf, weekWith, whoDeals, type Change, type Count, type Pilot, type Scale, type Situation, type Step, type Way, type Work,
} from './pilot';

const guess = { value: 30, sure: 70 };
const subsets = <T>(all: readonly T[]) => all.reduce<T[][]>((some, one) => [...some, ...some.map((s) => [...s, one])], [[]]);
const mean = (all: readonly number[]) => all.reduce((sum, one) => sum + one, 0) / all.length;

/* Pilots that follow a real construction. */

const site = (run: number, cut: Cut, change: Partial<Order>, scope: Scope, examples: readonly string[] = ['48225', '48217']) => {
  const brief = { ...exampleOf(run, northlineOf(run)), known: ['48217', '48225', '48431', '48436', '48453', '48460'] };
  const order: Order = { ...firstOrder, ...change, examples };
  const steps: readonly BuildStep[] = [{ do: 'cut', cut }, { do: 'build', order }, { do: 'tell', scope, show: ['green', 'document'], guess }];
  return { brief, site: build(brief, steps) };
};
const after = (run: number, ...rest: [Cut, Partial<Order>, Scope, (readonly string[])?]) => { const { brief, site: done } = site(run, ...rest); return pilotOf(run, brief, done); };
const taught = ['48431', '48436', '48453', '48460'];
const starts: Readonly<Record<string, Pilot>> = {
  'somebody else’s pilot': pilotOf(0),
  'somebody else’s pilot, many changes': pilotOf(1),
  'only replies': after(1, 'replies', { reply: 'person' }, 'promised', ['48217']),
  'only drafts': after(0, 'drafts', { clash: 'redo' }, 'promised', taught),
  'simple bookings, all compared': after(0, 'narrow', { books: true, booking: 'person', clash: 'show' }, 'simple', taught),
  'the first version books everything': after(1, 'drafts', { books: true }, 'all', ['48225']),
  'replies sent twice': after(0, 'replies', {}, 'promised', ['48217']),
};
const names = Object.keys(starts);

/* Every way of working, in every situation. */

const ways: readonly Way[] = subsets(CHANGES).flatMap((changes) => SCALES.filter((scale) => scale !== 'stop' || !changes.length).map((scale) => ({ changes, scale })));
const hoursOf = (pilot: Pilot, { changes }: Way) => changes.reduce((sum, one) => sum + changeHours(pilot, one), 0);
const tables = new Map<string, readonly (readonly number[])[]>();
/** What every way is worth in every situation, for one construction. */
function tableOf(name: string) {
  if (!tables.has(name)) tables.set(name, everySituation.map((situation) => ways.map((way) => averageOf(weeksOf({ ...starts[name]!, situation }, way)))));
  return tables.get(name)!;
}

/* Players. Each sees only what `visible` gives. */

type Seen = ReturnType<typeof visible>;
interface Game { readonly name: string; readonly pilot: Pilot; readonly seen: () => Seen; readonly act: (step: Step) => boolean; readonly work: () => Work }
/** The situations that look exactly like what has been seen. */
const fits = ({ fixes, calls, evening, twice, changes, asks, lead }: Seen, pilot: Pilot) => {
  const board = changes.find(({ what }) => what === 'board')!.hours;
  return everySituation.map((one, at) => ({ one, at })).filter(({ one }) => {
    const other: Pilot = { ...pilot, situation: one };
    const now = weekWith(other, { changes: [], scale: 'keep' });
    return changeHours(other, 'board') === board && (!fixes || (Math.round(now.stale) === fixes.stale && Math.round(now.rare) === fixes.rare)) && (!calls || Math.round(now.calls) === calls.count)
      && (!evening || one.slow === evening.slow > evening.all / 2) && (!twice || one.catches === twice.found > 0) && (asks === null || Math.round(now.asks) === asks) && (lead === null || one.lead === lead);
  }).map(({ at }) => at);
};
/** The way that is best on average, for somebody who knows only this. What exists already stays. */
function choose({ name, pilot, seen, work }: Game, spare = 0): Way {
  const { hours, changes } = work();
  const possible = fits(seen(), pilot);
  const table = tableOf(name);
  let best = { value: -Infinity, at: 0 };
  ways.forEach((way, at) => {
    if (way.scale !== 'stop' && !changes.every((one) => way.changes.includes(one))) return;
    if (way.changes.includes('owner') && !work().counts.length) return;
    if (way.scale !== 'stop' && hoursOf(pilot, way) - hoursOf(pilot, { changes, scale: 'keep' }) > hours - spare) return;
    const value = mean(possible.map((one) => table[one]![at]!));
    if (value > best.value + 1e-9) best = { value, at };
  });
  return ways[best.at]!;
}
const buy = ({ act, work }: Game, { changes }: Way) => { for (const what of changes) if (!work().changes.includes(what)) act({ do: 'change', what }); };
const look = ({ act }: Game, whats: readonly Count[] = COUNTS) => {
  const first: Readonly<Record<Count, string>> = { fixes: '49118', calls: '49135', evening: '49150', twice: '49142' };
  for (const what of whats) { act({ do: 'follow', id: first[what] }); if (what === 'evening') act({ do: 'both' }); act({ do: 'count', what }); }
};
const tell = (game: Game, way: Way) => { buy(game, way); game.act({ do: 'tell', scale: way.scale, guess }); };
const watchDay = ({ act }: Game, scale: Scale) => { if (act({ do: 'day', scale: scale === 'stop' ? 'keep' : scale })) for (let i = 0; i < 3; i += 1) act({ do: 'watch' }); };
type Player = (game: Game) => void;
const habit = (changes: readonly Change[], scale: Scale): Player => (game) => { if (changes.includes('owner')) look(game, ['fixes']); tell(game, { changes, scale }); };
const players: Readonly<Record<string, Player>> = {
  evidence: (game) => { look(game); watchDay(game, 'keep'); tell(game, choose(game)); },
  'counts, but never leaves them alone': (game) => { look(game); tell(game, choose(game)); },
  'counts, and tries what was chosen': (game) => {
    look(game);
    const way = choose(game, 2);
    if (way.scale !== 'stop') { buy(game, way); watchDay(game, way.scale); }
    tell(game, choose(game));
  },
  'looks only at corrections': (game) => { look(game, ['fixes']); tell(game, choose(game)); },
  'knows the game, looks at nothing': (game) => tell(game, choose(game)),
  'changes nothing': habit([], 'keep'),
  'does what Mark asks': habit([], 'widen'),
  'gives Denise’s work to Gail': habit(['owner'], 'keep'),
  'gives it to Gail and widens': habit(['owner'], 'widen'),
  'always stops': habit([], 'stop'),
  'builds the board and widens': habit(['board', 'out'], 'widen'),
  'builds the board': habit(['board', 'out'], 'keep'),
  'cheap changes only': habit(['once', 'out', 'owner'], 'keep'),
  'lists and notes': habit(['list', 'notes', 'out'], 'keep'),
  'half of the depots': habit(['out'], 'narrow'),
};
const games = names.flatMap((name) => everySituation.map((situation, at) => ({ name, at, pilot: { ...starts[name]!, situation } })));
function playAs(player: Player, { name, pilot }: (typeof games)[number]) {
  let work = startWork(pilot);
  player({ name, pilot, work: () => work, seen: () => visible(0, pilot, work), act: (step) => { if (refusalOf(pilot, work, step)) return false; work = apply(pilot, work, step); return true; } });
  return { work, net: endOf(pilot, work)?.net ?? NaN };
}
/** The best way for somebody who knows everything and still pays for it: four counts and what comes before them. */
const LOOKED = 9;
const tops = games.map(({ name, at, pilot }) => ways.reduce((best, way, i) => {
  const net = tableOf(name)[at]![i]!;
  return hoursOf(pilot, way) <= pilot.room - LOOKED && net > best.net + 0.05 ? { way, net } : best;
}, { way: ways[0]!, net: -Infinity }));
const ends = Object.fromEntries(Object.entries(players).map(([name, player]) => [name, games.map((game) => playAs(player, game))]));
const average = (name: string) => mean(ends[name]!.map(({ net }) => net));
const wins = (name: string) => ends[name]!.filter(({ net }, i) => net > tops[i]!.net - 0.05).length / games.length;

const nothing: Way = { changes: [], scale: 'keep' };
const calm: Situation = { stale: false, rare: false, slow: false, ring: false, catches: false, asks: false, lead: true, alan: true };
const pilotIn = (change: Partial<Situation>, name = names[0]!): Pilot => ({ ...starts[name]!, situation: { ...calm, ...change } });
const follow = (id: string): Step => ({ do: 'follow', id });
const change = (what: Change): Step => ({ do: 'change', what });
const everyLook: readonly Step[] = [...cases.map(({ id }) => follow(id)), { do: 'both' }];
const everyCount: readonly Step[] = COUNTS.map((what) => ({ do: 'count', what }));
const quietDay = (scale: Scale): readonly Step[] => [{ do: 'day', scale }, { do: 'watch' }, { do: 'watch' }, { do: 'watch' }];

describe('the pilots', () => {
  it('meet every situation once', () => {
    expect(new Set(Array.from({ length: 256 }, (_, run) => JSON.stringify(situationOf(run)))).size).toBe(256);
    expect(situationOf(256)).toEqual(situationOf(0));
    expect(everySituation).toContainEqual(situationOf(-1));
  });
  it('follow the construction, and say so when they are an example', () => {
    for (const name of names) expect(starts[name]!.example, name).toBe(name.startsWith('somebody'));
    for (const name of names) { expect(starts[name]!.room).toBeGreaterThanOrEqual(SUPPORT); expect(starts[name]!.room).toBeLessThanOrEqual(SUPPORT + KEPT); }
    const { brief, site: done } = site(1, 'replies', { reply: 'person' }, 'promised', ['48217']);
    expect(pilotOf(1, brief, done).shown).toBeCloseTo(promisedOf(brief, 'replies'));
    expect(pilotOf(1, brief, { ...done, phase: 'work' }).example).toBe(true);
  });
  it('take the calls of a depot off once: as calls now, not as harm from the construction', () => {
    for (let run = 0; run < 48; run += 1) {
      const { brief, site: done } = site(run, 'narrow', { books: true, booking: 'person', clash: 'show' }, 'simple', taught);
      if (!brief.dispatch.apart || done.phase !== 'end') continue;
      const told = site(run, 'narrow', { books: true, booking: 'person', clash: 'show', depot: 'confirm' }, 'simple', taught);
      expect(pilotOf(run, brief, done).situation.ring).toBe(true);
      if (told.site.phase === 'end') expect(pilotOf(run, brief, done).flaws).toBeLessThanOrEqual(pilotOf(run, told.brief, told.site).flaws + 0.01);
    }
  });
});

describe('a week', () => {
  it('is worth less than its report, and every minute has somebody who pays it', () => {
    for (const { pilot } of games) for (const scale of SCALES) {
      const week = weekWith(pilot, { changes: [], scale });
      expect(week.net).toBeLessThanOrEqual(week.shown);
      expect(Object.values(week.paid).every((one) => one >= 0)).toBe(true);
      if (scale === 'keep') expect(week.shown * 60 - Object.values(week.paid).reduce((sum, one) => sum + one, 0)).toBeCloseTo(week.net * 60);
      if (scale === 'stop') expect(week.net).toBe(0);
    }
  });
  it('loses mistakes when the second look goes, but only where that look finds any', () => {
    const gains = (catches: boolean) => weekWith(pilotIn({ catches }), { changes: ['once'], scale: 'keep' }).net - weekWith(pilotIn({ catches }), nothing).net;
    expect(gains(false)).toBeGreaterThan(5);
    expect(gains(true)).toBeLessThan(-5);
  });
  it('gives nobody more time than they have', () => {
    for (const { pilot } of games) for (const changes of [[], ['owner'], ['owner', 'notes', 'out']] as const) {
      const { paid, need, open } = weekWith(pilot, { changes, scale: 'widen' });
      expect(paid.denise).toBeLessThanOrEqual((pilot.compares ? 60 : 120) + 0.01);
      if (need.denise > paid.denise + 0.01 && !changes.length) expect(open).toBeGreaterThan(0);
    }
  });
  it('has a peak that a way without spare time feels', () => {
    const weeks = weeksOf(pilotIn({ stale: true, rare: true }), nothing);
    expect(weeks).toHaveLength(4);
    expect(weeks[3]!.open).toBeGreaterThan(weeks[2]!.open);
    expect(weeks[2]!.requests).toBeLessThan(weeks[0]!.requests);
  });
});

describe('a shipment', () => {
  it('is there for every sign, in every pilot', () => {
    expect(new Set(cases.map(({ sign }) => sign)).size).toBe(cases.length);
    for (const { sign } of cases) expect(paidFor[sign].every(({ minutes }) => minutes > 0)).toBe(true);
  });
  it('costs in the evening exactly what the week counts', () => {
    const sum = (one: Readonly<Record<string, number>>) => Object.values(one).reduce((a, b) => a + b, 0);
    expect((sum(sideBySide.program) - sum(sideBySide.hand)) / 60).toBeCloseTo(SLOWER);
    expect(paidFor.hand[0]!.minutes).toBeCloseTo(sum(sideBySide.hand) / 60);
    expect(paidFor.gate[0]!.minutes).toBe(MINUTES.stale);
  });
});

describe('the day without the player', () => {
  it('brings something else in the next pilots', () => {
    const days = Array.from({ length: 6 }, (_, run) => dayOf(run).join());
    expect(new Set(days).size).toBe(6);
    for (const one of TROUBLES) expect(days.some((day) => day.includes(one))).toBe(true);
    for (let run = -3; run < 6; run += 1) expect(dayOf(run)).toHaveLength(3);
  });
  it('shows an owner without the hours, whom the paper took for one with them', () => {
    const way: Way = { changes: ['owner'], scale: 'keep' };
    const deals = (lead: boolean) => TROUBLES.map((one) => whoDeals(pilotIn({ rare: true, lead }), way, one));
    expect(deals(true)).toContain('gail');
    expect(deals(false).filter((one) => one === 'nobody').length).toBeGreaterThan(deals(true).filter((one) => one === 'nobody').length);
  });
  it('leaves a customer waiting whom only somebody with the right to approve can help', () => {
    expect(whoDeals(pilotIn({}), nothing, 'wish')).toBe('nobody');
    expect(whoDeals(pilotIn({}), { changes: ['owner'], scale: 'keep' }, 'wish')).toBe('gail');
    expect(whoDeals(pilotIn({}), { changes: ['out'], scale: 'keep' }, 'wish')).toBe('way');
  });
  it('says nothing about a trouble that the player solved, nor about the time that people have', () => {
    const pilot = pilotIn({ lead: false });
    const start: readonly Step[] = [follow('49118'), { do: 'count', what: 'fixes' }, change('owner'), { do: 'day', scale: 'keep' }];
    const helped = play(pilot, [...start, { do: 'watch' }, { do: 'help' }, { do: 'watch' }]);
    const watched = play(pilot, [...start, { do: 'watch' }, { do: 'watch' }, { do: 'watch' }]);
    expect(visible(0, pilot, helped).days[0]!.past[1]).toMatchObject({ who: 'you', left: null });
    expect(assumedIn(helped, 'keep')).toContain('time');
    expect(assumedIn(watched, 'keep')).not.toContain('time');
    expect(assumedIn(watched, 'widen'), 'another way of working').toContain('time');
  });
});

describe('the work', () => {
  const pilot = pilotIn({});
  const no = (steps: readonly Step[], step: Step) => { const work = play(pilot, steps); expect(apply(pilot, work, step)).toBe(work); return refusalOf(pilot, work, step); };
  it('refuses for free what is not possible', () => {
    expect(no([], { do: 'count', what: 'fixes' })).toBe('needs');
    expect(no([follow('49150')], { do: 'count', what: 'evening' })).toBe('needs');
    expect(no([], { do: 'both' })).toBe('needs');
    expect(no([], follow('1'))).toBe('choice');
    expect(no([follow('49118')], follow('49118'))).toBe('known');
    expect(no([], change('owner'))).toBe('needs');
    expect(no([change('notes')], change('notes'))).toBe('known');
    expect(no([], { do: 'day', scale: 'stop' })).toBe('choice');
    expect(no([], { do: 'watch' })).toBe('phase');
    expect(no([{ do: 'day', scale: 'keep' }], change('notes'))).toBe('phase');
    expect(no(quietDay('keep'), { do: 'day', scale: 'keep' })).toBe('known');
    expect(no([{ do: 'tell', scale: 'keep', guess }], change('notes'))).toBe('phase');
  });
  it('never has the hours for every change', () => {
    for (const { pilot: one } of games) expect(CHANGES.reduce((sum, what) => sum + changeHours(one, what), 0)).toBeGreaterThan(one.room);
  });
  it('can always end, also without any hours', () => {
    const work = { ...startWork(pilot), hours: 0 };
    expect(endOf(pilot, apply(pilot, work, { do: 'tell', scale: 'stop', guess }))!.net).toBe(0);
  });
});

describe('what can be seen', () => {
  const hidden = ['stale', 'rare', 'slow', 'ring', 'catches', 'asks', 'lead'] as const;
  const look = (situation: Situation, steps: readonly Step[]) => { const pilot: Pilot = { ...starts[names[0]!]!, situation, room: 100 }; return JSON.stringify(visible(0, pilot, play(pilot, steps))); };
  it('is the same in every situation until somebody counts, except how long the board takes', () => {
    for (const steps of [[], everyLook, [...everyLook, change('notes'), change('once'), change('out')]]) {
      expect(new Set(everySituation.filter(({ alan }) => alan).map((one) => look(one, steps))).size).toBe(1);
      expect(new Set(everySituation.map((one) => look(one, steps))).size).toBe(2);
    }
  });
  it('tells all of it after the counts and one day with Gail', () => {
    const steps = [...everyLook, ...everyCount, change('owner'), ...quietDay('keep')];
    expect(new Set(everySituation.map((one) => look(one, steps))).size).toBe(256);
  });
  it('shows with one count only what belongs to it', () => {
    const shows: Readonly<Record<Count, readonly (typeof hidden)[number][]>> = { fixes: ['stale', 'rare'], calls: ['ring'], evening: ['slow'], twice: ['catches'] };
    for (const what of COUNTS) for (const one of hidden) {
      const steps: readonly Step[] = [...everyLook, { do: 'count', what }];
      expect(look({ ...calm, [one]: true }, steps) !== look({ ...calm, [one]: false }, steps), `${what} ${one}`).toBe(shows[what].includes(one));
    }
  });
});

describe('the estimate', () => {
  it('counts what nobody has looked at as nothing, so it promises too much', () => {
    for (const { pilot } of games) for (const scale of SCALES) expect(estimateOf(pilot, startWork(pilot), scale).net).toBeGreaterThanOrEqual(weekWith(pilot, { changes: [], scale }).net - 0.01);
  });
  it('is right for an ordinary week once everything was counted and tried', () => {
    for (const { pilot } of games) {
      const work = play({ ...pilot, room: 100 }, [...everyLook, ...everyCount, change('owner'), change('list'), ...quietDay('widen')]);
      expect(assumedIn(work, 'widen')).toEqual([]);
      expect(estimateOf(pilot, work, 'widen').net).toBeCloseTo(weekWith(pilot, { changes: ['owner', 'list'], scale: 'widen' }).net);
    }
  });
});

describe('the ways of working', () => {
  const some = (is: (way: Way) => boolean) => tops.filter(({ way }) => is(way)).length / tops.length;
  it('have many different winners, and no change is in most of them or in none', () => {
    expect(new Set(tops.map(({ way }) => JSON.stringify(way))).size).toBeGreaterThan(50);
    for (const one of CHANGES) { expect(some(({ changes }) => changes.includes(one)), one).toBeGreaterThan(0.15); expect(some(({ changes }) => changes.includes(one)), one).toBeLessThan(0.6); }
  });
  it('are each best somewhere: widen, keep, narrow and stop', () => {
    for (const one of SCALES) { expect(some(({ scale }) => scale === one), one).toBeGreaterThan(0.01); expect(some(({ scale }) => scale === one), one).toBeLessThan(0.7); }
  });
  it('leave every sign alone somewhere, although it is often there', () => {
    const answers: readonly (readonly [keyof Situation, readonly Change[]])[] = [['stale', ['board']], ['rare', ['out']], ['ring', ['list', 'board']], ['asks', ['notes', 'owner']]];
    for (const [what, changes] of answers) expect(games.some(({ pilot }, i) => pilot.situation[what] && tops[i]!.way.scale !== 'stop' && !tops[i]!.way.changes.some((one) => changes.includes(one))), what).toBe(true);
  });
});

describe('the players', () => {
  it('all come to an end', () => {
    for (const [name, all] of Object.entries(ends)) expect(all.every(({ net }) => Number.isFinite(net)), name).toBe(true);
  });
  it('do best when they count, and then leave Northline alone for a day', () => {
    for (const name of Object.keys(players)) if (name !== 'evidence') expect(average(name), name).toBeLessThan(average('evidence') - 0.2);
    ends.evidence!.forEach(({ net }, i) => expect(net).toBeGreaterThan(tops[i]!.net - 5));
  });
  it('lose hours when they know the game and look at nothing', () => {
    expect(average('knows the game, looks at nothing')).toBeLessThan(average('evidence') - 4);
    expect(wins('knows the game, looks at nothing')).toBeLessThan(1 / 3);
  });
  it('win with no habit in more than a third of the beginnings', () => {
    for (const name of Object.keys(players)) if (!name.startsWith('evidence') && !name.startsWith('counts')) expect(wins(name), name).toBeLessThanOrEqual(1 / 3);
  });
  it('never win by giving the work of the busiest person to somebody else, and nothing more', () => {
    for (const name of ['gives Denise’s work to Gail', 'gives it to Gail and widens']) expect(wins(name), name).toBe(0);
  });
  it('are sometimes sent another way by the day without them', () => {
    const changed = ends.evidence!.filter(({ work }, i) => { const other = ends['counts, but never leaves them alone']![i]!.work; return work.scale !== other.scale || [...work.changes].sort().join() !== [...other.changes].sort().join(); });
    expect(changed.length / games.length).toBeGreaterThan(0.2);
  });
});
