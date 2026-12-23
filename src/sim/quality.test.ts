import { expect, it } from 'vitest';
import { answerQuality } from './quality';

it('follows the formula from the plan', () => {
  const quality = answerQuality({
    ability: 0.75,
    difficulty: 0.8,
    clearPrompt: 1,
    documentRelevance: 0.6,
    contextNoise: 0.5,
  });
  expect(quality).toBeCloseTo(0.75 + 0.1 + 0.15 - 0.15 - 0.32, 10);
});

it('is never certain', () => {
  expect(answerQuality({ ability: 2, difficulty: 0 })).toBe(0.98);
  expect(answerQuality({ ability: 0, difficulty: 1 })).toBe(0.02);
});
