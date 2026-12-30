import { describe, expect, it } from 'vitest';
import { live } from '../sim/career-robots';
import { FACTS, visible, type State } from '../sim/career';
import { needsCare, pointedAt, townOf } from './town';

const states = [1, 2, 3, 4].flatMap((seed) => [0, 4, 11, 24].flatMap((months) => [live(seed, months, { look: 'wise' }), live(seed, months, { look: [] })]));

describe('what the town shows', () => {
  it('never tells what the player has not seen', () => {
    for (const state of states) {
      // The same career, with every fact that nobody has looked at turned around.
      const turned: State = {
        ...state,
        offers: state.offers.map((firm) => ({ ...firm, facts: Object.fromEntries(FACTS.map((fact) => [fact, (state.looked[firm.id] ?? []).includes(fact) ? firm.facts[fact] : !firm.facts[fact]])) as never })),
        jobs: state.jobs.map((job) => (job.saved !== null ? job : { ...job, firm: { ...job.firm, facts: Object.fromEntries(FACTS.map((fact) => [fact, job.looked.includes(fact) ? job.firm.facts[fact] : !job.firm.facts[fact]])) as never } })),
      };
      expect(townOf(visible(turned))).toEqual(townOf(visible(state)));
    }
  });
  it('has every firm of the player exactly once', () => {
    for (const state of states) {
      const { houses } = townOf(visible(state));
      expect(houses).toHaveLength(state.jobs.length + state.offers.length);
      expect(new Set(houses.map(({ id }) => id)).size).toBe(houses.length);
    }
  });
  it('says that a system runs only after its first month', () => {
    for (const state of states) for (const { state: is, job } of townOf(visible(state)).houses) if (is === 'runs') expect(job!.saved).not.toBeNull();
  });
  it('points at a system before the change that stops it', () => {
    let warned = 0;
    for (const state of states) {
      const seen = visible(state);
      const sight = townOf(seen);
      for (const house of sight.houses.filter(({ touched }) => touched)) {
        warned++;
        expect(house.firm.software).toBe(seen.soon!.software);
        expect(pointedAt(sight, { by: 'care' })).toContain(house);
        expect(needsCare(house)).toBe(true);
      }
      for (const { id } of seen.pieces) for (const { piece } of pointedAt(sight, { by: 'piece', piece: id })) expect(piece).toBe(id);
    }
    expect(warned).toBeGreaterThan(0);
  });
});
