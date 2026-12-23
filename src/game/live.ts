import { runOf } from '../levels/incident';
import { DIRECTORS, reply, ROUNDS, type Director } from '../sim/deal';
import { callIt, isStopped, playQuarter, SMALL_LOSS, startIncident, type Incident, type Move } from '../sim/incident';
import type { DealWork, IncidentWork } from './store';

/** The crisis and the deal are saved as decisions. This plays them again. */

/** Two decisions for a quarter of an hour, or telling the hotel that it is over. */
export type IncidentStep = Move | 'over';

const playSteps = (start: Incident, guests: number, steps: readonly IncidentStep[]) =>
  steps.reduce((now, step) => (step === 'over' ? callIt(now, guests) : playQuarter(now, guests, step)), start);

export function incidentsOf({ run, first, guards, second }: IncidentWork) {
  const { night, forecast, first: cause, second: next } = runOf(run);
  const stopped = guards !== null && isStopped(guards, next);
  return {
    first: playSteps(startIncident(cause), night.guests, first),
    second: playSteps(startIncident(next, guards?.includes('alarm')), forecast.guests, second),
    /** The second night was prepared for, so the phone never rings. */
    stopped,
  };
}

export type Part = 'first' | 'between' | 'second' | 'done';

export function partOf(work: IncidentWork): Part {
  const { first, second, stopped } = incidentsOf(work);
  if (!first.over) return 'first';
  if (work.guards === null) return 'between';
  return stopped || second.over ? 'done' : 'second';
}

export function lossOf(work: IncidentWork): number {
  const { first, second, stopped } = incidentsOf(work);
  return first.loss + (work.guards === null ? 0 : stopped ? SMALL_LOSS : second.loss);
}

export const directorOf = (run: number): Director => DIRECTORS[run % DIRECTORS.length]!;

export const lastReply = ({ run, offers }: DealWork) => (offers.length ? reply(directorOf(run), offers.at(-1)!) : null);

/** After two times no there is no third offer. The last counter offer can still be taken. */
export const isDealOver = ({ offers, agreed, walked }: DealWork) => walked || agreed !== null || offers.length >= ROUNDS;
