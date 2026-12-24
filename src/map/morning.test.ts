import { expect, it } from 'vitest';
import { backAt, END, minutesOf, mornings, partsOf, PROBLEMS } from '../sim/morning';
import { danaAt, garageAt, isBehindDesk } from './morning';

it.each(PROBLEMS)('shows on the “%s” morning what the minutes say', (problem) => {
  const { trips } = mornings[problem];
  const parts = partsOf('dana', problem, trips);
  const steps = Array.from({ length: END * 4 }, (_, i) => i / 4);
  for (const doing of ['rest', 'walk', 'wait', 'talk'] as const) {
    expect(steps.filter((time) => danaAt(trips, time).doing === doing).length / 4).toBe(minutesOf(parts, doing));
  }
  // Nobody jumps: a quarter of a minute is a small step.
  for (const time of steps.slice(1)) {
    const [a, b] = [danaAt(trips, time - 0.25).at, danaAt(trips, time).at];
    expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(1.7);
  }
  for (const trip of trips) {
    expect(isBehindDesk(danaAt(trips, trip.at - 0.1).at)).toBe(true);
    expect(isBehindDesk(danaAt(trips, trip.at + trip.wait).at)).toBe(false);
    expect(danaAt(trips, backAt(trip)).doing).toBe('rest');
  }
});

it.each(PROBLEMS)('leaves nobody waiting on the “%s” morning when Dana stays at the desk', (problem) => {
  const { trips, visitors } = mornings[problem];
  const phone = visitors.find(({ how }) => how === 'phone')!;
  const desk = visitors.find(({ how }) => how === 'desk')!;
  expect(garageAt(problem, trips, phone.from + 1).ringing).toBe(true);
  expect(garageAt(problem, [], phone.from + 1).ringing).toBe(false);
  expect(garageAt(problem, trips, desk.to - 1).customer?.angry).toBe(true);
  expect(garageAt(problem, [], desk.to - 1).customer?.angry).toBe(false);
  expect(garageAt(problem, trips, 0)).toMatchObject({ customer: null, ringing: false });
});
