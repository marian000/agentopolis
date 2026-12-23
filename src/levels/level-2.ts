import type { PlacedBuilding } from '../game/city-design';
import type { BuildingLimits } from '../sim/city';
import type { RequestKind } from '../sim/quality';
import type { Goal, RequestMix } from '../sim/simulation';

const requests: RequestMix = { easy: 70, hard: 30 };
const goal: Goal = { minAccuracy: 0.75, maxCost: 400 };

/**
 * One of each. With two small models, plain random splitting sends a third of the requests
 * to the large one and passes at exactly 400 credits, so the player would never need a router.
 */
const limits: BuildingLimits = {
  requests: 1,
  client: 1,
  'system-prompt': 1,
  router: 1,
  'small-model': 1,
  'large-model': 1,
};

/** The two buildings that are there from the start, and never move. */
const fixed: readonly PlacedBuilding[] = [
  { id: 'requests', kind: 'requests', tile: { x: 0, y: 2 } },
  { id: 'client', kind: 'client', tile: { x: 7, y: 3 } },
];

export interface SampleMessage {
  readonly question: string;
  readonly right: string;
  readonly wrong: string;
}

/** Invented messages, to give the trucks a face. The simulation does not read them. */
const messages: Readonly<Record<RequestKind, readonly SampleMessage[]>> = {
  easy: [
    { question: 'Are you open on Saturday?', right: 'Yes, from 9 to 2.', wrong: 'Yes, all day and all night.' },
    { question: 'How much is an oil change?', right: 'From 350 lei, filter included.', wrong: 'Oil changes are free this week.' },
    { question: 'Do you change winter tires?', right: 'Yes. Book a day before you come.', wrong: 'No, we only fix engines.' },
    { question: 'Where are you?', right: 'Behind the train station, next to the bakery.', wrong: 'In the mall, on the second floor.' },
    { question: 'Can I pay by card?', right: 'Yes, card or cash.', wrong: 'Only by bank transfer.' },
  ],
  hard: [
    { question: 'My car shakes at 90 km/h since I changed the tires. What should I check?', right: 'Check the wheel balance first, then the wheel nuts.', wrong: 'Replace the spark plugs.' },
    { question: 'It only squeaks when I turn left and brake at the same time. Why?', right: 'Probably a worn pad or bearing on one side. Bring it in.', wrong: 'Your horn is stuck.' },
    { question: 'The battery is new but dies every three days. What now?', right: 'Something may drain it while parked. We can measure that.', wrong: 'Buy a bigger battery.' },
    { question: 'The engine warms up in town but not on the highway. Is that bad?', right: 'Check the cooling fan. It matters most at low speed.', wrong: 'That is normal, keep driving.' },
    { question: 'It smells of fuel, but only right after I fill the tank. Should I worry?', right: 'Yes. The filler hose may leak. Do not fill it to the top, and come in.', wrong: 'No, new fuel always smells inside the car.' },
  ],
};

export const level2 = {
  id: 2,
  title: 'Model router',
  requests,
  goal,
  limits,
  grid: { width: 8, height: 6 },
  fixed,
  messages,
} as const;
