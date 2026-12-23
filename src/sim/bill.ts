/** Day 3 at Frank's: 100 questions, most of them the same four, all sent to the large model. */
import { MODELS } from './quality';

export type ToolId = 'cache' | 'fresh' | 'router' | 'cap' | 'night';
export type QuestionId = 'first' | 'again' | 'noon' | 'hard';
export type Stop = 'cache' | 'small-model' | 'large-model';

export interface Answer {
  readonly from: Stop;
  readonly cost: number;
  /** `old`: a price from before noon. `late`: the answer comes tomorrow. */
  readonly result: 'right' | 'old' | 'late';
}

export function answerQuestion(tools: readonly ToolId[], question: QuestionId): Answer {
  const has = (tool: ToolId) => tools.includes(tool);
  const fromCache = has('cache') && (question === 'again' || (question === 'noon' && !has('fresh')));
  const from: Stop = fromCache ? 'cache' : has('router') && question !== 'hard' ? 'small-model' : 'large-model';
  const full = from === 'cache' ? 0 : MODELS[from].cost;
  return {
    from,
    cost: has('night') ? full / 2 : full,
    result: has('night') ? 'late' : fromCache && question === 'noon' ? 'old' : 'right',
  };
}

export interface Traffic {
  readonly prices: number;
  /** Different questions among the ones about prices. */
  readonly different: number;
  /** Prices that change at noon, and how many people ask for them after that. */
  readonly changed: number;
  readonly askChanged: number;
  readonly hard: number;
}

export interface Bill {
  readonly cost: number;
  readonly right: number;
  readonly old: number;
  readonly late: number;
  /** People who got nothing because the limit was reached. */
  readonly unanswered: number;
}

export const SPENDING_LIMIT = 300;
/** Even the large model gets one of the hard questions wrong. */
const HARD_MISTAKES = 1;

export function runBill(tools: readonly ToolId[], traffic: Traffic): Bill {
  const has = (tool: ToolId) => tools.includes(tool);
  const { prices, different, changed, askChanged, hard } = traffic;
  const total = prices + hard;
  const price = has('router') ? MODELS['small-model'].cost : MODELS['large-model'].cost;
  const asked = has('cache') ? different + (has('fresh') ? changed : 0) : prices;
  let cost = asked * price + hard * MODELS['large-model'].cost;
  if (has('night')) cost /= 2;

  let unanswered = 0;
  if (has('cap') && cost > SPENDING_LIMIT) {
    unanswered = total - Math.floor((total * SPENDING_LIMIT) / cost);
    cost = SPENDING_LIMIT;
  }
  const late = has('night') ? total - unanswered : 0;
  const old = has('cache') && !has('fresh') && !late ? Math.min(askChanged, total - unanswered) : 0;
  return { cost, late, old, unanswered, right: Math.max(0, total - unanswered - late - old - (late ? 0 : HARD_MISTAKES)) };
}
