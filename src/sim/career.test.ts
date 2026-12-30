import { describe, expect, it } from 'vitest';
import { act, BASES, blameOf, FACTS, HELPS, hoursLeft, KEEPS, LIVING, refusalOf, savesOf, SCOPES, sharing, soon, SOFTWARE, start, upkeep, visible, waysAt, type State } from './career';
import { best, live, month, type Habit } from './career-robots';

const seeds = Array.from({ length: 12 }, (_, seed) => seed);
const wise: Habit = { look: 'wise' };
const habits: Readonly<Record<string, Habit>> = {
  blind: { look: [] }, everything: { look: FACTS }, deaf: { ...wise, deaf: true }, retired: { ...wise, until: 6 },
  ...Object.fromEntries(SCOPES.map((one) => [one, { ...wise, scopes: [one] }])),
  ...Object.fromEntries(KEEPS.map((one) => [one, { ...wise, keeps: [one] }])),
  ...Object.fromEntries(BASES.map((one) => [one, { ...wise, bases: [one] }])),
};
const moneyOf = (habit: Habit) => seeds.map((seed) => live(seed, 24, habit).money);
const sum = (all: readonly number[]) => all.reduce((a, b) => a + b, 0);
const played: State[] = [];
for (const seed of seeds) { let state = start(seed); for (let i = 0; i < 24; i++) { played.push(state); state = month(state, wise); } }

describe('the career', () => {
  it('beats every habit by looking and choosing, and no habit is best in more than a third', () => {
    const good = moneyOf(wise);
    const all = Object.entries(habits).map(([name, habit]) => [name, moneyOf(habit)] as const);
    for (const [name, money] of all) expect(sum(money), name).toBeLessThan(sum(good) * 0.9);
    expect(sum(all[0]![1]), 'blind').toBeLessThan(sum(good) * 0.65);
    for (const [name, money] of all) expect(money.filter((one, i) => one > good[i]! && all.every(([, other]) => other[i]! <= one)).length, name).toBeLessThanOrEqual(4);
  }, 90_000);
  it('needs every way to build and to leave somewhere', () => {
    const chosen = new Set(played.flatMap(({ jobs }) => jobs.flatMap(({ scope, keep }) => [scope, keep])));
    for (const one of ['all', 'draft', 'flow', 'leave', 'support']) expect(chosen.has(one as never), one).toBe(true);
    // A copy is for somebody who leaves, when many share the piece.
    const leaving = new Set(played.flatMap((state) => state.offers.map((firm) => best(state, firm, { ...wise, keeps: ['leave'] }, [firm.facts]).offer?.base)));
    expect(leaving.has('copy')).toBe(true);
    // Teaching and the ordinary cases alone are best for a firm that is known well.
    const known = new Set(played.flatMap((state) => state.offers.flatMap((firm) => { const { offer } = best(state, firm, wise, [firm.facts]); return offer ? [offer.scope, offer.keep] : []; })));
    for (const one of ['usual', 'teach']) expect(known.has(one as never), one).toBe(true);
  });
  it('lets the work of the past decide which firm is worth more', () => {
    // The same letters on the same day, for somebody with this past and for somebody without one.
    let [order, all, whole] = [0, 0, 0];
    const bases = new Set<unknown>();
    for (const state of played) if (state.pieces.length && state.offers.length > 1) {
      const fresh = { ...state, pieces: [], jobs: [] };
      const [mine, theirs] = [state, fresh].map((one) => state.offers.map((firm) => best(one, firm, wise, [firm.facts])));
      const first = (offers: typeof mine) => offers!.reduce((top, { worth }, i) => (worth > offers![top]!.worth ? i : top), 0);
      all++;
      if (first(mine) !== first(theirs)) order++;
      if (mine!.some(({ offer }, i) => offer?.scope !== theirs![i]!.offer?.scope || offer?.keep !== theirs![i]!.offer?.keep)) whole++;
      for (const { offer } of mine!) bases.add(offer?.base);
    }
    expect(order / all).toBeGreaterThan(0.2);
    expect(whole / all).toBeGreaterThan(0.4);
    for (const one of ['new', 'as', 'change', 'both']) expect(bases.has(one), one).toBe(true);
  });
  it('draws the same firms and changes, whatever the player does', () => {
    for (const seed of seeds) {
      let [a, b] = [start(seed), start(seed)];
      for (let i = 0; i < 18; i++) {
        const both = a.offers.filter(({ id }) => b.offers.some((one) => one.id === id));
        expect(both.length).toBeGreaterThan(0);
        for (const firm of both) expect(b.offers.find(({ id }) => id === firm.id)).toEqual(firm);
        [a, b] = [month(a, wise), month(b, habits.blind!)];
      }
    }
  });
  it('goes on in the same way from a save', () => {
    const state = live(3, 9, wise);
    expect(month(JSON.parse(JSON.stringify(state)) as State, wise)).toEqual(month(state, wise));
  });
  it('announces every change a month before it stops anything', () => {
    for (const seed of seeds) for (let i = 0; i < 40; i++) {
      const [now, then] = [waysAt(seed, i), waysAt(seed, i + 1)];
      for (const one of SOFTWARE) if (now[one] !== then[one]) expect(soon({ seed, month: i })?.software).toBe(one);
    }
  });
  it('shows nothing that nobody has looked at', () => {
    for (const state of played) {
      const seen = visible(state);
      for (const firm of seen.offers) expect(Object.keys(firm.facts).sort()).toEqual([...(state.looked[firm.id] ?? [])].sort());
      expect(Object.keys(seen.ways).sort()).toEqual([...state.known].sort());
      for (const job of seen.jobs) if (job.saved === null) expect(Object.keys(job.firm.facts).sort()).toEqual([...job.looked].sort());
      // The same screen for another truth.
      const lied = { ...state, offers: state.offers.map((firm) => ({ ...firm, facts: Object.fromEntries(FACTS.map((one) => [one, state.looked[firm.id]?.includes(one) ? firm.facts[one] : !firm.facts[one]])) as never })) };
      expect(visible(lied)).toEqual(seen);
    }
  });
  it('always leaves a way back to money', () => {
    for (const seed of seeds) {
      let state = live(seed, 14, { look: [], scopes: ['usual'], bases: ['new'] });
      state = { ...state, money: -20_000, jobs: [] };
      for (let i = 0; i < 3; i++) state = act(state, { do: 'next' });
      expect(state.money).toBeGreaterThan(-20_000);
    }
    expect(LIVING).toBeLessThan(160 * 40);
  });
  it('can say why a system did not help', () => {
    const failed = seeds.flatMap((seed) => live(seed, 18, habits.blind!).jobs).filter(({ firm, saved, ways }) => saved !== null && saved < firm.loses * HELPS && ways.length);
    expect(failed.length).toBeGreaterThan(20);
    const silent = failed.filter((job) => !blameOf(job).length);
    expect(silent.length / failed.length).toBeLessThan(0.05);
  });
});

describe('what the career may not do', () => {
  it('never promises more hours than a month has', () => {
    for (const state of played) for (const firm of state.offers) for (const keep of KEEPS) {
      const step = { do: 'take', firm: firm.id, offer: { scope: 'all', check: true, base: 'new', piece: null, keep }, sure: 50 } as const;
      for (const used of [0, 90, 130]) { const busy = { ...state, used }; if (!refusalOf(busy, step)) expect(hoursLeft({ ...act(busy, step), money: busy.money })).toBeGreaterThanOrEqual(0); }
    }
  });
  it('blames the records when the program read them wrong', () => {
    const jobs = seeds.flatMap((seed) => live(seed, 18, { look: 'wise', bases: ['as'], deaf: true }).jobs).filter(({ read }) => read === false);
    // A person who really reads every draft catches most of it, so there it may cost too little to be named.
    const dear = jobs.filter((job) => savesOf(job.firm, job, true) - savesOf(job.firm, job, false) > job.firm.loses * 0.1);
    expect(dear.length).toBeGreaterThan(5);
    for (const job of dear) expect(blameOf(job).some(({ fact }) => fact === 'way')).toBe(true);
    const firm = { ...played[0]!.offers[0]!, facts: { waits: false, behind: false, odd: false, final: true, keeper: true } };
    expect(blameOf({ firm, scope: 'all', check: false, saved: -1, read: false })[0]!.fact).toBe('way');
  });
  it('makes a program that reads everything dearer every month, and lets go only of what nobody needs', () => {
    const state = played.find((one) => one.pieces.some(({ id, ways }) => ways.length > 1 && sharing(one, id).length > 0))!;
    const piece = state.pieces.find(({ id, ways }) => ways.length > 1 && sharing(state, id).length > 0)!;
    const needed = new Set(sharing(state, piece.id).map(({ firm }) => waysAt(state.seed, state.month)[firm.software]));
    expect(upkeep(piece.ways)).toBeGreaterThan(upkeep(piece.ways.slice(1)));
    for (const way of piece.ways) expect(refusalOf(state, { do: 'drop', piece: piece.id, way })).toBe(needed.has(way) ? 'used' : null);
  });
});
