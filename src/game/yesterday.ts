import { play, type Firm, type Move } from '../sim/weeks';
import { callers, endOf, playCall, type Call, type CallResult } from '../sim/yesterday';
import type { YesterdayWork } from './store';

/** What follows from the saved decisions of week 5. */

/** Everybody can take a call, also without four weeks of their own: one good client, sold and built in the first week. */
export const exampleMoves: readonly Move[] = [
  { do: 'visit', shop: 'nora' },
  { do: 'meet', shop: 'nora' },
  { do: 'sign', shop: 'nora', offer: { ware: 'codes', price: 'normal', support: 'hour' }, proof: true },
  { do: 'build', shop: 'nora' },
  { do: 'test', shop: 'nora' },
  { do: 'fix', shop: 'nora' },
  { do: 'launch', shop: 'nora' },
  { do: 'end' }, { do: 'end' }, { do: 'end' }, { do: 'end' },
];

export const isExample = ({ firm }: Pick<YesterdayWork, 'firm'>) => firm === null || callers(play(firm.run, firm.moves)).length === 0;

export function callOf(work: Pick<YesterdayWork, 'run' | 'firm' | 'steps'>): { readonly firm: Firm; readonly call: Call; readonly result: CallResult | null } {
  const firm = isExample(work) ? play(0, exampleMoves) : play(work.firm!.run, work.firm!.moves);
  const call = playCall(work.run, firm, work.steps);
  return { firm, call, result: call.end ? endOf(call, firm) : null };
}

/** What the player tries, in the words of the hints. */
export function yesterdayIdeas(work: YesterdayWork): readonly string[] {
  const { call } = callOf(work);
  const inPlace = Object.keys(call.fixes);
  return [
    ...(call.fixes.model ? ['model'] : []),
    ...(inPlace.length > 2 ? ['many'] : []),
    ...(call.pilots > 0 && inPlace.length === 0 ? ['nothing'] : []),
  ];
}
