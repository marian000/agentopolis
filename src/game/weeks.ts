import { mornings, pileOf, VISIT_HOURS } from '../sim/morning';
import {
  apply, buildLeft, FIX_HOURS, hasWish, isOver, isRunning, MEET_HOURS, play, searchesOf, SHOPS, TEST_HOURS, WISH_HOURS,
  type Cast, type Firm, type Move, type Shop,
} from '../sim/weeks';
import type { WeeksWork } from './store';

/** What follows from the saved decisions of the first four weeks. */

export const firmOf = ({ run, moves }: WeeksWork): Firm => play(run, moves);

/** The right pile for each case of a visit. */
export const casesIn = (shop: Shop, cast: Cast): readonly { readonly id: string; readonly pile: string }[] =>
  shop === 'frank'
    ? mornings[cast.frank].trips.map((trip) => ({ id: trip.id, pile: pileOf(cast.frank, trip) }))
    : searchesOf(cast.nora).map(({ id, kind }) => ({ id, pile: kind }));

/** Only a morning that was sorted to the end proves anything. */
export const hasProof = (shop: Shop, cast: Cast, piles: WeeksWork['piles']) => casesIn(shop, cast).every(({ id, pile }) => piles[id] === pile);

/** The rooms of one client, in the order in which they open. */
export const ROOMS = ['watch', 'meeting', 'workshop', 'after'] as const;
export type Room = (typeof ROOMS)[number];

export function roomsOf({ jobs }: Firm, shop: Shop): readonly Room[] {
  const { visited, meeting, deal, live } = jobs[shop];
  if (!visited) return [];
  return ['watch', ...(meeting || deal ? (['meeting'] as const) : []), ...(deal && deal.ware !== 'advice' ? (['workshop'] as const) : []), ...(live !== null ? (['after'] as const) : [])];
}

export type Next = 'visit' | 'meet' | 'sign' | 'build' | 'test' | 'fix' | 'launch' | 'wait' | 'wish' | 'runs' | 'over';

/** The next thing to do for a client. */
export function nextFor(firm: Firm, shop: Shop): Next {
  const job = firm.jobs[shop];
  if (job.over) return 'over';
  if (isRunning(job)) return hasWish(job, firm.week) ? 'wish' : 'runs';
  if (!job.visited) return 'visit';
  if (!job.deal) return job.meeting ? 'sign' : 'meet';
  if (buildLeft(job) > 0) return 'build';
  if (job.slip === 'known') return 'fix';
  if (job.stopped === firm.week) return 'wait';
  return job.tested ? 'launch' : 'test';
}

/** The least number of hours it needs. Building can be spread over two weeks. */
export const hoursOf: Readonly<Record<Next, number>> = { visit: VISIT_HOURS, meet: MEET_HOURS, sign: 0, build: 1, test: TEST_HOURS, fix: FIX_HOURS, launch: 0, wait: 0, wish: WISH_HOURS, runs: 0, over: 0 };

/** Can this be done with the hours that are left this week? */
export const canDo = (firm: Firm, move: Move) => apply(firm, move) !== null;

/** Did something start without a test? */
const isUntested = (firm: Firm) => SHOPS.some((shop) => firm.jobs[shop].stopped !== null && firm.jobs[shop].trouble === 'slip');

/** What the player tries, in the words of the hints. */
export function weeksIdeas(work: WeeksWork): readonly string[] {
  const { run, moves } = work;
  const signed = moves.flatMap((move) => (move.do === 'sign' ? [move.offer] : []));
  const untested = moves.some((_, i) => isUntested(play(run, moves.slice(0, i + 1))));
  return [
    ...signed.map(({ ware }) => ware),
    ...(signed.some(({ ware, support }) => support === 'open' && ware !== 'advice') ? ['open'] : []),
    ...(moves.some((move) => move.do === 'wish' && move.answer === 'free') ? ['free'] : []),
    ...(untested ? ['untested'] : []),
  ];
}

export { isOver };
