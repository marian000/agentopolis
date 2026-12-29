import { DAY, dayOf, shopInfo, SHOPS, type ShopId, type SourceId } from '../sim/district-city';
import { comingTo, sourceOf, type City } from '../sim/district';

/** Where everything stands on the street of the first district, and where a truck is. Pure functions, no drawing. */

/** The sea around the street is cut off here: x, y, width and height of the picture. */
export const VIEW = [150, 22, 1210, 672] as const;
export const ISLAND = { w: 12, d: 6 } as const;
export const at = (x: number, y: number, z = 0): readonly [number, number] => [560 + (x - y) * 64, 60 + (x + y) * 32 - z];

export interface Lot { readonly x: number; readonly y: number; readonly w: number; readonly d: number; readonly h: number; /** Where the name hangs. */ readonly pin: number }
export type PlaceId = ShopId | 'home' | 'miller' | 'harbor';
export const lots: Readonly<Record<PlaceId, Lot>> = {
  home: { x: 0.5, y: 0.6, w: 1.1, d: 1, h: 58, pin: 58 },
  nora: { x: 2.4, y: 0.55, w: 1.4, d: 1.1, h: 46, pin: 60 },
  nora2: { x: 3.85, y: 0.55, w: 1.1, d: 1.1, h: 46, pin: 10 },
  rosa: { x: 6.6, y: 0.55, w: 1.4, d: 1.1, h: 46, pin: 30 },
  hotel: { x: 9.5, y: 0.45, w: 1.7, d: 1.2, h: 104, pin: 104 },
  frank: { x: 0.5, y: 4, w: 1.7, d: 1.1, h: 40, pin: 40 },
  dentist: { x: 3.2, y: 4, w: 1.2, d: 1, h: 52, pin: 52 },
  clinic: { x: 5.5, y: 4, w: 1.5, d: 1.1, h: 46, pin: 46 },
  harbor: { x: 7.9, y: 4, w: 1.3, d: 1.1, h: 40, pin: 40 },
  miller: { x: 10, y: 3.9, w: 1.6, d: 1.3, h: 46, pin: 46 },
};
const middle = ({ x, w }: Lot) => x + w / 2;

/** The place of a name, in percent of the picture. */
export function pinOf(id: PlaceId): { readonly left: number; readonly top: number } {
  const lot = lots[id];
  const [x, y] = at(middle(lot), lot.y + lot.d / 2, lot.pin);
  return { left: ((x - VIEW[0]) / VIEW[2]) * 100, top: ((y - VIEW[1]) / VIEW[3]) * 100 };
}

/** So many steps before a delivery the truck leaves the supplier. */
export const DRIVE = 4;
export interface Truck { readonly shop: ShopId; readonly source: SourceId; readonly x: number }
/** Trucks drive only for deliveries that really come, and only to shops that you work for. */
export function trucksAt(city: City): readonly Truck[] {
  return SHOPS.flatMap((shop): Truck[] => {
    if (shopInfo[shop].family !== 'reader' || !['runs', 'building'].includes(city.clients[shop].status)) return [];
    // The first truck of a day would have to leave the day before.
    const next = comingTo(city, shop, 1).find(({ t }) => dayOf(t) === dayOf(city.t) && t - city.t <= DRIVE && t % DAY >= DRIVE);
    if (!next) return [];
    const source = sourceOf(city, shop);
    const [from, to] = [middle(lots[source as 'miller' | 'harbor']), middle(lots[shop])];
    return [{ shop, source, x: from + ((to - from) * (DRIVE - (next.t - city.t))) / DRIVE }];
  });
}
