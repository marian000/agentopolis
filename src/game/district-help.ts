import { DAY } from '../sim/district-city';
import { running, type City } from '../sim/district';

/**
 * An endless city is not one puzzle, so its hints follow the moment. They read only what already stands in the diary
 * or on the desk: if the hints changed for anything else, asking for one would be a way to find hidden mistakes.
 */
export const DISTRICT_HINTS = ['district-first', 'district-wrong', 'district-late', 'district-grow'] as const;
export type DistrictHint = (typeof DISTRICT_HINTS)[number];

/** Does more wait than one person can open in time? One request takes one step. */
export const isTight = ({ t, assets, waiting }: City) =>
  !assets.includes('sam') && waiting.map(({ request }) => request.due).sort((a, b) => a - b).some((due, i) => t + i + 1 > due);

export function momentOf(city: City): DistrictHint {
  if (isTight(city)) return 'district-late';
  const last = city.news.findLast(({ t, what }) => t > city.t - 2 * DAY && ['found', 'noticed', 'call', 'late'].includes(what));
  if (last) return last.what === 'late' ? 'district-late' : 'district-wrong';
  const isNew = Object.values(city.clients).every(({ status }) => status === 'away' || status === 'asks' || status === 'building');
  return isNew ? 'district-first' : 'district-grow';
}

/** The habits that a player seems to have now, in the words of the hints. */
export function habitsOf(city: City): readonly string[] {
  const clients = running(city).map((shop) => city.clients[shop]);
  if (!clients.length) return Object.values(city.clients).some(({ status }) => status === 'building') ? [] : ['odd'];
  return [
    ...(clients.every(({ approve }) => approve === 'none') ? ['unseen'] : []),
    ...(clients.every(({ approve }) => approve === 'all') ? ['everything'] : []),
    ...(clients.every(({ stopped }) => stopped) ? ['idle'] : []),
  ];
}
