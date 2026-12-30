import { create } from 'zustand';
import { apply, ASSUMED, assumedIn, clientOf, endOf, goTogether, holdsFor, IDEAS, play, refusalOf, yesterdayOf, type Assumed, type Client, type Idea, type Parts, type Refusal, type Step, type Work } from '../sim/redwood';
import { SURE, type Judged } from './northline';

/** The save of Redwood Print. The steps are saved, and the changes that the player tries as `draft`. */

/** Dollars a week. The first one means a loss. */
export const EXPECTED = [-500, 0, 500, 1000, 2000, 3000] as const;
export interface Draft {
  readonly begun: boolean;
  /** What the player tries in the sketch, and would propose. */
  readonly parts: Parts;
  readonly value: number | null;
  readonly sure: number | null;
  readonly open: Assumed | null;
  /** The request that stands behind the sketch. */
  readonly proof: number | null;
}
export const noDraft: Draft = { begun: false, parts: [], value: null, sure: null, open: null, proof: null };
export interface Save {
  readonly run: number;
  readonly steps: readonly Step[];
  readonly draft: Draft;
  /** Only the first ending of every beginning, because a second time is no guess. */
  readonly past: readonly { readonly run: number; readonly judged: readonly Judged[] }[];
}
export const newSave: Save = { run: 0, steps: [], draft: noDraft, past: [] };
export const clientIn = ({ run }: Pick<Save, 'run'>): Client => clientOf(run);
export const workOf = (save: Pick<Save, 'run' | 'steps'>): Work => play(clientIn(save), save.steps);

export interface Compared { readonly value: number; readonly sure: number; readonly came: number; readonly close: boolean }
/** The answer that would have been right: a loss, or the closest of the others. */
export const nearest = (gain: number) => (gain < -100 ? EXPECTED[0] : EXPECTED.slice(1).reduce((a, b) => (Math.abs(b - gain) < Math.abs(a - gain) ? b : a)));
export function comparedOf(client: Client, work: Work): Compared | null {
  const end = endOf(client, work);
  if (!end || !work.proposal) return null;
  const { value, sure } = work.proposal.guess;
  return { value, sure, came: end.gain, close: nearest(end.gain) === value };
}
/** Puts a change in or takes it out. Null when there are two already. One that cannot stand beside the new one goes. */
export function withIdea(parts: Parts, idea: Idea): Parts | null {
  if (parts.includes(idea)) return parts.filter((one) => one !== idea);
  const rest = parts.filter((one) => goTogether([one, idea]));
  return goTogether([...rest, idea]) ? IDEAS.filter((one) => one === idea || rest.includes(one)) : null;
}
/** Null until everything that Paula has to hear is chosen and still holds. */
export function tellStep(client: Client, work: Work, { parts, value, sure, open, proof }: Draft): Step | null {
  if (value === null || sure === null || open === null || proof === null) return null;
  const step: Step = { do: 'propose', parts, guess: { value, sure }, open, proof };
  return refusalOf(client, work, step) ? null : step;
}
/** A choice that no longer holds is not shown as chosen. */
export function heldDraft(client: Client, work: Work, draft: Draft): Draft {
  const { open, proof, parts } = draft;
  return {
    ...draft, open: open && assumedIn(work, parts).includes(open) ? open : null,
    proof: proof !== null && work.opened.includes(proof) && holdsFor(yesterdayOf(client), work.sketch, proof) ? proof : null,
  };
}
/** Trying a sketch out is not worth a line each. */
export const withStep = (steps: readonly Step[], step: Step): readonly Step[] => [...(step.do === 'draw' && steps.at(-1)?.do === 'draw' ? steps.slice(0, -1) : steps), step];

/* The save */

export const saveKey = (visiting: boolean) => (visiting ? 'agentopolis-visit-redwood' : 'agentopolis-redwood');
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const oneOf = <T extends string | number>(value: unknown, all: readonly T[]) => all.find((one) => one === value) ?? null;
function draftFrom(value: unknown): Draft {
  const saved = isObject(value) ? value : {};
  const parts = Array.isArray(saved.parts) ? IDEAS.filter((one) => (saved.parts as unknown[]).includes(one)) : [];
  return {
    begun: saved.begun === true, parts: goTogether(parts) ? parts : [], value: oneOf(saved.value, EXPECTED), sure: oneOf(saved.sure, SURE),
    open: oneOf(saved.open, ASSUMED), proof: Number.isInteger(saved.proof) ? (saved.proof as number) : null,
  };
}
/** Null when there is nothing to go on with. A step that is no longer possible is skipped by the rules. */
export function unpackSave(text: string | null): Save | null {
  try {
    const saved: unknown = JSON.parse(text ?? 'null');
    if (!isObject(saved) || !Number.isInteger(saved.run) || !Array.isArray(saved.steps) || !Array.isArray(saved.past)) return null;
    const { run, steps, past } = saved as unknown as Save;
    if (!past.every((one) => isObject(one) && Array.isArray(one.judged))) return null;
    const save: Save = { run, steps, draft: draftFrom(saved.draft), past };
    comparedOf(clientIn(save), workOf(save));
    return save;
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
export const useRedwood = create<Save>(open);
/** Whether the last change is only in this tab, because the browser did not keep it. */
export const useUnsaved = create<{ readonly unsaved: boolean }>(() => ({ unsaved: false }));
function put(change: Partial<Save>) {
  useRedwood.setState(change);
  const { run, steps, draft, past } = useRedwood.getState();
  let unsaved = true;
  try {
    const store = browser();
    store?.setItem(saveKey(visiting), JSON.stringify({ run, steps, draft, past }));
    unsaved = !store;
  } catch { /* The browser has no room. The work goes on without a save, and the screen says so. */ }
  useUnsaved.setState({ unsaved });
}
export const choose = (change: Partial<Draft>) => put({ draft: { ...useRedwood.getState().draft, ...change } });

/** Does a step and saves it at once. Gives the reason when it is not possible. */
export function doStep(step: Step): Refusal | null {
  const save = useRedwood.getState();
  const client = clientIn(save);
  const work = workOf(save);
  const refusal = refusalOf(client, work, step);
  if (refusal) return refusal;
  const compared = comparedOf(client, apply(client, work, step));
  put({
    steps: withStep(save.steps, step),
    past: compared && !save.past.some(({ run }) => run === save.run) ? [...save.past, { run: save.run, judged: [{ sure: compared.sure, close: compared.close }] }] : save.past,
  });
  return null;
}
export const another = (same: boolean) => put({ run: useRedwood.getState().run + (same ? 0 : 1), steps: [], draft: noDraft });
export const stateOf = (save: Save) => (workOf(save).proposal ? 'done' : save.steps.length || save.draft.begun ? 'open' : 'new');
