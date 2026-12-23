import { createRandom, type Random } from './random';

export interface TokenScore {
  readonly token: string;
  readonly probability: number;
}

/** Relative weights for the next token. They do not have to add up to 100. */
export type NextTokenWeights = Readonly<Record<string, number>>;

/** A tiny language model that looks only at the last token. A real LLM looks at the whole context. */
export interface ToyModel {
  readonly after: Readonly<Record<string, NextTokenWeights>>;
  /** Used when the last token is not listed in `after`. */
  readonly otherwise: NextTokenWeights;
  /** Writing this token ends the answer. */
  readonly endToken: string;
}

/**
 * Scores every possible next token, most likely first.
 * Temperature 0 always takes the top score; higher values give unlikely tokens more chance.
 */
export function scoreNextTokens(
  model: ToyModel,
  context: readonly string[],
  temperature: number,
): TokenScore[] {
  const last = context.at(-1);
  const known = last !== undefined && Object.hasOwn(model.after, last);
  const weights = known ? model.after[last]! : model.otherwise;
  const ranked = Object.entries(weights).sort(([, a], [, b]) => b - a);
  const top = ranked[0]?.[1];
  if (top === undefined) throw new Error('The toy model has no next token to offer');

  if (temperature <= 0) {
    return ranked.map(([token], index) => ({ token, probability: index === 0 ? 1 : 0 }));
  }
  // Dividing by the top weight keeps the powers between 0 and 1 at any temperature.
  const powered = ranked.map(([, weight]) => (weight / top) ** (1 / temperature));
  const total = powered.reduce((sum, value) => sum + value, 0);
  return ranked.map(([token], index) => ({ token, probability: powered[index]! / total }));
}

/** Picks one token by chance, following the scores. */
export function pickToken(scores: readonly TokenScore[], random: Random): string {
  let left = random();
  for (const { token, probability } of scores) {
    left -= probability;
    if (left < 0) return token;
  }
  // Only rounding errors get here.
  return scores[0]!.token;
}

export interface GenerateOptions {
  readonly temperature: number;
  readonly seed: number;
  readonly maxTokens: number;
}

/** Writes an answer token by token, until the end token or the limit. */
export function generate(
  model: ToyModel,
  prompt: readonly string[],
  { temperature, seed, maxTokens }: GenerateOptions,
): string[] {
  const random = createRandom(seed);
  const answer: string[] = [];
  while (answer.length < maxTokens) {
    const token = pickToken(scoreNextTokens(model, [...prompt, ...answer], temperature), random);
    answer.push(token);
    if (token === model.endToken) break;
  }
  return answer;
}
