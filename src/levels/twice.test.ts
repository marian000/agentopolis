import { describe, expect, it } from 'vitest';
import { twiceIdeas } from '../game/twice';
import {
  apply, askedSoFar, CHANGES, costs, DECISIONS, endOf, HOURS, isSameReading, judge, LEAK, linesAt, needs, nothing, play, read, rulesAt, seasonOf, seasons, startJob, trial, work,
  type ChangeId, type Goes, type Job, type Opening, type Plan, type Shape, type Step,
} from '../sim/twice';
import { SHOPS, type Shop } from '../sim/weeks';
import { hints, ideas } from './help';

const clean = { slips: false, password: false, writes: false } as const;
const open = (split: boolean, more: Partial<Opening> = {}): Step => ({ do: 'open', opening: { ...clean, split, ...more } });
const plan = (shapes: Plan['shapes'], nora: Goes = 'keep', frank: Goes = 'keep', split = false): Step => ({ do: 'week', plan: { shapes, to: { nora, frank }, split } });
const product = <T,>(lists: readonly (readonly T[])[]) => lists.reduce<T[][]>((all, list) => all.flatMap((one) => list.map((item) => [...one, item])), [[]]);

/** Every plan of this week that can be done with the hours left. */
function everyPlan(job: Job): { readonly step: Step; readonly next: Job }[] {
  const ids = askedSoFar(job);
  return (job.split ? [false] : [false, true]).flatMap((cut) => {
    const isSplit = job.split || cut;
    const shapes = ids.map((id): readonly (Shape | undefined)[] => {
      if (!isSplit) return job.code[id] === 'setting' ? ['setting'] : job.code[id] ? ['rule', 'setting'] : [undefined, 'rule', 'setting'];
      const has = (shop: Shop) => Boolean(job.has[shop][id]);
      return [
        undefined, ...SHOPS.filter((shop) => !has(shop)), ...(SHOPS.some(has) ? [] : ['both' as const]),
        ...SHOPS.filter((shop) => job.has[shop][id] === 'rule').map((shop) => `out-${shop}` as const),
      ];
    });
    const goes: readonly Goes[] = isSplit ? ['keep'] : ['keep', 'new', 'repair'];
    return product(shapes).flatMap((picked) => goes.flatMap((nora) => goes.flatMap((frank) => {
      const step = plan(Object.fromEntries(ids.map((id, i) => [id, picked[i]])), nora, frank, cut);
      const next = apply(job, step);
      return next ? [{ step, next }] : [];
    })));
  });
}

const stateOf = ({ run, opening, week, hours, split, code, has, at, version }: Job) =>
  JSON.stringify([run, opening, week, hours, split, CHANGES.map((id) => [code[id], has.nora[id], has.frank[id]]), at.nora === version, at.frank === version]);

interface Best { readonly value: number; readonly steps: readonly Step[] }
const known = new Map<string, Best>();
/** The most money from here on, trying every plan. What is already lost does not matter for the rest. */
function bestFrom(job: Job): Best {
  if (job.week >= DECISIONS) return { value: job.hours * 7, steps: [] };
  const key = stateOf(job);
  const before = known.get(key);
  if (before) return before;
  let best: Best = { value: -Infinity, steps: [] };
  for (const { step, next } of everyPlan(job)) {
    const rest = bestFrom(next);
    const value = rest.value - next.log.at(-1)!.lost;
    if (value > best.value) best = { value, steps: [step, ...rest.steps] };
  }
  known.set(key, best);
  return best;
}
const searchPlan = (run: number, opening: Step) => {
  const steps = [opening, ...bestFrom(play(run, [opening])).steps];
  return { steps, total: endOf(play(run, steps))!.total };
};
/** The same search is needed by several tests, and each one takes a while. */
const plans = new Map<string, ReturnType<typeof searchPlan>>();
const bestPlan = (run: number, opening: Step) => {
  const key = JSON.stringify([run, opening]);
  const plan = plans.get(key) ?? searchPlan(run, opening);
  plans.set(key, plan);
  return plan;
};

/** Does this change help the shop, break something there, or touch nothing? */
const effect = (run: number, id: ChangeId, shop: Shop) => {
  const { only } = seasonOf(run).asked.find((one) => one.id === id)!;
  return only && only !== shop ? 0 : needs[shop][id] ? 1 : -1;
};
const helps = (run: number, id: ChangeId): Shape => (effect(run, id, 'nora') !== 1 ? 'frank' : effect(run, id, 'frank') !== 1 ? 'nora' : 'both');
const breaks = (run: number, id: ChangeId) => SHOPS.some((shop) => effect(run, id, shop) === -1);

/** Rules of thumb that a player could follow without looking at the slips. */
const habits: Readonly<Record<string, { readonly split: boolean; readonly step: (job: Job, id: ChangeId) => Step }>> = {
  'always both': { split: false, step: ({ code }, id) => plan({ ...code, [id]: 'rule' }, 'new', 'new') },
  'a setting for every difference': { split: false, step: ({ run, code }, id) => plan({ ...code, [id]: breaks(run, id) ? 'setting' : 'rule' }, 'new', 'new') },
  'a setting for everything': { split: false, step: ({ code }, id) => plan({ ...code, [id]: 'setting' }, 'new', 'new') },
  'a copy from the start': { split: true, step: ({ run }, id) => plan({ [id]: helps(run, id) }) },
  'a copy at the first difference': {
    split: false,
    step: ({ run, split, code }, id) => (split || breaks(run, id) ? plan({ [id]: helps(run, id) }, 'keep', 'keep', !split) : plan({ ...code, [id]: 'rule' }, 'new', 'new')),
  },
  'hold it back and repair when it hurts': {
    split: false,
    step: ({ run, code }, id) => {
      const goes = (shop: Shop): Goes => (effect(run, id, shop) === 1 ? 'new' : 'keep');
      if (SHOPS.some((shop) => effect(run, id, shop) !== 1)) return plan({ ...code, [id]: 'rule' }, goes('nora'), goes('frank'));
      const settled = Object.fromEntries(CHANGES.filter((one) => code[one]).map((one) => [one, breaks(run, one) ? 'setting' as const : code[one]!]));
      return plan({ ...settled, [id]: 'rule' }, 'new', 'new');
    },
  },
  nothing: { split: false, step: (job) => ({ do: 'week', plan: nothing(job) }) },
};
const follow = (run: number, { split, step }: (typeof habits)[string]) =>
  seasonOf(run).asked.reduce((job, { id }) => apply(job, step(job, id)) ?? apply(job, { do: 'week', plan: nothing(job) })!, play(run, [open(split)]));

describe('reading a slip', () => {
  it('is right with the rules that a shop needs, and every change matters on some line', () => {
    for (const run of seasons.keys()) for (const shop of SHOPS) for (const one of linesAt(run, shop, DECISIONS - 1)) {
      const other = { ...needs[shop], [one.about]: !needs[shop][one.about] };
      expect(isSameReading(read(one, needs[shop]), read(one, other))).toBe(false);
      for (const id of CHANGES) if (id !== one.about) expect(read(one, { ...needs[shop], [id]: !needs[shop][id] })).toEqual(read(one, needs[shop]));
    }
  });

  it('makes the mistakes that the clients talk about', () => {
    const [chain, pads, disc] = [linesAt(0, 'nora', 0)[0]!, linesAt(0, 'nora', 1)[2]!, linesAt(0, 'frank', 2)[4]!];
    expect(judge('nora', {}, chain).got.price).toBe(1450);
    expect(judge('nora', { comma: 'rule' }, chain).got.price).toBe(14.5);
    expect(judge('nora', { pack: 'rule' }, pads).got.pieces).toBe(6);
    expect(judge('frank', {}, disc).wrong).toBe('missing');
  });

  it('follows the shop with a setting, and nobody with a rule', () => {
    for (const shop of SHOPS) for (const id of CHANGES) {
      expect(rulesAt(shop, { [id]: 'setting' })[id]).toBe(needs[shop][id]);
      expect(rulesAt(shop, { [id]: 'rule' })[id]).toBe(true);
    }
  });
});

describe('versions', () => {
  const held = play(0, [open(false), plan({ comma: 'rule' }, 'new', 'new'), plan({ comma: 'rule', pack: 'rule' }, 'new', 'keep')]);

  it('brings what was held back exactly with the next version', () => {
    expect(held.has.frank).toEqual({ comma: 'rule' });
    expect(held.at).toEqual({ nora: 3, frank: 2 });
    const next = work(held, { shapes: { comma: 'rule', pack: 'rule', later: 'rule' }, to: { nora: 'new', frank: 'new' }, split: false })!;
    expect(next.has.frank).toEqual({ comma: 'rule', pack: 'rule', later: 'rule' });
    const oil = linesAt(0, 'frank', 2).find(({ about }) => about === 'pack')!;
    expect(judge('frank', held.has.frank, oil).wrong).toBeNull();
    expect(judge('frank', next.has.frank, oil).wrong).toBe('spoiled');
  });

  it('can bring the repair alone, for more hours, and says so', () => {
    const next = work(held, { shapes: { comma: 'rule', pack: 'rule', later: 'rule' }, to: { nora: 'new', frank: 'repair' }, split: false })!;
    expect(next.has.frank).toEqual({ comma: 'rule', later: 'rule' });
    expect(next.at.frank).toBe(2);
    expect(next.extra.frank).toEqual(['later']);
    expect(next.hours).toBe(costs.rule + costs.repairOnly);
    // The next whole version swallows the repair.
    const after = play(0, [open(false), plan({ comma: 'rule' }, 'new', 'new'), plan({ comma: 'rule', pack: 'rule' }, 'new', 'keep'), plan({ later: 'rule' }, 'new', 'repair'), plan({ date: 'rule' }, 'new', 'new')]);
    expect(after.extra.frank).toEqual([]);
    expect(after.has.frank).toEqual(after.has.nora);
  });

  it('lets two copies go their own way', () => {
    const copies = play(1, [open(true), plan({ pack: 'nora' }), plan({ skip: 'frank' })]);
    expect(copies.has).toEqual({ nora: { pack: 'rule' }, frank: { skip: 'rule' } });
    expect(work(copies, { shapes: { net: 'both' }, to: { nora: 'keep', frank: 'keep' }, split: false })!.hours).toBe(2 * costs.build);
  });

  it('tests every old setting again, but only when a version goes out', () => {
    const job = play(0, [open(false), plan({ comma: 'setting' }, 'new', 'new')]);
    expect(work(job, { shapes: { comma: 'setting', pack: 'rule' }, to: { nora: 'new', frank: 'keep' }, split: false })!.hours).toBe(costs.rule + costs.test);
    expect(work(job, nothing(job))!.hours).toBe(0);
  });

  it('never changes a week that is over', () => {
    const before = JSON.stringify(held.log);
    for (const { next } of everyPlan(held)) expect(JSON.stringify(next.log.slice(0, 2))).toBe(before);
  });
});

describe('what stays with each shop', () => {
  it('never mixes slips or rights, whatever is shared', () => {
    for (const run of seasons.keys()) for (let week = 0; week < DECISIONS; week++) {
      const names = SHOPS.map((shop) => linesAt(run, shop, week).map(({ what }) => what));
      expect(names[0]!.filter((what) => names[1]!.includes(what))).toEqual([]);
    }
    for (const writes of [true, false]) for (const split of [true, false]) {
      let job = play(0, [open(split, { writes })]);
      while (job.week < DECISIONS) job = everyPlan(job).at(-1)!.next;
      expect(job.opening!.writes).toBe(writes);
      for (const { at } of job.log) expect(writes ? at.frank.stopped : at.frank.tooLate).toBe(0);
      expect(job.log.every(({ at }) => at.nora.stopped === 0)).toBe(true);
    }
  });

  it('costs the same amount for everything of Nora’s that Frank gets to see', () => {
    for (const run of seasons.keys()) {
      const { steps, total } = bestPlan(run, open(false));
      const leaks = (more: Partial<Opening>) => endOf(play(run, [open(false, more), ...steps.slice(1)]))!;
      expect(leaks({ slips: true }).total).toBe(total - LEAK);
      expect(leaks({ slips: true, password: true }).leaks).toBe(2 * LEAK);
      expect(leaks({ password: true }).end).toBe('leak');
      expect(total).toBeGreaterThan(300);
    }
  });

  it.each([0, 1, 2].flatMap((run) => [{ run, split: true }, { run, split: false }]))('pays for letting the reader write alone at Frank’s: season $run, copies $split', ({ run, split }) => {
    expect(bestPlan(run, open(split, { writes: true })).total).toBe(bestPlan(run, open(split)).total - 12);
  });
});

describe('the three seasons', () => {
  const totals = [0, 1, 2].map((run) => Object.fromEntries(Object.entries(habits).map(([name, habit]) => [name, endOf(follow(run, habit))!.total])));
  const best = [0, 1, 2].map((run) => Math.max(...[true, false].map((split) => bestPlan(run, open(split)).total)));

  it('have the best plans that the plan of the game promises', () => {
    expect(best).toEqual([324, 338, 345]);
    expect([0, 1, 2].map((run) => bestPlan(run, open(true)).total > bestPlan(run, open(false)).total)).toEqual([false, true, false]);
  });

  it('have no habit that is the best everywhere', () => {
    for (const name of Object.keys(habits)) expect([name, totals.every((one, run) => one[name] === best[run])]).toEqual([name, false]);
    expect(totals.map((one) => Math.max(...Object.values(one)))).toEqual(best);
    for (const one of totals) for (const name of ['always both', 'a setting for everything', 'nothing']) expect(one[name]).toBeLessThan(best[totals.indexOf(one)]! - 45);
  });

  it('try a plan without installing it, and the trial is right', () => {
    for (const run of seasons.keys()) for (const split of [true, false]) {
      let job = play(run, [open(split)]);
      while (job.week < DECISIONS) {
        const before = JSON.stringify(job);
        for (const { step, next } of everyPlan(job)) for (const shop of SHOPS) {
          if (step.do !== 'week' || (!next.split && step.plan.to[shop] === 'keep')) continue;
          expect(trial(job, step.plan, shop)).toEqual(next.has[shop]);
        }
        expect(JSON.stringify(job)).toBe(before);
        const all = everyPlan(job);
        job = all[Math.floor(all.length / 2)]!.next;
      }
    }
  });

  it('show every loss on the slips before anything is installed', () => {
    for (const run of seasons.keys()) for (const { next } of everyPlan(play(run, [open(false)]))) {
      const seen = SHOPS.map((shop) => linesAt(run, shop, 0).filter((one) => judge(shop, next.has[shop], one).wrong).length);
      expect(SHOPS.map((shop) => next.log[0]!.at[shop].byHand + next.log[0]!.at[shop].stopped + next.log[0]!.at[shop].tooLate)).toEqual(seen);
    }
  });
});

describe('the steps', () => {
  it('skip what is not possible', () => {
    const start = startJob(0);
    expect(apply(start, plan({}))).toBeNull();
    const job = play(0, [open(false)]);
    expect(apply(job, open(true))).toBeNull();
    for (const wrong of [
      plan({ comma: 'rule' }), // nobody gets it
      plan({}, 'new', 'keep'), // the shop has it already
      plan({ comma: 'nora' }, 'new', 'new'), // there are no copies
      plan({ comma: 'rule' }, 'new', 'repair'), // Frank is not behind
    ]) expect(apply(job, wrong)).toBeNull();
    expect(play(0, [open(false), plan({ comma: 'rule' })])).toEqual(job);
    // A change that nobody has asked for yet is not built.
    expect(apply(job, plan({ date: 'rule' }))!.code).toEqual({});
  });

  it('never spend more hours than there are, and always let the weeks go on', () => {
    for (const run of seasons.keys()) for (const split of [true, false]) {
      let jobs = [play(run, [open(split)])];
      while (jobs[0]!.week < DECISIONS) {
        const all = jobs.flatMap((job) => everyPlan(job).map(({ next }) => next));
        for (const job of all) expect(job.hours >= 0 && job.hours <= HOURS).toBe(true);
        for (const job of jobs) expect(apply(job, { do: 'week', plan: nothing(job) })).not.toBeNull();
        jobs = [...new Map(all.map((job) => [stateOf(job), job])).values()].filter((_, i) => i % 7 === 0);
      }
    }
  });
});

describe('the hints', () => {
  const best = [0, 1, 2].flatMap((run) => [true, false].map((split) => ({ run, ...bestPlan(run, open(split)) })));
  const top = [0, 1, 2].map((run) => Math.max(...best.filter((one) => one.run === run).map(({ total }) => total)));

  it('rule out only what no best plan does', () => {
    for (const { run, steps, total } of best) if (total === top[run]) for (let i = 1; i <= steps.length; i++) expect(twiceIdeas({ run, steps: steps.slice(0, i) })).toEqual([]);
    expect(Object.keys(ideas.twice!)).toEqual(Object.keys(hints.twice.not));
  });

  it('know the wrong ideas when a player has them', () => {
    const steps = (name: string) => {
      const list: Step[] = [open(false)];
      for (const { id } of seasonOf(0).asked) {
        const next = habits[name]!.step(play(0, list), id);
        if (apply(play(0, list), next)) list.push(next);
      }
      return list;
    };
    expect(twiceIdeas({ run: 0, steps: steps('always both') })).toEqual(['blind']);
    expect(twiceIdeas({ run: 0, steps: steps('a setting for everything') })).toContain('settings');
    expect(twiceIdeas({ run: 0, steps: steps('nothing') })).toEqual(['wait']);
    expect(twiceIdeas({ run: 0, steps: [open(false)] })).toEqual([]);
  });
});
