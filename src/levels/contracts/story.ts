import { creditsFor, runJob, type Season } from '../../sim/contracts/contract';
import type { Story } from '../frank-stories';
import type { Contract, OutcomeInfo } from './contract';

/** What the city says about results. Always from the plan, never saved. */

const weight = { bad: 3, costly: 2, good: 1, plain: 0 } as const;

/** The whole season in one picture: the thing that went most wrong, or that nothing did. */
export function seasonStory(contract: Contract, picked: readonly string[], season: Season): Story {
  const { count, waiting } = runJob(contract, picked, season);
  const seen = Object.entries(count).map(([id, cases]) => ({ info: contract.outcomes[id]!, cases }));
  const cost = ({ info, cases }: { info: OutcomeInfo; cases: number }) => -(info.amount ?? 0) * cases;
  const worst = seen.sort((a, b) => weight[b.info.tone] - weight[a.info.tone] || cost(b) - cost(a))[0]!;
  if (worst.info.tone === 'bad') return worst.info;
  if (waiting > 0 && contract.office) return { tone: 'costly', title: `${waiting} had to wait`, text: contract.office.about };
  if (worst.info.tone === 'costly') return worst.info;
  return { tone: 'good', title: 'Nobody got hurt', text: 'Every case ended the way it should.' };
}

/** What the client says at the end of a season. */
export function clientSays(contract: Contract, picked: readonly string[], season: Season): string {
  if (season === 'now') return runJob(contract, picked, 'now').harm.length ? contract.quote : 'That worked. But next month will be different!';
  return contract.laterQuotes[creditsFor(contract, picked).later >= contract.laterGood ? 0 : 1];
}
