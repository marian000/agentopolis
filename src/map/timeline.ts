import type { Tile } from '../game/city-design';
import type { RequestKind } from '../sim/quality';
import type { CustomerRequest, SimulationEvent } from '../sim/simulation';
import { roadKey, type RoadPaths } from './roads';

/** Seconds and tiles per second, at normal speed. */
const SPAWN_EVERY = 0.2;
const TRUCK_SPEED = 3.2;
const PASS_THROUGH = 0.1;
const SECONDS_PER_CREDIT = 0.08;

type Stage =
  | { readonly type: 'drive'; readonly path: readonly Tile[]; readonly start: number; readonly end: number }
  | { readonly type: 'inside'; readonly start: number; readonly end: number };

export interface Trip {
  readonly requestId: number;
  readonly kind: RequestKind;
  readonly result: 'correct' | 'wrong' | 'lost';
  readonly cost: number;
  readonly stages: readonly Stage[];
  readonly end: number;
  /** The building where the trip ends. */
  readonly lastBuildingId: string;
}

/** Turns the events of a run into truck trips with times, for the map to play. */
export function buildTrips(
  requests: readonly CustomerRequest[],
  events: readonly SimulationEvent[],
  paths: RoadPaths,
): Trip[] {
  const byRequest = Map.groupBy(events, (event) => event.requestId);
  return requests.map(({ id, kind }, order) => {
    const stages: Stage[] = [];
    let time = order * SPAWN_EVERY;
    let cost = 0;
    let at: string | undefined;
    let result: Trip['result'] = 'lost';
    const add = (seconds: number, path?: readonly Tile[]) => {
      const span = { start: time, end: time + seconds };
      stages.push(path ? { type: 'drive', path, ...span } : { type: 'inside', ...span });
      time += seconds;
    };

    for (const event of byRequest.get(id) ?? []) {
      if (event.type === 'arrived') {
        if (at !== undefined) {
          const path = paths.get(roadKey({ from: at, to: event.buildingId }))!;
          add((path.length - 1) / TRUCK_SPEED, path);
          add(PASS_THROUGH);
        }
        at = event.buildingId;
      } else if (event.type === 'answered') {
        cost += event.cost;
        add(event.cost * SECONDS_PER_CREDIT);
      } else if (event.type === 'delivered') {
        result = event.correct ? 'correct' : 'wrong';
      }
    }
    return { requestId: id, kind, result, cost, stages, end: time, lastBuildingId: at ?? '' };
  });
}

export interface TruckPosition extends Tile {
  readonly dx: number;
  readonly dy: number;
}

/** Where the truck is, or null when it is not on a road. */
export function truckAt(trip: Trip, time: number): TruckPosition | null {
  const stage = trip.stages.find((s) => time >= s.start && time < s.end);
  if (stage?.type !== 'drive') return null;
  const along = ((time - stage.start) / (stage.end - stage.start)) * (stage.path.length - 1);
  const leg = Math.min(Math.floor(along), stage.path.length - 2);
  const a = stage.path[leg]!;
  const b = stage.path[leg + 1]!;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return { x: a.x + dx * (along - leg), y: a.y + dy * (along - leg), dx, dy };
}

export interface RunProgress {
  readonly done: number;
  readonly correct: number;
  readonly lost: number;
  readonly cost: number;
}

export function progressAt(trips: readonly Trip[], time: number): RunProgress {
  const finished = trips.filter((trip) => trip.end <= time);
  return {
    done: finished.length,
    correct: finished.filter((trip) => trip.result === 'correct').length,
    lost: finished.filter((trip) => trip.result === 'lost').length,
    cost: finished.reduce((sum, trip) => sum + trip.cost, 0),
  };
}

export const runLength = (trips: readonly Trip[]) => Math.max(0, ...trips.map((trip) => trip.end));
