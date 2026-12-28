import { eveningOf, HALF_HOURS, isNewReplay, play, type Checked, type Handled, type Kind, type Release } from '../sim/change';
import type { ChangeWork } from './store';

/** What follows from the saved steps of “Someone else’s change”. */

export const checkedOf = ({ run, steps }: Pick<ChangeWork, 'run' | 'steps'>): Checked => play(run, steps);

/** The changes that a replay can try. The model has its own requests, and the reader counts only when Nora uses it. */
export const testedIn = (run: number, release: Release): Release => release.filter((change) => change !== 'model' && (change !== 'reader' || eveningOf(run).shared));

/** Why this release cannot be replayed now. */
export type NoReplay = 'empty' | 'seen' | 'time';
export function noReplay(checked: Checked, release: Release): NoReplay | null {
  if (testedIn(checked.run, release).length === 0) return 'empty';
  if (!isNewReplay(checked, release)) return 'seen';
  return checked.left < 1 ? 'time' : null;
}

export interface Row {
  readonly kind: Kind;
  /** The easy questions all went the same way, so they share a row. */
  readonly all: readonly Handled[];
}
export const rowsOf = (handled: readonly Handled[]): readonly Row[] => {
  const questions = handled.filter((one) => one.kind === 'question');
  return [{ kind: 'question', all: questions }, ...handled.filter((one) => one.kind !== 'question').map((one) => ({ kind: one.kind, all: [one] }))];
};

/** Did the release do something with these messages that did not happen before? */
export const isTouched = ({ kind, all }: Row): boolean => all.some((one) => one.direct || one.reused || (kind === 'move' && one.finished));

/** What the player is trying, in the words of the hints. An empty release at the beginning is no idea yet. */
export const changeIdeas = ({ left }: Checked, release: Release): readonly string[] =>
  release.length ? (left === HALF_HOURS ? ['blind'] : []) : left < HALF_HOURS ? ['nothing'] : [];
