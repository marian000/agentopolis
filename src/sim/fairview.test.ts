import { describe, expect, it } from 'vitest';
import {
  apply, ASKS, CRATES, crateOf, deedOf, differ, endOf, hasClause, imagesIn, isLost, KEEP, lostIn, openedOf, play, refusalOf, resultOf, RUNS, SCANNERS, START, storiesLeft, storiesOf, TIMES, townOf, visible,
  type Back, type Cause, type Setting, type Step, type Story, type Town, type Want,
} from './fairview';

const towns = Array.from({ length: RUNS }, (_, run) => townOf(run));
const mean = (all: readonly number[]) => all.reduce((a, b) => a + b, 0) / all.length;
const wants: readonly Want[] = (['pencil', 'ink', 'nothing'] as const).flatMap((back) => SCANNERS.flatMap((scanner) => TIMES.map((time): Want => ({ scanner, time, back, front: 'typed' }))));
const middle = (all: readonly number[]) => [...new Set(all)].sort((a, b) => a - b), settings = (stories: readonly Story[]) => new Set(stories.map(({ setting }) => setting));

/* Players who know only what the deeds have shown. */
type Player = (town: Pick<Town, 'found'>, left: readonly Story[], at: number) => Want;
const like = ({ found: [first] }: Pick<Town, 'found'>, more: Partial<Want>): Want => ({ ...first, ...more });
const edge = ({ found: [a, b] }: Pick<Town, 'found'>, at: number) => Math.max(0, Math.min(7, [a.time - 1, b.time + 1, a.time - 2, b.time + 2][at]!));
/** First what happened, then on which scanners, then from when to when. */
const method: Player = (town, left) => {
  if (settings(left).size > 1) return like(town, { back: 'ink' });
  if (new Set(left.map(({ scanners }) => scanners.length)).size > 1) return like(town, { scanner: (town.found[0].scanner + 1) % 3 });
  const from = middle(left.map((story) => story.from)), to = middle(left.map((story) => story.to)), times = from.length > to.length ? from : to;
  return like(town, { time: times[times.length >> 1]! });
};
const habits: Readonly<Record<string, Player>> = {
  'the same kind again': (town, _, at) => like(town, { time: edge(town, at) }),
  'always ink': (town, _, at) => like(town, { back: 'ink', time: edge(town, at) }),
  'empty backs': (town, _, at) => like(town, { back: 'nothing', time: edge(town, at) }),
  'the other scanners': (town, _, at) => like(town, { scanner: (town.found[0].scanner + 1 + (at % 2)) % 3, time: town.found[at >> 1]!.time }),
};
function ask(town: Town, player: Player) {
  const asked: Want[] = [];
  for (let at = 0; at < ASKS; at++) asked.push(player({ found: town.found }, storiesLeft(town, openedOf(town, { asked })), at));
  const left = storiesLeft(town, openedOf(town, { asked }));
  // The crates that most of the remaining explanations name.
  const share = Array.from({ length: CRATES }, (_, crate) => left.filter((story) => story.scanners.includes(Math.floor(crate / 8)) && crate % 8 >= story.from && crate % 8 <= story.to).length / left.length);
  const kept = share.map((part, crate) => [part, crate] as const).filter(([part]) => part >= 0.5).sort((a, b) => b[0] - a[0]).slice(0, KEEP).map(([, crate]) => crate);
  return { asked, left, knows: settings(left).size === 1, kept, result: resultOf(town, kept) };
}
const played = towns.map((town) => ask(town, method));

const lookAll = (deeds: number): Step[] => Array.from({ length: deeds }, (_, deed) => [{ kind: 'look', deed, side: 'back' }, { kind: 'look', deed, side: 'scan' }] as const).flat();
const close = (asked: readonly Want[], cause: Cause, kept: readonly number[] = []): Step[] => [{ kind: 'place', place: 'scan' }, ...asked.map((want): Step => ({ kind: 'ask', want })), ...lookAll(2 + asked.length), { kind: 'say', cause, kept, letter: 'known' }];
const turned = (town: Town, truth: Story): Town => ({ ...town, truth });

describe('Fairview Title: the deeds', () => {
  it('begin alike in the first two towns, which have different causes', () => {
    const [one, two] = [townOf(0), townOf(1)];
    expect(one.truth.setting).not.toBe(two.truth.setting);
    for (const steps of [[], lookAll(2), [...lookAll(2), { kind: 'place', place: 'reader' } as const]]) expect(visible(one, play(steps))).toEqual(visible(two, play(steps)));
  });
  it('never tell before the first request what happened, in any town', () => {
    for (const town of towns) for (const truth of storiesOf(town)) expect(visible(turned(town, truth), play(lookAll(2)))).toEqual(visible(town, play(lookAll(2))));
  });
  it('are both wrong, in every town, and the truth is one of the stories that explain them', () => {
    for (const town of towns) {
      expect(openedOf(town, START).every(isLost)).toBe(true);
      expect(storiesOf(town)).toContainEqual(town.truth);
      expect(storiesLeft(town, openedOf(town, START))).toHaveLength(storiesOf(town).length);
      expect(town.truth.from).toBeGreaterThanOrEqual(0);
      expect(town.truth.to).toBeLessThan(TIMES.length);
    }
    const causes = towns.filter(({ truth }) => truth.setting === 'blank').length / RUNS;
    expect(causes).toBeGreaterThan(0.3);
    expect(causes).toBeLessThan(0.7);
  });
  it('have a register that repeats the images and never marks a wrong line', () => {
    const all = towns.flatMap((town) => wants.map((want) => deedOf(town, want, 2))), sure = (list: typeof all) => mean(list.map(({ confidence }) => confidence));
    for (const deed of all) expect(hasClause(deed)).toBe(deed.back !== 'nothing' && deed.images === 2);
    expect(Math.abs(sure(all.filter(isLost)) - sure(all.filter((deed) => !isLost(deed))))).toBeLessThan(0.1);
    const work = play([{ kind: 'place', place: 'scan' }, { kind: 'ask', want: wants[0]! }]);
    for (const deed of visible(townOf(0), work).deeds) expect([deed.back, deed.images]).toEqual([null, null]);
  });
  it('never count an empty back as a loss', () => {
    for (const town of towns) for (const want of wants.filter(({ back }) => back === 'nothing')) expect(isLost(deedOf(town, want, 2))).toBe(false);
  });
  it('have numbers of their own', () => {
    for (const town of towns) { const numbers = openedOf(town, { asked: [town.found[0], town.found[0], town.found[1], town.found[0]] }).map(({ no }) => no); expect(new Set(numbers).size).toBe(6); }
  });
});

describe('Fairview Title: the next deed', () => {
  it('can be ink first in both towns, and then ink tells nothing more in one of them', () => {
    const tells = (town: Town, back: Back) => {
      const left = storiesLeft(town, openedOf(town, { asked: [like(town, { back: 'ink' })] }));
      return wants.some((want) => want.back === back && new Set(left.map((story) => imagesIn(story, want))).size > 1);
    };
    for (const town of towns) {
      expect(tells(town, 'pencil')).toBe(true);
      expect(tells(town, 'ink'), `${town.run}`).toBe(town.truth.setting === 'side');
    }
  });
  it('shows the cause only through ink, and only where pencil was lost', () => {
    for (const town of towns.slice(0, 12)) for (const want of wants) {
      const left = storiesLeft(town, [...openedOf(town, START), deedOf(town, want, 2)]), isInk = want.back === 'ink';
      if (!isInk) expect(settings(left).size).toBe(2);
      if (isInk && town.found.some((found) => crateOf(found) === crateOf(want))) expect(settings(left)).toEqual(new Set([town.truth.setting]));
    }
  });
  it('finds the cause and keeps everything that can be kept, in every town, for somebody who uses the last answer', () => {
    for (const [at, { knows, left, result }] of played.entries()) {
      expect(knows, `${at}`).toBe(true);
      expect(left).toContainEqual(towns[at]!.truth);
      expect(result.kept, `${at}`).toBe(result.most);
    }
  });
  it('is no habit: each one leaves the cause open in many towns, and keeps more for nothing', () => {
    for (const [name, habit] of Object.entries(habits)) {
      const all = towns.map((town) => ask(town, habit));
      for (const setting of name === 'always ink' ? ['blank'] as const : ['side', 'blank'] as const) expect(all.filter(({ knows }, at) => knows && towns[at]!.truth.setting === setting).length, `${name} ${setting}`).toBe(0);
      expect(mean(all.map(({ result }) => result.idle)), name).toBeGreaterThan(mean(played.map(({ result }) => result.idle)) + 0.3);
    }
  });
  it('matters: whoever takes the first explanation for granted loses clauses in the other towns', () => {
    for (const town of towns.filter(({ truth }) => truth.setting === 'blank')) {
      const { left } = played[town.run]!, own = Array.from({ length: CRATES }, (_, crate) => crate).filter((crate) => Math.floor(crate / 8) === town.found[0].scanner && left.some(({ from, to }) => crate % 8 >= from && crate % 8 <= to)).slice(0, KEEP), { kept, most } = resultOf(town, own);
      expect(kept / most).toBeLessThan(0.51);
    }
  });
});

describe('Fairview Title: the ending', () => {
  it('judges a cause by the deeds that were compared, not by what is true', () => {
    for (const town of towns) {
      const other: Setting = town.truth.setting === 'side' ? 'blank' : 'side', far = like(town, { scanner: (town.found[0].scanner + 1) % 3, time: 7 }), ink = like(town, { back: 'ink' });
      const standing = (asked: readonly Want[], cause: Cause) => endOf(town, play(close(asked, cause)))!.standing;
      expect([standing([far], town.truth.setting), standing([far], other)]).toEqual(['fits', 'fits']);
      expect([standing([ink], town.truth.setting), standing([ink], other)]).toEqual(['shown', 'against']);
      expect([standing([ink], 'reader'), standing([ink], 'unsure')]).toEqual(['against', null]);
      const blind = endOf(town, play([{ kind: 'place', place: 'scan' }, { kind: 'ask', want: ink }, { kind: 'say', cause: town.truth.setting, kept: [], letter: 'known' }]))!;
      expect([blind.compared.length, blind.standing, blind.inkLost, blind.inkKept]).toEqual([0, 'fits', null, null]);
    }
  });
  it('has a deed to name whenever the cause is settled, and never otherwise', () => {
    for (const town of towns) for (let at = 0; at < 60; at++) {
      const asked = [0, 1, 2, 3].slice(0, 1 + (at % 4)).map((i) => wants[(at * 31 + i * 53 + town.run * 17) % wants.length]!), { compared, inkLost, inkKept } = endOf(town, play(close(asked, 'unsure')))!;
      expect(!!(inkLost ?? inkKept), `${town.run} ${at}`).toBe(settings(storiesLeft(town, compared)).size === 1);
      if (inkLost) expect(town.truth.setting).toBe('side');
      if (inkKept) expect(town.truth.setting).toBe('blank');
    }
  });
  it('names a deed as evidence only for what it shows', () => {
    for (const town of towns) {
      const ending = endOf(town, play(close([like(town, { back: 'ink' }), like(town, { scanner: (town.found[0].scanner + 1) % 3 })], 'unsure')))!, blank = town.truth.setting === 'blank';
      expect([!!ending.inkLost, !!ending.inkKept, !!ending.elsewhere]).toEqual([!blank, blank, blank]);
    }
    const empty = endOf(townOf(0), play(close([like(townOf(0), { back: 'nothing' })], 'unsure')))!;
    expect([empty.inkLost, empty.inkKept, empty.elsewhere]).toEqual([null, null, null]);
  });
  it('counts a request that changes one single thing, and never a repeated one', () => {
    const town = townOf(0), [a] = town.found;
    const single = (...asked: Want[]) => endOf(town, play(close(asked, 'unsure')))!.single;
    expect(differ(a, { ...a, back: 'ink', time: 7 })).toEqual(['back', 'time']);
    expect([single({ ...a, back: 'ink' }), single(a), single({ ...a, back: 'ink', front: 'hand' }), single({ ...a, back: 'ink' }, { ...a, back: 'ink' }), single({ ...a, back: 'ink' }, { ...a, back: 'ink', front: 'hand' })]).toEqual([1, 0, 0, 1, 2]);
  });
  it('counts every lost clause once, kept or gone', () => {
    for (const town of towns) {
      const total = Array.from({ length: CRATES }, (_, crate) => lostIn(town, crate)).reduce((a, b) => a + b, 0);
      for (const kept of [[], [0, 5, 9], played[town.run]!.kept]) { const result = resultOf(town, kept); expect(result.kept + result.gone).toBe(total); expect(result.kept).toBeLessThanOrEqual(result.most); }
    }
  });
});

describe('Fairview Title: the steps', () => {
  it('show a back on paper, or on a second image, and count it as compared only with its file', () => {
    for (const town of towns) for (const back of ['pencil', 'ink', 'nothing'] as const) {
      const steps: Step[] = [{ kind: 'place', place: 'scan' }, { kind: 'ask', want: like(town, { back }) }], images = deedOf(town, like(town, { back }), 2).images;
      const scanned = [...steps, { kind: 'look', deed: 2, side: 'scan' } as const], paper = [...steps, { kind: 'look', deed: 2, side: 'back' } as const], face = (list: readonly Step[]) => visible(town, play(list)).deeds[2]!;
      expect([face(scanned).back, face(scanned).images]).toEqual([images === 2 ? back : null, images]);
      expect([face(paper).back, face(paper).images]).toEqual([back, null]);
      const compared = (list: readonly Step[]) => endOf(town, play([...list, { kind: 'say', cause: 'unsure', kept: [], letter: 'known' }]))!.compared.length;
      expect([compared(scanned), compared(paper)]).toEqual([images === 2 ? 1 : 0, 0]);
    }
  });
  const want = like(townOf(0), { back: 'ink' }), say: Step = { kind: 'say', cause: 'side', kept: [], letter: 'known' }, place: Step = { kind: 'place', place: 'scan' }, go: Step = { kind: 'ask', want };
  it('come in order, and a step that is not possible changes nothing', () => {
    const open = play([place]), one = play([place, go]), full = play([place, go, go, go, go]), shut = play([place, go, say]);
    expect([refusalOf(START, go), refusalOf(START, say), refusalOf(open, say), refusalOf(open, place), refusalOf(full, go), refusalOf(shut, go)]).toEqual(['early', 'early', 'early', 'known', 'trips', 'done']);
    expect(refusalOf(one, { ...say, kept: [0, 1, 2, 3, 4, 5, 6] })).toBe('room');
    for (const kept of [[24], [-1], [1, 1], [0.5]]) expect(refusalOf(one, { ...say, kept })).toBe('unknown');
    expect(refusalOf(open, { kind: 'ask', want: { ...want, time: 9 as never } })).toBe('unknown');
    expect([refusalOf(START, { kind: 'look', deed: 2, side: 'scan' }), refusalOf(one, { kind: 'look', deed: 2, side: 'scan' })]).toEqual(['unknown', null]);
    expect(apply(full, go)).toBe(full);
    expect(endOf(townOf(0), one)).toBeNull();
  });
  it('play the same case again after a save', () => {
    for (const town of towns.slice(0, 8)) {
      const steps = close(played[town.run]!.asked, 'side', played[town.run]!.kept), again = JSON.parse(JSON.stringify(steps)) as Step[];
      expect(endOf(townOf(town.run), play(again))).toEqual(endOf(town, play(steps)));
    }
  });
});
