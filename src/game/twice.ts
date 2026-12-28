import { isOver, play, seasonOf, settingsIn, type Job } from '../sim/twice';
import { SHOPS } from '../sim/weeks';
import type { TwiceWork } from './store';

/** What follows from the saved steps of “Build it twice?”. */

export const jobOf = ({ run, steps }: Pick<TwiceWork, 'run' | 'steps'>): Job => play(run, steps);

/** Settings with which a reader counts as “a setting for everything”. */
const MANY = 2;
/** What the player tries, in the words of the hints. */
export function twiceIdeas(work: Pick<TwiceWork, 'run' | 'steps'>): readonly string[] {
  const job = jobOf(work);
  const { log, has, run, week } = job;
  const asked = seasonOf(run).asked.slice(0, isOver(job) ? undefined : week);
  return [
    ...(log.some(({ at }) => SHOPS.some((shop) => at[shop].stopped + at[shop].tooLate > 0)) ? ['blind'] : []),
    ...(settingsIn(job) >= MANY ? ['settings'] : []),
    ...(asked.some(({ id }) => !SHOPS.some((shop) => has[shop][id])) ? ['wait'] : []),
  ];
}
