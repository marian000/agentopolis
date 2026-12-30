import { create } from 'zustand';
import { ACCOUNTS, apply, clientOf, endOf, GOODS, play, refusalOf, tidy, TODAY, WHO, type Client, type Refusal, type Rule, type Step, type Work } from '../sim/keystone';
import { SURE, type Judged } from './northline';

/** The save of Keystone Supply. The steps are saved, and what the player is choosing as `draft`. */

export interface Draft {
  readonly begun: boolean;
  /** The rules on the drawing board. They count only once they are built. */
  readonly rule: Rule;
  readonly sure: number | null;
}
export const noDraft: Draft = { begun: false, rule: TODAY, sure: null };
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

/** Whether it came as the player said. Null when Joyce keeps the folder, because then there was nothing to guess. */
export function comparedOf(client: Client, work: Work): Judged | null {
  const end = endOf(client, work);
  return end && work.guess !== null && !end.kept ? { sure: work.guess, close: end.signed } : null;
}
/** Null until the player has said how sure they are. Leaving the folder as it is needs no answer. */
export function tellStep(work: Work, { sure }: Pick<Draft, 'sure'>): Step | null {
  if (work.rule.who === 'folder') return { do: 'recommend', guess: 50 };
  const guess = SURE.find((one) => one === sure);
  return guess === undefined ? null : { do: 'recommend', guess };
}

/* The save */

export const saveKey = (visiting: boolean) => (visiting ? 'agentopolis-visit-keystone' : 'agentopolis-keystone');
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const oneOf = <T extends string | number>(value: unknown, all: readonly T[]) => all.find((one) => one === value) ?? null;
function draftFrom(value: unknown): Draft {
  const saved = isObject(value) ? value : {};
  const { who, goods, account, small } = isObject(saved.rule) ? saved.rule : {};
  return { begun: saved.begun === true, rule: { who: oneOf(who, WHO) ?? TODAY.who, goods: oneOf(goods, GOODS) ?? TODAY.goods, account: oneOf(account, ACCOUNTS) ?? TODAY.account, small: small === true }, sure: oneOf(saved.sure, SURE) };
}
/** Null when there is nothing to go on with. A step that is no longer possible is skipped by the rules. */
export function unpackSave(text: string | null): Save | null {
  try {
    const saved: unknown = JSON.parse(text ?? 'null');
    if (!isObject(saved) || !Number.isInteger(saved.run) || (saved.run as number) < 0 || !Array.isArray(saved.steps) || !Array.isArray(saved.past)) return null;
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
export const useKeystone = create<Save>(open);
/** Whether the last change is only in this tab, because the browser did not keep it. */
export const useUnsaved = create<{ readonly unsaved: boolean }>(() => ({ unsaved: false }));
function put(change: Partial<Save>) {
  useKeystone.setState(change);
  const { run, steps, draft, past } = useKeystone.getState();
  let unsaved = true;
  try {
    const store = browser();
    store?.setItem(saveKey(visiting), JSON.stringify({ run, steps, draft, past }));
    unsaved = !store;
  } catch { /* The browser has no room. The work goes on without a save, and the screen says so. */ }
  useUnsaved.setState({ unsaved });
}
export const choose = (change: Partial<Draft>) => put({ draft: { ...useKeystone.getState().draft, ...change } });

/** Does a step and saves it at once. Gives the reason when it is not possible. */
export function doStep(step: Step): Refusal | null {
  const save = useKeystone.getState();
  const work = workOf(save);
  const refusal = refusalOf(work, step);
  if (refusal) return refusal;
  const judged = comparedOf(clientIn(save), apply(work, step));
  put({
    steps: [...save.steps, step],
    draft: step.do === 'build' ? { ...save.draft, rule: tidy(step.rule) } : save.draft,
    past: judged && !save.past.some(({ run }) => run === save.run) ? [...save.past, { run: save.run, judged: [judged] }] : save.past,
  });
  return null;
}
export const another = (same: boolean) => put({ run: useKeystone.getState().run + (same ? 0 : 1), steps: [], draft: noDraft });
export const stateOf = (save: Save) => (workOf(save).guess !== null ? 'done' : save.steps.length || save.draft.begun ? 'open' : 'new');
