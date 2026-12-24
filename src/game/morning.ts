import { NOTES, strongNotes, type Note } from '../levels/morning';
import { complete, hoursFor, mornings, pileOf, pledges, problemOf, prove, VISIT_HOURS, WEEK_HOURS, type FullBuild, type Pledge, type Problem, type Proof } from '../sim/morning';
import type { MorningWork } from './store';

/** What follows from the saved decisions of a morning at Frank's. */

const isSorted = (problem: Problem, { piles }: MorningWork) => mornings[problem].trips.every((trip) => piles[trip.id] === pileOf(problem, trip));

/** The notes the player has earned. */
export function notesOf(work: MorningWork): readonly Note[] {
  const problem = problemOf(work.run);
  return NOTES.filter((note) => (note === 'pile' ? isSorted(problem, work) : note === 'sheet' ? work.surprise !== null : work.watched.includes(note)));
}

/** Only notes that are still there can prove something. Sorting a question again can take one away. */
export const proofOf = (work: MorningWork) => work.proof.filter((note) => notesOf(work).includes(note));

/** Frank shakes hands on the right problem, with proof that shows it, and on a promise that can be counted. */
export const canSign = (work: MorningWork) =>
  !work.signed && work.claim === problemOf(work.run) && proofOf(work).some((note) => strongNotes.includes(note)) && work.pledge !== null && work.pledge !== 'vague';

export interface Finished {
  readonly problem: Problem;
  readonly build: FullBuild;
  readonly pledge: Exclude<Pledge, 'vague'>;
  readonly proof: Proof;
}

/** The next morning, once the system stands on the desk. */
export function finished(work: MorningWork): Finished | null {
  const build = complete(work.build);
  const { pledge } = work;
  if (!work.live || !build || pledge === null || pledge === 'vague') return null;
  const problem = problemOf(work.run);
  return { problem, build, pledge, proof: prove(problem, build, pledge, work.bad) };
}

export function bankOf(work: MorningWork): number {
  const end = finished(work);
  if (end) return end.proof.first + end.proof.second;
  return work.signed && work.pledge ? (pledges[work.pledge]?.price ?? 0) / 2 : 0;
}

export const hoursLeftOf = ({ signed, build }: MorningWork) => WEEK_HOURS - VISIT_HOURS - (signed ? hoursFor(build) : 0);

/** What the player tries, in the words of the hints. */
export const morningIdeas = ({ claim, pledge, build: { reader, unsure, safety } }: MorningWork): readonly string[] => [
  ...(claim ? [claim] : []),
  ...(pledge ? [pledge] : []),
  ...(reader !== 'list' && unsure === 'guess' ? ['guess'] : []),
  ...(safety === 'model' ? ['alone'] : []),
];
