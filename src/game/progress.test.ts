import { expect, it } from 'vitest';
import { isDayOpen, isOpen, isProjectLink, isWeekOver, nextLevel, starsFor } from './progress';
import { closeDay, LEVELS, migrateGame, newGame, planDay, playSnow, reopenDay, restartWeek, useGame, watchRehearsal, type Progress } from './store';

it.each([
  ['https://github.com/someone/token-counter', true],
  [' https://gitlab.com/a/b ', true],
  ['http://github.com/a/b', false],
  ['https://github.com', false],
  ['https://github', false],
  ['github.com/a/b', false],
  ['javascript:alert(1)', false],
  ['', false],
])('knows a project link: %j', (text, valid) => {
  expect(isProjectLink(text)).toBe(valid);
});

it('opens level 2 when level 1 is passed, with or without a mission link', () => {
  const link = { ...newGame.missions, 1: 'https://github.com/a/b' };
  const passed = { ...newGame, coldAnswer: 'a', hotAnswer: 'b' };
  expect(isOpen(newGame, 1)).toBe(true);
  expect(isOpen({ ...newGame, missions: link }, 2)).toBe(false);
  expect(isOpen(passed, 2)).toBe(true);
  expect(isOpen(passed, 3)).toBe(false);
});

it('gives stars for learning, not for replaying', () => {
  expect(starsFor(newGame, 2).filter((star) => star.earned)).toHaveLength(0);
  expect(starsFor({ ...newGame, facts: ['a', 'b', 'c'], passed: [2] }, 2).map((s) => s.earned)).toEqual([true, true, false]);
});

it('opens the levels one by one', () => {
  let game: Progress = newGame;
  for (const level of LEVELS) {
    expect(nextLevel(game)).toBe(level);
    expect(LEVELS.filter((one) => isOpen(game, one))).toEqual(LEVELS.filter((one) => one <= level));
    game = { ...game, coldAnswer: 'a', hotAnswer: 'b', passed: [...game.passed, level] };
  }
  expect(nextLevel(game)).toBeNull();
});

it('keeps a save from the version with two levels', () => {
  const { passed, curious, context, library, agent, evals, frank, contracts: _, ...old } = newGame;
  const saved = { ...old, coldAnswer: 'x', passedLevel2: true, missions: { 1: 'https://github.com/a/b', 2: '' } };
  const game = migrateGame(saved, 1);
  expect(game).toMatchObject({ coldAnswer: 'x', passed: [2], context, missions: { 1: 'https://github.com/a/b', 6: '' } });
  expect(game).not.toHaveProperty('passedLevel2');
  expect(game.frank).toEqual(frank);
  expect(migrateGame({ ...old, passed: [2, 3] }, 2)).toMatchObject({ passed: [2, 3], frank });
  const { contracts, ...beforeContracts } = newGame;
  expect(migrateGame(beforeContracts, 3)).toEqual({ ...newGame, contracts });
  expect(migrateGame(newGame, 4)).toBe(newGame);
});

it('opens every level for a visitor and never asks for a mission', () => {
  const visit: Progress = { ...newGame, visiting: true };
  expect(LEVELS.every((level) => isOpen(visit, level))).toBe(true);
  expect(starsFor(visit, 2)).toHaveLength(2);
  expect(newGame.visiting).toBe(false);
});

it('plays the days at Frank’s in order, and keeps the records', () => {
  const frank = () => useGame.getState().frank;
  useGame.setState(newGame);
  closeDay(1);
  expect(frank().closed).toEqual([]);
  planDay(1, { rules: ['own', 'ask', 'fleet'] });
  closeDay(1);
  expect(isDayOpen(useGame.getState(), 2)).toBe(true);
  expect(isDayOpen(useGame.getState(), 3)).toBe(false);
  planDay(2, { fix: 'look', test: 'old', replayed: true });
  closeDay(2);
  planDay(3, { tools: ['cache', 'fresh'] });
  closeDay(3);
  expect(isWeekOver(useGame.getState())).toBe(true);
  expect(frank().best).toEqual({ week: 700, snow: null });
  playSnow();
  expect(frank().best).toEqual({ week: 700, snow: 200 });

  planDay(1, { rules: ['number', 'frank'] });
  expect(frank()).toMatchObject({ closed: [2, 3], snow: false });
  restartWeek();
  expect(frank()).toMatchObject({ closed: [], best: { week: 700, snow: 200 } });
});

it('charges a rehearsal only the first time', () => {
  useGame.setState(newGame);
  for (const key of ['emily:', 'mark:', 'mark:', 'mark:own']) watchRehearsal(1, key);
  expect(useGame.getState().frank.tests[1]).toBe(2);
  reopenDay(1);
  expect(useGame.getState().frank).toMatchObject({ tests: { 1: 0 }, seen: ['emily:', 'mark:', 'mark:own'] });
});
