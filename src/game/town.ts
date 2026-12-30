import type { Seen, SeenFirm, SeenJob, Software } from '../sim/career';

/** What the town of the career may show: a summary of what the player already knows. No map reads the state itself. */

export type HouseState =
  /** A letter without an answer. */
  | 'letter'
  /** Taken this month, so nothing has run yet. */
  | 'starts'
  | 'runs'
  /** Stopped this month: it can still be mended before the money goes back. */
  | 'stopped'
  /** No longer a system there. */
  | 'over';
export interface House {
  readonly id: number;
  readonly firm: SeenFirm;
  readonly state: HouseState;
  readonly job: SeenJob | null;
  /** The program under it that the player looks after. */
  readonly piece: number | null;
  /** A change that has been announced reaches it, and what stands there does not read the new way. */
  readonly touched: boolean;
}
export interface TownSight { readonly month: number; readonly standing: number; readonly houses: readonly House[] }

export function townOf(seen: Seen): TownSight {
  const stateOf = (job: SeenJob): HouseState => (job.stopped !== null ? 'stopped' : !job.stands ? 'over' : job.since === seen.month ? 'starts' : 'runs');
  const houses = [
    ...seen.jobs.map((job): House => {
      const kept = job.keep === 'support' && job.stands && job.scope !== 'flow';
      const ways = kept ? seen.pieces.find(({ id }) => id === job.piece)?.ways ?? job.ways : job.ways;
      const touched = !!seen.soon && job.stands && job.scope !== 'flow' && job.firm.software === seen.soon.software && !ways.includes(seen.soon.to);
      return { id: job.firm.id, firm: job.firm, state: stateOf(job), job, piece: kept ? job.piece : null, touched };
    }),
    ...seen.offers.map((firm): House => ({ id: firm.id, firm, state: 'letter', job: null, piece: null, touched: false })),
  ];
  return { month: seen.month, standing: houses.filter(({ state }) => state === 'starts' || state === 'runs').length, houses };
}

/** What the player asks the town to point out. */
export type Pointer = { readonly by: 'piece'; readonly piece: number } | { readonly by: 'software'; readonly software: Software } | { readonly by: 'care' } | { readonly by: 'firm'; readonly id: number };
export const needsCare = ({ state, touched }: House) => state === 'stopped' || touched;
export function pointedAt({ houses }: TownSight, pointer: Pointer): readonly House[] {
  const inUse = houses.filter(({ state }) => state === 'starts' || state === 'runs' || state === 'stopped');
  switch (pointer.by) {
    case 'piece': return inUse.filter(({ piece }) => piece === pointer.piece);
    case 'software': return inUse.filter(({ firm, job }) => firm.software === pointer.software && job!.scope !== 'flow');
    case 'care': return houses.filter(needsCare);
    case 'firm': return houses.filter(({ id }) => id === pointer.id);
  }
}
