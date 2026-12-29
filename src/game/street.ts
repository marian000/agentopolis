import { DAY, dayOf, requestsOn, shopInfo, SHOPS, type ShopId, type SourceId } from '../sim/district-city';
import { comingTo, GROWTH, isWrong, sourceOf, type City } from '../sim/district';
import { isKnown, usersOf } from './district';

/**
 * What the player knows about the street, for every map that draws it. A map never reads the engine itself, so that
 * nothing can show before somebody could know it.
 */

/** The places with a supplier's name on them. Booking programs and house rules stand nowhere. */
export const DEPOTS = ['miller', 'harbor'] as const satisfies readonly SourceId[];
export type StreetId = ShopId | 'home' | (typeof DEPOTS)[number];

export type ShopStatus = 'away' | 'asks' | 'building' | 'runs' | 'stopped' | 'leaving' | 'gone';
export interface ShopSight {
  readonly status: ShopStatus;
  /** Requests that wait for a person before they may leave, and when the first of them is due. */
  readonly waiting: number;
  readonly due?: number;
  /** Mistakes that somebody has seen here today. */
  readonly wrong: number;
}
export interface Delivery {
  readonly shop: ShopId;
  /** The last one that came today, and the next one of today or tomorrow. A desk has no deliveries. */
  readonly last?: number;
  readonly next?: number;
}
/** Papers that a supplier brings to a client today. When they come is no secret: every shop knows its hours. */
export interface Trip { readonly shop: ShopId; readonly source: (typeof DEPOTS)[number]; readonly t: number }
export interface Sight {
  readonly shops: Readonly<Record<ShopId, ShopSight>>;
  /** Who gets papers or rules from the source that the player follows. It names a fact, never a danger. */
  readonly link: { readonly source: SourceId; readonly users: readonly Delivery[] } | null;
  /** Clients that share one program. A repair goes this way, a new slip goes the other. */
  readonly twins: readonly (readonly ShopId[])[];
  /** All deliveries of today, past ones too. They go on when a system is stopped: then the shop reads the papers itself. */
  readonly trips: readonly Trip[];
}

/** Below this a client is about to leave, and says so. */
const LEAVING = 30;

function shopSight(city: City, shop: ShopId): ShopSight {
  const { status, stopped, trust } = city.clients[shop];
  const waiting = city.waiting.filter((one) => one.shop === shop);
  const today = dayOf(city.t);
  return {
    status: status !== 'runs' ? status : stopped ? 'stopped' : trust < LEAVING ? 'leaving' : 'runs',
    waiting: waiting.length,
    ...(waiting.length ? { due: Math.min(...waiting.map(({ request }) => request.due)) } : {}),
    wrong: status !== 'runs' ? 0 : city.record.filter((one) => one.shop === shop && isKnown(one) && one.state !== 'hand' && isWrong(one) && dayOf(one.seen?.t ?? one.endAt ?? one.request.t) === today).length,
  };
}

function deliveryTo(city: City, shop: ShopId): Delivery {
  if (shopInfo[shop].family !== 'reader') return { shop };
  const came = requestsOn(city.seed, shop, dayOf(city.t), GROWTH.volume ** city.clients[shop].grown).map(({ t }) => t).filter((t) => t < city.t);
  const [next] = comingTo(city, shop).map(({ t }) => t).sort((a, b) => a - b);
  return { shop, ...(came.length ? { last: Math.max(...came) } : {}), ...(next === undefined ? {} : { next }) };
}

const tripsOf = (city: City): readonly Trip[] => SHOPS.flatMap((shop): Trip[] => {
  const source = sourceOf(city, shop);
  if (!sourceIsHere(source) || !['runs', 'building'].includes(city.clients[shop].status)) return [];
  const times = new Set(requestsOn(city.seed, shop, dayOf(city.t), GROWTH.volume ** city.clients[shop].grown).map(({ t }) => t));
  return [...times].map((t) => ({ shop, source, t }));
});

export function sightOf(city: City, followed: SourceId | null): Sight {
  const groups = Map.groupBy(SHOPS.filter((shop) => ['runs', 'building'].includes(city.clients[shop].status)), (shop) => city.clients[shop].program);
  return {
    shops: Object.fromEntries(SHOPS.map((shop) => [shop, shopSight(city, shop)])) as Record<ShopId, ShopSight>,
    link: followed && { source: followed, users: usersOf(city, followed).map((shop) => deliveryTo(city, shop)) },
    twins: [...groups].filter(([program, shops]) => program !== undefined && shops.length > 1).map(([, shops]) => shops),
    trips: tripsOf(city),
  };
}

/** What a delivery says on the map: when it comes today, else when it came today, else when it comes tomorrow. */
export function deliveryNow(now: number, { last, next }: Delivery): { readonly what: 'comes' | 'came'; readonly t: number } | null {
  if (next !== undefined && dayOf(next) === dayOf(now)) return { what: 'comes', t: next };
  if (last !== undefined) return { what: 'came', t: last };
  return next === undefined ? null : { what: 'comes', t: next };
}

/** The hour of the day for the light, from 9 to 15. */
export const hourOf = (t: number) => 9 + (t % DAY) / 10;
export const sourceIsHere = (source: SourceId): source is (typeof DEPOTS)[number] => (DEPOTS as readonly SourceId[]).includes(source);
