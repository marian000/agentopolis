import { CONTRACTS, type ContractId } from '../levels/contracts/contract';
import { practice, type Job, type JobId } from '../levels/practice';
import { road } from '../levels/road';
import { isContractDone, isLiveDone, isWeekOver, nextDay } from './progress';
import { isDone } from './road';
import type { Progress } from './store';

/** What follows from the save: which other clients have opened. Nothing here is saved. */

export const isContract = (id: JobId): id is ContractId => (CONTRACTS as readonly JobId[]).includes(id);

export type JobState = 'new' | 'started' | 'done';

export function jobState(game: Progress, id: JobId): JobState {
  if (isContract(id)) return isContractDone(game, id) ? 'done' : game.contracts[id] ? 'started' : 'new';
  if (id === 'frank') return isWeekOver(game) || game.frank.best.week !== null ? 'done' : game.frank.closed.length ? 'started' : 'new';
  if (isLiveDone(game, id)) return 'done';
  return hasBegun(game, id) ? 'started' : 'new';
}

function hasBegun({ incident, deal, firm, debug }: Progress, id: 'incident' | 'deal' | 'firm' | 'debug'): boolean {
  switch (id) {
    case 'incident':
      return incident.first.length > 0;
    case 'deal':
      return deal.asked.length > 0 || deal.offers.length > 0;
    case 'firm':
      return firm.closed > 0 || firm.plan.signed.length > 0;
    case 'debug':
      return debug.fixes.length > 0 || Object.values(debug.badDays).some(Boolean);
  }
}

/** A job that the player has touched never closes again, also in a save from before the road. */
export const isJobOpen = (game: Progress, { id, after }: Job) =>
  game.visiting || jobState(game, id) !== 'new' || isDone(game, road.find((stop) => stop.id === after)!);

export const openJobs = (game: Progress) => practice.filter((job) => isJobOpen(game, job));

export const newJobs = (game: Progress) => openJobs(game).filter(({ id }) => jobState(game, id) === 'new');

/** The episode that opens the next clients, and who they are. Null when nobody waits. */
export function nextGroup(game: Progress) {
  const closed = practice.filter((job) => !isJobOpen(game, job));
  const stop = road.find(({ id }) => closed.some(({ after }) => after === id));
  return stop ? { stop, jobs: closed.filter(({ after }) => after === stop.id) } : null;
}

export function doorOfJob(game: Progress, id: JobId) {
  if (isContract(id)) return `#/contract/${id}` as const;
  if (id !== 'frank') return `#/${id}` as const;
  const day = nextDay(game);
  return day === null ? '#/frank/week' : (`#/frank/${day}` as const);
}

/** Two jobs at the same client are one name. */
export const clientsOf = (jobs: readonly Job[]) => [...new Set(jobs.map(({ client }) => client))];
