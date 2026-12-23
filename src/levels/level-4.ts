import { NOT_SURE, type LibraryDocument, type LibraryQuestion, type LibrarySetup, type Meanings } from '../sim/retrieval';

/** The toy embedding has one number for each of these. */
const meanings: Meanings = {
  money: ['much', 'cost', 'costs', 'pay', 'price', 'lei', 'free'],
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
      { text: `It costs ${oil} lei.`, fact: 'oil-price', standsAlone: false },
    ],
  },
  {
    heading: 'Winter tires',
    sentences: [
      { text: 'We change four tires and balance them.' },
      { text: `It costs ${tires} lei.`, fact: 'tire-price', standsAlone: false },
    ],
  },
  {
    heading: 'Brake pads',
    sentences: [
      { text: 'New front pads, work included.' },
      { text: `It costs ${brakes} lei.`, fact: 'brake-price', standsAlone: false },
    ],
  },
];

const documents: readonly LibraryDocument[] = [
  { id: 'prices-2023', name: 'Prices 2023', year: 2023, outdated: true, sections: prices(250, 120, 300) },
  { id: 'prices-2026', name: 'Prices 2026', year: 2026, sections: prices(350, 200, 450) },
  {
    id: 'visit',
    name: 'Visit us',
    year: 2026,
    sections: [
      {
        heading: 'Opening hours',
        sentences: [{ text: 'Monday to Friday, 8 to 18.' }, { text: 'Saturday, 9 to 14.', fact: 'saturday' }],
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
      { heading: 'Lunch on Monday', sentences: [{ text: 'Tomato soup costs 18 lei.' }] },
      { heading: 'Lunch on Friday', sentences: [{ text: 'Cheese pizza costs 32 lei.' }] },
    ],
  },
];

const questions: readonly LibraryQuestion[] = [
  {
    id: 'oil',
    text: 'How much do I pay for an oil change?',
    fact: 'oil-price',
    right: '350 lei, with a new filter.',
    outdated: '250 lei.',
    madeUp: 'Around 200 lei, I think.',
  },
  {
    id: 'wheels',
    text: 'What does it cost to put on my winter wheels?',
    fact: 'tire-price',
    right: '200 lei, balancing included.',
    outdated: '120 lei.',
    madeUp: 'It is free this week!',
  },
  {
    id: 'saturday',
    text: 'Can I come on Saturday?',
    fact: 'saturday',
    right: 'Yes, from 9 to 14.',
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
    madeUp: 'Yes, from 100 lei a day!',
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
  goal: { correct: questions.length, averageTokens: 22 },
} as const;
