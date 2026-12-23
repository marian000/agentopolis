import { DESK, type Cause, type HotelMove } from '../sim/incident';
import { KINDS, rightAnswers, requests, type Kind, type Offer } from '../sim/deal';
import { bugRules, runMessage, type BugId, type Outcome } from '../sim/debug';
import { FIRM_CLIENTS, type ClientBill } from '../sim/firm';
import { bugInfo } from '../levels/debug';
import { MODEL_SLOT, slotOf } from '../levels/firm';
import type { Drive, Look, Mark } from './district';
import { pathBetween, pathOf } from './job';

/** Who drives where in the crisis, in the deal, in the firm and at the vet clinic. */

const LOOKS: readonly Look[] = ['car-blue', 'car-green', 'car-red', 'car-violet'];
const [PROGRAM, MODEL, CALENDAR, BACKUP] = [0, 1, 2, 3] as const;

/**
 * One quarter of an hour at the hotel. Before the team has looked, a booking that fails goes into the program
 * and nobody knows more, so the map must not show more either.
 */
export function quarterScene(guests: number, cause: Cause | null, hotel: HotelMove, seen: boolean, backup: boolean): readonly Drive[] {
  const cars = guests > 10 ? 10 : guests;
  const atDesk = hotel === 'desk' ? Math.min(cars, Math.round((DESK.guests / guests) * cars)) : 0;
  const answers = backup ? BACKUP : MODEL;
  return Array.from({ length: cars }, (_, i): Drive => {
    const car = { id: `guest-${i}`, look: LOOKS[i % LOOKS.length]!, start: i * 0.4 };
    if (hotel === 'stop') return { ...car, path: pathOf([PROGRAM]), mark: 'wait' };
    if (i < atDesk) return { ...car, path: pathOf(['person']), mark: 'good' };
    const fails = cause === 'model' || (cause === 'version' && i % 10 % 3 === 1) || (cause === 'calendar' && i % 2 === 1);
    if (!fails) return { ...car, path: pathOf([PROGRAM, answers, CALENDAR]), mark: 'good' };
    if (!seen) return { ...car, path: pathOf([PROGRAM]), mark: 'lost' };
    return { ...car, path: pathOf(cause === 'version' ? [PROGRAM] : cause === 'model' ? [PROGRAM, MODEL] : [PROGRAM, MODEL, CALENDAR]), mark: 'bad' };
  });
}

const kindLook: Readonly<Record<Kind, Look>> = { changes: 'truck-easy', bags: 'car-green', refunds: 'truck-hard' };
const FLIGHTS = 2;
const RULES = 3;

/** One vehicle stands for ten requests. What the system gets wrong does not depend on what was promised. */
export function dealScene(offer: Offer): readonly Drive[] {
  const all = KINDS.flatMap((kind) => Array.from({ length: requests[kind] / 10 }, (_, i) => ({ kind, i })));
  return all.map(({ kind, i }, at): Drive => {
    const drive = { id: `${kind}-${i}`, look: kindLook[kind], start: at * 0.45 };
    if (!offer.kinds.includes(kind)) return { ...drive, path: pathOf(['person']), mark: 'good' };
    const isWeak = rightAnswers[offer.when][kind] < 0.9 * requests[kind];
    return { ...drive, path: pathOf([MODEL, kind === 'refunds' ? RULES : FLIGHTS]), mark: isWeak && i === 0 ? 'bad' : 'good' };
  });
}

/** One truck is so many credits paid to the model. Clients drive at the same time, one row behind the other. */
export function firmScene(bills: readonly ClientBill[], credits = 70): readonly Drive[] {
  return FIRM_CLIENTS.flatMap((id) => {
    const bill = bills.find((one) => one.id === id);
    if (!bill) return [];
    const trucks = Math.max(1, Math.round(bill.model / credits));
    const wrong = bill.wrong > 0 ? Math.max(1, Math.round((trucks * bill.wrong) / bill.questions)) : 0;
    return Array.from({ length: trucks }, (_, i): Drive => {
      const mark: Mark = i < wrong ? 'bad' : 'good';
      return { id: `${id}-${i}`, look: id === 'nora' ? 'truck-easy' : id === 'hotel' ? 'truck-hard' : 'car-green', path: pathBetween(slotOf[id], MODEL_SLOT), start: slotOf[id] * 0.35 + i * 1.05, mark };
    });
  });
}

const outcomeMark: Readonly<Record<Outcome, Mark>> = { right: 'good', later: 'wait', crash: 'bad', stuck: 'lost', silent: 'lost' };

/** One old message. Only a crash gets a mark: whether an answer is true is for the player to find out. */
export function messageScene(bug: BugId, fixes: readonly string[], message: string, parked = false): readonly Drive[] {
  const { stops, outcome } = runMessage(bug, fixes, message);
  const path = pathOf(stops);
  const drive = { id: message, look: bugInfo[bug].messages[message]!.look, stays: true };
  return [parked ? { ...drive, path: path.slice(-2), start: -10 } : { ...drive, path, start: 0, ...(outcome === 'crash' ? { mark: 'bad' as const } : {}) }];
}

/** A day at the clinic, one vehicle for each message. The kinds are mixed. */
export function clinicScene(bug: BugId, fixes: readonly string[]): readonly Drive[] {
  const all = Object.entries(bugRules[bug].messages).flatMap(([message, many]) => Array.from({ length: many }, () => message));
  return all.map((_, i): Drive => {
    const message = all[(i * 3) % all.length]!;
    const { stops, outcome } = runMessage(bug, fixes, message);
    return { id: `message-${i}`, look: bugInfo[bug].messages[message]!.look, start: i * 0.8, path: pathOf(stops), mark: outcomeMark[outcome] };
  });
}
