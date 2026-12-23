import { expect, it } from 'vitest';
import type { ToolId } from '../sim/bill';
import { arrival, billScene, deskScene, deskVisit, lostReplyScene, markAt, parkedTrucks, poseAt, questionScene, releaseScene, sceneLength, twoCars, type Drive } from './district';

const desk = (count: Partial<Record<'right' | 'frank' | 'away' | 'lost' | 'leak', number>>, waiting = 0) =>
  deskScene({ customers: 40, visits: {} as never, count: { right: 0, frank: 0, away: 0, lost: 0, leak: 0, ...count }, waiting });

const toolSets: ToolId[][] = [[], ['cache'], ['cache', 'fresh'], ['router'], ['cap'], ['night']];
const scenes: Drive[][] = [
  ...(['right', 'frank', 'away', 'lost', 'leak'] as const).map((result) => [...deskVisit(result)]),
  [...desk({ right: 40 })],
  [...desk({ right: 28, frank: 12 })],
  [...desk({ right: 12, frank: 28 }, 16)],
  [...desk({ right: 40 }, 10)],
  ...(['none', 'number', 'look'] as const).flatMap((fix) => [[...lostReplyScene(fix)], [...releaseScene(fix, false)], [...releaseScene(fix, true)]]),
  [...twoCars],
  ...toolSets.flatMap((tools) => [[...billScene(tools)], [...parkedTrucks(tools)], [...questionScene(tools, 'noon')]]),
];

it('drives only along the roads, one direction at a time', () => {
  for (const { path } of scenes.flat()) {
    for (let i = 1; i < path.length; i++) {
      const [dx, dy] = [path[i]![0] - path[i - 1]![0], path[i]![1] - path[i - 1]![1]];
      expect(dx === 0 || dy === 0).toBe(true);
    }
  }
});

it('gives every vehicle in a scene its own id', () => {
  for (const scene of scenes) expect(new Set(scene.map(({ id }) => id)).size).toBe(scene.length);
});

it('ends every scene soon enough to watch', () => {
  for (const scene of scenes) expect(sceneLength(scene)).toBeLessThan(18);
});

it('starts, stops and leaves', () => {
  const drive: Drive = { id: 'a', look: 'car-red', path: [[0, 0], [3.6, 0], [3.6, 3.6]], start: 1, pause: { at: 1, seconds: 2 }, mark: 'good' };
  expect(poseAt(drive, 0.5)).toBeNull();
  expect(poseAt(drive, 1.5)).toMatchObject({ x: 1.8, y: 0, along: 'x' });
  expect(poseAt(drive, 3)).toMatchObject({ x: 3.6, y: 0 });
  expect(poseAt(drive, 4.5)).toMatchObject({ x: 3.6, y: 1.8, along: 'y' });
  expect(arrival(drive)).toBe(5);
  expect(poseAt(drive, 6)).toBeNull();
  expect(poseAt({ ...drive, stays: true }, 60)).toMatchObject({ x: 3.6, y: 3.6 });
});

it('marks a vehicle where it stops, or where it ends when it stays', () => {
  const drive: Drive = { id: 'a', look: 'car-red', path: [[0, 0], [3.6, 0], [3.6, 3.6]], start: 0, pause: { at: 1, seconds: 2 }, mark: 'good' };
  expect(markAt(drive, 1.2)).toMatchObject({ mark: 'good', at: [3.6, 0] });
  expect(markAt({ ...drive, stays: true }, 1.2)).toBeNull();
  expect(markAt({ ...drive, stays: true }, 4.2)?.at).toEqual([3.6, 3.6]);
});

it('shows a queue only when people wait', () => {
  expect(desk({ right: 28, frank: 12 }).some(({ stays }) => stays)).toBe(false);
  expect(desk({ right: 12, frank: 28 }, 16).filter(({ stays }) => stays)).toHaveLength(6);
  expect(billScene([]).some(({ stays }) => stays)).toBe(true);
  expect(billScene(['router']).some(({ stays }) => stays)).toBe(false);
});

it('ends with two cars at one door only without a fix', () => {
  const cars = (scene: readonly Drive[]) => scene.filter(({ look }) => look === 'car-red').length;
  expect(cars(lostReplyScene('none'))).toBe(2);
  expect(cars(lostReplyScene('number'))).toBe(1);
  expect(cars(releaseScene('look', false))).toBe(1);
  expect(cars(releaseScene('look', true))).toBe(2);
});
