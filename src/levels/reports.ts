export interface LevelReport {
  readonly title: string;
  readonly learned: readonly string[];
  readonly simplified: readonly string[];
  readonly mission: string;
  readonly missionFile: string;
}

export const reports: Readonly<Record<1 | 2, LevelReport>> = {
  1: {
    title: 'You looked inside an LLM',
    learned: [
      'An LLM writes one token at a time. It scores the options, then one gets picked.',
      'Temperature changes the pick. At 0 you get the same answer every time. Higher up, unlikely tokens get a chance.',
      'The model picks what is likely. It never checks what is true.',
    ],
    simplified: [
      'Our model knows a few words and looks only at the last token. A real one looks at the whole context.',
      'Our tokenizer cuts words by length. A real one learns its pieces from huge amounts of text.',
      'Real models can still change their answer a little at temperature 0.',
    ],
    mission:
      'Write a script that counts the tokens in a text. Then send the same prompt a few times at low and high temperature, if your model lets you set it.',
    missionFile: 'missions/level-1.md',
  },
  2: {
    title: 'The garage runs itself',
    learned: [
      'The biggest model is not always the answer. Send it only the hard work.',
      'Engineers call this model routing.',
      'Clear instructions helped every request, and here they cost nothing extra.',
    ],
    simplified: [
      'Our router is free and never wrong. A real one costs a little and makes mistakes.',
      'Real prices are per token, not per request, so a long system prompt costs money too.',
      'The percentages are made up for the game, not measured on real models.',
    ],
    mission:
      'Write a script that asks two models the same 20 questions. Compare the answers, the cost and the speed.',
    missionFile: 'missions/level-2.md',
  },
};
