import { describe, expect, it } from 'vitest';
import { generate, scoreNextTokens } from '../sim/language-model';
import { tokenize } from '../sim/tokenizer';
import { level1 } from './level-1';

const prompt = tokenize(level1.prompt);
const write = (seed: number, temperature: number) =>
  generate(level1.model, prompt, { seed, temperature, maxTokens: level1.maxTokens }).join('');
const answers = (temperature: number) =>
  Array.from({ length: 500 }, (_, seed) => write(seed, temperature));

describe('level 1: writing an answer', () => {
  it('writes the same text for the same seed', () => {
    for (const temperature of [0, 0.7, 2]) expect(write(42, temperature)).toBe(write(42, temperature));
  });

  it('always writes the same text at temperature 0', () => {
    expect(new Set(answers(0))).toEqual(new Set([' wheel balance.']));
  });

  it('writes more different answers as temperature goes up', () => {
    const [low, middle, high] = [0.2, 0.7, 2].map((t) => new Set(answers(t)).size);
    expect(low!).toBeLessThan(middle!);
    expect(middle!).toBeLessThan(high!);
  });

  it('always finishes the answer before the limit', () => {
    for (const text of answers(2)) expect(text.endsWith('.')).toBe(true);
  });

  it('stops at the token limit', () => {
    expect(generate(level1.model, prompt, { seed: 1, temperature: 0, maxTokens: 1 })).toEqual([' wheel']);
  });
});

describe('level 1: next token scores', () => {
  const top = (temperature: number) => scoreNextTokens(level1.model, prompt, temperature)[0]!;

  it('uses the weights as they are at temperature 1', () => {
    expect(top(1).token).toBe(' wheel');
    expect(top(1).probability).toBeCloseTo(0.46, 10);
  });

  it.each([0, 0.001, 0.1, 1, 2, 100])('adds up to 1 at temperature %d', (temperature) => {
    const scores = scoreNextTokens(level1.model, prompt, temperature);
    expect(scores.reduce((sum, score) => sum + score.probability, 0)).toBeCloseTo(1, 10);
  });

  it('gives the top token less as temperature goes up', () => {
    expect(top(0).probability).toBe(1);
    expect(top(0.5).probability).toBeGreaterThan(top(1).probability);
    expect(top(1).probability).toBeGreaterThan(top(2).probability);
  });
});
