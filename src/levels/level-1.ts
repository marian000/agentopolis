import type { ToyModel } from '../sim/language-model';

const ending = { '.': 62, ' today': 19, ' first': 12, ' twice': 5, ' forever': 2 };
const stop = { '.': 1 };

const model: ToyModel = {
  after: {
    ' the': { ' wheel': 46, ' tire': 27, ' brake': 14, ' engine': 9, ' radio': 4 },
    ' wheel': { ' balance': 58, ' nuts': 24, ' bearings': 13, ' color': 3, ' song': 2 },
    ' tire': { ' pressure': 61, ' tread': 21, ' balance': 13, ' smell': 3, ' moon': 2 },
    ' brake': { ' discs': 55, ' pads': 33, ' lights': 8, ' dance': 2, ' soup': 2 },
    ' engine': { ' mounts': 57, ' oil': 28, ' noise': 10, ' mood': 3, ' party': 2 },
    ' radio': { ' volume': 49, ' antenna': 38, ' station': 9, ' feelings': 2, ' pizza': 2 },
    ' today': stop,
    ' first': stop,
    ' twice': stop,
    ' forever': stop,
  },
  otherwise: ending,
  endToken: '.',
};

export const level1 = {
  id: 1,
  title: 'Inside the LLM',
  prompt: 'My car shakes at 90 km/h. First, check the',
  model,
  maxTokens: 8,
  /** Passed after writing one whole answer at the cold temperature and one at the hot one or above. */
  goal: { cold: 0, hot: 1.5 },
} as const;
