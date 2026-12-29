import { create } from 'zustand';
import { DAY, DAYS, requestsOn, SHOPS, WEEK, type ShopId, type SourceId } from '../sim/district-city';
import { sceneOf, type SceneId } from './district-scenes';
import { advance, newCity, order, RULES, sourceOf, STOPS, untilNews, waits, type Approval, type Case, type City, type News, type Order } from '../sim/district';

/**
 * The save of the endless city. It holds the whole state, not a list of orders, and lives apart from the story:
 * nothing here changes the money or the clients of the other games.
 */

type Store = Pick<Storage, 'getItem' | 'setItem'>;
/** Three cities can live side by side. The first has the key from before there were three. */
export const PLACES = [1, 2, 3] as const;
export type Place = (typeof PLACES)[number];
export const cityKey = (visiting: boolean, place: Place = 1) => `${visiting ? 'agentopolis-visit-city' : 'agentopolis-city'}${place === 1 ? '' : `-${place}`}`;
const placeKey = (visiting: boolean) => `${cityKey(visiting)}-place`;
export const placeNow = (store: Store, visiting = false): Place => PLACES.find((one) => String(one) === store.getItem(placeKey(visiting))) ?? 1;

export const pack = (city: City) => JSON.stringify(city);

export type Loaded =
  | { readonly what: 'city'; readonly city: City }
  | { readonly what: 'none' }
  /** Made with other rules, or damaged. It cannot go on, and it is never thrown away. */
  | { readonly what: 'outdated' | 'damaged' };

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
/** Has it every part that a new city has, each of the same kind? Lists may hold anything here. */
function fits(model: unknown, saved: unknown): boolean {
  if (Array.isArray(model)) return Array.isArray(saved);
  if (isObject(model)) return isObject(saved) && Object.keys(model).every((key) => fits(model[key], saved[key]));
  if (model === null) return saved === null || typeof saved === 'string';
  return typeof saved === typeof model && (typeof saved !== 'number' || Number.isFinite(saved));
}

/** A city that can be played for a day without an error. Playing works on a copy. */
function plays(city: City): boolean {
  try {
    if (Object.values(city.clients).some(({ status, program }) => (status === 'runs' || status === 'building') && !city.programs.some(({ id }) => id === program))) return false;
    const later = advance(city, DAY);
    return Number.isFinite(later.bank) && SHOPS.every((shop) => Number.isFinite(later.clients[shop].trust) && (later.clients[shop].status !== 'runs' || !!later.clients[shop].version));
  } catch {
    return false;
  }
}

export function unpack(text: string | null): Loaded {
  if (text === null) return { what: 'none' };
  let saved: unknown;
  try {
    saved = JSON.parse(text);
  } catch {
    return { what: 'damaged' };
  }
  if (!isObject(saved) || typeof saved.rules !== 'number') return { what: 'damaged' };
  if (saved.rules !== RULES) return { what: 'outdated' };
  const city = saved as unknown as City;
  return fits(newCity(), saved) && plays(city) ? { what: 'city', city } : { what: 'damaged' };
}

export const loadCity = (store: Store, visiting = false, place: Place = 1): Loaded => unpack(store.getItem(cityKey(visiting, place)));

/** False when the browser has no room or does not allow it, so that the screen can say it. */
export function saveCity(store: Store, city: City, visiting = false, place: Place = 1): boolean {
  const key = cityKey(visiting, place);
  try {
    const old = store.getItem(key);
    // A city that this version cannot read is put aside before the first save over it.
    if (old !== null && unpack(old).what !== 'city') store.setItem(`${key}-old`, old);
    store.setItem(key, pack(city));
    return true;
  } catch {
    return false;
  }
}

/** The screen saves once in this many steps, and after every order. */
export const SAVE_EVERY = DAY / 6;

/* Playing it */

export type Speed = 1 | 2 | 4;
export interface Town {
  readonly city: City;
  readonly place: Place;
  /** What became of the save when the page opened. */
  readonly found: Loaded['what'];
  /** The browser refused to save. */
  readonly full: boolean;
  /** News that the player has answered. Everything else that stops the clock is still on the table. */
  readonly answered: readonly string[];
  /** One of the ready moments, only to look at. Nothing of it is saved, and the player's own city waits. */
  readonly scene: SceneId | null;
}

const visiting = new URLSearchParams(globalThis.location?.search).has('visit');
const browser = (): Store | undefined => {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
};
function open(): Town {
  const store = browser();
  const place = store ? placeNow(store, visiting) : 1;
  const loaded = store ? loadCity(store, visiting, place) : { what: 'none' as const };
  return { place, city: loaded.what === 'city' ? loaded.city : newCity(), found: loaded.what, full: false, answered: [], scene: null };
}
export const useTown = create<Town>(open);

/** Orders are saved at once, so that nobody can load the page again to take one back. */
function put(city: City, save: boolean) {
  const { scene, place } = useTown.getState();
  const store = scene ? undefined : browser();
  useTown.setState({ city, ...(save && store ? { full: !saveCity(store, city, visiting, place) } : {}) });
}
export const give = (...orders: readonly Order[]) => put(orders.reduce(order, useTown.getState().city), true);
export const saveNow = () => put(useTown.getState().city, true);
export function tick() {
  const { city } = useTown.getState();
  const next = advance(city, 1);
  put(next, next.t % SAVE_EVERY === 0 || onTable(next, []).length > 0);
}
/** Goes on to the next thing that needs a decision, at most a week. */
export const skip = () => put(untilNews(useTown.getState().city, WEEK), true);
export function startAgain(seed: number) {
  useTown.setState({ answered: [], found: 'none' });
  put(newCity(seed), true);
}

/**
 * Goes to another place, and starts a city there if it is empty. The city here is saved first. If the browser has no
 * room for it, the player stays, because leaving would lose it.
 */
export function goTo(place: Place, seed: number): boolean {
  const store = browser();
  if (!store || useTown.getState().scene) return false;
  saveNow();
  if (useTown.getState().full) return false;
  try {
    store.setItem(placeKey(visiting), String(place));
  } catch {
    useTown.setState({ full: true });
    return false;
  }
  useTown.setState(open());
  if (useTown.getState().found === 'none') put(newCity(seed), true);
  return true;
}
/** What is in every place, for a list of them. */
export const allCities = (): readonly { readonly place: Place; readonly loaded: Loaded }[] => {
  const store = browser();
  return PLACES.map((place) => ({ place, loaded: store ? loadCity(store, visiting, place) : { what: 'none' } }));
};
/** The city that the player left last, for the door on the city screen. */
export const cityHere = (): Loaded => {
  const store = browser();
  return store ? loadCity(store, visiting, placeNow(store, visiting)) : { what: 'none' };
};

/** Shows a ready moment. The own city is saved first, and comes back with `leaveScene`. */
export function openScene(scene: SceneId) {
  if (!useTown.getState().scene) saveNow();
  if (useTown.getState().full) return;
  useTown.setState({ scene, city: sceneOf(scene), answered: [] });
}
export function leaveScene() {
  if (useTown.getState().scene) useTown.setState(open());
}

const nameOf = ({ t, what, shop, program, cause }: News) => [t, what, shop, program, cause].join(' ');
/**
 * What stopped the clock and has no answer yet. It follows from the city, so it is still there after a reload. What
 * happens at a desk belongs to the step that has just ended, and a call or a new client to the one that begins.
 */
export const onTable = (city: City, answered: readonly string[]) =>
  city.news.filter((one) => one.t >= city.t - 1 && STOPS.includes(one.what) && !answered.includes(nameOf(one)));
export const answer = (news: News) => useTown.setState(({ answered }) => ({ answered: [...answered.slice(-20), nameOf(news)] }));

/* What the player may know */

/** Did somebody of the firm look at it, or did the client say it? Only then is the truth shown. */
export const isKnown = (one: Case) => !!one.seen || one.end === 'noticed' || one.state === 'hand' || one.state === 'late';
/** Is the player aware that this shop still runs with an old print or old rules? */
export const isBehind = (city: City, shop: ShopId) => city.known[sourceOf(city, shop)] > (city.clients[shop].version?.knows[sourceOf(city, shop)] ?? 0);
/** Shops that the player knows to use a supplier or a booking program. */
export const usersOf = (city: City, source: SourceId) => SHOPS.filter((shop) => sourceOf(city, shop) === source && ['runs', 'building'].includes(city.clients[shop].status));
/** How many requests would leave at once with another choice. */
export const wouldLeave = (city: City, shop: ShopId, approve: Approval) =>
  city.waiting.filter((one) => one.shop === shop && !waits(one, approve)).length;
/** A paper to show before anything runs: like the ones that come in here every day, but none of them. */
export const paperOf = (city: City, shop: ShopId) => {
  const clear = requestsOn(city.seed + 1, shop, DAYS * 3).filter((one) => !('smudge' in one) && !('taken' in one));
  return clear.find((one) => 'ordered' in one && one.ordered > one.boxes) ?? clear[0]!;
};
