import { isModel, planCity, type Building, type CityMap } from './city';
import { answerQuality, DIFFICULTY, MODELS, type RequestKind } from './quality';
import { createRandom, shuffle } from './random';

export interface CustomerRequest {
  readonly id: number;
  readonly kind: RequestKind;
}

export type RequestMix = Readonly<Record<RequestKind, number>>;

export type SimulationEvent = { readonly requestId: number; readonly buildingId: string } & (
  | { readonly type: 'arrived' }
  | {
      readonly type: 'answered';
      readonly quality: number;
      readonly correct: boolean;
      readonly cost: number;
    }
  | { readonly type: 'delivered'; readonly correct: boolean }
  | { readonly type: 'lost'; readonly reason: 'dead-end' | 'no-answer' }
);

export interface Score {
  /** Share of correct answers, 0 to 1. */
  readonly accuracy: number;
  readonly cost: number;
}

export interface Goal {
  readonly minAccuracy: number;
  readonly maxCost: number;
}

/** Creates the requests of a level, in an order given by the seed. */
export function createRequests(mix: RequestMix, seed: number): CustomerRequest[] {
  const kinds = (Object.keys(mix) as RequestKind[]).flatMap((kind) =>
    Array<RequestKind>(mix[kind]).fill(kind),
  );
  return shuffle(kinds, createRandom(seed)).map((kind, id) => ({ id, kind }));
}

function qualityAt(building: Building, request: RequestKind, clearPrompt: boolean) {
  if (!isModel(building.kind)) return undefined;
  const { ability, cost } = MODELS[building.kind];
  const difficulty = DIFFICULTY[request];
  return { cost, quality: answerQuality({ ability, difficulty, clearPrompt: clearPrompt ? 1 : 0 }) };
}

/**
 * Plays one run and returns what happened, request by request, for the map to animate.
 * Never use a single run to decide if a level is passed: see `expectedScore`.
 */
export function simulate(
  map: CityMap,
  requests: readonly CustomerRequest[],
  seed: number,
): SimulationEvent[] {
  const city = planCity(map);
  const random = createRandom(seed);
  const events: SimulationEvent[] = [];

  for (const { id: requestId, kind } of requests) {
    let building = city.start;
    let clearPrompt = false;
    let correct: boolean | undefined;

    for (;;) {
      const at = { requestId, buildingId: building.id };
      events.push({ ...at, type: 'arrived' });

      if (building.kind === 'client') {
        events.push(
          correct === undefined
            ? { ...at, type: 'lost', reason: 'no-answer' }
            : { ...at, type: 'delivered', correct },
        );
        break;
      }
      if (building.kind === 'system-prompt') clearPrompt = true;

      const answer = qualityAt(building, kind, clearPrompt);
      if (answer) {
        correct = random() < answer.quality;
        events.push({ ...at, type: 'answered', correct, ...answer });
      }

      const stops = city.nextStops(building, kind);
      if (stops.length === 0) {
        events.push({ ...at, type: 'lost', reason: 'dead-end' });
        break;
      }
      building = stops.length === 1 ? stops[0]! : stops[Math.floor(random() * stops.length)]!;
    }
  }
  return events;
}

/** What one run actually scored. */
export function scoreOfRun(events: readonly SimulationEvent[], requestCount: number): Score {
  let correct = 0;
  let cost = 0;
  for (const event of events) {
    if (event.type === 'delivered' && event.correct) correct++;
    if (event.type === 'answered') cost += event.cost;
  }
  return { accuracy: requestCount === 0 ? 0 : correct / requestCount, cost };
}

/** The average score over all possible runs, computed exactly. This is what a level is judged on. */
export function expectedScore(map: CityMap, mix: RequestMix): Score {
  const city = planCity(map);

  const visit = (
    building: Building,
    request: RequestKind,
    clearPrompt: boolean,
    quality: number,
  ): Score => {
    if (building.kind === 'client') return { accuracy: quality, cost: 0 };

    const prompted = clearPrompt || building.kind === 'system-prompt';
    const answer = qualityAt(building, request, prompted);
    const stops = city.nextStops(building, request);
    let accuracy = 0;
    let cost = answer?.cost ?? 0;
    for (const stop of stops) {
      const rest = visit(stop, request, prompted, answer?.quality ?? quality);
      accuracy += rest.accuracy / stops.length;
      cost += rest.cost / stops.length;
    }
    return { accuracy, cost };
  };

  let total = 0;
  let correct = 0;
  let cost = 0;
  for (const kind of Object.keys(mix) as RequestKind[]) {
    const one = visit(city.start, kind, false, 0);
    total += mix[kind];
    correct += mix[kind] * one.accuracy;
    cost += mix[kind] * one.cost;
  }
  return { accuracy: total === 0 ? 0 : correct / total, cost };
}

/** Rounding errors must not fail a player who is exactly on the line. */
const TOLERANCE = 1e-9;

export function meetsGoal(score: Score, goal: Goal): boolean {
  return (
    score.accuracy >= goal.minAccuracy - TOLERANCE && score.cost <= goal.maxCost + TOLERANCE
  );
}
