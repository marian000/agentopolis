/**
 * What do you promise? The client asks for everything, and behind that is a need they do not name.
 * Two questions, then two offers. An offer is judged by what this client needs, and the system by what it can do.
 */

export const KINDS = ['changes', 'bags', 'refunds'] as const;
export type Kind = (typeof KINDS)[number];
export type When = 'friday' | 'later';
export const DIRECTORS = ['storm', 'board'] as const;
export type Director = (typeof DIRECTORS)[number];
export const QUESTIONS = ['why', 'people', 'wrong', 'count', 'model'] as const;
export type Question = (typeof QUESTIONS)[number];

export interface Offer {
  readonly kinds: readonly Kind[];
  /** Right answers in 100, or no number at all. */
  readonly promise: 98 | 95 | null;
  readonly when: When;
  /** Show it working on Friday, with a real refund. */
  readonly demo: boolean;
  /** Agree on 100 old requests, and on which answers count as right. */
  readonly count: boolean;
}

export const firstOffer: Offer = { kinds: ['changes'], promise: 98, when: 'friday', demo: false, count: false };

/** In 100 requests. */
export const requests: Readonly<Record<Kind, number>> = { changes: 70, bags: 10, refunds: 20 };
export const rightAnswers: Readonly<Record<When, Readonly<Record<Kind, number>>>> = {
  friday: { changes: 69, bags: 8, refunds: 15 },
  later: { changes: 69, bags: 10, refunds: 18 },
};
export const kindHours: Readonly<Record<Kind, number>> = { changes: 4, bags: 2, refunds: 4 };
export const DEMO_HOURS = 1;
export const COUNT_HOURS = 2;
export const hoursUntil: Readonly<Record<When, number>> = { friday: 8, later: 16 };
export const QUESTIONS_ASKED = 2;
export const ROUNDS = 2;
/** People at Sky Travel who can take requests on Friday, in the storm. */
export const STORM_TEAM = 20;

export const FEE = 4;
export const BROKEN = -250;
export const DISPUTE = -80;
export const OTHER_CLIENT = 100;

export const taken = ({ kinds }: Offer) => kinds.reduce((sum, kind) => sum + requests[kind], 0);
export const expectedRight = ({ kinds, when }: Offer) => kinds.reduce((sum, kind) => sum + rightAnswers[when][kind], 0);
export const offerHours = ({ kinds, demo, count }: Offer) => kinds.reduce((sum, kind) => sum + kindHours[kind], 0) + (demo ? DEMO_HOURS : 0) + (count ? COUNT_HOURS : 0);
export const dealHoursLeft = (offer: Offer) => hoursUntil[offer.when] - offerHours(offer);
export const keepsPromise = (offer: Offer) => offer.promise === null || expectedRight(offer) * 100 >= offer.promise * taken(offer);

/** Everything can be offered from the start. The questions tell what this client needs, they do not open cards. */
export const canOffer = (offer: Offer) => offer.kinds.length > 0 && dealHoursLeft(offer) >= 0;

export type Reason = 'core' | 'number' | 'late' | 'left' | 'lawyers' | 'refund' | 'room' | 'more';
export type Reply = { readonly yes: true } | { readonly yes: false; readonly reason: Reason; readonly counter: Offer | null };

const no = (reason: Reason, counter: Offer | null = null): Reply => ({ yes: false, reason, counter: counter && dealHoursLeft(counter) >= 0 ? counter : null });
const withKind = (offer: Offer, kind: Kind): Offer => ({ ...offer, kinds: KINDS.filter((one) => one === kind || offer.kinds.includes(one)) });

export function reply(director: Director, offer: Offer): Reply {
  if (!offer.kinds.includes('changes')) return no('core');
  if (offer.promise === null) return no('number');
  if (director === 'storm') {
    if (offer.when === 'later') return no('late');
    if (100 - taken(offer) > STORM_TEAM) return no('left', withKind({ ...offer, demo: false }, 'bags'));
    return { yes: true };
  }
  if (offer.promise < 98) return no('lawyers');
  const showsRefund = offer.demo || (offer.when === 'friday' && offer.kinds.includes('refunds'));
  if (!showsRefund) return offer.when === 'friday' ? no('refund', withKind({ ...offer, count: false }, 'refunds')) : no('room');
  if (offer.when === 'later' && !offer.kinds.includes('bags')) return no('more', withKind(offer, 'bags'));
  return { yes: true };
}

export interface DealLine {
  readonly label: string;
  readonly amount: number;
}

export function dealMoney(offer: Offer): readonly DealLine[] {
  return [
    { label: `${taken(offer)} of 100 requests handled`, amount: taken(offer) * FEE },
    ...(keepsPromise(offer) ? [] : [{ label: 'the promise was broken', amount: BROKEN }]),
    ...(offer.count ? [] : [{ label: 'a fight about what “right” means', amount: DISPUTE }]),
  ];
}

export const dealCredits = (offer: Offer) => dealMoney(offer).reduce((sum, { amount }) => sum + amount, 0);
