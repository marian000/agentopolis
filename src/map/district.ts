import type { ToolId, QuestionId } from '../sim/bill';
import { answerQuestion } from '../sim/bill';
import type { DeskDay, VisitResult } from '../sim/desk';
import type { FixId } from '../sim/release';
import { project, type Point } from './view';

/** Frank's district: one island of 10 by 6 tiles, drawn as SVG. Here is only the geometry and who drives where. */

export const FRAME = { x: 170, y: 34, width: 1100, height: 604 } as const;

export function place(x: number, y: number, z = 0): Point {
  const at = project(x, y, z);
  return { x: at.x + 592, y: at.y + 70 };
}

/** Position inside the frame, in percent, for HTML drawn over the map. */
export function percentAt(x: number, y: number, z = 0): { left: string; top: string } {
  const at = place(x, y, z);
  return {
    left: `${((at.x - FRAME.x) / FRAME.width) * 100}%`,
    top: `${((at.y - FRAME.y) / FRAME.height) * 100}%`,
  };
}

export type Look = 'car-red' | 'car-blue' | 'car-green' | 'car-violet' | 'truck-easy' | 'truck-hard';
/** `lost`: the reply never came. `wait`: no time today. */
export type Mark = 'good' | 'bad' | 'lost' | 'wait';
type Spot = readonly [x: number, y: number];

export interface Drive {
  readonly id: string;
  readonly look: Look;
  /** Turns, in tiles. Each part runs along x or along y. */
  readonly path: readonly Spot[];
  /** Seconds after the scene starts. */
  readonly start: number;
  /** Seconds to stand still at one of the turns. */
  readonly pause?: { readonly at: number; readonly seconds: number };
  /** Still there when the scene is over. */
  readonly stays?: boolean;
  /** Shown above the vehicle when it arrives, or where it stops on its way out. */
  readonly mark?: Mark;
  readonly label?: string;
}

const SPEED = 3.6;
export const MARK_SECONDS = 1.1;

export interface Pose {
  readonly x: number;
  readonly y: number;
  readonly along: 'x' | 'y';
}

/** Seconds until a vehicle reaches this turn, waiting on the way included. */
function reaches({ path, start, pause }: Drive, turn: number): number {
  let length = 0;
  for (let i = 1; i <= turn; i++) length += Math.abs(path[i]![0] - path[i - 1]![0]) + Math.abs(path[i]![1] - path[i - 1]![1]);
  return start + length / SPEED + (pause && pause.at < turn ? pause.seconds : 0);
}

export const arrival = (drive: Drive) => reaches(drive, drive.path.length - 1);

/** A vehicle that only stops on its way out gets its mark at the stop. */
const markTurn = ({ path, pause, stays }: Drive) => (pause && !stays ? pause.at : path.length - 1);

export const sceneLength = (drives: readonly Drive[]) =>
  Math.max(0, ...drives.map((drive) => arrival(drive) + (drive.mark ? MARK_SECONDS : 0)));

/** Where a vehicle is at this time, or null when it is not on the map. */
export function poseAt(drive: Drive, time: number): Pose | null {
  const { path, start, pause, stays } = drive;
  if (time < start) return null;
  let left = time - start;
  let along: 'x' | 'y' = 'x';
  for (let i = 1; i < path.length; i++) {
    const [from, to] = [path[i - 1]!, path[i]!];
    const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
    const seconds = (Math.abs(dx) + Math.abs(dy)) / SPEED;
    along = dx !== 0 ? 'x' : 'y';
    if (left < seconds) return { x: from[0] + (dx * left) / seconds, y: from[1] + (dy * left) / seconds, along };
    left -= seconds;
    if (pause?.at === i) {
      if (left < pause.seconds) return { x: to[0], y: to[1], along };
      left -= pause.seconds;
    }
  }
  const [x, y] = path.at(-1)!;
  return stays || left < 0.05 ? { x, y, along } : null;
}

/** The mark above a vehicle when it arrives or stops, and how far it has risen, from 0 to 1. */
export function markAt(drive: Drive, time: number): { readonly mark: Mark; readonly at: Spot; readonly age: number } | null {
  if (!drive.mark) return null;
  const turn = markTurn(drive);
  const age = (time - reaches(drive, turn)) / MARK_SECONDS;
  return age >= 0 && age <= 1 ? { mark: drive.mark, at: drive.path[turn]!, age } : null;
}

/* The two lanes of the main road, and where the side roads meet it. */
const NEAR = 3.15;
const FAR = 3.66;
const WEST = -0.4;
const EAST = 10.4;
const DESK: Spot = [5.95, NEAR];
const OFFICE = 3.2;
const LIST = 8.55;
const ASSISTANT = 3.8;
const lane = { cache: 3.05, router: 4.95, 'small-model': 6.65, 'large-model': 8.75 } as const;
const DOOR = 2.55;

/* Day 1 */

const colors: readonly Look[] = ['car-blue', 'car-green', 'car-violet', 'car-red'];

export function deskVisit(result: VisitResult): readonly Drive[] {
  const base = { id: 'visit', look: 'car-red', start: 0, stays: true } as const;
  if (result !== 'frank') return [{ ...base, path: [[WEST, NEAR], DESK], mark: result === 'right' ? 'good' : 'bad' }];
  return [{ ...base, path: [[WEST, FAR], [OFFICE, FAR], [DESK[0], FAR], DESK], pause: { at: 1, seconds: 0.9 }, mark: 'good' }];
}

const PEOPLE_PER_CAR = 3;

/** One car for every three people. The ones without an answer stay in a queue. */
export function deskScene({ count, waiting }: DeskDay): readonly Drive[] {
  const cars = (people: number) => Math.ceil(people / PEOPLE_PER_CAR);
  const queue = Math.min(6, cars(waiting));
  const byFrank = Math.max(0, cars(count.frank) - queue);
  const bad = cars(count.lost + count.leak + count.away);
  const alone = Math.max(0, cars(count.right) - Math.max(0, queue - cars(count.frank)));
  const kinds = [
    ...Array<'bad'>(bad).fill('bad'),
    ...Array<'alone'>(alone).fill('alone'),
    ...Array<'frank'>(byFrank).fill('frank'),
  ];
  // Mixed, so the day does not look sorted. Seven has no common divisor with these lengths unless there are 7 or 14 cars.
  const step = kinds.length % 7 === 0 ? 5 : 7;
  const mixed = kinds.map((_, i) => kinds[(i * step) % kinds.length]!);
  const through = mixed.map((kind, i): Drive => {
    const shared = { id: `car-${i}`, look: colors[i % colors.length]!, start: i * 0.55 };
    return kind === 'frank'
      ? { ...shared, path: [[WEST, FAR], [OFFICE, FAR], [EAST, FAR]], pause: { at: 1, seconds: 0.3 }, mark: 'good' }
      : { ...shared, path: [[WEST, NEAR], DESK, [EAST, NEAR]], pause: { at: 1, seconds: 0.3 }, mark: kind === 'bad' ? 'bad' : 'good' };
  });
  const last = through.length * 0.55;
  const stuck = Array.from({ length: queue }, (_, i): Drive => ({
    id: `queue-${i}`,
    look: colors[(i + 1) % colors.length]!,
    start: last + i * 0.55,
    path: [[WEST, FAR], [OFFICE - i * 0.68, FAR]],
    stays: true,
    mark: 'wait',
  }));
  return [...through, ...stuck];
}

/* Day 2 */

const toList: readonly Spot[] = [[ASSISTANT, DOOR], [ASSISTANT, NEAR], [LIST, NEAR], [LIST, DOOR]];
const toGarage = (x: number): readonly Spot[] => [[EAST, FAR], [8.9, FAR], [8.9, 5.68], [x, 5.68]];

/** The bad moment: the list saves a booking, but its answer gets lost. */
export function lostReplyScene(fix: FixId, start = 0): readonly Drive[] {
  const second = start + 2.4;
  const cars = second + 1.9;
  const first: Drive = { id: `first-${start}`, look: 'truck-easy', path: toList, start, mark: 'lost', label: 'Book Tue 9:00' };
  const car = (id: string, x: number, wait: number): Drive => ({
    id: `${id}-${start}`, look: 'car-red', path: toGarage(x), start: cars + wait, stays: true, label: 'Tue 9:00',
  });
  switch (fix) {
    case 'none':
      return [first, { ...first, id: `second-${start}`, start: second, mark: 'good', label: 'Book Tue 9:00, again' }, { ...car('one', 6.75, 0), mark: 'good' }, { ...car('two', 7.45, 0.6), mark: 'bad' }];
    case 'number':
      return [first, { ...first, id: `second-${start}`, start: second, mark: 'good', label: 'Same number' }, { ...car('one', 6.75, 0), mark: 'good' }];
    case 'look':
      return [
        first,
        { ...first, id: `second-${start}`, start: second, mark: 'good', label: 'Is it there?', path: [...toList, [LIST, FAR], [OFFICE, FAR]], pause: { at: 3, seconds: 0.4 } },
        { ...car('one', 6.75, 1.4), mark: 'good' },
      ];
  }
}

/** A few normal bookings, then the bad moment. */
export function releaseScene(fix: FixId, harm: boolean): readonly Drive[] {
  const normal = Array.from({ length: 4 }, (_, i): Drive => ({ id: `normal-${i}`, look: 'truck-easy', path: toList, start: i * 0.6, mark: 'good' }));
  return [...normal, ...lostReplyScene(harm ? 'none' : fix, 2.8)];
}

/** What Frank sees when he calls. */
export const twoCars: readonly Drive[] = [6.75, 7.45].map((x, i) => ({
  id: `parked-${i}`, look: 'car-red', path: [[x + 0.1, 5.68], [x, 5.68]], start: -10, stays: true, label: i ? 'Tue 9:00' : undefined,
} as Drive));

/* Day 3 */

const lookOf = (question: QuestionId): Look => (question === 'hard' ? 'truck-hard' : 'truck-easy');

function questionPath(tools: readonly ToolId[], question: QuestionId): readonly Spot[] {
  const { from } = answerQuestion(tools, question);
  const through = (x: number): Spot[] => [[x, NEAR], [x, DOOR], [x, NEAR]];
  return [
    [WEST, NEAR],
    // Everybody asks the cache first. A truck with a known question gets no further.
    ...(tools.includes('cache') && from !== 'cache' ? through(lane.cache) : []),
    ...(tools.includes('router') && from !== 'cache' ? through(lane.router) : []),
    [lane[from], NEAR],
    [lane[from], DOOR],
  ];
}

const markOf = (tools: readonly ToolId[], question: QuestionId): Mark =>
  ({ right: 'good', old: 'bad', late: 'wait' } as const)[answerQuestion(tools, question).result];

export const questionScene = (tools: readonly ToolId[], question: QuestionId): readonly Drive[] => [
  { id: 'question', look: lookOf(question), path: questionPath(tools, question), start: 0, stays: true, mark: markOf(tools, question) },
];

/** Room in front of the large model, first place first. */
const jam: readonly Spot[] = [
  ...Array.from({ length: 6 }, (_, i): Spot => [8.1 - i * 0.62, NEAR]),
  ...Array.from({ length: 8 }, (_, i): Spot => [8.5 - i * 0.62, FAR]),
];

/** One truck for every five questions. */
const adDayTrucks: readonly QuestionId[] = [
  'first', 'hard', 'first', 'again', 'again', 'again', 'hard', 'again', 'again', 'again',
  'noon', 'hard', 'again', 'noon', 'again', 'again', 'again', 'hard', 'again', 'again',
];

const isJammed = (tools: readonly ToolId[]) => !tools.includes('cache') && !tools.includes('router');

export function billScene(tools: readonly ToolId[]): readonly Drive[] {
  const served = isJammed(tools) ? 6 : adDayTrucks.length;
  return adDayTrucks.map((question, i): Drive => {
    const shared = { id: `truck-${i}`, look: lookOf(question), start: i * 0.5 };
    return i < served
      ? { ...shared, path: questionPath(tools, question), mark: markOf(tools, question) }
      : { ...shared, path: [[WEST, jam[i - served]![1]], jam[i - served]!], stays: true, mark: 'wait' };
  });
}

/** The jam Frank is calling about. */
export const parkedTrucks = (tools: readonly ToolId[]): readonly Drive[] =>
  isJammed(tools)
    ? jam.map(([x, y], i) => ({ id: `jam-${i}`, look: i % 5 === 3 ? 'truck-hard' : 'truck-easy', path: [[x - 0.1, y], [x, y]], start: -10, stays: true }))
    : [];
