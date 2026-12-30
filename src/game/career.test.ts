import { describe, expect, it } from 'vitest';
import { live } from '../sim/career-robots';
import { act, start } from '../sim/career';
import { newSave, noDraft, offerOf, RULES, takeStep, unpackSave, type Draft, type Save } from './career';

const played: Save = { rules: RULES, begun: true, state: live(2, 7, { look: 'wise' }), draft: noDraft };

describe('the save of the career', () => {
  it('comes back as it was, with an offer in work', () => {
    const draft: Draft = { firm: played.state.offers[0]!.id, scope: 'draft', check: true, piece: 0, base: 'both', keep: 'support', sure: 70 };
    expect(unpackSave(JSON.stringify({ ...played, draft }))).toEqual({ ...played, draft });
    expect(unpackSave(JSON.stringify(newSave(4)))).toEqual(newSave(4));
  });
  it('refuses what it cannot go on with', () => {
    for (const text of [null, '', '{', '[]', '{}', JSON.stringify({ ...played, rules: 0 }), JSON.stringify({ ...played, state: { ...played.state, jobs: null } }), JSON.stringify({ ...played, state: { ...played.state, money: 'a lot' } }), JSON.stringify({ ...played, state: { ...played.state, jobs: [{}] } })]) expect(unpackSave(text), String(text).slice(0, 40)).toBeNull();
  });
  it('drops a choice that means nothing', () => {
    const save = unpackSave(JSON.stringify({ ...played, draft: { firm: 'x', scope: 'magic', check: 1, piece: -0.5, base: 'new', keep: 3, sure: 71 } }));
    expect(save?.draft).toEqual(noDraft);
  });
  it('makes an offer only when everything is chosen', () => {
    const state = start(1);
    const firm = state.offers[0]!.id;
    const whole: Draft = { firm, scope: 'all', check: false, piece: 'new', base: null, keep: 'leave', sure: 50 };
    expect(takeStep(state, whole)).toEqual({ do: 'take', firm, offer: { scope: 'all', check: false, base: 'new', piece: null, keep: 'leave' }, sure: 50 });
    expect(act(state, takeStep(state, whole)!).jobs).toHaveLength(1);
    for (const gone of [{ firm: null }, { scope: null }, { piece: null }, { keep: null }, { sure: null }, { firm: 999 }, { piece: 7, base: 'as' }] as const) expect(takeStep(state, { ...whole, ...gone })).toBeNull();
    // Another way of working is no program: there is nothing to choose about it.
    expect(offerOf(state, { ...noDraft, firm, scope: 'flow' })).toEqual({ scope: 'flow', check: false, base: null, piece: null, keep: 'leave' });
  });
});
