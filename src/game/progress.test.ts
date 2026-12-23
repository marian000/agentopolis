import { expect, it } from 'vitest';
import { isFinished, isOpen, isProjectLink, starsFor } from './progress';
import { newGame } from './store';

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
  const link = { 1: 'https://github.com/a/b', 2: '' };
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
  expect(starsFor({ ...newGame, facts: ['a', 'b', 'c'], passedLevel2: true }, 2).map((s) => s.earned)).toEqual([true, true, false]);
});
