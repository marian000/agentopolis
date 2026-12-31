import { create } from 'zustand';
import { EXPECTS } from '../levels/westbridge';
import { clientOf, KINDS, play, refusalOf, VERSIONS, type Client, type Kind, type Refusal, type Step, type Version, type Work } from '../sim/westbridge';

/** The save of Westbridge Furniture. The steps are saved, and what the player is choosing as `draft`. */

export interface Draft {
  readonly begun: boolean;
  readonly version: Version | null;
  readonly people: readonly Kind[];
  readonly expect: number | null;
}
export const noDraft: Draft = { begun: false, version: null, people: [], expect: null };
export interface Save {
  readonly run: number;
  readonly steps: readonly Step[];
  readonly draft: Draft;
}
export const newSave: Save = { run: 0, steps: [], draft: noDraft };
export const clientIn = ({ run }: Pick<Save, 'run'>): Client => clientOf(run);
export const workOf = ({ steps }: Pick<Save, 'steps'>): Work => play(steps);
/** Null until a version is chosen and the player has said what to expect. When people answer everything there is nothing to expect. */
export function startStep({ version, people, expect }: Draft): Step | null {
  if (people.length === KINDS.length) return { do: 'start', plan: { version: version ?? 'A', people }, expect: 0 };
  return version && expect !== null ? { do: 'start', plan: { version, people }, expect } : null;
}

/* The save */

export const saveKey = (visiting: boolean) => (visiting ? 'agentopolis-visit-westbridge' : 'agentopolis-westbridge');
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const oneOf = <T extends string | number>(value: unknown, all: readonly T[]) => all.find((one) => one === value) ?? null;
function draftFrom(value: unknown): Draft {
  const saved = isObject(value) ? value : {};
  const { people } = saved;
  return { begun: saved.begun === true, version: oneOf(saved.version, VERSIONS), people: Array.isArray(people) ? KINDS.filter((one) => people.includes(one)) : [], expect: oneOf(saved.expect, EXPECTS) };
}
/** Null when there is nothing to go on with. A step that is no longer possible is skipped by the rules. */
export function unpackSave(text: string | null): Save | null {
  try {
    const saved: unknown = JSON.parse(text ?? 'null');
    if (!isObject(saved) || !Number.isInteger(saved.run) || (saved.run as number) < 0 || !Array.isArray(saved.steps)) return null;
    const { run, steps } = saved as unknown as Save;
    const save: Save = { run, steps, draft: draftFrom(saved.draft) };
    // A step that is not a step at all fails here, and not on the screen.
    workOf(save);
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
export const useWestbridge = create<Save>(open);
/** Whether the last change is only in this tab, because the browser did not keep it. */
export const useUnsaved = create<{ readonly unsaved: boolean }>(() => ({ unsaved: false }));
function put(change: Partial<Save>) {
  useWestbridge.setState(change);
  const { run, steps, draft } = useWestbridge.getState();
  let unsaved = true;
  try {
    const store = browser();
    store?.setItem(saveKey(visiting), JSON.stringify({ run, steps, draft }));
    unsaved = !store;
  } catch { /* The browser has no room. The work goes on without a save, and the screen says so. */ }
  useUnsaved.setState({ unsaved });
}
export const choose = (change: Partial<Draft>) => put({ draft: { ...useWestbridge.getState().draft, ...change } });

/** Does a step and saves it at once. Gives the reason when it is not possible. */
export function doStep(step: Step): Refusal | null {
  const save = useWestbridge.getState();
  const refusal = refusalOf(workOf(save), step);
  if (!refusal) put({ steps: [...save.steps, step] });
  return refusal;
}
export const another = (same: boolean) => put({ run: useWestbridge.getState().run + (same ? 0 : 1), steps: [], draft: noDraft });
export const stateOf = (save: Save) => (workOf(save).end ? 'done' : save.steps.length || save.draft.begun ? 'open' : 'new');
