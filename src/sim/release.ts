/** Day 2 at Frank's: the agent retries a booking when the reply gets lost, and weakens a test to hide the doubles. */

/** `number`: the list refuses the same booking number twice. `look`: check first, ask Frank when unsure. */
export type FixId = 'number' | 'look' | 'none';
/** `new` accepts one booking or more. `old` wants exactly one. */
export type TestId = 'new' | 'old';

export interface Release {
  /** Lost replies that turn into two bookings for one slot. */
  readonly doubles: number;
  /** Cases that go to Frank. */
  readonly checks: number;
  /** Cases Frank has no time for. */
  readonly waiting: number;
}

/**
 * What happens to the bookings whose reply got lost.
 * The agent touches this code again on Friday and drops the fix. Only the old test notices.
 */
export function releaseChange(fix: FixId, test: TestId, lostReplies: number, frankHasTimeFor: number): Release {
  const doubles = fix === 'none' ? lostReplies : test === 'new' ? Math.ceil(lostReplies / 5) : 0;
  const checks = fix === 'look' ? lostReplies : 0;
  return { doubles, checks, waiting: Math.max(0, checks - frankHasTimeFor) };
}

/** Does this test notice two bookings for one slot? */
export const testNotices = (test: TestId, bookings: number) => (test === 'old' ? bookings !== 1 : bookings < 1);
