import type { ContextBlock, ContextQuestion, Treatments, WindowSizes } from '../sim/context';

const sizes: WindowSizes = { window: 250, systemPrompt: 30, question: 15, replyRoom: 25 };

const blocks: readonly ContextBlock[] = [
  {
    id: 'car',
    label: 'Message 1',
    text: '“Hi, I’m Emily. I drive a 2014 Golf, diesel.”',
    summary: 'Emily has a 2014 Golf, diesel',
    tokens: 20,
    summaryTokens: 8,
    facts: ['car'],
    summaryFacts: ['car'],
  },
  {
    id: 'trip',
    label: 'Messages 2 to 9',
    text: 'A long story about a holiday in Greece, with “and then the car shook at 55 mph!” in the middle.',
    summary: 'The car shakes at 55 mph',
    tokens: 90,
    summaryTokens: 12,
    facts: ['shaking'],
    summaryFacts: ['shaking'],
  },
  {
    id: 'prices',
    label: 'Price list',
    text: 'Every service, for every car. Your code adds it again each time, so it never falls out.',
    summary: 'Prices for the Golf only',
    tokens: 60,
    summaryTokens: 25,
    facts: ['golf-prices', 'all-prices'],
    summaryFacts: ['golf-prices'],
    pinned: true,
  },
  {
    id: 'football',
    label: 'Messages 10 to 14',
    text: 'Who won the football game.',
    summary: 'Emily likes football',
    tokens: 45,
    summaryTokens: 8,
    facts: [],
    summaryFacts: [],
  },
];

const forgotCar = {
  fact: 'car',
  reply: 'Which car do you have?',
  why: 'Emily already said it, but that message is not in the window any more.',
};

const questions: readonly ContextQuestion[] = [
  {
    text: 'How much is an oil change for my car?',
    right: '$80, filter included.',
    needs: [
      forgotCar,
      { fact: 'golf-prices', reply: 'Around $45, I think.', why: 'There is no price in the window, so the model made one up.' },
    ],
  },
  {
    text: 'And what could that shaking be?',
    right: 'At 55 mph it is usually the wheel balance. We can check it.',
    needs: [
      { fact: 'shaking', reply: 'What shaking?', why: 'The holiday story had one useful line, and it is gone.' },
    ],
  },
  {
    text: 'Winter tires for my car and for my sister’s 2019 Ford. How much?',
    right: '$100 for the Golf and $90 for the Ford. $190 in total.',
    needs: [
      forgotCar,
      { fact: 'all-prices', reply: '$100 for you. The Ford, maybe $50?', why: 'The summary kept only the Golf prices, so the model guessed the rest.' },
    ],
  },
];

const start: Treatments = { car: 'keep', trip: 'keep', prices: 'keep', football: 'keep' };

export const level3 = {
  id: 3,
  title: 'Context window',
  sizes,
  blocks,
  questions,
  start,
  /** The extra star: all three answers with nothing useless in the window. */
  leanTokens: 570,
} as const;
