import { DAY, DAYS, FIRST_CITY, SHOPS, shopInfo } from '../sim/district-city';
import { newCity, playWith, type Approval, type City, type Order } from '../sim/district';

/** Moments that are ready to look at. Each is played from the first day by simple orders, so it is a real city. */
export const SCENES = ['quiet', 'slip', 'pile'] as const;
export type SceneId = (typeof SCENES)[number];

/** Takes every client that asks, one after the other, and always the same share of requests. */
function* takeAll(city: City, approve: Approval): Iterable<Order> {
  const all = SHOPS.map((shop) => ({ shop, ...city.clients[shop] }));
  const asks = all.find(({ status }) => status === 'asks');
  if (asks && !all.some(({ status }) => status === 'building')) {
    const mine = city.programs.find(({ family, built }) => built && family === shopInfo[asks.shop].family);
    yield { do: 'take', shop: asks.shop, ...(mine ? { reuse: mine.id } : {}) };
  }
  for (const one of all) if (one.status === 'runs' && one.approve !== approve) yield { do: 'approve', shop: one.shop, approve };
}
const play = (seed: number, approve: Approval, steps: number) => playWith(newCity(seed), steps, 1, (city) => takeAll(city, approve));

const at = (week: number, day: number, step: number) => (week * DAYS + day) * DAY + step;
export const sceneOf = (id: SceneId): City => ({
  // Tuesday of the first week, 13:00: two clients, and nothing waits.
  quiet: () => play(FIRST_CITY, 'unsure', at(0, 1, 40)),
  // Thursday of the first week, 12:00: Nora has seen a wrong number, and the same supplier was at Rosa's an hour ago.
  slip: () => play(FIRST_CITY, 'unsure', at(0, 3, 30)),
  // A city after ten weeks in which everything waits for the player: 34 slips at one shop.
  pile: () => play(37, 'all', 3181),
})[id]();
