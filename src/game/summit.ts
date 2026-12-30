import { create } from 'zustand';
import {
  apply, BACK, CHECKS, clientOf, endOf, FIELDS, HOWS, play, refusalOf, sameVersion, SHARES, tidy, TODAY, type Back, type Client, type Field, type Refusal, type Share, type Step, type Version, type Work,
} from '../sim/summit';
import { SURE, type Judged } from './northline';

/** The save of Summit Home Warranty. The steps are saved, and what the player is choosing as `draft`. */

export interface Draft {
  readonly begun: boolean;
  /** The version on the drawing board. It counts only once it is built. */
  readonly version: Version;
  readonly share: Share | null;
  readonly back: Back | null;
  readonly sure: number | null;
}
export const noDraft: Draft = { begun: false, version: TODAY, share: null, back: null, sure: null };
export interface Save {
  readonly run: number;
  readonly steps: readonly Step[];
  readonly draft: Draft;
  /** Only the first ending of every beginning, because a second time is no guess. */
  readonly past: readonly { readonly run: number; readonly judged: readonly Judged[] }[];
}
export const newSave: Save = { run: 0, steps: [], draft: noDraft, past: [] };
export const clientIn = ({ run }: Pick<Save, 'run'>): Client => clientOf(run);
export const workOf = ({ steps }: Pick<Save, 'steps'>): Work => play(steps);

/** Whether it came as the player said. Null when nothing was changed, because then there was nothing to guess. */
export function comparedOf(client: Client, work: Work): Judged | null {
  const end = endOf(client, work);
  return end && work.release && !sameVersion(work.version, TODAY) ? { sure: work.release.guess, close: end.held } : null;
}
/** Takes a field in or out of what a lookup writes. */
export const withField = (keep: readonly Field[], field: Field) => FIELDS.filter((one) => (one === field) !== keep.includes(one));
/** Null until everything that Karen has to hear is chosen. Leaving the old system needs no answers. */
export function tellStep(work: Work, { share, back, sure }: Draft): Step | null {
  if (sameVersion(work.version, TODAY)) return { do: 'release', share: 500, back: 'never', guess: 50 };
  return share && back && sure !== null ? { do: 'release', share, back, guess: sure } : null;
}

/* The save */

export const saveKey = (visiting: boolean) => (visiting ? 'agentopolis-visit-summit' : 'agentopolis-summit');
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const oneOf = <T extends string | number>(value: unknown, all: readonly T[]) => all.find((one) => one === value) ?? null;
function versionFrom(value: unknown): Version {
  const { how, route, check, keep } = isObject(value) ? value : {};
  return { how: oneOf(how, HOWS) ?? TODAY.how, route: route === true, check: oneOf(check, CHECKS) ?? TODAY.check, keep: Array.isArray(keep) ? FIELDS.filter((one) => (keep as unknown[]).includes(one)) : [] };
}
function draftFrom(value: unknown): Draft {
  const saved = isObject(value) ? value : {};
  return { begun: saved.begun === true, version: versionFrom(saved.version), share: oneOf(saved.share, SHARES), back: oneOf(saved.back, BACK), sure: oneOf(saved.sure, SURE) };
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
export const useSummit = create<Save>(open);
/** Whether the last change is only in this tab, because the browser did not keep it. */
export const useUnsaved = create<{ readonly unsaved: boolean }>(() => ({ unsaved: false }));
function put(change: Partial<Save>) {
  useSummit.setState(change);
  const { run, steps, draft, past } = useSummit.getState();
  let unsaved = true;
  try {
    const store = browser();
    store?.setItem(saveKey(visiting), JSON.stringify({ run, steps, draft, past }));
    unsaved = !store;
  } catch { /* The browser has no room. The work goes on without a save, and the screen says so. */ }
  useUnsaved.setState({ unsaved });
}
export const choose = (change: Partial<Draft>) => put({ draft: { ...useSummit.getState().draft, ...change } });

/** Does a step and saves it at once. Gives the reason when it is not possible. */
export function doStep(step: Step): Refusal | null {
  const save = useSummit.getState();
  const work = workOf(save);
  const refusal = refusalOf(work, step);
  if (refusal) return refusal;
  const judged = comparedOf(clientIn(save), apply(work, step));
  put({
    steps: [...save.steps, step],
    draft: step.do === 'build' ? { ...save.draft, version: tidy(step.version) } : save.draft,
    past: judged && !save.past.some(({ run }) => run === save.run) ? [...save.past, { run: save.run, judged: [judged] }] : save.past,
  });
  return null;
}
export const another = (same: boolean) => put({ run: useSummit.getState().run + (same ? 0 : 1), steps: [], draft: noDraft });
export const stateOf = (save: Save) => (workOf(save).release ? 'done' : save.steps.length || save.draft.begun ? 'open' : 'new');
