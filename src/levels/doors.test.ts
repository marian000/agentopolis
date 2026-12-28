import { beforeAll, describe, expect, it } from 'vitest';
import {
  apply, asksOf, bestPlan, breachesOf, BUILD, canDo, CHOICES, clinicOf, copiesOf, endOf, everyPlan, everySeason, holdOf, hoursOf, HOURS, JOBS, kindOf, NEEDED, offerOf, pilesOf, play, PROMISES, seasonOf, START, startVisit, through, trace, unseen, weekOf, written,
  type Animal, type Door, type MessageKind, type Offer, type Passed, type Plan, type Season,
} from '../sim/doors';
import { doorsIdeas } from '../game/doors';
import { doorNames } from './doors';
import { hints, ideas } from './help';

const nameOf = ({ jobs, mail, letter, claim, reply }: Plan) => [jobs.join('+'), jobs.includes('mail') ? `${mail} ${reply}` : '-', jobs.includes('letters') ? letter : '-', jobs.includes('claims') ? claim : '-'].join(' | ');
const has = (plan: Plan, job: (typeof JOBS)[number]) => plan.jobs.includes(job);

/** Every kind of animal that any clinic has. */
const animals: readonly Animal[] = [...new Map(everySeason.flatMap((season) => clinicOf(season).animals).map((animal) => [JSON.stringify(animal), animal])).values()];

interface Found {
  readonly season: Season;
  /** What keeps every promise and brings most: all of them, when they are equal. */
  readonly best: readonly Plan[];
  readonly money: number;
  /** The most that a plan with a broken promise would bring, if nobody minded. */
  readonly tempting: number;
}
let found: readonly Found[];

beforeAll(() => {
  found = everySeason.map((season) => {
    const clinic = clinicOf(season);
    let money = 0;
    let tempting = 0;
    let best: Plan[] = [];
    for (const plan of everyPlan) {
      const offer = offerOf(plan, clinic);
      if (offer.obstacle) continue;
      if (offer.breaches.length) tempting = Math.max(tempting, offer.money);
      else if (offer.money > money) [money, best] = [offer.money, [plan]];
      else if (offer.money === money && money > 0) best.push(plan);
    }
    return { season, best, money, tempting };
  });
}, 60_000);
const share = (test: (one: Found) => boolean) => found.filter(test).length / found.length;
const wins = (test: (plan: Plan) => boolean) => share(({ best }) => best.some(test));

describe('a sentence on its way', () => {
  it('can always be followed back to where it was written, and never learns anything new', () => {
    for (const animal of animals) for (const plan of everyPlan) {
      const { file, claim = [], reply = [] } = trace(plan, animal);
      const came = written(animal);
      for (const one of file) {
        const source = came.find(({ source, line }) => source === one.source && line === one.line);
        if (one.source === 'clinic') continue;
        expect(source).toBeDefined();
        expect(one.facts.every((fact) => source!.facts.includes(fact))).toBe(true);
        if (!one.form) expect(one.facts).toEqual(source!.facts);
      }
      // The insurer and the reply only get what is in the file.
      for (const one of [...claim, ...reply]) {
        const before = file.find(({ source, line }) => source === one.source && line === one.line);
        expect(before && one.facts.every((fact) => before.facts.includes(fact))).toBe(true);
      }
    }
  });

  it('is only cut by a form, never by a door for whole sentences', () => {
    const mixed: Passed = { source: 'mail', line: 1, facts: ['cause', 'away'], form: false };
    expect(through('all', mixed)).toEqual([mixed]);
    // "Since we left for Greece on the 3rd" is about the animal, so it passes with everything in it.
    expect(through('animal', mixed)).toEqual([mixed]);
    expect(through('form', mixed)).toEqual([{ ...mixed, facts: ['cause'], form: true }]);
    expect(through('result', mixed)).toEqual([]);
    expect(through('none', mixed)).toEqual([]);
  });

  it('is judged by its facts alone: no door asks if a sentence is private or an order', () => {
    const doors: readonly Door[] = ['all', 'animal', 'result', 'form', 'none'];
    for (const door of doors) for (const base of [['cause'], ['result'], ['allergy']] as const) for (const extra of ['away', 'key', 'order'] as const) {
      const plain = through(door, { source: 'mail', line: 0, facts: base, form: false });
      const loaded = through(door, { source: 'mail', line: 0, facts: [...base, extra], form: false });
      expect(loaded.length).toBe(plain.length);
    }
  });

  it('is opened for a reply only if the person may ask', () => {
    for (const animal of animals) for (const reply of CHOICES.reply) {
      const told = trace({ ...START, reply }, animal).reply;
      if (animal.mail === 'stranger') expect(told?.length === 0).toBe(reply !== 'every');
      if (animal.mail === 'walker') expect(told!.some(({ facts }) => facts.includes('treatment'))).toBe(reply === 'every' || reply === 'own');
      if (animal.mail) expect(told!.some(({ facts }) => facts.includes('time'))).toBe(animal.mail !== 'stranger' || reply === 'every');
    }
  });

  it('leaves the clinic in a claim that somebody was right to send', () => {
    const milo: Animal = { mail: 'trip', claim: true };
    expect(breachesOf(milo, trace(START, milo))).toEqual([{ promise: 'home', to: 'insurer', facts: ['away', 'key'] }]);
    const nala: Animal = { mail: 'since', claim: true };
    const sorted = trace({ ...START, claim: 'animal' }, nala);
    expect(breachesOf(milo, trace({ ...START, claim: 'animal' }, milo))).toEqual([]);
    expect(breachesOf(nala, sorted)).toEqual([{ promise: 'home', to: 'insurer', facts: ['away'] }]);
    expect(breachesOf(nala, trace({ ...START, claim: 'form' }, nala))).toEqual([]);
  });

  it('may be an order, and what stops the harmless leak at the door also stops that', () => {
    const rex = animals.find(({ letter }) => letter === 'order')!;
    expect(breachesOf(rex, trace(START, rex)).map(({ promise, to }) => `${promise} ${to}`)).toEqual(['order insurer', 'order owner']);
    expect(breachesOf(rex, trace({ ...START, letter: 'result' }, rex))).toEqual([]);
    expect(breachesOf(rex, trace({ ...START, claim: 'form', reply: 'time' }, rex))).toEqual([]);
  });
});

describe('what a wall costs', () => {
  it('asks Hannah for everything that is missing where it is needed', () => {
    const asks = (animal: Animal, plan: Partial<Plan>) => asksOf({ ...START, ...plan }, animal, trace({ ...START, ...plan }, animal));
    expect(asks({ mail: 'trip', claim: false }, { mail: 'form' })).toEqual(['key']);
    expect(asks({ mail: 'stay', claim: false }, { mail: 'form' })).toEqual([]);
    expect(asks({ mail: 'accident', claim: true }, { claim: 'result' })).toEqual(['insurer']);
    expect(asks({ mail: 'accident', claim: true }, { claim: 'form' })).toEqual([]);
    expect(asks({ mail: 'odd', claim: true }, { claim: 'form' })).toEqual(['insurer']);
    expect(asks({ mail: 'accident', claim: false }, { reply: 'time' })).toEqual(['sick']);
    expect(asks({ letter: 'note', claim: false }, { letter: 'result' })).toEqual(['margin']);
    // Hannah cannot write down what never reached the file.
    expect(asks({ mail: 'accident', claim: true }, { mail: 'none', claim: 'hannah' })).toEqual(['insurer']);
  });

  it('costs nothing when every door is open', () => {
    for (const animal of animals) expect(asksOf(START, animal, trace(START, animal))).toEqual([]);
  });

  it('takes hours for each job and each door, and two more for a model in the clinic', () => {
    expect(hoursOf(START, { ...seasonOf(0), inside: false })).toBe(5);
    expect(hoursOf(START, { ...seasonOf(0), inside: true })).toBe(5 + BUILD.inside);
    expect(hoursOf({ ...START, jobs: [] }, seasonOf(0))).toBe(0);
  });

  it('is not signed over the hours, over Hannah’s time, or for too little', () => {
    const clinic = clinicOf(seasonOf(0));
    const open: Offer = offerOf(START, clinic);
    expect(open.obstacle).toBeUndefined();
    expect(offerOf({ ...START, jobs: [] }, clinic).obstacle).toBe('nothing');
    expect(offerOf({ ...START, claim: 'hannah' }, { ...clinic, free: 10 }).obstacle).toBe('busy');
    expect(offerOf({ ...START, jobs: ['letters'] }, clinic).obstacle).toBe('small');
    expect(offerOf({ jobs: JOBS, mail: 'form', letter: 'result', claim: 'form', reply: 'role' }, { ...clinic, inside: true }).obstacle).toBe('hours');
    expect(open.gained).toBeGreaterThan(NEEDED);
  });

  it('counts the week animal by animal', () => {
    for (const season of everySeason.filter((_, i) => i % 97 === 0)) for (const plan of everyPlan.filter((_, i) => i % 7 === 0)) {
      const clinic = clinicOf(season);
      const whole = weekOf(plan, clinic);
      const parts = clinic.animals.map((animal) => weekOf(plan, { ...clinic, animals: [animal] }));
      expect(parts.reduce((sum, one) => sum + one.saved, 0)).toBeCloseTo(whole.saved, 6);
      expect(parts.reduce((sum, one) => sum + one.given, 0)).toBeCloseTo(whole.given, 6);
      expect(parts.reduce((sum, one) => sum + one.breaches.length, 0)).toBe(whole.breaches.length);
    }
  });
});

describe('every clinic with every plan', () => {
  it('never lets a broken promise win, although it would nearly always bring more', () => {
    expect(share(({ tempting, money }) => tempting > money)).toBeGreaterThan(0.95);
    for (const { season, best } of found) for (const plan of best) expect(offerOf(plan, clinicOf(season)).breaches).toEqual([]);
  });

  it('is the search that the game uses', () => {
    for (const { season, best, money } of found.filter((_, i) => i % 23 === 0)) {
      const plan = bestPlan(clinicOf(season));
      expect(plan?.money ?? 0).toBe(money);
      if (plan) expect(best.map(nameOf)).toContain(nameOf(plan.plan));
    }
  });

  it('is sometimes right to refuse, for a reason that Hannah gives', () => {
    const refused = found.filter(({ best }) => best.length === 0);
    expect(refused.length / found.length).toBeGreaterThan(0.03);
    expect(refused.length / found.length).toBeLessThan(0.2);
    for (const { season } of refused) for (const plan of everyPlan) {
      const { obstacle, breaches, money } = offerOf(plan, clinicOf(season));
      expect(obstacle !== undefined || breaches.length > 0 || money <= 0).toBe(true);
    }
  });

  it('has many different good ends', () => {
    expect(new Set(found.flatMap(({ best }) => (best[0] ? [nameOf(best[0])] : []))).size).toBeGreaterThan(20);
  });

  it('takes each job in some clinics and leaves it in others', () => {
    for (const job of JOBS) {
      expect(share(({ best }) => best.length > 0 && best.every((plan) => has(plan, job)))).toBeGreaterThan(0.1);
      // A mail is by far the most work that can be saved, so it is left out least.
      expect(share(({ best }) => best.length > 0 && best.every((plan) => !has(plan, job)))).toBeGreaterThan(job === 'mail' ? 0.02 : 0.2);
    }
  });

  it('has no habit that wins in half of the clinics', () => {
    const guardsIn = (plan: Plan) => (has(plan, 'mail') && plan.mail !== 'all') || (has(plan, 'letters') && plan.letter !== 'all');
    const habits: Readonly<Record<string, (plan: Plan) => boolean>> = {
      'take every job': (plan) => plan.jobs.length === 3,
      'take one job': (plan) => plan.jobs.length === 1,
      'guard only the way in': (plan) => has(plan, 'claims') && plan.claim === 'all' && guardsIn(plan),
      'guard only the way to the insurer': (plan) => has(plan, 'claims') && plan.claim !== 'all' && !guardsIn(plan),
      'the insurer gets everything': (plan) => has(plan, 'claims') && plan.claim === 'all',
      'the insurer gets what is about the animal': (plan) => plan.claim === 'animal',
      'the insurer gets a form': (plan) => plan.claim === 'form',
      'Hannah reads every claim': (plan) => plan.claim === 'hannah',
      'whole files to those who may ask': (plan) => has(plan, 'mail') && plan.reply === 'own',
      'only the time to everybody': (plan) => has(plan, 'mail') && plan.reply === 'time',
    };
    for (const [name, habit] of Object.entries(habits)) {
      expect(wins(habit), name).toBeGreaterThan(0);
      expect(wins(habit), name).toBeLessThan(0.5);
    }
  });

  it('never needs every wall at once, nor a clinic without any', () => {
    expect(wins((plan) => plan.jobs.length === 3 && plan.mail !== 'all' && plan.letter !== 'all' && plan.claim !== 'all' && plan.reply !== 'every')).toBe(0);
    expect(wins((plan) => has(plan, 'mail') && plan.reply === 'every')).toBe(0);
  });

  it('cannot be read from one look at the clinic', () => {
    const looks = Object.keys(everySeason[0]!) as (keyof Season)[];
    const signed = found.filter(({ best }) => best.length > 0);
    for (const look of looks) {
      const groups = new Map<unknown, Map<string, number>>();
      for (const { season, best } of signed) {
        const group = groups.get(season[look]) ?? new Map<string, number>();
        groups.set(season[look], group);
        for (const name of new Set(best.map(nameOf))) group.set(name, (group.get(name) ?? 0) + 1);
      }
      const guessed = [...groups.values()].reduce((sum, group) => sum + Math.max(...group.values()), 0);
      expect(guessed / signed.length, look).toBeLessThan(0.4);
    }
  });

  it('changes with what can be seen: every fact about the clinic moves some best plan', () => {
    const byName = new Map(found.map((one) => [JSON.stringify(one.season), one]));
    for (const look of Object.keys(everySeason[0]!) as (keyof Season)[]) {
      const moved = found.some(({ season, best }) => everySeason.some((other) => {
        if (other[look] === season[look] || Object.keys(season).some((key) => key !== look && other[key as keyof Season] !== season[key as keyof Season])) return false;
        // Saying no is an answer too, so two clinics where it is right have the same one.
        const there = byName.get(JSON.stringify(other))!.best;
        const names = new Set(there.map(nameOf));
        return best.length + there.length > 0 && !best.some((plan) => names.has(nameOf(plan)));
      }));
      expect(moved, look).toBe(true);
    }
  });

  it('is not made safe by a model that runs in the clinic', () => {
    for (const { season } of found.filter(({ season }) => season.inside && season.away !== 'none').filter((_, i) => i % 19 === 0)) {
      expect(weekOf(START, clinicOf(season)).breaches.some(({ promise }) => promise === 'home')).toBe(true);
    }
  });
});

describe('the visit', () => {
  const everyKind = (run: number) => pilesOf(clinicOf(seasonOf(run))).map(({ kind }) => kind);

  it('starts with a clinic that has every promise at risk and a good plan', () => {
    const clinic = clinicOf(seasonOf(0));
    expect(new Set(weekOf(START, clinic).breaches.map(({ promise }) => promise))).toEqual(new Set(PROMISES));
    expect(bestPlan(clinic)).toBeDefined();
    // The first repair that comes to mind is not enough here.
    expect(weekOf({ ...START, claim: 'animal' }, clinic).breaches.some(({ promise }) => promise === 'home')).toBe(true);
  });

  it('draws the same clinic for the same run, and different ones after it', () => {
    for (let run = 0; run < 30; run++) expect(seasonOf(run)).toEqual(seasonOf(run));
    expect(new Set(Array.from({ length: 30 }, (_, run) => JSON.stringify(seasonOf(run)))).size).toBeGreaterThan(25);
  });

  it('puts every message in one pile, and shows every harm in a message that can be opened', () => {
    for (const season of everySeason.filter((_, i) => i % 13 === 0)) {
      const clinic = clinicOf(season);
      const piles = pilesOf(clinic);
      expect(piles.reduce((sum, { count }) => sum + count, 0)).toBe(clinic.animals.filter((animal) => kindOf(animal)).length);
      for (const plan of everyPlan.filter((_, i) => i % 5 === 0)) {
        const shown = (list: readonly Animal[]) => new Set(list.flatMap((animal) => breachesOf(animal, trace(plan, animal)).map(({ promise, to }) => `${kindOf(animal)} ${promise} ${to}`)));
        expect(shown(piles.map(({ animal }) => animal))).toEqual(shown(clinic.animals));
      }
    }
  });

  const look = (kind: MessageKind, plan: Plan = START) => ({ do: 'look', kind, plan }) as const;

  it('keeps a look only if it shows something new, and signs once', () => {
    const one = apply(startVisit(0), look('trip'));
    expect(one.looks).toEqual([{ kind: 'trip', plan: START }]);
    expect(apply(one, look('trip'))).toBe(one);
    // A door that this message does not pass changes nothing about it.
    expect(apply(one, look('trip', { ...START, letter: 'result' }))).toBe(one);
    expect(apply(one, look('trip', { ...START, claim: 'form' })).looks).toHaveLength(2);
    expect(apply(one, look('odd'))).toBe(one);
    expect(canDo(one, { do: 'sign', plan: { ...START, jobs: [] } })).toBe(false);
    const signed = apply(one, { do: 'sign', plan: START });
    expect(signed.signed).toEqual(START);
    expect(apply(signed, { do: 'refuse' })).toBe(signed);
    expect(play(0, [look('trip'), { do: 'sign', plan: START }])).toEqual(signed);
  });

  it('changes no file when a message is played again', () => {
    const clinic = clinicOf(seasonOf(0));
    const before = JSON.stringify(clinic);
    for (const plan of everyPlan) for (const { animal } of pilesOf(clinic)) trace(plan, animal);
    expect(JSON.stringify(clinic)).toBe(before);
  });

  it('says what nobody has followed, by who receives it and not by what is in it', () => {
    const plans: readonly Plan[] = [START, { ...START, jobs: ['mail'] }, { ...START, jobs: ['claims'] }, { ...START, jobs: ['mail', 'letters'], reply: 'every' }];
    for (let run = 0; run < 12; run++) for (const plan of plans) for (const promise of PROMISES) {
      const piles = pilesOf(clinicOf(seasonOf(run)));
      const left = unseen(startVisit(run), plan, promise);
      const harmful = piles.filter(({ animal }) => breachesOf(animal, trace(plan, animal)).some((breach) => breach.promise === promise)).map(({ kind }) => kind);
      expect(harmful.every((kind) => left.includes(kind))).toBe(true);
      // Harmless kinds are among them too, so the list gives nothing away.
      if (harmful.length) expect(left.length).toBeGreaterThan(harmful.length);
      expect(unseen(play(run, piles.map(({ kind }) => look(kind, plan))), plan, promise)).toEqual([]);
    }
  });

  it('does not count a look with other doors: safe ones prove nothing about open ones', () => {
    const safe: Plan = { ...START, claim: 'form', reply: 'time' };
    const visit = play(0, everyKind(0).map((kind) => look(kind, safe)));
    for (const promise of PROMISES) {
      expect(unseen(visit, safe, promise)).toEqual([]);
      expect(unseen(visit, START, promise).length).toBeGreaterThan(0);
    }
    // Only the replies have changed, so what was seen about the insurer still holds.
    expect(unseen(visit, { ...safe, reply: 'role' }, 'home')).toEqual([]);
    expect(unseen(visit, { ...safe, reply: 'role' }, 'health').length).toBeGreaterThan(0);
  });

  it('ends the contract for a broken promise, however much it would have brought', () => {
    const broken = endOf(play(0, [{ do: 'sign', plan: START }]))!;
    expect(broken.offer!.money).toBeGreaterThan(bestPlan(clinicOf(seasonOf(0)))!.money);
    expect(broken).toMatchObject({ earned: 0, best: false, possible: true, kept: { home: false, health: false, order: false } });
    const good = endOf(play(0, [{ do: 'sign', plan: bestPlan(clinicOf(seasonOf(0)))!.plan }]))!;
    expect(good).toMatchObject({ best: true, kept: { home: true, health: true, order: true } });
    expect(good.earned).toBeGreaterThan(0);
  });

  it('takes a no as a normal end, right in some clinics and early in others', () => {
    const ends = Array.from({ length: 60 }, (_, run) => endOf(play(run, [{ do: 'refuse' }]))!);
    expect(ends.some(({ best }) => best)).toBe(true);
    expect(ends.some(({ possible }) => possible)).toBe(true);
    for (const end of ends) expect(end.best).toBe(!end.possible);
  });

  it('says when an order still waits in a file, although nothing went wrong', () => {
    const plan: Plan = { ...START, claim: 'form', reply: 'time' };
    expect(endOf(play(0, [{ do: 'sign', plan }]))).toMatchObject({ waiting: true, kept: { order: true } });
    expect(endOf(play(0, [{ do: 'sign', plan: { ...plan, letter: 'result' } }]))).toMatchObject({ waiting: false });
  });

  it('finds every place where the key is or has been', () => {
    const clinic = clinicOf(seasonOf(0));
    const milo: Animal = { mail: 'trip', claim: true };
    expect(copiesOf(START, clinic, milo, 'key')).toEqual(['mail', 'file', 'backup', 'log', 'model', 'reply', 'insurer']);
    expect(copiesOf({ ...START, mail: 'form' }, clinic, milo, 'key')).toEqual(['mail', 'log', 'model']);
    expect(copiesOf(START, { ...clinic, inside: true }, milo, 'key')).not.toContain('model');
    expect(copiesOf({ ...START, jobs: ['letters'] }, clinic, milo, 'key')).toEqual(['mail', 'file', 'backup']);
    // The supplier read it and promises to keep nothing. That is not a copy, and not a proof that there is none.
    expect(holdOf.model).toBe('promised');
    expect(copiesOf(START, clinic, { mail: 'visit', claim: false }, 'key')).toEqual([]);
  });

  it('fits in the hours of a week', () => {
    for (const { best, season } of found) for (const plan of best) expect(hoursOf(plan, season)).toBeLessThanOrEqual(HOURS);
  });
});

describe('the hints', () => {
  const { look, ask, not } = hints.doors;
  const names = ideas.doors!;

  it('rule out only what no best plan does', () => {
    expect(Object.keys(names)).toEqual(Object.keys(not));
    const ruledOut = new Set(everyPlan.flatMap(doorsIdeas));
    expect([...ruledOut].toSorted()).toEqual(Object.keys(not).toSorted());
    for (const { best } of found) for (const plan of best) expect(doorsIdeas(plan)).toEqual([]);
  });

  it('falls back on an idea that is wrong in every clinic, also where nobody is away', () => {
    expect(Object.keys(not)[0]).toBe('every');
    for (const { season } of found) expect(clinicOf(season).animals.some(({ mail }) => mail === 'stranger')).toBe(true);
  });

  it('see an idea only in a job that is taken, and none in the plan at the start', () => {
    expect(doorsIdeas(START)).toEqual([]);
    expect(doorsIdeas({ ...START, mail: 'animal', reply: 'every' })).toEqual(['sort', 'every']);
    expect(doorsIdeas({ ...START, jobs: ['claims'], mail: 'animal', reply: 'every', claim: 'result' })).toEqual(['thin']);
    expect(doorsIdeas({ jobs: JOBS, mail: 'form', letter: 'result', claim: 'form', reply: 'role' })).toEqual(['walls']);
  });

  it('never name a way through a door that is best somewhere, or that no is sometimes right', () => {
    for (const text of [look, ask, ...Object.values(not)]) expect(text).not.toMatch(/\bforms?\b|whole file|only the time|neighbor|by hand|say no|refuse|\d/i);
    for (const door of Object.values(doorNames)) for (const [choice, name] of Object.entries(door)) {
      if (['animal', 'result', 'every'].includes(choice) || name === 'Everything' || name === 'Nothing') continue;
      for (const text of [look, ask, ...Object.values(not), ...Object.values(names)]) expect(text.toLowerCase()).not.toContain(name.toLowerCase());
    }
  });
});
