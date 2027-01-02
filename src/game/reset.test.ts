import { beforeEach, describe, expect, it } from 'vitest';
import { practice } from '../levels/practice';
import { road } from '../levels/road';
import * as cedar from './cedar';
import { startAgain, useTown } from './district';
import { doorOfJob, isContract } from './practice';
import { resetOf } from './reset';
import { doorOf, isDone } from './road';
import { decideDoors, finishTour, newContract, newGame, updateGame, useGame, type Progress } from './store';

const clients = ['northline', 'construction', 'pilot', 'brightwater', 'redwood', 'summit', 'keystone', 'westbridge', 'bluebird', 'harbor', 'cedar', 'fairview', 'career', 'district'].map((id) => `#/${id}`);
const over = (route: string) => resetOf(route)!.run();
const game = () => useGame.getState();

beforeEach(() => updateGame(newGame));

describe('starting a job over', () => {
  it('is there for every stop on the road, every practice job and every client', () => {
    for (const stop of road) expect(resetOf(doorOf({ ...newGame, facts: ['x'] }, stop)), stop.id).not.toBeNull();
    for (const { id } of practice) expect(resetOf(doorOfJob(newGame, id)), id).not.toBeNull();
    for (const route of clients) expect(resetOf(route), route).not.toBeNull();
    for (const route of ['#/city', '#/codex', '#/quarter', '#/trace', '#/report/2', '#/nothing', 'toString']) expect(resetOf(route)).toBeNull();
  });

  it('changes nothing for somebody who has just begun', () => {
    for (const route of [...road.map((stop) => doorOf({ ...newGame, facts: ['x'] }, stop)), '#/frank/2', '#/incident', '#/deal', '#/firm', '#/debug']) {
      over(route);
      expect(game(), route).toEqual(newGame);
    }
  });

  it('keeps every record, and never takes a stop off the road', () => {
    const best = { now: 5, later: 6 };
    const played: Partial<Progress> = {
      coldAnswer: 'a', hotAnswer: 'b', passed: [2, 3, 4, 5, 6], curious: [3], later: ['agents'],
      morning: { ...newGame.morning, run: 1, watched: ['emily'] as never, signed: true, live: true, bad: 2 },
      weeks: { ...newGame.weeks, run: 2, piles: { a: 'b' }, finished: 1, best },
      yesterday: { ...newGame.yesterday, run: 3, finished: 1, solved: ['x'] as never }, holiday: { ...newGame.holiday, run: 1, finished: 1 },
      part: { ...newGame.part, run: 1, finished: 2 }, twice: { ...newGame.twice, run: 1, finished: 1, best: 9 },
      phones: { ...newGame.phones, run: 4, opened: ['x'] as never, finished: 1, best: 9 }, change: { ...newGame.change, run: 1, finished: 1, best: 9 },
      doors: { ...newGame.doors, run: 5, finished: 1, best: 9 }, rollout: { ...newGame.rollout, run: 6, finished: 1, best: 9 },
      frank: { ...newGame.frank, closed: [1, 2], best: { week: 3, snow: 4 } }, firm: { ...newGame.firm, closed: 2, best },
      deal: { ...newGame.deal, run: 1, walked: true, best: { storm: 7, board: null } }, incident: { ...newGame.incident, run: 3, first: ['over'], finished: 1 },
      debug: { ...newGame.debug, live: true, badDays: { ...newGame.debug.badDays, pages: 3 }, best: { pages: 1, date: 2, quiet: null } },
    };
    updateGame(played);
    finishTour('morning');
    const before = game();
    for (const stop of road) {
      expect(isDone(game(), stop), stop.id).toBe(true);
      over(doorOf(game(), stop));
      expect(isDone(game(), stop), stop.id).toBe(true);
    }
    for (const { id } of practice) over(doorOfJob(game(), id));
    const now = game();
    for (const job of ['weeks', 'twice', 'phones', 'change', 'doors', 'rollout', 'frank', 'firm', 'deal', 'debug'] as const) expect(now[job].best, job).toEqual(before[job].best);
    for (const job of ['morning', 'weeks', 'yesterday', 'holiday', 'part', 'twice', 'phones', 'change', 'doors', 'rollout', 'deal', 'incident'] as const) expect(now[job].run, job).toBe(before[job].run);
    for (const key of ['passed', 'curious', 'later', 'toured', 'missions', 'coldAnswer', 'hotAnswer'] as const) expect(now[key]).toEqual(before[key]);
    expect(now.morning).toEqual({ ...newGame.morning, run: 1 });
    expect([now.frank.closed, now.firm.closed, now.incident.first, now.debug.live, now.debug.badDays.pages, now.phones.opened]).toEqual([[], 0, [], false, 0, []]);
  });

  it('opens the doors of the clinic again, and empties one contract only', () => {
    decideDoors({ do: 'refuse' } as never);
    updateGame({ doors: { ...game().doors, plan: { ...game().doors.plan, jobs: [] } as never } });
    over('#/doors');
    expect(game().doors).toMatchObject({ steps: [], plan: newGame.doors.plan });
    const [first, second] = practice.map(({ id }) => id).filter(isContract);
    const work = { ...newContract(first!), picked: ['a'], tests: 4, played: 'now' as const, best: { now: 3, later: null } };
    updateGame({ contracts: { [first!]: work, [second!]: work } });
    over(`#/contract/${first}`);
    expect(game().contracts).toEqual({ [first!]: { ...newContract(first!), best: work.best }, [second!]: work });
  });

  it('remembers a client that was finished, but not one that was only begun', () => {
    const { useCedar } = cedar;
    const plan = { on: [], checks: [], all: true };
    const say = { kind: 'say', said: 'approve' } as const;
    useCedar.setState({ run: 4, steps: [say, say] });
    over('#/cedar');
    expect([useCedar.getState().run, useCedar.getState().steps, game().replayed]).toEqual([4, [], []]);
    const ten = Array(10).fill(say);
    useCedar.setState({ steps: [...ten, { kind: 'sit', plan }, ...ten, { kind: 'send', stops: { meter: 'no', paid: 'no', merged: 'no', note: 'no', letter: 'no' } }] });
    expect(cedar.stateOf(useCedar.getState())).toBe('done');
    over('#/cedar');
    expect([cedar.stateOf(useCedar.getState()), game().replayed]).toEqual(['new', ['#/cedar']]);
  });

  it('begins the same city again', () => {
    startAgain(7);
    useTown.setState(({ city }) => ({ city: { ...city, t: 500, bank: 90 } }));
    over('#/district');
    expect(useTown.getState().city).toMatchObject({ seed: 7, t: 0, bank: 0 });
  });
});
