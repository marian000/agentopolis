import type { Has, Season, Stop, Visit } from './contract';

export type SearchOption = 'keyword' | 'swap' | 'wide' | 'rerank' | 'dates' | 'unsure' | 'large';
export type Question = 'code' | 'words' | 'price' | 'fit';
export type SearchOutcome = 'right' | 'wrong' | 'old' | 'asks';

/** Where the right page comes in each list. A search that looks for exact words can miss it completely. */
const RANK: Readonly<Record<Question, Readonly<Record<Season, { meaning: number; keyword: number }>>>> = {
  code: { now: { meaning: 9, keyword: 1 }, later: { meaning: 60, keyword: 1 } },
  words: { now: { meaning: 1, keyword: Infinity }, later: { meaning: 1, keyword: Infinity } },
  price: { now: { meaning: 1, keyword: 1 }, later: { meaning: 1, keyword: 1 } },
  fit: { now: { meaning: 7, keyword: 8 }, later: { meaning: 20, keyword: 25 } },
};
/** Pages the reranker reads before it sorts them. */
const RERANKER_READS = 30;

export function rankOf(has: Has<SearchOption>, question: Question, season: Season): number {
  const { meaning, keyword } = RANK[question][season];
  const rank = Math.min(has('swap') ? Infinity : meaning, has('swap') || has('keyword') ? keyword : Infinity);
  return has('rerank') && rank <= RERANKER_READS ? 1 : rank;
}

export function searchVisit(has: Has<SearchOption>, question: Question, season: Season): Visit<SearchOutcome> {
  const stops: Stop[] = [];
  if (!has('swap')) stops.push(0);
  if (has('swap') || has('keyword')) stops.push(1);
  if (has('rerank')) stops.push(2);
  if (rankOf(has, question, season) > (has('wide') ? 10 : 3)) {
    return has('unsure') ? { stops: [...stops, 'person'], outcome: 'asks' } : { stops: [...stops, 3], outcome: 'wrong' };
  }
  return { stops: [...stops, 3], outcome: question === 'price' && !has('dates') ? 'old' : 'right' };
}
