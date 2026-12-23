/**
 * One job for one client. The player picks options, then every case goes through the same rule.
 * The job runs twice with the same choices: now, and later when things have changed.
 */

export type Season = 'now' | 'later';
/** A building north of the road, from west to east, or the person in the office south of it. */
export type Stop = 0 | 1 | 2 | 3 | 'person';
export type Has<Option extends string> = (option: Option) => boolean;

export interface Visit<Outcome extends string = string> {
  readonly stops: readonly Stop[];
  readonly outcome: Outcome;
}

export interface OptionRule {
  readonly hours: number;
  /** Only one option of a group can be picked. */
  readonly group?: string;
  /** What it costs to run, whatever the cases are. */
  readonly running?: { readonly label: string; readonly now: number; readonly later: number };
}

export interface OutcomeRule {
  /** Shown on the bill after the number of cases. */
  readonly line?: string;
  readonly amount?: number;
  /** Somebody got hurt. The client stops the job if this happens now. */
  readonly harm?: boolean;
}

export interface ContractRules {
  readonly hours: number;
  readonly start: number;
  readonly options: Readonly<Record<string, OptionRule>>;
  readonly cases: Readonly<Record<string, Readonly<Record<Season, number>>>>;
  readonly outcomes: Readonly<Record<string, OutcomeRule>>;
  /** Cases the person in the office can take in one day. */
  readonly personPerDay?: number;
  readonly visit: (has: Has<string>, id: string, season: Season) => Visit;
}

export interface MoneyLine {
  readonly label: string;
  readonly amount: number;
}

export interface JobResult {
  readonly visits: Readonly<Record<string, Visit>>;
  /** Cases per outcome. */
  readonly count: Readonly<Record<string, number>>;
  /** Cases the person had no time for. */
  readonly waiting: number;
  readonly money: readonly MoneyLine[];
  readonly harm: readonly string[];
}

const FREE_HOUR = 100;
const WAITING = -10;

export const hoursLeft = ({ hours, options }: ContractRules, picked: readonly string[]) =>
  picked.reduce((left, id) => left - options[id]!.hours, hours);

/** Hours that come back when this option replaces another one of its group. */
export function pick({ options }: ContractRules, picked: readonly string[], id: string): readonly string[] {
  if (picked.includes(id)) return picked.filter((one) => one !== id);
  const { group } = options[id]!;
  return [...picked.filter((one) => group === undefined || options[one]!.group !== group), id];
}

export function runJob(rules: ContractRules, picked: readonly string[], season: Season): JobResult {
  const has = (id: string) => picked.includes(id);
  const visits: Record<string, Visit> = {};
  const count: Record<string, number> = {};
  let withPerson = 0;
  for (const [id, cases] of Object.entries(rules.cases)) {
    const visit = rules.visit(has, id, season);
    visits[id] = visit;
    if (cases[season] === 0) continue;
    count[visit.outcome] = (count[visit.outcome] ?? 0) + cases[season];
    if (visit.stops.includes('person')) withPerson += cases[season];
  }
  const waiting = Math.max(0, withPerson - (rules.personPerDay ?? Infinity));

  const money: MoneyLine[] = [];
  const add = (label: string, amount: number) => amount !== 0 && money.push({ label, amount });
  const free = hoursLeft(rules, picked);
  // Hours are sold once.
  if (season === 'now') add(`${free} free ${free === 1 ? 'hour' : 'hours'} sold`, free * FREE_HOUR);
  for (const [outcome, cases] of Object.entries(count)) {
    const { line, amount = 0 } = rules.outcomes[outcome]!;
    add(`${cases} ${line}`, cases * amount);
  }
  add(`${waiting} had to wait`, waiting * WAITING);
  for (const id of picked) {
    const { running } = rules.options[id]!;
    if (running) add(running.label, running[season]);
  }
  return { visits, count, waiting, money, harm: Object.keys(count).filter((outcome) => rules.outcomes[outcome]!.harm) };
}

export const isSafe = (rules: ContractRules, picked: readonly string[]) =>
  hoursLeft(rules, picked) >= 0 && runJob(rules, picked, 'now').harm.length === 0;

export const total = (lines: readonly MoneyLine[]) => lines.reduce((sum, { amount }) => sum + amount, 0);

export function creditsFor(rules: ContractRules, picked: readonly string[]): Readonly<Record<Season, number>> {
  const now = rules.start + total(runJob(rules, picked, 'now').money);
  return { now, later: now + total(runJob(rules, picked, 'later').money) };
}
