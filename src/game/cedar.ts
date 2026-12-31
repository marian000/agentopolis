import { create } from 'zustand';
import { ASKS, FIELDS, firmOf, play, PROMISES, refusalOf, SLIPS, stageOf, TODAY, type Field, type Firm, type PerSlip, type Plan, type Promised, type Refusal, type Said, type Slip, type Step, type Work } from '../sim/cedar';

/** The save of Cedar Basin Electric. The steps are saved, and the screen and the answers in work as `draft`. */

export const SAID: readonly Said[] = ['approve', 'block', 'unsure'];
export interface Draft {
  readonly begun: boolean;
  /** Which page is open once the first ten were answered: what went out, the desk, or what follows from the last screen. */
  readonly at: 'past' | 'desk' | 'seat';
  readonly plan: Plan;
  readonly say: PerSlip<Promised | null>;
}
const nothingSaid: Draft['say'] = { meter: null, paid: null, merged: null, note: null, letter: null };
export const noDraft: Draft = { begun: false, at: 'past', plan: TODAY, say: nothingSaid };
export interface Save {
  readonly run: number;
  readonly steps: readonly Step[];
  readonly draft: Draft;
}
export const newSave: Save = { run: 0, steps: [], draft: noDraft };
export const firmIn = ({ run }: Pick<Save, 'run'>): Firm => firmOf(run);
export const workOf = ({ run, steps }: Pick<Save, 'run' | 'steps'>): Work => play(firmOf(run), steps);
/** Null until Janet has an answer for every kind. */
export function sendStep({ say }: Draft): Step | null {
  const { meter, paid, merged, note, letter } = say;
  return meter === null || paid === null || merged === null || note === null || letter === null ? null : { kind: 'send', stops: { meter, paid, merged, note, letter } };
}
export type Page = 'start' | 'chair' | 'past' | 'desk' | 'again' | 'letter' | 'end';
export function pageOf(firm: Firm, work: Work, { begun, at }: Draft): Page {
  const stage = stageOf(firm, work);
  if (stage === 'chair') return begun || work.first.length || work.looked.length ? 'chair' : 'start';
  if (stage === 'end') return 'end';
  return stage === 'desk' ? (at === 'past' ? 'past' : 'desk') : at === 'desk' ? 'desk' : stage;
}

/* The screen in work */

/** Puts a field on the screen or takes it away. With no free place nothing changes. */
export const press = (plan: Plan, field: Field, places: number): Plan => ({ ...plan, on: plan.on.includes(field) ? plan.on.filter((one) => one !== field) : plan.on.length < places ? [...plan.on, field] : plan.on });
/** Without a comparison the program stops nothing, so every proposal has to go to Eric. */
export function compare(plan: Plan, slip: Slip): Plan {
  const checks = SLIPS.filter((one) => plan.checks.includes(one) !== (one === slip));
  return { ...plan, checks, all: plan.all || !checks.length };
}

/* The save */

export const saveKey = (visiting: boolean) => (visiting ? 'agentopolis-visit-cedar' : 'agentopolis-cedar');
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const isSome = (value: unknown, from: readonly string[]): boolean => Array.isArray(value) && value.every((one) => from.includes(one as string)) && new Set(value).size === value.length;
const isPlan = (value: unknown): value is Plan => isObject(value) && isSome(value.on, FIELDS) && isSome(value.checks, SLIPS) && typeof value.all === 'boolean';
const isWhole = (step: Step) => (step.kind === 'say' ? SAID.includes(step.said) : step.kind === 'look' ? true : step.kind === 'ask' ? ASKS.includes(step.ask) : step.kind === 'sit' ? isPlan(step.plan) : step.kind === 'send' && isObject(step.stops) && SLIPS.every((slip) => PROMISES.includes(step.stops[slip])));
function draftFrom(saved: unknown, places: number): Draft {
  if (!isObject(saved)) return noDraft;
  const { at, plan } = saved, said = (slip: Slip) => { const one = isObject(saved.say) ? saved.say[slip] : null; return PROMISES.find((id) => id === one) ?? null; };
  return {
    begun: saved.begun === true, at: at === 'desk' || at === 'seat' ? at : 'past', plan: isPlan(plan) && plan.on.length <= places && (plan.all || plan.checks.length) ? plan : TODAY,
    say: { meter: said('meter'), paid: said('paid'), merged: said('merged'), note: said('note'), letter: said('letter') },
  };
}
/** Null when there is nothing to go on with. A step that is no longer possible is skipped by the rules. */
export function unpackSave(text: string | null): Save | null {
  try {
    const saved: unknown = JSON.parse(text ?? 'null');
    if (!isObject(saved) || !Number.isInteger(saved.run) || (saved.run as number) < 0 || !Array.isArray(saved.steps)) return null;
    const { run, steps } = saved as unknown as Save;
    return steps.every(isWhole) ? { run, steps, draft: draftFrom(saved.draft, firmOf(run).places) } : null;
  } catch {
    return null;
  }
}

const visiting = new URLSearchParams(globalThis.location?.search).has('visit');
const browser = (): Pick<Storage, 'getItem' | 'setItem'> | undefined => {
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
export const useCedar = create<Save>(open);
/** Whether the last change is only in this tab, because the browser did not keep it. */
export const useUnsaved = create<{ readonly unsaved: boolean }>(() => ({ unsaved: false }));
function put(change: Partial<Save>) {
  useCedar.setState(change);
  const { run, steps, draft } = useCedar.getState();
  let unsaved = true;
  try {
    const store = browser();
    store?.setItem(saveKey(visiting), JSON.stringify({ run, steps, draft }));
    unsaved = !store;
  } catch { /* The browser has no room. The work goes on without a save, and the screen says so. */ }
  useUnsaved.setState({ unsaved });
}
export const choose = (change: Partial<Draft>) => put({ draft: { ...useCedar.getState().draft, ...change } });

/** Does a step and saves it at once. Gives the reason when it is not possible. */
export function doStep(step: Step): Refusal | null {
  const save = useCedar.getState(), { draft } = save;
  const refusal = refusalOf(firmIn(save), workOf(save), step);
  // What was written to Janet was about another screen, or was written without knowing this.
  const next: Draft = step.kind === 'sit' ? { ...draft, at: 'seat', say: nothingSaid } : step.kind === 'ask' ? { ...draft, say: nothingSaid } : draft;
  if (!refusal) put({ steps: [...save.steps, step], draft: next });
  return refusal;
}
export const another = (same: boolean) => put({ run: useCedar.getState().run + (same ? 0 : 1), steps: [], draft: noDraft });
export const stateOf = (save: Save) => (workOf(save).sent ? 'done' : save.steps.length || save.draft.begun ? 'open' : 'new');
