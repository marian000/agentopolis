import { create } from 'zustand';
import {
  apply, compare, endOf, EVIDENCE, everyPlan, facts, FINDINGS, FORMS, leadHours, METRICS, MODELS, northlineOf, outcomeOf, play, priceOf, refusalOf, requestOf, resultOf, RULES, SCOPES, UNCLEAR, usesModel, WAGE,
  type Candidate, type Evidence, type Finding, type Form, type Guess, type Leads, type Model, type Plan, type Promised, type Refusal, type Result, type Rule, type Step, type Work,
} from '../sim/northline';

/** The save of the FDE simulator: the steps, what is chosen but not done yet, and how good earlier expectations were. It lives apart from the story. */

export interface Draft {
  readonly payroll: Leads['payroll'] | null;
  readonly property: Leads['property'] | null;
  readonly evidence: readonly Evidence[];
  readonly metric: Promised['metric'] | null;
  readonly scope: Promised['scope'] | null;
  readonly unclear: Promised['unclear'] | null;
  /** Hours a week, or the percent that the first candidate gets right. */
  readonly value: number | null;
  readonly sure: number | null;
  readonly set: readonly string[];
  readonly rule: Rule;
  readonly form: Form | null;
  readonly model: Model | null;
  readonly planRule: Rule | null;
  readonly show: readonly Finding[];
}
export const noDraft: Draft = { payroll: null, property: null, evidence: [], metric: null, scope: null, unclear: null, value: null, sure: null, set: [], rule: 'api', form: null, model: null, planRule: null, show: [] };

export const SURE = [50, 70, 90] as const;
export const HOURS = [10, 20, 30, 45] as const;
export const SHARES = [50, 70, 85, 95] as const;

/** One expectation of an earlier client, once it could be compared. */
export interface Judged { readonly sure: number; readonly close: boolean }
export interface Save {
  readonly run: number;
  readonly steps: readonly Step[];
  readonly draft: Draft;
  /** Only the first ending of every beginning counts, because a second time is no guess. */
  readonly past: readonly { readonly run: number; readonly judged: readonly Judged[] }[];
}
export const newSave: Save = { run: 0, steps: [], draft: noDraft, past: [] };

export const workOf = ({ run, steps }: Pick<Save, 'run' | 'steps'>): Work => play(northlineOf(run), steps);

/* What the player expected */

export interface Compared {
  readonly at: Work['guesses'][number]['at'];
  readonly guess: Guess;
  /** What came, in the unit of the guess. Null when nothing can be compared. */
  readonly came: number | null;
  readonly close: boolean;
  /** Advice to stop is a claim of its own: that nothing would have paid off. */
  readonly stopped: boolean;
}
/** How near counts as close: hours a week, or points of a hundred. */
export const NEAR = { hours: 5, points: 10 } as const;

/** Whether any plan of this Northline would have saved time within the ten weeks. */
export const couldSave = (run: number, free: number) =>
  everyPlan.map((plan) => outcomeOf(northlineOf(run), plan, { free, review: false, broken: false })).reduce((a, b) => (compare(b, a) > 0 ? b : a)).net > 0;

export function comparedOf(run: number, work: Work): readonly Compared[] {
  const northline = northlineOf(run);
  const end = endOf(northline, work);
  if (!end || !work.plan) return [];
  const stopped = work.plan.form === 'stop';
  return work.guesses.map(({ at, guess }): Compared => {
    if (at === 'run') {
      const { right, wrong } = resultOf(northline, work.runs[0]!, work.marks);
      const came = right + wrong ? Math.round((100 * right) / (right + wrong)) : null;
      return { at, guess, came, close: came !== null && Math.abs(came - guess.value) <= NEAR.points, stopped: false };
    }
    if (at === 'plan' && stopped) return { at, guess, came: null, close: !couldSave(run, work.free), stopped };
    return { at, guess, came: end.net, close: Math.abs(end.net - guess.value) <= NEAR.hours, stopped: false };
  });
}
export const judgedOf = (compared: readonly Compared[]): readonly Judged[] =>
  compared.filter(({ came, stopped }) => came !== null || stopped).map(({ guess, close }) => ({ sure: guess.sure, close }));

/** How often each “sure” was right, over all clients that are over. */
export const calibration = ({ past }: Pick<Save, 'past'>) =>
  SURE.map((sure) => {
    const all = past.flatMap(({ judged }) => judged).filter((one) => one.sure === sure);
    return { sure, of: all.length, close: all.filter(({ close }) => close).length };
  }).filter(({ of }) => of > 0);

/* What is on the desk */

/** Minutes of a person for a request that the candidate leaves or gets wrong. */
const REPAIR = 6;
/** Dollars for one solved request, with a person who does the rest. Null when nothing was solved. */
export function solvedPrice(model: Candidate, { right, wrong, person, each }: Result): number | null {
  if (!right) return null;
  const machine = (priceOf(model) + facts[model].week / 1000) * each.length;
  return (machine + ((wrong + person) * REPAIR * WAGE) / 60) / right;
}

export const promiseIn = ({ metric, scope, unclear }: Draft): Promised | null => (metric && scope && unclear ? { metric, scope, unclear } : null);
export const guessIn = ({ value, sure }: Draft): Guess | null => (value !== null && sure !== null ? { value, sure } : null);
export function sendStep(draft: Draft): Step | null {
  const promise = promiseIn(draft);
  const guess = guessIn(draft);
  return draft.payroll && draft.property && draft.evidence.length === 2 && promise && guess ? { do: 'send', leads: { payroll: draft.payroll, property: draft.property }, evidence: draft.evidence, promise, guess } : null;
}
export function planIn({ form, model, planRule }: Draft): Plan | null {
  if (form === 'stop') return { form, model: null, rule: 'api' };
  if (!form || !planRule || (usesModel(form) && !model)) return null;
  return { form, model: usesModel(form) ? model : null, rule: planRule };
}
export function tellStep(draft: Draft): Step | null {
  const plan = planIn(draft);
  const guess = plan?.form === 'stop' && draft.sure !== null ? { value: 0, sure: draft.sure } : guessIn(draft);
  return plan && guess && draft.show.length === 2 ? { do: 'tell', plan, show: draft.show, guess } : null;
}

/* The save */

type Store = Pick<Storage, 'getItem' | 'setItem'>;
export const saveKey = (visiting: boolean) => (visiting ? 'agentopolis-visit-northline' : 'agentopolis-northline');

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const listOf = <T extends string>(value: unknown, all: readonly T[]) => (Array.isArray(value) ? all.filter((one) => value.includes(one)) : []);
const oneOf = <T extends string | number>(value: unknown, all: readonly T[]) => all.find((one) => one === value) ?? null;
function draftFrom(value: unknown): Draft {
  const saved = isObject(value) ? value : {};
  return {
    payroll: oneOf(saved.payroll, Object.keys(leadHours.payroll) as Leads['payroll'][]), property: oneOf(saved.property, Object.keys(leadHours.property) as Leads['property'][]),
    evidence: listOf(saved.evidence, EVIDENCE).slice(0, 2), metric: oneOf(saved.metric, METRICS), scope: oneOf(saved.scope, SCOPES), unclear: oneOf(saved.unclear, UNCLEAR),
    value: oneOf(saved.value, [...HOURS, ...SHARES]), sure: oneOf(saved.sure, SURE),
    set: Array.isArray(saved.set) ? [...new Set(saved.set)].filter((id): id is string => typeof id === 'string' && !!requestOf(id)) : [],
    rule: oneOf(saved.rule, RULES) ?? 'api', form: oneOf(saved.form, FORMS), model: oneOf(saved.model, MODELS), planRule: oneOf(saved.planRule, RULES), show: listOf(saved.show, FINDINGS).slice(0, 2),
  };
}
/** Null when there is nothing to go on with. A step that is no longer possible is skipped by the rules. */
export function unpackSave(text: string | null): Save | null {
  try {
    const saved: unknown = JSON.parse(text ?? 'null');
    if (!isObject(saved) || !Number.isInteger(saved.run) || !Array.isArray(saved.steps) || !Array.isArray(saved.past)) return null;
    const save = { run: saved.run as number, steps: saved.steps as Step[], draft: draftFrom(saved.draft), past: saved.past as Save['past'] };
    comparedOf(save.run, workOf(save));
    calibration(save);
    return save;
  } catch {
    return null;
  }
}

const visiting = new URLSearchParams(globalThis.location?.search).has('visit');
const browser = (): Store | undefined => {
  try {
    return globalThis.localStorage;
  } catch {
    return undefined;
  }
};
function open(): Save {
  const store = browser();
  const text = store?.getItem(saveKey(visiting)) ?? null;
  const save = unpackSave(text);
  try {
    // A save that cannot be read is put aside before anything is written over it.
    if (text !== null && !save) store?.setItem(`${saveKey(visiting)}-old`, text);
  } catch { /* No room for a copy. The game still starts. */ }
  return save ?? newSave;
}
export const useNorthline = create<Save>(open);
function put(change: Partial<Save>) {
  useNorthline.setState(change);
  const { run, steps, draft, past } = useNorthline.getState();
  try {
    browser()?.setItem(saveKey(visiting), JSON.stringify({ run, steps, draft, past }));
  } catch { /* The browser has no room. The work goes on without a save. */ }
}
export const choose = (change: Partial<Draft>) => put({ draft: { ...useNorthline.getState().draft, ...change } });

/** Does a step and saves it at once. Gives the reason when it is not possible. */
export function doStep(step: Step): Refusal | null {
  const { run, steps, draft, past } = useNorthline.getState();
  const northline = northlineOf(run);
  const work = workOf({ run, steps });
  const refusal = refusalOf(northline, work, step);
  if (refusal) return refusal;
  const after = apply(northline, work, step);
  // An expectation is asked for anew each time.
  const asked = step.do === 'send' || step.do === 'demo' || (step.do === 'run' && !work.runs.length);
  put({
    steps: [...steps, step], draft: asked ? { ...draft, value: null, sure: null } : draft,
    past: after.phase === 'end' && !past.some((one) => one.run === run) ? [...past, { run, judged: judgedOf(comparedOf(run, after)) }] : past,
  });
  return null;
}
export const another = (same: boolean) => put({ run: useNorthline.getState().run + (same ? 0 : 1), steps: [], draft: noDraft });
/** For the city: where this simulator stands. */
export const stateOf = (save: Save) => (workOf(save).phase === 'end' ? 'done' : save.steps.length > 0 || save.draft.evidence.length > 0 || save.draft.metric ? 'open' : 'new');
