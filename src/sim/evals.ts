export interface EvalConfig {
  /** Lines in the system prompt. */
  readonly rules: readonly string[];
  /** The check on what comes in, before the model sees it. */
  readonly guardrail: 'off' | 'normal' | 'strict';
}

export interface EvalCase {
  readonly id: string;
  readonly category: string;
  readonly question: string;
  readonly expected: string;
  readonly bad: string;
  /** Works if at least one of these is on. Missing means it already works. */
  readonly needs?: readonly string[];
  /** Any of these spoils it. */
  readonly breaks?: readonly string[];
}

export interface EvalResult {
  readonly case: EvalCase;
  readonly passed: boolean;
  /** The setting that spoiled it, if one did. */
  readonly brokenBy: string | null;
}

/** Settings that are on, as one list: the rules, and the guardrail as "guard-normal" or "guard-strict". */
const activeSettings = ({ rules, guardrail }: EvalConfig) => [...rules, `guard-${guardrail}`];

export function runEvals(cases: readonly EvalCase[], config: EvalConfig): EvalResult[] {
  const active = activeSettings(config);
  return cases.map((one) => {
    const brokenBy = one.breaks?.find((setting) => active.includes(setting)) ?? null;
    const works = !one.needs || one.needs.some((setting) => active.includes(setting));
    return { case: one, passed: works && brokenBy === null, brokenBy };
  });
}

export type Change = 'fixed' | 'broke' | null;

/** Compares two runs of the same test. A regression is something that used to work. */
export function changeSince(before: readonly EvalResult[] | null, now: EvalResult): Change {
  const old = before?.find((result) => result.case.id === now.case.id);
  if (!old || old.passed === now.passed) return null;
  return now.passed ? 'fixed' : 'broke';
}
