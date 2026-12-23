import { describe, expect, it } from 'vitest';
import {
  canOffer, dealCredits, dealHoursLeft, DIRECTORS, expectedRight, keepsPromise, KINDS, OTHER_CLIENT, QUESTIONS, reply, taken,
  type Director, type Kind, type Offer,
} from '../sim/deal';
import { dealStory, directors, inHundred, offerText, refusals } from './deal';

const kindSets = KINDS.reduce<Kind[][]>((sets, kind) => [...sets, ...sets.map((set) => [...set, kind])], [[]]).filter((set) => set.length);
const offers: Offer[] = kindSets.flatMap((kinds) =>
  ([98, 95, null] as const).flatMap((promise) => (['friday', 'later'] as const).flatMap((when) => [true, false].flatMap((demo) => [true, false].map((count) => ({ kinds, promise, when, demo, count }))))),
);
/** Offers this director says yes to. */
const deals = (director: Director) => offers.filter((offer) => canOffer(offer) && reply(director, offer).yes);
const best = (director: Director) => deals(director).filter((offer) => dealCredits(offer) === Math.max(...deals(director).map(dealCredits)));

describe('the deal', () => {
  it('has one best offer for each director, and the other one refuses it', () => {
    expect(best('storm')).toEqual([{ kinds: ['changes', 'bags'], promise: 95, when: 'friday', demo: false, count: true }]);
    expect(best('board')).toEqual([{ kinds: ['changes', 'bags'], promise: 98, when: 'later', demo: true, count: true }]);
    expect(reply('board', best('storm')[0]!).yes).toBe(false);
    expect(reply('storm', best('board')[0]!).yes).toBe(false);
  });

  it('has no careful offer with everything in it', () => {
    for (const director of DIRECTORS) for (const kinds of kindSets) expect(reply(director, { kinds, promise: 95, when: 'friday', demo: true, count: true }).yes && dealHoursLeft({ kinds, promise: 95, when: 'friday', demo: true, count: true }) >= 0).toBe(false);
  });

  it('gives an answer to every question', () => {
    for (const director of DIRECTORS) expect(Object.keys(directors[director].answers)).toEqual([...QUESTIONS]);
    for (const question of QUESTIONS) expect(directors.storm.answers[question]).not.toBe(directors.board.answers[question]);
  });

  it('has no offer that both directors accept', () => {
    const both = offers.filter((offer) => dealHoursLeft(offer) >= 0 && DIRECTORS.every((director) => reply(director, offer).yes));
    // Only an offer that breaks its promise pleases them both.
    for (const offer of both) expect(dealCredits(offer)).toBeLessThan(OTHER_CLIENT);
  });

  it('has a second good idea for the board', () => {
    const good = new Set(deals('board').filter((offer) => dealCredits(offer) > 250).map((offer) => `${offer.kinds.join('+')} ${offer.when}`));
    expect([...good].sort()).toEqual(['changes friday', 'changes+bags later']);
  });

  it('makes a broken promise worse than saying no', () => {
    for (const director of DIRECTORS) for (const offer of deals(director)) {
      if (!keepsPromise(offer) && offer.kinds.length < 3) expect(dealCredits(offer)).toBeLessThan(OTHER_CLIENT);
    }
  });

  it('can never do everything they ask for', () => {
    const wish: Offer = { kinds: KINDS, promise: 98, when: 'friday', demo: false, count: false };
    expect(dealHoursLeft(wish)).toBeLessThan(0);
    expect(keepsPromise({ ...wish, when: 'later' })).toBe(false);
  });

  it('asks back for something that must be checked, not just accepted', () => {
    const storm = reply('storm', { kinds: ['changes'], promise: 98, when: 'friday', demo: false, count: true });
    expect(storm).toMatchObject({ yes: false, reason: 'left', counter: { kinds: ['changes', 'bags'] } });
    if (storm.yes || !storm.counter) throw new Error('no counter offer');
    expect([expectedRight(storm.counter), taken(storm.counter), keepsPromise(storm.counter)]).toEqual([77, 80, false]);
    const board = reply('board', { kinds: ['changes'], promise: 98, when: 'later', demo: true, count: true });
    expect(board).toMatchObject({ yes: false, reason: 'more' });
    expect(!board.yes && board.counter && keepsPromise(board.counter)).toBe(true);
  });

  it('says yes to its own counter offers, and they fit into the hours', () => {
    for (const director of DIRECTORS) for (const offer of offers) {
      const answer = reply(director, offer);
      if (answer.yes || !answer.counter) continue;
      expect(dealHoursLeft(answer.counter)).toBeGreaterThanOrEqual(0);
      expect(reply(director, answer.counter).yes).toBe(true);
    }
  });

  it('names the problem in a refusal, not the way out', () => {
    const used = new Set(DIRECTORS.flatMap((director) => offers.map((offer) => reply(director, offer))).flatMap((answer) => (answer.yes ? [] : [answer.reason])));
    expect([...used].sort()).toEqual(Object.keys(refusals).sort());
    for (const text of Object.values(refusals)) expect(text).not.toMatch(/95|demo|instead|you should|try /i);
  });

  it('has words for every offer', () => {
    for (const offer of offers) {
      expect(offerText(offer) + dealStory(offer).text).not.toMatch(/undefined|NaN|null/);
      if (offer.promise !== null) expect(keepsPromise(offer)).toBe(inHundred(offer) >= offer.promise);
    }
  });
});
