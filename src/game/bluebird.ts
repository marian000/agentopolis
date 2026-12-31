import { create } from 'zustand';
import { MOVED, WORSE } from '../levels/bluebird';
import { COUNT, firmOf, NIGHTS, play, RAY, refusalOf, type Firm, type Refusal, type Step, type Work } from '../sim/bluebird';

/** The save of Bluebird Travel. The steps are saved, and what the player is choosing for the month as `draft`. */

export interface Draft {
  readonly begun: boolean;
  /** Travelers for Ray, in his order. */
  readonly ray: readonly number[];
  readonly moved: number | null;
  readonly worse: number | null;
}
export const noDraft: Draft = { begun: false, ray: [], moved: null, worse: null };
export interface Save {
  readonly run: number;
  readonly steps: readonly Step[];
  readonly draft: Draft;
}
export const newSave: Save = { run: 0, steps: [], draft: noDraft };
export const firmIn = ({ run }: Pick<Save, 'run'>): Firm => firmOf(run);
export const workOf = ({ run, steps }: Pick<Save, 'run' | 'steps'>): Work => play(firmOf(run), steps);
export const isTooMuch = ({ moved, worse }: Pick<Draft, 'moved' | 'worse'>) => (moved ?? 0) + (worse ?? 0) > COUNT * NIGHTS;
/** Null until the player has said what to expect. */
export const startStep = ({ ray, moved, worse }: Draft): Step | null =>
  (moved === null || worse === null || isTooMuch({ moved, worse }) ? null : { do: 'start', ray, expect: { moved, worse } });
/** Gives a traveler to Ray, or takes them back. When he has enough, nothing changes. */
export const withRay = (ray: readonly number[], id: number): readonly number[] => (ray.includes(id) ? ray.filter((one) => one !== id) : ray.length < RAY.most ? [...ray, id] : ray);

/* The save */

export const saveKey = (visiting: boolean) => (visiting ? 'agentopolis-visit-bluebird' : 'agentopolis-bluebird');
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const oneOf = <T extends string | number>(value: unknown, all: readonly T[]) => all.find((one) => one === value) ?? null;
function draftFrom(value: unknown): Draft {
  const saved = isObject(value) ? value : {};
  const ray = Array.isArray(saved.ray) ? saved.ray.filter((id): id is number => Number.isInteger(id) && id >= 0 && id < COUNT) : [];
  return { begun: saved.begun === true, ray: [...new Set(ray)].slice(0, RAY.most), moved: oneOf(saved.moved, MOVED), worse: oneOf(saved.worse, WORSE) };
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
export const useBluebird = create<Save>(open);
/** Whether the last change is only in this tab, because the browser did not keep it. */
export const useUnsaved = create<{ readonly unsaved: boolean }>(() => ({ unsaved: false }));
function put(change: Partial<Save>) {
  useBluebird.setState(change);
  const { run, steps, draft } = useBluebird.getState();
  let unsaved = true;
  try {
    const store = browser();
    store?.setItem(saveKey(visiting), JSON.stringify({ run, steps, draft }));
    unsaved = !store;
  } catch { /* The browser has no room. The work goes on without a save, and the screen says so. */ }
  useUnsaved.setState({ unsaved });
}
export const choose = (change: Partial<Draft>) => put({ draft: { ...useBluebird.getState().draft, ...change } });

/** Does a step and saves it at once. Gives the reason when it is not possible. */
export function doStep(step: Step): Refusal | null {
  const save = useBluebird.getState();
  const refusal = refusalOf(firmIn(save), workOf(save), step);
  // Of promises that are changed several times in a row only the last ones count.
  const before = step.do === 'hold' && save.steps.at(-1)?.do === 'hold' ? save.steps.slice(0, -1) : save.steps;
  if (!refusal) put({ steps: [...before, step] });
  return refusal;
}
export const another = (same: boolean) => put({ run: useBluebird.getState().run + (same ? 0 : 1), steps: [], draft: noDraft });
export const stateOf = (save: Save) => (workOf(save).end ? 'done' : save.steps.length || save.draft.begun ? 'open' : 'new');
