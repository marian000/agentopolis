import { NOT_SURE, type LibraryDocument, type LibraryQuestion, type LibrarySetup, type Meanings } from '../sim/retrieval';

/** The toy embedding has one number for each of these. */
const meanings: Meanings = {
  money: ['much', 'cost', 'costs', 'pay', 'price', '$', 'free'],
  oil: ['oil', 'filter'],
  wheels: ['tire', 'tires', 'wheel', 'wheels', 'winter'],
  brakes: ['brake', 'brakes', 'pads', 'squeal'],
  time: ['open', 'opening', 'hours', 'monday', 'friday', 'saturday', 'come'],
  place: ['where', 'address', 'park', 'parking', 'station'],
  warranty: ['warranty', 'repair', 'repairs', 'again', 'bill'],
  food: ['lunch', 'soup', 'pizza', 'cheese'],
};

const prices = (oil: number, tires: number, brakes: number) => [
  {
    heading: 'Oil change',
    sentences: [
      { text: 'New oil and a new filter.' },
      { text: `It costs $${oil}.`, fact: 'oil-price', standsAlone: false },
    ],
  },
  {
    heading: 'Winter tires',
    sentences: [
      { text: 'We change four tires and balance them.' },
      { text: `It costs $${tires}.`, fact: 'tire-price', standsAlone: false },
    ],
  },
  {
    heading: 'Brake pads',
    sentences: [
      { text: 'New front pads, work included.' },
      { text: `It costs $${brakes}.`, fact: 'brake-price', standsAlone: false },
    ],
  },
];

const documents: readonly LibraryDocument[] = [
  { id: 'prices-2023', name: 'Prices 2023', year: 2023, outdated: true, sections: prices(60, 70, 180) },
  { id: 'prices-2026', name: 'Prices 2026', year: 2026, sections: prices(80, 100, 250) },
  {
    id: 'visit',
    name: 'Visit us',
    year: 2026,
    sections: [
      {
        heading: 'Opening hours',
        sentences: [{ text: 'Monday to Friday, 8 am to 6 pm.' }, { text: 'Saturday, 9 am to 2 pm.', fact: 'saturday' }],
      },
      {
        heading: 'Address',
        sentences: [{ text: 'Behind the train station.' }, { text: 'You can park in our yard.', fact: 'parking' }],
      },
    ],
  },
  {
    id: 'warranty',
    name: 'Warranty',
    year: 2025,
    sections: [
      {
        heading: 'Warranty',
        sentences: [
          { text: 'Every repair has a 12 month warranty.', fact: 'warranty' },
          { text: 'Bring the bill.' },
        ],
      },
    ],
  },
  {
    id: 'lunch',
    name: 'Lunch orders',
    year: 2026,
    sections: [
      { heading: 'Lunch on Monday', sentences: [{ text: 'Tomato soup costs $6.' }] },
      { heading: 'Lunch on Friday', sentences: [{ text: 'Cheese pizza costs $12.' }] },
    ],
  },
];

const questions: readonly LibraryQuestion[] = [
  {
    id: 'oil',
    text: 'How much do I pay for an oil change?',
    fact: 'oil-price',
    right: '$80, with a new filter.',
    outdated: '$60.',
    madeUp: 'Around $45, I think.',
  },
  {
    id: 'wheels',
    text: 'What does it cost to put on my winter wheels?',
    fact: 'tire-price',
    right: '$100, balancing included.',
    outdated: '$70.',
    madeUp: 'It is free this week!',
  },
  {
    id: 'saturday',
    text: 'Can I come on Saturday?',
    fact: 'saturday',
    right: 'Yes, from 9 am to 2 pm.',
    madeUp: 'Yes, all day and all night.',
  },
  {
    id: 'warranty',
    text: 'My brakes squeal again after your repair. Do I pay?',
    fact: 'warranty',
    right: 'No. Repairs have a 12 month warranty. Bring the bill.',
    madeUp: 'Yes, you always pay.',
  },
  {
    id: 'parking',
    text: 'Where can I park?',
    fact: 'parking',
    right: 'In our yard, behind the train station.',
    madeUp: 'In the underground garage, floor 3.',
  },
  {
    id: 'rent',
    text: 'Do you rent cars?',
    right: NOT_SURE,
    madeUp: 'Yes, from $30 a day!',
  },
];

const start: LibrarySetup = {
  documents: documents.map((document) => document.id),
  chunkSize: 'document',
  pieces: 1,
  mayNotKnow: false,
};

export const level4 = {
  id: 4,
  title: 'RAG library',
  meanings,
  documents,
  questions,
  start,
  maxPieces: 4,
  goal: { correct: questions.length, averageTokens: 23 },
} as const;
