import { expect, it } from 'vitest';
import { isFinished, isOpen, isProjectLink, nextLevel, starsFor } from './progress';
import { LEVELS, migrateGame, newGame, type Progress } from './store';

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

it('opens level 2 only after level 1 is passed and its mission has a link', () => {
  const link = { ...newGame.missions, 1: 'https://github.com/a/b' };
  const passed = { ...newGame, coldAnswer: 'a', hotAnswer: 'b' };
  expect(isOpen(newGame, 1)).toBe(true);
  expect(isOpen({ ...newGame, missions: link }, 2)).toBe(false);
  expect(isOpen(passed, 2)).toBe(false);
  expect(isOpen({ ...passed, missions: link }, 2)).toBe(true);
  expect(isFinished({ ...passed, missions: link }, 2)).toBe(false);
  expect(isOpen({ ...passed, missions: link }, 3)).toBe(false);
});

it('gives stars for learning, not for replaying', () => {
  expect(starsFor(newGame, 2).filter((star) => star.earned)).toHaveLength(0);
  expect(starsFor({ ...newGame, facts: ['a', 'b', 'c'], passed: [2] }, 2).map((s) => s.earned)).toEqual([true, true, false]);
});

it('opens the levels one by one', () => {
  let game: Progress = { ...newGame, coldAnswer: 'a', hotAnswer: 'b' };
  for (const level of LEVELS) {
    expect(nextLevel(game)).toBe(level);
    expect(LEVELS.filter((one) => isOpen(game, one))).toEqual(LEVELS.filter((one) => one <= level));
    game = {
      ...game,
      passed: [...game.passed, level],
      missions: { ...game.missions, [level]: 'https://github.com/a/b' },
    };
  }
  expect(nextLevel(game)).toBeNull();
});

it('keeps a save from the version with two levels', () => {
  const { passed, curious, context, library, agent, evals, ...old } = newGame;
  const saved = { ...old, coldAnswer: 'x', passedLevel2: true, missions: { 1: 'https://github.com/a/b', 2: '' } };
  const game = migrateGame(saved, 1);
  expect(game).toMatchObject({ coldAnswer: 'x', passed: [2], context, missions: { 1: 'https://github.com/a/b', 6: '' } });
  expect(game).not.toHaveProperty('passedLevel2');
  expect(migrateGame(newGame, 2)).toBe(newGame);
});

it('opens every level for a visitor and never asks for a mission', () => {
  const visit: Progress = { ...newGame, visiting: true };
  expect(LEVELS.every((level) => isOpen(visit, level))).toBe(true);
  expect(isFinished(visit, 2)).toBe(false);
  expect(isFinished({ ...visit, passed: [2] }, 2)).toBe(true);
  expect(starsFor(visit, 2)).toHaveLength(2);
  expect(newGame.visiting).toBe(false);
});
