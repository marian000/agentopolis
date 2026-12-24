import { isOver, guests, playHoliday, endOf, type Holiday, type HolidayResult } from '../sim/holiday';
import { play, type Firm } from '../sim/weeks';
import { firmAfter } from '../sim/yesterday';
import type { HolidayWork } from './store';
import { callOf, exampleMoves, isExample as isExampleCall } from './yesterday';

/** What follows from the saved decisions of weeks 7 to 9. */

/** The firm as it stood after the call of week 5. Null without a client who still needs somebody. */
function ownFirm({ from }: HolidayWork): Firm | null {
  if (from === null) return null;
  const { firm, call, result } = callOf(from);
  const after = result ? firmAfter(call, firm) : firm;
  return guests(after).length > 0 ? after : null;
}

/** Without a client of their own, the player looks after Nora. */
export const isExample = (work: HolidayWork) => work.from === null || isExampleCall(work.from) || ownFirm(work) === null;

export function holidayOf(work: HolidayWork): { readonly firm: Firm; readonly holiday: Holiday; readonly result: HolidayResult | null } {
  const firm = ownFirm(work) ?? play(0, exampleMoves);
  const holiday = playHoliday(work.run, firm, work.steps);
  return { firm, holiday, result: isOver(holiday) ? endOf(holiday, firm) : null };
}

/** What the player tries, in the words of the hints. */
export function holidayIdeas(work: HolidayWork): readonly string[] {
  const { handover: { hands } } = holidayOf(work).holiday;
  const all = Object.values(hands);
  return [
    ...(all.includes('you') ? ['wait'] : []),
    ...(all.every((hand) => hand === 'system') ? ['alone'] : []),
    ...(all.every((hand) => hand === 'sam') ? ['sam'] : []),
  ];
}
