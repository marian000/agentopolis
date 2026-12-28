import { beforeEach, describe, expect, it } from 'vitest';
import { codex } from '../levels/codex';
import { practice } from '../levels/practice';
import { road, type Stop } from '../levels/road';
import { isOver, play } from '../sim/weeks';
import { doorOfJob } from './practice';
import { canWait, doorOf, enter, isDone, nextStop, placeOf, putOff } from './road';
import { chooseBuild, decideCall, decideWeek, goLive, LEVELS, migrateGame, newGame, newWeeks, noteSurprise, passLevel, shakeHands, tellFrank, tryAgain, updateGame, useGame } from './store';
import { callOf, exampleMoves, isExample } from './yesterday';

const game = () => useGame.getState();
/** Ends a stop in the shortest way, without a word about how well it went. */
function finish(stop: Stop) {
  if (stop.id === 'llm') updateGame({ coldAnswer: 'a', hotAnswer: 'b' });
  else if ('level' in stop) passLevel(stop.level);
  else if (stop.id === 'morning') updateGame({ morning: { ...game().morning, solved: ['fit'] } });
  else updateGame({ [stop.id]: { ...game()[stop.id], finished: 1 } });
}
beforeEach(() => useGame.setState(newGame, true));

describe('the road', () => {
  it('starts at Frank’s and leads through every stop, one after the other', () => {
    const seen = [];
    for (let stop = nextStop(game()); stop; stop = nextStop(game())) {
      seen.push(stop.id);
      expect(isDone(game(), stop)).toBe(false);
      finish(stop);
      expect(isDone(game(), stop)).toBe(true);
    }
    expect(seen).toEqual(road.map(({ id }) => id));
    expect(seen[0]).toBe('morning');
  });

  it('has every lesson once, and puts every lesson before an episode', () => {
    expect(road.flatMap((stop) => ('level' in stop ? [stop.level] : [])).toSorted()).toEqual([...LEVELS]);
    expect('level' in road.at(-1)!).toBe(false);
    expect(new Set(road.map((stop) => doorOf(newGame, stop))).size).toBe(road.length);
  });

  it('teaches what a story episode says about search only after the lessons that explain it', () => {
    const at = (id: string) => road.findIndex((stop) => stop.id === id);
    expect(at('library')).toBeLessThan(at('part'));
    expect(at('context')).toBeLessThan(at('library'));
    expect(at('evals')).toBeLessThan(at('yesterday'));
    expect(codex.some(({ live }) => live === 'part')).toBe(true);
  });

  it('brings a stop that was put off back at the end', () => {
    finish(road[0]!);
    expect(canWait(game(), road[1]!)).toBe(true);
    putOff('llm');
    putOff('llm');
    expect(game().later).toEqual(['llm']);
    expect(nextStop(game())!.id).toBe('router');
    for (const stop of road.slice(2)) finish(stop);
    expect(nextStop(game())!.id).toBe('llm');
    expect(canWait(game(), road[1]!)).toBe(false);
    finish(road[1]!);
    expect(nextStop(game())).toBeNull();
  });

  it('shows an old save the first stop it has missed, and forgets nothing', () => {
    updateGame({ coldAnswer: 'a', hotAnswer: 'b', passed: [2, 3], part: { ...newGame.part, finished: 1 } });
    expect(nextStop(game())!.id).toBe('morning');
    expect(road.filter((stop) => isDone(game(), stop)).map(({ id }) => id)).toEqual(['llm', 'router', 'context', 'part']);
  });

  it('leads somebody who had finished the shorter road to the new stop', () => {
    for (const stop of road.slice(0, -1)) finish(stop);
    const { rollout: _rollout, ...old } = game();
    useGame.setState(migrateGame(old, 17), true);
    expect(nextStop(game())!.id).toBe('rollout');
    expect(doorOf(game(), nextStop(game())!)).toBe('#/rollout');
  });

  it('goes on after a bad morning too', () => {
    noteSurprise('clutch');
    tellFrank({ claim: 'fit', proof: ['sheet'], pledge: 'most' });
    shakeHands();
    chooseBuild({ reader: 'list', safety: 'gus' });
    expect(nextStop(game())!.id).toBe('morning');
    goLive();
    expect(game().morning.solved).toEqual([]);
    expect(nextStop(game())!.id).toBe('llm');
    tryAgain(true);
    expect(nextStop(game())!.id).toBe('llm');
  });

  it('asks Frank before the router, but only once', () => {
    const router = road[2]!;
    expect(doorOf(game(), router)).toBe('#/client');
    updateGame({ facts: ['goal'] });
    expect(doorOf(game(), router)).toBe('#/level/2');
  });
});

describe('the firm on the road', () => {
  const [yesterday, holiday] = [road[5]!, road[7]!];
  const work = () => exampleMoves.forEach(decideWeek);

  it('goes into the call, and a call that has begun keeps its firm', () => {
    work();
    expect(isOver(play(0, game().weeks.moves))).toBe(true);
    enter(yesterday);
    expect(game().yesterday.firm).toEqual({ run: 0, moves: exampleMoves });
    expect(isExample(game().yesterday)).toBe(false);
    decideCall({ do: 'send', fix: 'move', line: 0 });
    expect(game().yesterday.steps).toHaveLength(1);
    newWeeks(false);
    const before = game().yesterday;
    enter(yesterday);
    expect(game().yesterday).toBe(before);
  });

  it('goes on holiday only after the call is over', () => {
    enter(holiday);
    expect(game().holiday.from).toBeNull();
    work();
    enter(yesterday);
    enter(holiday);
    expect(game().holiday.from).toBeNull();
    decideCall({ do: 'off' });
    enter(holiday);
    expect(game().holiday.from).toMatchObject({ firm: { run: 0, moves: exampleMoves }, steps: [{ do: 'off' }] });
  });

  it('takes the example with Nora when nobody can call', () => {
    for (let week = 0; week < 4; week++) decideWeek({ do: 'end' });
    expect(game().weeks.finished).toBe(1);
    enter(yesterday);
    expect(isExample(game().yesterday)).toBe(true);
    expect(callOf(game().yesterday).firm.week).toBeGreaterThan(4);
  });

  it('says on every screen where the player is', () => {
    for (const stop of road) expect(placeOf(doorOf(newGame, stop))).toBe(stop);
    for (const { id } of practice) expect(placeOf(doorOfJob(newGame, id)), id).toBe('practice');
    for (const address of ['#/client', '#/trace', '#/report/2']) expect(placeOf(address)).toBe(road.find(({ id }) => id === 'router'));
    for (const address of ['#/city', '#/codex', '#/quarter']) expect(placeOf(address)).toBeNull();
  });
});
