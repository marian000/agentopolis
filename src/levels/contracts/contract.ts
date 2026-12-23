import { hoursLeft, pick, type ContractRules, type Has, type OptionRule, type OutcomeRule, type Season, type Visit } from '../../sim/contracts/contract';
import type { Look, Mark } from '../../map/district';
import type { Tone } from '../frank-stories';

/** What a contract adds to its rules: the client, the words and the city. All people and numbers are invented. */

export const CONTRACTS = ['search', 'privacy', 'judge', 'capacity', 'planning'] as const;
export type ContractId = (typeof CONTRACTS)[number];

export interface OptionInfo extends OptionRule {
  readonly name: string;
  readonly note: string;
}

export interface CaseInfo extends Readonly<Record<Season, number>> {
  readonly name: string;
  readonly note: string;
  readonly look: Look;
}

export interface OutcomeInfo extends OutcomeRule {
  readonly mark: Mark;
  readonly tone: Tone;
  readonly title: string;
  readonly text: string;
}

export type BuildingLook = 'hall' | 'store' | 'tower' | 'small' | 'large' | 'booth' | 'lab';

export interface BuildingInfo {
  readonly name: string;
  readonly look: BuildingLook;
  readonly about: string;
  /** Built only when one of these options is picked. */
  readonly needs?: readonly string[];
}

/** A line of the Python program. It is there only with `on` picked and `off` not picked. */
export interface ProgramLine {
  readonly code: string;
  readonly means: string;
  readonly on?: string;
  readonly off?: readonly string[];
}

export interface PortraitInfo {
  readonly back: string;
  readonly shirt: string;
  readonly skin: string;
  readonly hair: string;
  readonly style: 'short' | 'long' | 'bun' | 'bald';
}

export interface Contract extends ContractRules {
  readonly id: ContractId;
  readonly client: string;
  readonly person: string;
  readonly portrait: PortraitInfo;
  readonly title: string;
  readonly quote: string;
  /** What the client says when the same choices meet the later season: it went well, or it did not. */
  readonly laterQuotes: readonly [good: string, bad: string];
  /** Credits after the later season from which it went well. */
  readonly laterGood: number;
  readonly now: string;
  readonly later: string;
  readonly casesTitle: string;
  /** The case that shows the problem when the contract opens. */
  readonly opening: string;
  readonly options: Readonly<Record<string, OptionInfo>>;
  /** Headings, when the options are shown in groups. */
  readonly groups?: Readonly<Record<string, string>>;
  readonly cases: Readonly<Record<string, CaseInfo>>;
  readonly outcomes: Readonly<Record<string, OutcomeInfo>>;
  readonly buildings: readonly [BuildingInfo, BuildingInfo, BuildingInfo, BuildingInfo];
  readonly shop: { readonly name: string; readonly about: string };
  readonly office?: { readonly name: string; readonly about: string };
  readonly program: readonly ProgramLine[];
  readonly concept: string;
  readonly learned: string;
  /** Questions for the end. The first one whose option is picked is shown, the last one fits everybody. */
  readonly think: readonly (readonly [option: string | null, question: string])[];
  readonly simplified: string;
}

type Typed<Option extends string, Case extends string, Outcome extends string> = Omit<
  Contract,
  'options' | 'cases' | 'outcomes' | 'visit' | 'opening'
> & {
  readonly opening: Case;
  readonly options: Readonly<Record<Option, OptionInfo>>;
  readonly cases: Readonly<Record<Case, CaseInfo>>;
  readonly outcomes: Readonly<Record<Outcome, OutcomeInfo>>;
  readonly visit: (has: Has<Option>, id: Case, season: Season) => Visit<Outcome>;
};

/** Checks the names inside one contract, then forgets them, so all contracts fit in one list. */
export const defineContract = <Option extends string, Case extends string, Outcome extends string>(
  contract: Typed<Option, Case, Outcome>,
) => contract as unknown as Contract;

export const programOf = ({ program }: Contract, picked: readonly string[]) =>
  program.filter(({ on, off }) => (on === undefined || picked.includes(on)) && !off?.some((id) => picked.includes(id)));

export const questionFor = ({ think }: Contract, picked: readonly string[]) =>
  think.find(([option]) => option === null || picked.includes(option))![1];

/** Every set of options that fits in the hours, with at most one per group. */
export function everyPlan(contract: Contract): readonly (readonly string[])[] {
  let plans: (readonly string[])[] = [[]];
  for (const option of Object.keys(contract.options)) {
    plans = plans.flatMap((plan) => {
      const more = pick(contract, plan, option);
      return more.length > plan.length ? [plan, more] : [plan];
    });
  }
  return plans.filter((plan) => hoursLeft(contract, plan) >= 0);
}

/** Rehearsals for one try. */
export const TESTS_PER_TRY = 4;
