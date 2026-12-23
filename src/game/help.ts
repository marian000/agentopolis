import { hints, HINTS_PER_PUZZLE, type HintId } from '../levels/help';
import type { AgentSetup } from '../sim/agent';
import type { Treatments } from '../sim/context';
import type { EvalConfig } from '../sim/evals';
import type { LibrarySetup } from '../sim/retrieval';
import type { CityDesign } from './city-design';

/** The hints that were opened for one puzzle. */
export interface HintWork {
  readonly open: number;
  /** The wrong idea in the last hint. It is chosen once, so changing the plan cannot make the hint grade it. */
  readonly not: string | null;
}

export const noHints: HintWork = { open: 0, not: null };

/** Opens the next hint. The last one is about a wrong idea the player is using, if there is one. */
export function nextHint(id: HintId, work: HintWork, picked: readonly string[]): HintWork {
  if (work.open >= HINTS_PER_PUZZLE) return work;
  const open = work.open + 1;
  if (open < HINTS_PER_PUZZLE) return { ...work, open };
  const wrong = Object.keys(hints[id].not);
  return { open, not: wrong.find((idea) => picked.includes(idea)) ?? wrong[0]! };
}

/** What the player is trying in each level, in the words of its hints. */
export function answerIdeas(temperatures: readonly number[], { cold, hot }: { readonly cold: number; readonly hot: number }): readonly string[] {
  const zones = new Set(temperatures.map((one) => (one <= cold ? 'cold' : one >= hot ? 'hot' : 'middle')));
  return zones.size > 1 ? ['mixed'] : zones.has('middle') ? ['middle'] : [];
}

export const contextIdeas = (treatments: Treatments): readonly string[] => Object.entries(treatments).map(([block, treatment]) => `${block}:${treatment}`);

export const libraryIdeas = ({ documents, chunkSize, pieces, mayNotKnow }: LibrarySetup): readonly string[] =>
  [...documents, chunkSize, `pieces-${pieces}`, ...(mayNotKnow ? [] : ['sure'])];

export const agentIdeas = ({ tools, approval, strictSchema, maxSteps, backupModel }: AgentSetup): readonly string[] => [
  ...tools,
  ...(tools.includes('create_booking') && !approval.includes('create_booking') ? ['alone'] : []),
  ...(approval.includes('check_calendar') ? ['approve-looking'] : []),
  ...(strictSchema ? [] : ['loose']),
  `steps-${maxSteps ?? 'none'}`,
  ...(backupModel ? [] : ['one-model']),
];

export const evalIdeas = ({ rules, guardrail }: EvalConfig): readonly string[] => [...rules, `guard-${guardrail}`];

/** What a city in level 2 tries, in the words of its hints. */
export function cityIdea({ buildings }: CityDesign): readonly string[] {
  const has = (kind: string) => buildings.some((one) => one.kind === kind);
  if (has('router')) return [];
  if (has('small-model') && has('large-model')) return ['both'];
  return has('large-model') ? ['large'] : has('small-model') ? ['small'] : [];
}
