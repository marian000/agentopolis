import { expect, it } from 'vitest';
import { KINDS } from '../sim/deal';
import { emptyPlan, monthBill, nextBill } from '../sim/firm';
import { CAUSES, HOTEL_MOVES } from '../sim/incident';
import { everyRepair } from '../levels/debug';
import { BUGS, bugRules } from '../sim/debug';
import { sceneLength, type Drive } from './district';
import { clinicScene, dealScene, firmScene, messageScene, quarterScene } from './live';

const quarters = [...CAUSES, null].flatMap((cause) => HOTEL_MOVES.flatMap((hotel) => [4, 20].flatMap((guests) => [true, false].map((seen) => quarterScene(guests, cause, hotel, seen, cause === null && seen)))));
const plan = { ...emptyPlan, signed: ['nora', 'hotel', 'books'], moves: { nora: 'hope', hotel: 'people', books: 'repair' } } as const;
const scenes: (readonly Drive[])[] = [
  ...quarters,
  ...(['friday', 'later'] as const).map((when) => dealScene({ kinds: KINDS, promise: 98, when, demo: false, count: false })),
  dealScene({ kinds: ['changes'], promise: 98, when: 'friday', demo: false, count: true }),
  ...([1, 2, 3] as const).map((month) => firmScene(monthBill(plan, month).clients)),
  firmScene(nextBill(plan).clients, 240),
  ...BUGS.flatMap((bug) => everyRepair(bug).map((fixes) => clinicScene(bug, fixes))),
];

it('keeps to the roads, one id for every vehicle, and ends soon', () => {
  for (const scene of scenes) {
    expect(scene.length).toBeGreaterThan(0);
    expect(new Set(scene.map(({ id }) => id)).size).toBe(scene.length);
    expect(sceneLength(scene)).toBeLessThan(18);
    for (const { path } of scene) for (let i = 1; i < path.length; i++) expect([0, 1].filter((axis) => path[i]![axis] !== path[i - 1]![axis])).toHaveLength(1);
  }
});

it('does not show where a booking stops before the team has looked', () => {
  const ends = (cause: (typeof CAUSES)[number]) => new Set(quarterScene(20, cause, 'open', false, false).filter(({ mark }) => mark === 'lost').map(({ path }) => path.at(-1)!.join()));
  expect(new Set(CAUSES.map((cause) => [...ends(cause)].join())).size).toBe(1);
  expect(quarterScene(20, 'version', 'open', true, false).filter(({ mark }) => mark === 'bad')).toHaveLength(3);
});

it('marks a rehearsed message only when the program stops', () => {
  for (const bug of BUGS) for (const fixes of everyRepair(bug)) for (const message of Object.keys(bugRules[bug].messages)) {
    for (const { mark } of messageScene(bug, fixes, message)) expect([undefined, 'bad']).toContain(mark);
  }
  expect(messageScene('pages', ['none'], 'wednesday')[0]!.mark).toBeUndefined();
});
