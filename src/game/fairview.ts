import { create } from 'zustand';
import { KEEP, openedOf, play, refusalOf, stageOf, townOf, type Cause, type Letter, type Place, type Refusal, type Step, type Town, type Want, type Work } from '../sim/fairview';

/** The save of Fairview Title. The steps are saved, and what is open or chosen but not sent yet as `draft`. */

export interface Draft {
  readonly begun: boolean;
  /** Which page is open once the player has said where the clause got lost. */
  readonly at: 'ask' | 'say';
  /** Which deed lies on the table. */
  readonly deed: number;
  readonly cause: Cause | null;
  readonly kept: readonly number[];
  readonly letter: Letter | null;
}
export const noDraft: Draft = { begun: false, at: 'ask', deed: 0, cause: null, kept: [], letter: null };
export interface Save {
  readonly run: number;
  readonly steps: readonly Step[];
  readonly draft: Draft;
  /** What the player asked for in the first town. It begins like the second one, so the two can be compared. */
  readonly before: readonly Want[];
}
export const newSave: Save = { run: 0, steps: [], draft: noDraft, before: [] };
export const townIn = ({ run }: Pick<Save, 'run'>): Town => townOf(run);
export const workOf = ({ steps }: Pick<Save, 'steps'>): Work => play(steps);
/** Null until the player has named a cause, or said that they cannot, and chosen a letter. */
export const sayStep = ({ cause, kept, letter }: Draft): Step | null => (cause && letter ? { kind: 'say', cause, kept, letter } : null);
export type Page = 'start' | 'two' | 'ask' | 'say' | 'end';
export function pageOf(work: Work, { begun, at }: Draft): Page {
  const stage = stageOf(work);
  if (stage === 'two') return begun || work.looked.back.length || work.looked.scan.length ? 'two' : 'start';
  return stage === 'end' ? 'end' : at === 'say' && work.asked.length ? 'say' : 'ask';
}
/** Keeps a crate or gives it back. With no free place nothing changes. */
export const keep = (kept: readonly number[], crate: number): readonly number[] => (kept.includes(crate) ? kept.filter((one) => one !== crate) : kept.length < KEEP ? [...kept, crate] : kept);

/* The save */

export const saveKey = (visiting: boolean) => (visiting ? 'agentopolis-visit-fairview' : 'agentopolis-fairview');
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const PLACES: readonly Place[] = ['reader', 'scan', 'paper', 'unsure'], CAUSES: readonly Cause[] = ['side', 'blank', 'reader', 'unsure'], LETTERS: readonly Letter[] = ['all', 'known', 'share'];
const isSome = <T>(from: readonly T[], value: unknown): value is T => from.includes(value as T);
/** The rules are the only ones that know what can be asked for. */
const open = play([{ kind: 'place', place: 'unsure' }]), asked = play([{ kind: 'place', place: 'unsure' }, { kind: 'ask', want: { scanner: 0, time: 0, back: 'ink', front: 'typed' } }]);
const isWant = (value: unknown): value is Want => isObject(value) && refusalOf(open, { kind: 'ask', want: value as unknown as Want }) === null;
const isKept = (value: unknown): value is readonly number[] => Array.isArray(value) && refusalOf(asked, { kind: 'say', cause: 'unsure', kept: value, letter: 'known' }) === null;
function isWhole(step: unknown): step is Step {
  if (!isObject(step)) return false;
  if (step.kind === 'look') return Number.isInteger(step.deed) && (step.side === 'back' || step.side === 'scan');
  if (step.kind === 'place') return isSome(PLACES, step.place);
  return step.kind === 'ask' ? isWant(step.want) : step.kind === 'say' && isSome(CAUSES, step.cause) && isSome(LETTERS, step.letter) && isKept(step.kept);
}
function draftFrom(saved: unknown, work: Work): Draft {
  if (!isObject(saved)) return noDraft;
  const { at, deed, cause, kept, letter } = saved;
  return {
    begun: saved.begun === true, at: at === 'say' ? 'say' : 'ask', deed: Number.isInteger(deed) && (deed as number) >= 0 && (deed as number) < 2 + work.asked.length ? (deed as number) : 0,
    cause: isSome(CAUSES, cause) ? cause : null, kept: isKept(kept) ? kept : [], letter: isSome(LETTERS, letter) ? letter : null,
  };
}
/** Null when there is nothing to go on with. A step that is no longer possible is skipped by the rules. */
export function unpackSave(text: string | null): Save | null {
  try {
    const saved: unknown = JSON.parse(text ?? 'null');
    if (!isObject(saved) || !Number.isInteger(saved.run) || (saved.run as number) < 0 || !Array.isArray(saved.steps) || !saved.steps.every(isWhole)) return null;
    const steps: readonly Step[] = saved.steps;
    return { run: saved.run as number, steps, draft: draftFrom(saved.draft, play(steps)), before: Array.isArray(saved.before) && saved.before.every(isWant) ? saved.before : [] };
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
function load(): Save {
  const store = browser();
  const text = store?.getItem(saveKey(visiting)) ?? null;
  const save = unpackSave(text);
  try {
    // A save that cannot be read is put aside before anything is written over it.
    if (text !== null && !save) store?.setItem(`${saveKey(visiting)}-old`, text);
  } catch { /* No room for a copy. The game still starts. */ }
  return save ?? newSave;
}
export const useFairview = create<Save>(load);
/** Whether the last change is only in this tab, because the browser did not keep it. */
export const useUnsaved = create<{ readonly unsaved: boolean }>(() => ({ unsaved: false }));
function put(change: Partial<Save>) {
  useFairview.setState(change);
  const { run, steps, draft, before } = useFairview.getState();
  let unsaved = true;
  try {
    const store = browser();
    store?.setItem(saveKey(visiting), JSON.stringify({ run, steps, draft, before }));
    unsaved = !store;
  } catch { /* The browser has no room. The work goes on without a save, and the screen says so. */ }
  useUnsaved.setState({ unsaved });
}
export const choose = (change: Partial<Draft>) => put({ draft: { ...useFairview.getState().draft, ...change } });

/** Does a step and saves it at once. Gives the reason when it is not possible. */
export function doStep(step: Step): Refusal | null {
  const { steps, draft } = useFairview.getState(), work = play(steps);
  const refusal = refusalOf(work, step);
  // The deed that Walt brings lies on the table, and a cause was named without knowing it.
  if (!refusal) put({ steps: [...steps, step], draft: step.kind === 'ask' ? { ...draft, deed: 2 + work.asked.length, cause: null, letter: null } : draft });
  return refusal;
}
export function another(same: boolean) {
  const { run, steps } = useFairview.getState();
  put(same ? { steps: [], draft: noDraft } : { run: run + 1, steps: [], draft: noDraft, before: run === 0 ? play(steps).asked : [] });
}
export const stateOf = (save: Pick<Save, 'steps' | 'draft'>) => (workOf(save).said ? 'done' : save.steps.length || save.draft.begun ? 'open' : 'new');
/** What was asked second in the first town and here, when the second town answered the same first question differently. */
export function turnOf({ run, steps, before }: Pick<Save, 'run' | 'steps' | 'before'>): { readonly then: Want; readonly now: Want } | null {
  const { asked: now } = play(steps);
  if (run !== 1 || !before[1] || !now[1] || JSON.stringify(before[0]) !== JSON.stringify(now[0])) return null;
  const images = (at: number, asks: readonly Want[]) => openedOf(townOf(at), { asked: asks })[2]!.images;
  return images(0, before) === images(1, now) ? null : { then: before[1], now: now[1] };
}
