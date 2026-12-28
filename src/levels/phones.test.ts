import { describe, expect, it } from 'vitest';
import { PAPERS, phonesIdeas, rowsOf, type PaperId } from '../game/phones';
import {
  apply, canStart, clientOf, clockOf, CLOSING, doneAt, endOf, factsOf, FRIDAY, frankBill, friday, fridays, guestsOf, HALF_HOUR, halfHours, hotelBill, hotels, isPossible, JOBS, knownAt, LASTING, MONDAY, nextFriday, noraBill, ODD_JOB, OPENED, ORDER_LOST, placeOf, play, spent, startPhones,
  type Cause, type Client, type Done, type Facts, type Guest, type JobId, type Phones, type Slot, type Step,
} from '../sim/phones';
import { hints, ideas } from './help';
import { clock, jobInfo, paperText, stateOf } from './phones';

const causes: readonly Cause[] = ['desk', 'model', 'burst'];
const mean = (list: readonly number[]) => list.reduce((sum, one) => sum + one, 0) / list.length;

/** Every order of jobs that fits into the Friday, the empty one and the unfinished ones too. */
function* orders(facts: Facts, left = FRIDAY, used: readonly JobId[] = []): Generator<readonly JobId[]> {
  yield used;
  for (const job of JOBS) if (isPossible(facts, job) && !used.includes(job) && halfHours[job] <= left) yield* orders(facts, left - halfHours[job], [...used, job]);
}

/** Every choice for Monday after this Friday, the empty one too. */
const mondaysAfter = (facts: Facts, jobs: readonly Slot[]): readonly (readonly JobId[])[] => LASTING
  .filter((job) => isPossible(facts, job) && !jobs.includes(job))
  .reduce<(readonly JobId[])[]>((all, job) => [...all, ...all.map((picked) => [...picked, job]).filter((picked) => spent(picked) <= MONDAY)], [[]]);

interface Plan { readonly jobs: readonly JobId[]; readonly monday: readonly JobId[]; readonly today: number; readonly lost: number }

/** The next Friday only depends on what lasts, so it is counted once for each set of repairs. */
const laterBy = new Map<string, number>();
function laterLost(facts: Facts, jobs: readonly Slot[]): number {
  const key = JSON.stringify([facts, LASTING.filter((job) => jobs.includes(job))]);
  const lost = laterBy.get(key) ?? nextFriday(facts, jobs).lost;
  laterBy.set(key, lost);
  return lost;
}

/** This Friday with the best Monday after it. */
function finish(facts: Facts, jobs: readonly JobId[]): Plan {
  const today = friday(facts, jobs).lost;
  return mondaysAfter(facts, jobs)
    .map((monday) => ({ jobs, monday, today, lost: today + laterLost(facts, [...jobs, ...monday]) + spent(monday) * ODD_JOB }))
    .reduce((best, plan) => (plan.lost < best.lost ? plan : best));
}

const everyPlan = fridays.map((facts) => ({ facts, plans: [...orders(facts)].map((jobs) => finish(facts, jobs)) }));
const cheapest = (plans: readonly Plan[]) => plans.reduce((best, plan) => (plan.lost < best.lost ? plan : best));
const answers = everyPlan.map(({ facts, plans }) => ({ facts, plans, best: cheapest(plans) }));

/** One afternoon at the hotel, with a change that already works at 13:00. */
const hotelWith = (cause: Cause, job?: JobId) => hotelBill(guestsOf(cause, job ? { [job]: 0 } : {}));

describe('the 24 Fridays', () => {
  it('mix four facts, each with each', () => {
    expect(fridays).toHaveLength(24);
    expect(new Set(fridays.map((facts) => JSON.stringify(facts))).size).toBe(24);
    expect(factsOf(24)).toEqual(factsOf(0));
  });

  it('change more than one fact from one Friday to the next', () => {
    const facts = fridays.map((one) => Object.values(one));
    facts.forEach((one, i) => expect(one.filter((value, j) => value !== facts[(i + 1) % 24]![j]).length).toBeGreaterThan(1));
  });
});

describe('every guest', () => {
  const doneList: readonly Done[] = [{}, { tell: 0 }, { tell: 3 }, { easy: 0 }, { easy: 4 }, { cache: 0 }, { cache: 4 }, { tell: 1, easy: 3, cache: 5 }, { tell: 8 }];
  const everyAfternoon = causes.flatMap((cause) => doneList.flatMap((done) => [1, 1.2].map((more) => guestsOf(cause, done, more))));

  it('has exactly one end, also when it comes after closing', () => {
    for (const guests of everyAfternoon) {
      for (const guest of guests) expect(guest.sent === undefined).toBe(guest.left !== undefined);
      const { answered, left } = hotelBill(guests);
      expect(answered + left).toBe(guests.length);
    }
  });

  it('goes through the steps in order, and the model and the desk take one at a time', () => {
    const oneByOne = (guests: readonly Guest[], from: (guest: Guest) => number | undefined, to: (guest: Guest) => number | undefined) => {
      const busy = guests.filter((guest) => from(guest) !== undefined);
      busy.slice(1).forEach((guest, i) => expect(from(guest)).toBeGreaterThanOrEqual(to(busy[i]!)!));
    };
    for (const guests of everyAfternoon) {
      for (const { came, modelStarts, written, deskOpens, sent, left } of guests) {
        const inOrder = (...list: readonly (number | undefined)[]) => {
          const times = list.filter((time) => time !== undefined);
          expect(times).toEqual([...times].sort((a, b) => a - b));
        };
        inOrder(came, modelStarts, written, deskOpens, sent);
        // The model finishes what it has begun, also when the guest gives up in the middle of it.
        inOrder(came, modelStarts, left);
      }
      oneByOne(guests, (guest) => guest.modelStarts, (guest) => guest.written);
      oneByOne(guests, (guest) => guest.deskOpens, (guest) => guest.sent);
    }
  });

  it('shows on the screen only what has happened', () => {
    for (const guests of everyAfternoon) {
      for (let now = OPENED; now <= CLOSING; now += HALF_HOUR / 2) {
        for (const guest of knownAt(guests, now)) for (const time of [guest.came, guest.modelStarts, guest.written, guest.deskOpens, guest.sent, guest.left]) expect(time ?? now).toBeLessThanOrEqual(now);
      }
    }
  });

  it('is only sent an answer without a person when the question is easy', () => {
    for (const guests of everyAfternoon) for (const guest of guests) if (guest.direct) expect(guest.easy).toBe(true);
  });

  it('looks the same before a job ends as without the job', () => {
    for (const cause of causes) {
      for (const job of ['easy', 'cache'] as const) for (const end of [1, 2, 5]) {
        expect(knownAt(guestsOf(cause, { [job]: end }), end * HALF_HOUR - 1)).toEqual(knownAt(guestsOf(cause, {}), end * HALF_HOUR - 1));
      }
    }
  });
});

describe('a slow AI', () => {
  it('has its queue at the desk or at the model, and one opened email shows which', () => {
    const waiting = (cause: Cause) => {
      const places = knownAt(guestsOf(cause, {}), 0).map(placeOf);
      return { model: places.filter((place) => place === 'model').length, desk: places.filter((place) => place === 'desk').length };
    };
    expect(waiting('desk').desk).toBeGreaterThan(waiting('desk').model * 3);
    expect(waiting('burst').desk).toBeGreaterThan(waiting('burst').model * 3);
    expect(waiting('model').model).toBeGreaterThan(waiting('model').desk * 3);
  });

  it('is not helped by a faster model when the desk is full', () => {
    expect(hotelWith('desk', 'cache')).toEqual(hotelWith('desk'));
    expect(hotelWith('desk').left).toBe(32);
    expect(hotelWith('desk', 'easy').left).toBe(0);
  });

  it('is helped most by a faster model when the model is full', () => {
    expect([hotelWith('model').left, hotelWith('model', 'cache').left, hotelWith('model', 'easy').left]).toEqual([89, 0, 50]);
  });

  it('passes by itself when it was only a burst', () => {
    expect(hotelWith('burst').lost).toBe(0);
    for (const { facts, best } of answers) if (facts.hotel === 'burst') expect(friday(facts, best.jobs).hotel.lost).toBe(0);
  });

  it('hides the people who gave up behind a usual wait that looks fine', () => {
    const bill = hotelWith('model');
    expect(bill.usualWait).toBeLessThan(40);
    expect(bill.left).toBeGreaterThan(bill.answered * 3);
  });

  it('gets its first cached answer only with the second email', () => {
    const [first, second] = guestsOf('model', { cache: 0 }).filter((guest) => (guest.modelStarts ?? -1) >= 0);
    expect(first!.written! - first!.modelStarts!).toBe(200);
    expect(second!.written! - second!.modelStarts!).toBe(115);
  });
});

describe('Frank and Nora', () => {
  const facts: Facts = { hotel: 'burst', truck: 1, shared: true, prices: 9 };

  it('Frank loses the same in every half hour until his prices are right', () => {
    expect([1, 2, 3].map((until) => frankBill(facts, {}, until).lost)).toEqual([45, 90, 135]);
    expect(frankBill(facts, { stop: 1, patch: 3 })).toEqual({ wrong: 9, byHand: 18, lost: 99 });
  });

  it('Nora loses nothing, and then everything', () => {
    const late = { ...facts, truck: 7 };
    expect([0, 6, 7, 8].map((until) => noraBill(late, {}, until).lost)).toEqual([0, 0, ORDER_LOST, ORDER_LOST]);
    expect(noraBill(late, { order: 7 }).lost).toBe(0);
    expect(noraBill(late, { order: 8 }).lost).toBe(ORDER_LOST);
  });

  it('one shared reader is repaired for both, two readers one by one', () => {
    const shared = nextFriday(facts, ['repair']);
    expect([shared.frank.lost, shared.nora.lost]).toEqual([0, 0]);
    const separate = nextFriday({ ...facts, shared: false }, ['repairFrank']);
    expect([separate.frank.lost, separate.nora.lost]).toEqual([0, ORDER_LOST]);
  });
});

describe('time', () => {
  it('counts a job from its end', () => {
    expect(doneAt(['order', 'watch', 'patch'])).toEqual({ order: 1, patch: 4 });
  });

  it('refuses what does not fit, what is done and what this Friday does not have', () => {
    const shared = fridays.findIndex((facts) => facts.shared);
    const work = (slot: Slot): Step => ({ do: 'work', slot });
    const full = play(shared, ['repair', 'patch', 'stop'].map((slot) => work(slot as JobId)));
    expect(clockOf(full)).toBe(7);
    expect(canStart(full, 'easy')).toBe(false);
    expect(canStart(full, 'patch')).toBe(false);
    expect(canStart(full, 'order')).toBe(true);
    expect(canStart(startPhones(shared), 'repairFrank')).toBe(false);
    expect(apply(full, { do: 'monday', jobs: [] })).toBeUndefined();
    const evening = apply(full, work('watch'))!;
    expect(apply(evening, work('watch'))).toBeUndefined();
    expect(apply(evening, { do: 'monday', jobs: ['tell'] })).toBeUndefined();
    expect(apply(evening, { do: 'monday', jobs: ['easy', 'easy'] })).toBeUndefined();
    const end = apply(evening, { do: 'monday', jobs: ['easy', 'cache'] })!;
    expect(apply(end, { do: 'monday', jobs: [] })).toBeUndefined();
    expect(endOf(evening)).toBeUndefined();
    expect(endOf(end)!.monday).toBe(20);
  });

  it('plays saved steps again to the same end, and skips one that is not possible', () => {
    const steps: readonly Step[] = [...(['order', 'tell', 'order', 'easy', 'patch', 'watch', 'watch'] as const).map((slot): Step => ({ do: 'work', slot })), { do: 'monday', jobs: [] }];
    const phones: Phones = play(3, steps);
    expect(phones.slots).toEqual(['order', 'tell', 'easy', 'patch', 'watch', 'watch']);
    expect(play(3, steps)).toEqual(phones);
    const end = endOf(phones)!;
    expect(end.lost).toBe(end.friday.lost + end.next.lost + end.monday);
  });

  it('gives nothing for the next Friday when a job was only for today', () => {
    for (const { facts } of answers) expect(nextFriday(facts, ['tell', 'stop', 'patch', 'order']).lost).toBe(nextFriday(facts, []).lost);
  });

  it('never makes this Friday worse for a client that a job is not for, except through the clock', () => {
    for (const facts of fridays) for (const job of JOBS.filter((one) => isPossible(facts, one))) {
      const before = friday(facts, []);
      const after = friday(facts, [job]);
      const helped: readonly Client[] = job === 'repair' ? ['frank', 'nora'] : [clientOf[job]];
      for (const client of ['hotel', 'frank', 'nora'] as const) if (!helped.includes(client)) expect(after[client]).toEqual(before[client]);
    }
  });
});

describe('who gets the next hour', () => {
  it('has a different answer on different Fridays', () => {
    const first: Record<Client, number> = { hotel: 0, frank: 0, nora: 0 };
    for (const { best, plans } of answers) {
      const clients = new Set(plans.filter((plan) => plan.lost === best.lost && plan.jobs.length).map((plan) => clientOf[plan.jobs[0]!]));
      expect(clients.size).toBe(1);
      for (const client of clients) first[client]++;
    }
    expect(first).toEqual({ hotel: 7, frank: 7, nora: 10 });
    expect(new Set(answers.map(({ best }) => best.jobs.join())).size).toBeGreaterThanOrEqual(20);
  });

  it('is worth money: starting with the wrong client costs something on every Friday', () => {
    const gaps = answers.map(({ best, plans }) => cheapest(plans.filter((plan) => plan.jobs.length && clientOf[plan.jobs[0]!] !== clientOf[best.jobs[0]!])).lost - best.lost);
    expect(Math.min(...gaps)).toBeGreaterThan(0);
    expect(mean(gaps)).toBeGreaterThan(30);
  });

  it('is not decided by today alone', () => {
    const cheapToday = answers.filter(({ best, plans }) => best.today > Math.min(...plans.map((plan) => plan.today)));
    expect(cheapToday).toHaveLength(15);
  });

  it('needs every job on some Friday', () => {
    for (const job of JOBS) expect(answers.filter(({ plans, best }) => plans.some((plan) => plan.lost === best.lost && [...plan.jobs, ...plan.monday].includes(job))).length).toBeGreaterThan(3);
  });

  const cure = ({ hotel }: Facts): readonly JobId[] => (hotel === 'desk' ? ['easy'] : hotel === 'model' ? ['cache'] : []);
  const repairs = ({ shared }: Facts): readonly JobId[] => (shared ? ['repair'] : ['repairFrank', 'repairNora']);
  const habits: Readonly<Record<string, (facts: Facts) => readonly JobId[]>> = {
    'do nothing': () => [],
    'whoever shouts first': (facts) => ['tell', ...cure(facts), 'stop', 'order', 'patch'],
    'Frank first': (facts) => ['patch', 'order', 'tell', ...cure(facts)],
    'Nora first': (facts) => ['order', 'tell', 'stop', ...repairs(facts)],
    'stop everything, then repair': (facts) => ['tell', 'stop', 'order', ...repairs(facts)],
    'repair at once': (facts) => [...repairs(facts), 'tell', 'order'],
    'make the model faster': () => ['cache', 'order', 'stop', 'patch', 'tell'],
    'only for today': () => ['tell', 'stop', 'order', 'patch'],
  };
  it.each(Object.keys(habits))('is never answered by a habit: %s', (name) => {
    for (const { facts, best } of answers) {
      const steps = habits[name]!(facts).map((slot): Step => ({ do: 'work', slot }));
      const { slots } = play(fridays.indexOf(facts), steps);
      expect(finish(facts, slots.filter((slot) => slot !== 'watch')).lost).toBeGreaterThan(best.lost);
    }
  });

  it('cannot be answered well without opening the papers', () => {
    // Whether there is one reader is written on the job cards, so somebody who does not look still knows that.
    for (const shared of [true, false]) {
      const same = answers.filter(({ facts }) => facts.shared === shared);
      const losses = same[0]!.plans.map((_, i) => mean(same.map(({ plans, best }) => plans[i]!.lost - best.lost)));
      expect(Math.min(...losses)).toBeGreaterThan(50);
    }
  });

  it('always leaves more than doing nothing, and still costs something on most Fridays', () => {
    for (const { facts, best } of answers) expect(finish(facts, []).lost - best.lost).toBeGreaterThan(100);
  });
});

describe('the hints', () => {
  const texts = [hints.phones.look, hints.phones.ask, ...Object.values(hints.phones.not), ...Object.values(ideas.phones!)];

  it('rule out only what no best plan does, on any Friday', () => {
    const wrong = Object.keys(hints.phones.not);
    expect(Object.keys(ideas.phones!)).toEqual(wrong);
    for (const { facts, plans, best } of answers) {
      const tried = new Set<string>();
      for (const { jobs, lost } of plans) {
        for (const monday of mondaysAfter(facts, jobs)) {
          const picked = phonesIdeas({ slots: jobs, monday });
          for (const idea of picked) tried.add(idea);
          if (lost > best.lost || !picked.length) continue;
          expect(friday(facts, jobs).lost + laterLost(facts, [...jobs, ...monday]) + spent(monday) * ODD_JOB).toBeGreaterThan(best.lost);
        }
      }
      expect([...tried].sort()).toEqual([...wrong].sort());
    }
  });

  it('see an idea only after a decision, and not in watching', () => {
    expect(phonesIdeas({ slots: [] })).toEqual([]);
    expect(phonesIdeas({ slots: ['watch', 'watch'] })).toEqual([]);
    expect(phonesIdeas({ slots: ['tell', 'watch', 'stop', 'order'] })).toEqual(['today', 'fires']);
    expect(phonesIdeas({ slots: ['tell', 'stop', 'order'], monday: ['easy'] })).toEqual(['fires']);
  });

  it('never name a job, because every job is right on some Friday', () => {
    for (const text of texts) for (const { name, short } of Object.values(jobInfo)) for (const word of [name, short]) expect(text.toLowerCase()).not.toContain(word.toLowerCase());
  });
});

describe('what the papers say', () => {
  const paper = (run: number) => PAPERS.map((id) => paperText(fridays[run]!, id).join(' '));

  it('tells all 24 Fridays apart, each fact in its own paper', () => {
    expect(new Set(fridays.map((_, run) => paper(run).join('\n'))).size).toBe(fridays.length);
    const says = (id: PaperId, facts: Facts) => paperText(facts, id).join(' ');
    for (const facts of fridays) {
      const { model, desk } = hotels[facts.hotel];
      expect(says('hotel', facts)).toContain(`the model needs ${model} s, the front desk ${desk} s`);
      expect(says('frank', facts)).toContain(`Frank gives ${facts.prices} price`);
      expect(says('nora', facts)).toContain(`leaves at ${clock(facts.truck * HALF_HOUR)}`);
      for (const id of ['frank', 'nora'] as const) expect(says(id, facts).includes('the same reader')).toBe(facts.shared);
    }
  });

  it('never says before the papers are open when the truck leaves', () => {
    for (const [run, facts] of fridays.entries()) {
      const state = (isOpen: boolean) => stateOf('nora', startPhones(run), friday(facts, []), 0, 5, isOpen);
      expect(state(false)).toBe('Order stuck');
      expect(state(true)).toContain(clock(facts.truck * HALF_HOUR));
    }
  });

  it('counts in the hotel’s table only what has already happened, and every email once', () => {
    for (const facts of fridays) {
      const { guests } = friday(facts, ['easy']);
      for (let now = 0; now <= CLOSING; now += HALF_HOUR) {
        const rows = rowsOf(guests, now);
        const { answered, left } = hotelBill(guests, now);
        const sum = (of: 'sent' | 'left' | 'came') => rows.reduce((total, row) => total + row[of], 0);
        expect([sum('sent'), sum('left')]).toEqual([answered, left]);
        expect(sum('came')).toBe(guests.filter(({ came }) => came < now).length);
      }
    }
  });
});
