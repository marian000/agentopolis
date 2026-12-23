/** Day 1 at Frank's: a desk that cancels bookings, built by an agent from the rules the player gives. */

export type RuleId = 'own' | 'ask' | 'frank' | 'car' | 'number' | 'confirm' | 'fleet';
export type CustomerId = 'emily' | 'mark' | 'rosa' | 'sam';

export interface Customer {
  /** Positions on the booking board. */
  readonly finds: readonly number[];
  readonly owns: readonly number[];
  readonly wants: number;
  readonly hasNumber: boolean;
  readonly sharesCar: boolean;
  /** Manages bookings that are in other people's names. */
  readonly fleet: boolean;
  /** How many customers like this come on a normal day. */
  readonly perDay: number;
}

/**
 * `right`: the desk did it alone. `frank`: Frank picked the booking by hand. `away`: sent home without help.
 * `lost`: somebody else's booking is gone. `leak`: the desk read out other people's bookings.
 */
export type VisitResult = 'right' | 'frank' | 'away' | 'lost' | 'leak';

export interface Visit {
  readonly result: VisitResult;
  /** Positions that disappear from the board. */
  readonly gone: readonly number[];
}

export function visitDesk(rules: readonly RuleId[], customer: Customer): Visit {
  const has = (rule: RuleId) => rules.includes(rule);
  const { wants, owns, fleet, hasNumber } = customer;
  const unclear: Visit = has('frank') ? { result: 'frank', gone: [wants] } : { result: 'away', gone: [] };

  if (has('number') && !hasNumber) return unclear;
  let found = has('number') ? [wants] : customer.finds;
  if (has('car') && customer.sharesCar) return { result: 'lost', gone: found };
  if (has('own')) found = found.filter((one) => owns.includes(one) || (fleet && has('fleet')));

  if (found.length === 1) return { result: 'right', gone: found };
  if (found.length === 0) return unclear;
  if (has('ask')) {
    return found.every((one) => owns.includes(one)) ? { result: 'right', gone: [wants] } : { result: 'leak', gone: [] };
  }
  return has('frank') ? unclear : { result: 'lost', gone: found };
}

/** Cases a day that Frank can check by hand. */
export const FRANK_PER_DAY = 12;
/** When everybody must confirm twice, the desk gets through this many people a day. */
export const SLOW_DESK_PER_DAY = 30;

export interface DeskDay {
  readonly customers: number;
  readonly visits: Readonly<Record<CustomerId, Visit>>;
  /** Customers per result. */
  readonly count: Readonly<Record<VisitResult, number>>;
  /** People who come back the next day because Frank or the desk had no time. */
  readonly waiting: number;
}

/** A whole day at the desk. `crowd` 2 means twice as many customers of every kind. */
export function openDesk(
  rules: readonly RuleId[],
  customers: Readonly<Record<CustomerId, Customer>>,
  crowd = 1,
): DeskDay {
  const count = { right: 0, frank: 0, away: 0, lost: 0, leak: 0 };
  const visits = {} as Record<CustomerId, Visit>;
  let total = 0;
  for (const [id, customer] of Object.entries(customers) as [CustomerId, Customer][]) {
    const visit = visitDesk(rules, customer);
    visits[id] = visit;
    count[visit.result] += customer.perDay * crowd;
    total += customer.perDay * crowd;
  }
  const slow = rules.includes('confirm') ? Math.max(0, total - SLOW_DESK_PER_DAY) : 0;
  return { customers: total, visits, count, waiting: Math.max(0, count.frank - FRANK_PER_DAY) + slow };
}
