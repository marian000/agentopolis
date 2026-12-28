import {
  at, BUSY_WEEK, KINDS, NORAS, play, quarterOf, shopsIn, total, verdictOf, waveOf, WEEKS, write,
  type BoxLine, type Built, type Kind, type Late, type Quarter, type Result, type Shop, type Verdict, type Visit, type Wave,
} from '../sim/rollout';
import type { RolloutWork } from './store';

/** What follows from the saved steps of “One quarter”. */

export const visitOf = ({ run, steps }: Pick<RolloutWork, 'run' | 'steps'>): Visit => play(run, steps);

/** The plan as it may be: only opened piles, and nothing that was built already. So a damaged save cannot block the game. */
export function draftOf(visit: Visit, { setting, tests, table, sam, take }: Late): Late {
  const wave = waveOf(visit);
  const piles = KINDS.filter((kind) => take.includes(kind) && quarterOf(visit.run)[wave][kind] > 0 && visit.opened.includes(`${wave}-${kind}`));
  return visit.early
    ? { setting: setting && !visit.early.setting, tests: tests && !visit.early.tests, table, sam, take: piles }
    : { setting, tests, table: false, sam: 'none', take: piles };
}

/** What makes the reader fit: a setting or a table that will be ready, or a change by hand in every shop of the pile. */
export type Help = 'setting' | 'hand' | 'table';
export interface Row { readonly line: BoxLine; readonly first: number | null; readonly now: number | null }
export interface PileView {
  readonly kind: Kind;
  readonly wave: Wave;
  readonly count: number;
  /** The shop whose slip lies on top. The others in the pile count and buy in the same way. */
  readonly shop: Shop;
  readonly opened: boolean;
  readonly taken: boolean;
  readonly help?: Help;
  /** How the reader does with that help. */
  readonly verdict: Verdict;
  readonly rows: readonly Row[];
}
export function pilesOf(visit: Visit, draft: Late): readonly PileView[] {
  const wave = waveOf(visit);
  const quarter = quarterOf(visit.run);
  if (!visit.tried.includes(wave)) return [];
  const setting = draft.setting || !!visit.early?.setting;
  return KINDS.filter((kind) => quarter[wave][kind] > 0).map((kind) => {
    const shop = shopsIn(quarter, wave).find((one) => verdictOf(one, NORAS) === kind)!;
    const taken = draft.take.includes(kind);
    const help: Help | undefined = kind === 'wrong' ? (setting ? 'setting' : taken ? 'hand' : undefined) : kind === 'asks' && draft.table ? 'table' : undefined;
    const built: Built = { setting: help === 'setting' || help === 'hand', table: help === 'table' };
    return {
      kind, wave, count: quarter[wave][kind], shop, opened: visit.opened.includes(`${wave}-${kind}`), taken, ...(help ? { help } : {}),
      verdict: verdictOf(shop, built), rows: shop.slip.map((line) => ({ line, first: write(line, shop, NORAS), now: write(line, shop, built) })),
    };
  });
}

/** What happened, week by week, up to a week that is over. */
export type Happened = { readonly week: number } & (
  | { readonly what: 'built'; readonly tool: keyof Result['ready'] }
  | { readonly what: 'started'; readonly shops: number }
  | { readonly what: 'slip'; readonly hours: number; readonly tests: boolean }
  | { readonly what: 'busy'; readonly hours: number }
  | { readonly what: 'unpaid' | 'left'; readonly hours: number }
  | { readonly what: 'ended' });
export function happenedIn({ weeks, readyIn, ended }: Result, { newSlips }: Quarter, from: number, to: number): readonly Happened[] {
  return weeks.filter(({ week }) => week >= from && week <= to).flatMap((one): readonly Happened[] => {
    const { week } = one;
    const before = weeks[week - 2]?.shops ?? 0;
    return [
      ...(week === at.next ? [{ week, what: 'busy', hours: BUSY_WEEK } as const] : []),
      ...(newSlips.includes(week) && before > 0 ? [{ week, what: 'slip', hours: one.repairs, tests: (readyIn.tests ?? Infinity) < week } as const] : []),
      ...(ended === week ? [{ week, what: 'ended' } as const] : []),
      ...(one.unrepaired ? [{ week, what: 'unpaid', hours: one.unrepaired } as const] : []),
      ...(one.left && ended !== week ? [{ week, what: 'left', hours: one.left } as const] : []),
      ...(Object.entries(readyIn) as [keyof Result['ready'], number][]).filter(([, ready]) => ready === week).map(([tool]) => ({ week, what: 'built', tool }) as const),
      ...(one.shops > before ? [{ week, what: 'started', shops: one.shops - before } as const] : []),
    ];
  });
}

/** What goes wrong with a plan, the worst first. It can all be read in the calendar before anything is decided. */
export type Danger =
  | { readonly what: 'ends'; readonly week: number }
  | { readonly what: 'left' | 'unpaid'; readonly week: number; readonly hours: number }
  | { readonly what: 'waiting'; readonly shops: number }
  | { readonly what: 'later'; readonly week: number }
  | { readonly what: 'grows' };
export function dangersOf({ weeks, ended, waiting, holds, after }: Result, from = 1): readonly Danger[] {
  if (ended !== undefined) return [{ what: 'ends', week: ended }];
  const coming = weeks.filter(({ week }) => week >= from);
  const left = coming.find((one) => one.left > 0);
  const unpaid = coming.find(({ unrepaired }) => unrepaired > 0);
  const later = after.find(({ week, oldest }) => oldest !== undefined && oldest < week);
  return [
    ...(left ? [{ what: 'left', week: left.week, hours: left.left } as const] : []),
    ...(later ? [{ what: 'later', week: later.week - WEEKS } as const] : holds ? [] : [{ what: 'grows' } as const]),
    ...(unpaid ? [{ what: 'unpaid', week: unpaid.week, hours: unpaid.unrepaired } as const] : []),
    ...(waiting ? [{ what: 'waiting', shops: waiting } as const] : []),
  ];
}

/** Shops that were promised a start, running or not. */
export const promisedIn = ({ running, waiting }: Result) => total(running) + waiting;

/** What the player is trying, in the words of the hints. A plan is no idea before every slip on the table was read. */
export function rolloutIdeas(visit: Visit, draft: Late): readonly string[] {
  const { early } = visit;
  const wave = waveOf(visit);
  const came = quarterOf(visit.run)[wave];
  const { setting, tests, table, sam, take } = draft;
  const piles = KINDS.filter((kind) => came[kind] > 0);
  const serves = (kind: Kind) => take.includes(kind) || !!early?.take.includes(kind);
  const nothing = !setting && !tests && !table && sam === 'none' && !early?.setting && !early?.tests;
  return [
    ...((setting && !serves('wrong')) || (table && !serves('asks')) ? ['idle'] : []),
    ...(piles.length > 0 && take.length === 0 && piles.every((kind) => visit.opened.includes(`${wave}-${kind}`)) ? ['nobody'] : []),
    ...(total(came) > MANY && take.length === piles.length && nothing ? ['bare'] : []),
    ...(early && piles.length === 0 && sam !== 'none' ? ['quiet'] : []),
  ];
}
/** More new shops than this cannot all be served by hand. */
const MANY = 10;
