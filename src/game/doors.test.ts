import { expect, it } from 'vitest';
import { clinicOf, pilesOf, play, PROMISES, seasonOf, START, startVisit, type Plan } from '../sim/doors';
import { progressOf, stateOf, wantedOf, wayOf } from './doors';

const milo = { mail: 'trip', claim: true } as const;

it('follows one sentence to everybody who gets it', () => {
  expect(wayOf(START, milo, 'mail 1')).toEqual({ from: 'mail', file: 'whole', claim: 'whole', reply: 'whole' });
  expect(wayOf({ ...START, claim: 'form' }, milo, 'mail 1')).toMatchObject({ file: 'whole', claim: null, reply: 'whole' });
  expect(wayOf({ ...START, mail: 'form' }, { mail: 'since', claim: true }, 'mail 1')).toMatchObject({ file: 'form', claim: 'form', reply: 'form' });
  // A question tells nothing, so it is filed nowhere.
  expect(wayOf(START, milo, 'mail 0')).toEqual({ from: 'mail', file: null, claim: null, reply: null });
});

it('asks for a second look only where the change of a door has changed what arrives', () => {
  const kinds = pilesOf(clinicOf(seasonOf(0))).map(({ kind }) => kind);
  expect(kinds.map((kind) => stateOf(startVisit(0), START, kind))).toEqual(kinds.map(() => 'new'));
  const visit = play(0, kinds.map((kind) => ({ do: 'look', kind, plan: START })));
  for (const promise of PROMISES) expect(progressOf(visit, START, promise).left).toBe(0);
  const states = (plan: Plan) => Object.fromEntries(kinds.map((kind) => [kind, stateOf(visit, plan, kind)]));
  expect(new Set(Object.values(states(START)))).toEqual(new Set(['seen']));
  expect(states({ ...START, reply: 'role' })).toMatchObject({ walker: 'again', trip: 'seen', visit: 'seen', print: 'seen' });
  expect(states({ ...START, claim: 'form' })).toMatchObject({ trip: 'again', walker: 'seen', stranger: 'seen' });
});

it('has a sentence to look for at the end of every clinic, also when nothing was built', () => {
  for (let run = 0; run < 60; run++) for (const signed of ['refused', START] as const) {
    const { kind, places } = wantedOf(run, signed);
    expect(['trip', 'stay', 'accident']).toContain(kind);
    expect(places.length).toBeGreaterThanOrEqual(3);
    if (signed === 'refused') expect(places).toEqual(['mail', 'file', 'backup']);
  }
});
