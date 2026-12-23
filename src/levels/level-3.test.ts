import { expect, it } from 'vitest';
import { playConversation, totalTokens, type Treatment, type Treatments } from '../sim/context';
import { level3 } from './level-3';

const { blocks, questions, sizes, start, leanTokens } = level3;
const play = (treatments: Treatments) => playConversation(blocks, treatments, questions, sizes);
const options: Treatment[] = ['keep', 'summarize', 'drop'];
const all = options.flatMap((car) =>
  options.flatMap((trip) => options.flatMap((prices) => options.map((football) => ({ car, trip, prices, football })))),
);
const winners = all.filter((treatments) => play(treatments).every((turn) => turn.correct));

it('starts too full, so the first message is forgotten', () => {
  const [first] = play(start);
  expect(first!.correct).toBe(false);
  expect(first!.fallen.map((part) => part.id)).toEqual(['car', 'trip']);
});

it('needs all three moves: a summary, a whole document and something thrown away or cut', () => {
  expect(winners.length).toBeGreaterThan(0);
  for (const { car, trip, prices, football } of winners) {
    expect(car).not.toBe('drop');
    expect(trip).toBe('summarize');
    expect(prices).toBe('keep');
    expect(football).not.toBe('keep');
  }
  expect(winners).toHaveLength(4);
});

it('forgets later when useless messages stay, even if the first answer was right', () => {
  const turns = play({ car: 'summarize', trip: 'summarize', prices: 'keep', football: 'keep' });
  expect(turns.map((turn) => turn.correct)).toEqual([true, true, false]);
});

it('never goes over the window, and only the leanest answer earns the star', () => {
  for (const treatments of all) for (const turn of play(treatments)) expect(turn.used).toBeLessThanOrEqual(sizes.window);
  expect(winners.filter((treatments) => totalTokens(play(treatments)) <= leanTokens)).toEqual([
    { car: 'summarize', trip: 'summarize', prices: 'keep', football: 'drop' },
  ]);
});
