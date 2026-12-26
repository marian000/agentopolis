import { expect, it } from 'vitest';
import { CONTRACTS } from '../levels/contracts/contract';
import { practice } from '../levels/practice';
import { road } from '../levels/road';
import { clientsOf, doorOfJob, isJobOpen, jobState, newJobs, nextGroup, openJobs } from './practice';
import { newGame, type Progress } from './store';

const over = (...ids: ('weeks' | 'yesterday' | 'holiday' | 'part')[]): Progress =>
  ids.reduce<Progress>((game, id) => ({ ...game, [id]: { ...game[id], finished: 1 } }), newGame);
const names = (game: Progress) => openJobs(game).map(({ id }) => id);

it('has every job once, each with its own door', () => {
  expect(new Set(practice.map(({ id }) => id)).size).toBe(practice.length);
  expect(practice.map(({ id }) => id).toSorted()).toEqual([...CONTRACTS, 'debug', 'deal', 'firm', 'frank', 'incident'].toSorted());
  expect(new Set(practice.map(({ id }) => doorOfJob(newGame, id))).size).toBe(practice.length);
});

it('opens nothing at the start, and a few clients after each episode', () => {
  expect(names(newGame)).toEqual([]);
  expect(names(over('weeks'))).toEqual(['frank', 'deal']);
  expect(names(over('weeks', 'yesterday'))).toEqual(['frank', 'deal', 'capacity', 'incident', 'debug']);
  expect(names(over('weeks', 'yesterday', 'holiday'))).toHaveLength(8);
  expect(names(over('weeks', 'yesterday', 'holiday', 'part'))).toHaveLength(practice.length);
});

it('says which episode opens the next clients, in the order of the road', () => {
  const order = [];
  let game = newGame;
  for (let group = nextGroup(game); group; group = nextGroup(game)) {
    order.push(group.stop.id);
    expect(group.jobs.every((job) => !isJobOpen(game, job))).toBe(true);
    const { id } = group.stop;
    game = { ...game, [id]: { ...game[id as 'weeks'], finished: 1 } };
  }
  expect(order).toEqual(road.map(({ id }) => id).filter((id) => practice.some(({ after }) => after === id)));
  expect(clientsOf(practice.filter(({ after }) => after === 'yesterday'))).toEqual(['Harbor Hotel', 'Willow Vet']);
});

it('never closes a job that an old save has begun', () => {
  const old: Progress = {
    ...newGame,
    firm: { ...newGame.firm, best: { now: 100, later: null } },
    incident: { ...newGame.incident, first: ['anything' as never] },
    frank: { ...newGame.frank, closed: [1] },
  };
  expect(names(old)).toEqual(['frank', 'incident', 'firm']);
  expect(practice.filter(({ id }) => jobState(old, id) !== 'new').map(({ id }) => jobState(old, id))).toEqual(['started', 'started', 'done']);
  expect(newJobs(old)).toEqual([]);
  expect(doorOfJob(old, 'frank')).toBe('#/frank/2');
});

it('opens everything for a visitor', () => {
  expect(names({ ...newGame, visiting: true })).toHaveLength(practice.length);
});
