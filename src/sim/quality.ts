/** All values here are made up for the game, not measured on real models. */
export const MODELS = {
  'small-model': { ability: 0.75, cost: 1 },
  'large-model': { ability: 0.95, cost: 10 },
} as const;

export type ModelKind = keyof typeof MODELS;

export const DIFFICULTY = { easy: 0.2, hard: 0.8 } as const;

export type RequestKind = keyof typeof DIFFICULTY;

export interface QualityInput {
  readonly ability: number;
  readonly difficulty: number;
  /** 0 to 1. */
  readonly clearPrompt?: number;
  /** 0 to 1. */
  readonly documentRelevance?: number;
  /** 0 to 1. */
  readonly contextNoise?: number;
}

/** The probability of a correct answer. Never certain, in either direction. */
export function answerQuality({
  ability,
  difficulty,
  clearPrompt = 0,
  documentRelevance = 0,
  contextNoise = 0,
}: QualityInput): number {
  const quality =
    ability + 0.1 * clearPrompt + 0.25 * documentRelevance - 0.3 * contextNoise - 0.4 * difficulty;
  return Math.min(0.98, Math.max(0.02, quality));
}
