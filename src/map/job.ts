import type { Contract } from '../levels/contracts/contract';
import { runJob, type Season, type Stop, type Visit } from '../sim/contracts/contract';
import type { Drive, Look, Mark } from './district';

/** Who drives where in a contract. The island is the same size as Frank's, with four buildings north of the road. */

export const SLOTS = [3.4, 5.2, 7, 8.8] as const;
export const OFFICE = 3;
const [WEST, NEAR, FAR, DOOR] = [-0.4, 3.15, 3.66, 2.55];
/** About this many vehicles, however many cases there are. */
const VEHICLES = 18;
const QUEUE = 5;

type Spot = readonly [x: number, y: number];

export function pathOf(stops: readonly Stop[]): readonly Spot[] {
  const path: Spot[] = [[WEST, NEAR]];
  stops.forEach((stop, i) => {
    if (stop === 'person') return path.push([path.at(-1)![0], FAR], [OFFICE, FAR]);
    const x = SLOTS[stop];
    path.push([x, NEAR], [x, DOOR]);
    if (i < stops.length - 1) path.push([x, NEAR]);
  });
  return path;
}

/** From one building north of the road to another. */
export const pathBetween = (from: Stop & number, to: Stop & number): readonly Spot[] => [
  [SLOTS[from], DOOR],
  [SLOTS[from], NEAR],
  [SLOTS[to], NEAR],
  [SLOTS[to], DOOR],
];

const markOf = (contract: Contract, { outcome }: Visit): Mark => contract.outcomes[outcome]!.mark;

/** The season in which a case comes for the first time. */
export const firstSeason = (contract: Contract, id: string): Season => (contract.cases[id]!.now > 0 ? 'now' : 'later');

export const visitOf = (contract: Contract, picked: readonly string[], id: string) =>
  contract.visit((option) => picked.includes(option), id, firstSeason(contract, id));

/** One case on its way. With `parked` it is already there. */
export function caseScene(contract: Contract, picked: readonly string[], id: string, parked = false): readonly Drive[] {
  const visit = visitOf(contract, picked, id);
  const path = pathOf(visit.stops);
  const { look } = contract.cases[id]!;
  return [
    parked
      ? { id, look, path: path.slice(-2), start: -10, stays: true }
      : { id, look, path, start: 0, stays: true, mark: markOf(contract, visit) },
  ];
}

export function seasonScene(contract: Contract, picked: readonly string[], season: Season): readonly Drive[] {
  const { visits, waiting } = runJob(contract, picked, season);
  const cases = Object.entries(contract.cases).filter(([, info]) => info[season] > 0);
  const perVehicle = cases.reduce((sum, [, info]) => sum + info[season], 0) / VEHICLES;
  const vehicles = (count: number) => Math.max(1, Math.round(count / perVehicle));

  const all = cases.flatMap(([id, info]) => Array.from({ length: vehicles(info[season]) }, () => id));
  // Mixed, so the day does not look sorted.
  const step = all.length % 7 === 0 ? 5 : 7;
  const mixed = all.map((_, i) => all[(i * step) % all.length]!);

  const seesPerson = (id: string) => visits[id]!.stops.includes('person');
  let stuck = waiting > 0 ? Math.min(QUEUE, vehicles(waiting), mixed.filter(seesPerson).length) : 0;
  const queue: Look[] = [];
  const through = mixed
    .reverse()
    .filter((id) => {
      if (stuck === 0 || !seesPerson(id)) return true;
      stuck--;
      queue.push(contract.cases[id]!.look);
      return false;
    })
    .reverse();

  const drives = through.map((id, i): Drive => ({
    id: `case-${i}`,
    look: contract.cases[id]!.look,
    path: pathOf(visits[id]!.stops),
    start: i * 0.45,
    mark: markOf(contract, visits[id]!),
  }));
  return [
    ...drives,
    ...queue.map((look, i): Drive => ({
      id: `queue-${i}`,
      look,
      path: [[WEST, FAR], [OFFICE - 0.68 - i * 0.62, FAR]],
      start: (through.length + i) * 0.45,
      stays: true,
      mark: 'wait',
    })),
  ];
}
