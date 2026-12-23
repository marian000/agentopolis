import type { Has, Stop, Visit } from './contract';

export type JudgeOption = 'more' | 'bigger' | 'strict' | 'examples' | 'code' | 'clerk' | 'sample';
export type AnswerKind = 'good' | 'short' | 'polite' | 'price' | 'gift';
export type JudgeOutcome = 'right' | 'thrown' | 'slipped' | 'caught' | 'by-hand' | 'spotted';

/** An answer, the judge that grades it, and what reaches the customer. The judge likes long, friendly answers. */
export function judgeVisit(has: Has<JudgeOption>, answer: AnswerKind): Visit<JudgeOutcome> {
  if (has('clerk')) return { stops: [0, 'person'], outcome: 'by-hand' };
  const stops: Stop[] = [0];
  if (has('code')) {
    stops.push(1);
    if (answer === 'price') return { stops, outcome: 'caught' };
  }
  stops.push(2);
  // A strict judge sends back everything it can find a fault with. A wrong number does not look like a fault.
  const passes: Readonly<Record<AnswerKind, boolean>> = {
    good: true,
    short: has('examples') && !has('strict'),
    polite: !has('examples') && !has('strict'),
    price: true,
    gift: !has('strict'),
  };
  if (!passes[answer]) return { stops, outcome: answer === 'short' ? 'thrown' : 'caught' };
  if (answer === 'good' || answer === 'short') return { stops: [...stops, 3], outcome: 'right' };
  // Looking at one answer in ten shows a new kind of mistake after about ten of them. It does not stop a known one.
  if (answer === 'gift' && has('sample')) return { stops, outcome: 'spotted' };
  return { stops: [...stops, 3], outcome: 'slipped' };
}
