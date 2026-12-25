import { isSame, nextVersion, partsOf, play, START, type Job } from '../sim/part';
import type { PartWork } from './store';

/** What follows from the saved steps of “The wrong part”. */

export const jobOf = ({ run, steps }: Pick<PartWork, 'run' | 'steps'>): Job => play(run, steps);

/** Parts with which a version counts as “everything at once”. */
const MANY = 4;
/** What the player tries, in the words of the hints. */
export function partIdeas(work: Pick<PartWork, 'run' | 'steps'>): readonly string[] {
  const version = nextVersion(jobOf(work));
  const parts = partsOf(version);
  return [
    ...(isSame(version, START) ? ['nothing'] : []),
    ...(parts.join() === 'large' ? ['large'] : []),
    ...(parts.length >= MANY ? ['all'] : []),
  ];
}
