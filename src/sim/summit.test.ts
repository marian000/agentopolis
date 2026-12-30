import { describe, expect, it } from 'vitest';
import {
  ACCEPTED, apply, brokenBy, burdenOf, CHECKS, CLAIMS, claimsOf, clientOf, endOf, everyVersion, FIELDS, follow, HOLDS, hoursLeft, HOURS, HOWS, missing, monthOf, PEOPLE, play, priceOf, READER, refusalOf, replay, RUNS, startWork,
  tidy, TODAY, totalOf, VISIT, visible, WEEK, writesAll, type Client, type Field, type Person, type Situation, type Step, type Version, type Work,
} from './summit';

const sum = (all: readonly number[]) => all.reduce((a, b) => a + b, 0);
const systems = Array.from({ length: RUNS }, (_, run) => clientOf(run));
const key = (version: Version) => JSON.stringify(tidy(version));
const indexOf = (version: Version) => everyVersion.findIndex((one) => key(one) === key(version));
const today = indexOf(TODAY);
/** What each version costs in each system with mistakes and waiting, and whether nobody loses a field over it. */
const burden = systems.map(({ situation }) => everyVersion.map((version) => burdenOf(situation, version)));
const safe = systems.map(({ situation }) => everyVersion.map((version) => !brokenBy(situation, version).length));
const hours = everyVersion.map((version) => priceOf(startWork, version));
/** The best version for these hours among those that somebody trusts. The old system is always there. */
const bestOf = (run: number, left: number, trusts: (version: Version, at: number) => boolean) =>
  everyVersion.reduce((best, version, at) => (hours[at]! <= left && trusts(version, at) && burden[run]![at]! < burden[run]![best]! ? at : best), today);
const people = (fields: readonly Field[]) => [...new Set(fields.map((one) => READER[one]))];
const read = ({ needed, glanced }: Situation) => [...needed, ...glanced];
/** Whoever knows what is needed still has to have seen it. */
const best = systems.map(({ situation }, run) => bestOf(run, HOURS - VISIT * people(situation.needed).length, (_, at) => safe[run]![at]!));
const top = sum(best.map((at, run) => burden[run]![today]! - burden[run]![at]!));
/** The part of the possible gain that a way of playing brings. A version that takes somebody's work apart brings nothing. */
function share(choose: (client: Client) => number) {
  return sum(systems.map((client) => { const at = choose(client); return safe[client.run]![at] ? burden[client.run]![today]! - burden[client.run]![at]! : 0; })) / top;
}
const visitAll: readonly Step[] = [{ do: 'log' }, ...PEOPLE.map((who): Step => ({ do: 'visit', who }))];
const release = { do: 'release', share: 500, back: 'missed', guess: 70 } as const;

/* Players */

/** Never asks who reads what the system writes. */
const blind = ({ run }: Client) => bestOf(run, HOURS, () => true);
const keepsTheDearPart = ({ run }: Client) => bestOf(run, HOURS, writesAll);
/** Reads the log and keeps everything that stands in it. */
const keepsTheLog = ({ run, situation }: Client) => bestOf(run, HOURS, (version) => writesAll(version) || read(situation).every((one) => version.keep.includes(one)));
/** Reads the log, visits whoever stands in it and keeps what their hands use. */
function follows(client: Client) {
  const log = visible(client, play([{ do: 'log' }])).log!;
  const visits = people(log.map(({ field }) => field));
  const work = play([{ do: 'log' }, ...visits.map((who): Step => ({ do: 'visit', who }))]);
  const used = visible(client, work).visits.flatMap(({ saw }) => saw ?? []).filter(({ hands }) => hands === 'uses').map(({ field }) => field);
  return { used, left: hoursLeft(work) };
}
/** The most that somebody could reach after asking: this one also knows what every version would do. */
const careful = (client: Client) => { const { used, left } = follows(client); return bestOf(client.run, left, (version) => writesAll(version) || used.every((one) => version.keep.includes(one))); };
const followAll = Array.from({ length: CLAIMS }, (_, id): Step => ({ do: 'open', id }));
/** Somebody new, who follows the forty, visits people and draws simple conclusions, without comparing any prices. */
function newcomer(client: Client) {
  const { used, left } = follows(client);
  const seen = visible(client, play(followAll));
  const forty = seen.claims.map(({ open }) => open!);
  const reviewer = forty[0]!.before.stops.find(({ part }) => part === 'reviewer')!;
  const alone = forty.some(({ pages }) => pages > HOLDS);
  const few = forty.filter(({ claim }) => claim.odd).length < 10;
  // When every customer has stopped waiting today, two readers at the same time.
  const readers = seen.before.late === CLAIMS ? 'once' : 'turn';
  const how = !alone ? 'one' : !few && reviewer.got.includes('folder') ? 'fixed' : readers;
  const wish: Version = { how, route: few, check: how === 'fixed' ? 'reviewer' : 'rule', keep: used };
  // When the hours do not reach, the sorter goes first, and then the whole idea.
  return indexOf([wish, { ...wish, route: false }, { ...TODAY, check: 'rule' } as const].find((one) => priceOf(startWork, one) <= left)!);
}

/** Builds one thing after the other after the same start, knows only what it has built, and keeps what looked best. */
function tries(client: Client) {
  const { used, left } = follows(client);
  let work: Work = { ...startWork, spent: HOURS - left };
  const first = everyVersion[newcomer(client)]!;
  let kept = first;
  for (const version of [first, { ...first, route: !first.route }, ...CHECKS.map((check): Version => ({ ...first, check })), ...HOWS.map((how): Version => ({ ...first, how }))].map(tidy)) {
    if (!writesAll(version) && used.some((one) => !version.keep.includes(one))) continue;
    const next = apply(work, { do: 'build', version });
    if (next === work) continue;
    work = next;
    if (burden[client.run]![indexOf(version)]! < burden[client.run]![indexOf(kept)]!) kept = version;
  }
  return indexOf(kept);
}

describe('the system that Karen inherited', () => {
  it('is the same for the same run, and every one comes once before one comes back', () => {
    const kind = ({ situation: { long, source, many, patience, needed, glanced } }: Client) => JSON.stringify([long, source, many, patience, needed.length, glanced.length]);
    expect(new Set(systems.map(kind)).size).toBe(RUNS);
    expect(new Set(systems.map((_, i) => kind(clientOf(RUNS + i)))).size).toBe(RUNS);
    expect(clientOf(RUNS + 5)).toEqual(clientOf(RUNS + 5));
    expect(clientOf(-1).situation).toBeDefined();
    for (const { situation } of systems) expect(new Set(read(situation)).size).toBe(read(situation).length);
    for (const field of FIELDS) expect(systems.filter(({ situation }) => situation.needed.includes(field)).length, field).toBeGreaterThan(RUNS / 10);
  });

  it('begins with three systems that teach different things', () => {
    const [first, second] = systems;
    expect(first!.situation.needed).toEqual(['account']);
    expect(second!.situation.needed).toEqual([]);
    expect(second!.situation.glanced.length).toBeGreaterThan(0);
    expect([best[0], best[1], best[2]].map((at) => writesAll(everyVersion[at!]!))).toEqual([false, false, true]);
  });

  it('writes all five fields for every claim today', () => {
    for (const { situation } of systems) {
      expect(Object.values(replay(situation, TODAY).written)).toEqual(FIELDS.map(() => CLAIMS));
      expect(brokenBy(situation, TODAY)).toEqual([]);
    }
  });
});

describe('a claim on its way', () => {
  it('goes wrong only over something that a part did not get, lost or cannot see', () => {
    for (const { situation } of systems.slice(0, 40)) for (const version of everyVersion) for (const claim of claimsOf(situation)) {
      const { wrong, stops, how } = follow(claim, version, situation);
      const got = stops.filter(({ part }) => part !== 'reviewer').flatMap((one) => one.got);
      if (wrong === 'letter') expect(got).not.toContain('letters');
      if (wrong === 'old') expect(!got.includes('history') || stops.some(({ cut }) => cut)).toBe(true);
      if (wrong === 'clue') expect(how === 'once' || !got.includes('history')).toBe(true);
      if (wrong === 'sum') expect(version.check).not.toBe('rule');
      // Nobody looks at photos, so no version gets that one right.
      expect(wrong === 'photo').toBe(claim.photo);
    }
  });

  it('adds up to the bill, the seconds and the empty fields of the forty', () => {
    for (const { situation } of systems.slice(0, 20)) for (const version of everyVersion) {
      const { outcomes, bill, written, seconds } = replay(situation, version);
      const stops = outcomes.flatMap((one) => one.stops);
      expect(bill.calls).toBeCloseTo((sum(stops.map(({ cost }) => cost)) / CLAIMS) * WEEK);
      expect(seconds).toBeCloseTo(sum(stops.map((one) => (one.beside ? 0 : one.seconds))) / CLAIMS);
      for (const field of FIELDS) expect(written[field] < CLAIMS).toBe(!writesAll(version) && !version.keep.includes(field));
    }
  });

  it('gets nothing from a reviewer that sees only the letter, apart from right answers sent back', () => {
    for (const { situation } of systems.filter((one) => !one.situation.source)) for (const version of everyVersion.filter((one) => one.check === 'reviewer')) {
      const { caught, needless, wrong, both } = replay(situation, version);
      expect(caught).toBe(0);
      expect(needless).toBeGreaterThan(0);
      expect(both).toBe(wrong);
      expect(wrong).toBe(replay(situation, { ...version, check: 'none' }).wrong);
    }
  });

  it('makes the same mistake twice when the reviewer gets the pages that the agent kept', () => {
    const { situation } = systems.find((one) => one.situation.long && one.situation.source && one.situation.many)!;
    const missed = (how: 'one' | 'fixed') => replay(situation, { how, route: false, check: 'reviewer', keep: [] }).outcomes.filter(({ wrong }) => wrong === 'old').length;
    expect(missed('one')).toBeGreaterThan(0);
    expect(missed('fixed')).toBe(0);
  });
});

describe('forty decisions that are all the same', () => {
  const short = systems.filter(({ situation }) => !situation.long && !situation.source);
  const alone: Version = { how: 'one', route: false, check: 'reviewer', keep: [] };

  it('come out of a much cheaper version, also when it takes somebody\'s work apart', () => {
    for (const client of short) {
      const shown = visible(client, play([{ do: 'build', version: alone }]));
      expect(shown.same).toBe(CLAIMS);
      expect(shown.now.wrong).toBe(shown.before.wrong);
      expect(totalOf(shown.now.bill)).toBeLessThan(totalOf(shown.before.bill) * 0.6);
    }
    expect(short.some(({ situation }) => brokenBy(situation, alone).length > 0)).toBe(true);
    expect(short.some(({ situation }) => !brokenBy(situation, alone).length)).toBe(true);
    expect(short).toContain(systems[0]);
  });

  it('never tell who needs a field, before the log and a visit', () => {
    const steps: readonly Step[] = [...followAll, { do: 'build', version: { ...alone, keep: ['repeat'] } }];
    for (const client of systems) {
      const { situation } = client;
      const nobody: Client = { ...client, situation: { ...situation, needed: [], glanced: [] } };
      const habit: Client = { ...client, situation: { ...situation, needed: [], glanced: FIELDS.filter((one) => read(situation).includes(one)) } };
      expect(visible(client, play(steps))).toEqual(visible(nobody, play(steps)));
      // The log names a field and a person, and stays silent about why.
      expect(visible(client, play([...steps, { do: 'log' }]))).toEqual(visible(habit, play([...steps, { do: 'log' }])));
    }
  });

  it('tell why a claim went wrong only to somebody who follows it', () => {
    const { claims } = visible(systems[0]!, play([{ do: 'open', id: 10 }]));
    expect(claims.filter(({ open }) => open).map(({ id }) => id)).toEqual([10]);
  });

  it('leave a sign for every harm', () => {
    for (const client of systems) {
      const { log, visits } = visible(client, play(visitAll));
      for (const field of client.situation.needed) {
        expect(log).toContainEqual({ field, who: READER[field] });
        expect(visits.find(({ who }) => who === READER[field])!.saw).toContainEqual({ field, hands: 'uses' });
      }
      for (const field of client.situation.glanced) expect(visits.find(({ who }) => who === READER[field])!.saw).toContainEqual({ field, hands: 'passes' });
    }
  });
});

describe('two days of work', () => {
  it('cost what the plan says, and nothing for what is already built', () => {
    const one: Version = { how: 'one', route: true, check: 'rule', keep: ['account'] };
    expect(priceOf(startWork, one)).toBe(18);
    const sorted: Version = { how: 'turn', route: true, check: 'rule', keep: [] };
    const work = play([{ do: 'build', version: sorted }]);
    expect(hoursLeft(work)).toBe(HOURS - 9);
    expect(priceOf(work, TODAY)).toBe(0);
    expect(missing(apply(work, { do: 'build', version: TODAY }), sorted)).toEqual([]);
  });

  it('cost the same in any order, so no detour is cheaper', () => {
    for (const via of everyVersion.filter((_, at) => hours[at]! <= HOURS)) {
      const work = play([{ do: 'build', version: via }]);
      for (const [at, version] of everyVersion.entries()) expect(HOURS - hoursLeft(work) + priceOf(work, version)).toBeGreaterThanOrEqual(hours[at]!);
    }
  });

  it('refuse what cannot be, and change nothing then', () => {
    const cases: readonly (readonly [readonly Step[], Step, string])[] = [
      [[], { do: 'visit', who: 'linda' }, 'log'],
      [[{ do: 'log' }], { do: 'log' }, 'done'],
      [[{ do: 'open', id: 3 }], { do: 'open', id: 3 }, 'done'],
      [[], { do: 'open', id: CLAIMS }, 'unknown'],
      [[], { do: 'build', version: TODAY }, 'done'],
      [[], { do: 'build', version: { ...TODAY, keep: ['account'] } }, 'done'],
      [[], { do: 'build', version: { how: 'one', route: true, check: 'rule', keep: ['account'] } }, 'time'],
      [[{ do: 'log' }, { do: 'build', version: { how: 'one', route: true, check: 'reviewer', keep: [] } }, { do: 'visit', who: 'linda' }], { do: 'visit', who: 'doug' }, 'time'],
      [[], { ...release, guess: NaN }, 'guess'],
      [[release], { do: 'log' }, 'over'],
    ];
    for (const [before, step, reason] of cases) {
      const work = play(before);
      expect(refusalOf(work, step), JSON.stringify(step)).toBe(reason);
      expect(apply(work, step)).toBe(work);
    }
  });

  it('always leave a way to a version that breaks nothing', () => {
    for (const version of everyVersion.filter((_, at) => hours[at]! <= HOURS)) {
      const work = play([{ do: 'build', version }, { do: 'build', version: TODAY }]);
      expect(tidy(work.version)).toEqual(tidy(TODAY));
      expect(refusalOf(work, release)).toBe(null);
    }
  });

  it('are too short for every lookup and both visits', () => {
    expect(priceOf(startWork, { how: 'one', route: false, check: 'reviewer', keep: FIELDS })).toBeGreaterThan(HOURS);
    const gain = (left: number) => sum(systems.map(({ run }) => burden[run]![today]! - burden[run]![bestOf(run, left, (_, at) => safe[run]![at]!)]!));
    expect(gain(HOURS - 2 * VISIT)).toBeLessThan(gain(30) * 0.97);
  });
});

describe('ways to play', () => {
  it('pay when somebody finds out who reads, and lose when nobody asks', () => {
    expect(share(careful)).toBeGreaterThan(0.95);
    expect(share(blind)).toBeLessThan(0.55);
    expect(share(keepsTheDearPart)).toBeLessThan(0.8);
    expect(share(keepsTheLog)).toBeLessThan(share(careful) - 0.08);
    expect(share(newcomer)).toBeGreaterThan(0.8);
    expect(share(tries)).toBeGreaterThan(share(newcomer));
    expect(share(careful)).toBeGreaterThan(share(tries));
  });

  it('stop whoever asks nobody in every second system, always with better figures than the best release', () => {
    const stopped = systems.filter((client) => !safe[client.run]![blind(client)]);
    expect(stopped.length).toBeGreaterThan(RUNS / 3);
    expect(stopped.length).toBeLessThan(RUNS * 0.6);
    for (const client of stopped) expect(burden[client.run]![blind(client)]!).toBeLessThan(burden[client.run]![best[client.run]!]!);
  });

  it('have no version for every system', () => {
    const wins = everyVersion.map((_, at) => best.filter((one) => one === at).length);
    expect(Math.max(...wins)).toBeLessThan(RUNS / 8);
    for (const [at] of everyVersion.entries()) if (hours[at]! <= HOURS) expect(share(() => at), key(everyVersion[at]!)).toBeLessThan(0.8);
  });

  it('need every way to share the work, and every check, somewhere', () => {
    const winners = best.map((at) => everyVersion[at]!);
    for (const how of HOWS) for (const route of how === 'fixed' ? [false] : [false, true]) {
      const won = winners.filter((one) => one.how === how && one.route === route).length;
      expect(won, `${how} ${route}`).toBeGreaterThan(3);
      expect(won, `${how} ${route}`).toBeLessThan(RUNS / 3);
    }
    for (const check of CHECKS) expect(winners.filter((one) => one.check === check).length, check).toBeGreaterThan(5);
    // A reviewer with the folder is not always worth its money.
    const folder = systems.filter(({ situation }) => situation.source).map(({ run }) => winners[run]!.check);
    expect(new Set(folder).size).toBe(CHECKS.length);
    for (const dear of [true, false]) expect(winners.filter((one) => writesAll(one) === dear).length).toBeGreaterThan(RUNS / 8);
  });
});

describe('the first month', () => {
  const alone: Version = { how: 'one', route: false, check: 'rule', keep: [] };
  /** Every version in all of them would take too long. */
  const some = systems.filter(({ run }) => run % 4 === 0);
  const month = (client: Client, version: Version, first: 100 | 500, back: 'missed' | 'wrong' | 'never') => monthOf(client, version, { share: first, back });

  it('changes nothing for the old system', () => {
    for (const client of systems) {
      const { claims, gaps, saved, wrong, usual, late, lateBefore, stopped } = month(client, TODAY, 500, 'wrong');
      expect([claims, gaps, saved, stopped]).toEqual([0, [], 0, null]);
      expect([wrong, late]).toEqual([usual, lateBefore]);
    }
  });

  it('shows missing fields exactly when somebody needs them', () => {
    for (const client of some) for (const version of everyVersion) {
      const { gaps, stopped, hours: work } = month(client, version, 500, 'missed');
      expect(gaps.map(({ field }) => field)).toEqual(brokenBy(client.situation, version));
      expect(stopped === 'missed').toBe(gaps.length > 0);
      expect(work > 0).toBe(gaps.length > 0);
      for (const { field, who, claims } of gaps) { expect(who).toBe<Person>(READER[field]); expect(claims).toBeGreaterThan(0); }
    }
  });

  it('is cheaper for other people with a small start and somebody to call, and dearer for Karen', () => {
    for (const client of systems) {
      const [small, large, long] = [month(client, alone, 100, 'missed'), month(client, alone, 500, 'missed'), month(client, alone, 100, 'never')];
      if (client.situation.needed.length) {
        expect(small.hours).toBeLessThan(large.hours);
        expect(large.hours).toBeLessThan(long.hours);
      } else expect(small.saved).toBeLessThan(large.saved);
    }
  });

  it('goes as the forty said, a little more or less', () => {
    for (const client of systems) for (const version of everyVersion.filter((one) => writesAll(one) || one.keep.length === 5)) {
      const { wrong, claims, saved } = month(client, version, 500, 'never');
      const { wrong: old, bill } = replay(client.situation, version);
      if (key(version) === key(TODAY)) continue;
      expect(claims).toBe(4 * WEEK);
      expect(Math.abs(wrong / claims - old / CLAIMS)).toBeLessThan(0.05);
      expect(saved).toBeCloseTo(4 * (totalOf(replay(client.situation, TODAY).bill) - totalOf(bill)));
    }
  });

  it('goes back over wrong decisions exactly when Karen would not accept them', () => {
    const seen = new Set<string | null>();
    for (const client of some) for (const version of everyVersion) {
      const { wrong, usual, stopped } = month(client, version, 500, 'wrong');
      expect(stopped).toBe(wrong > usual * ACCEPTED ? 'wrong' : null);
      // As good among the forty is as good in the month.
      if (replay(client.situation, version).wrong <= replay(client.situation, TODAY).wrong) expect(stopped).toBe(null);
      seen.add(stopped);
    }
    expect(seen.size).toBe(2);
  });

  it('ends with three results that are never added up, and says what the player did not look at', () => {
    const client = systems[0]!;
    const done = (steps: readonly Step[]): Work => play([...steps, release]);
    expect(endOf(client, startWork)).toBe(null);
    const lost = endOf(client, done([{ do: 'build', version: alone }]))!;
    expect(lost).toMatchObject({ held: false, unseen: ['account'], unasked: [], spare: [] });
    // Whoever reads the log and visits nobody hears that they could have asked.
    expect(endOf(client, done([{ do: 'log' }, { do: 'build', version: alone }]))).toMatchObject({ unseen: [], unasked: ['account'] });
    const kept = endOf(client, done([{ do: 'log' }, { do: 'visit', who: 'linda' }, { do: 'build', version: { ...alone, keep: ['account'] } }]))!;
    expect(kept).toMatchObject({ held: true, unseen: [], spare: [] });
    expect(kept.month.saved).toBeGreaterThan(0);
    expect(endOf(client, done([{ do: 'build', version: { ...alone, keep: ['repair'] } }]))!.spare).toEqual(['repair']);
    expect(Object.keys(lost)).not.toContain('score');
  });

  it('takes nothing from anybody after a careful player', () => {
    for (const client of systems) {
      const version = everyVersion[careful(client)]!;
      expect(month(client, version, 100, 'missed').gaps).toEqual([]);
    }
  });
});
