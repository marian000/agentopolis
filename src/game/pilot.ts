import { create } from 'zustand';
import { apply, endOf, pilotOf, play, refusalOf, SCALES, type Pilot, type Refusal, type Scale, type Step, type Work } from '../sim/pilot';
import { play as study, northlineOf, type Step as StudyStep } from '../sim/northline';
import { briefOf, play as build, type Step as BuildStep } from '../sim/construction';
import { siteOf, type Save as Construction } from './construction';
import { NEAR, SURE, type Judged } from './northline';

/** The save of the pilot. It keeps a copy of the ten days and the construction before it, so new ones do not change it. */

export interface Draft {
  /** Whether the player has read the report and gone to work. */
  readonly begun: boolean;
  readonly scale: Scale | null;
  readonly value: number | null;
  readonly sure: number | null;
}
export const noDraft: Draft = { begun: false, scale: null, value: null, sure: null };
/** Hours a week. The first one means a loss. */
export const EXPECTED = [-10, 0, 10, 20, 30, 40] as const;

export interface Save {
  readonly run: number;
  readonly study: readonly StudyStep[];
  /** The steps of the construction. Empty: somebody else’s pilot, as an example. */
  readonly build: readonly BuildStep[];
  readonly steps: readonly Step[];
  readonly draft: Draft;
  /** Only the first ending of every beginning, because a second time is no guess. */
  readonly past: readonly { readonly run: number; readonly judged: readonly Judged[] }[];
}
export const newSave: Save = { run: 0, study: [], build: [], steps: [], draft: noDraft, past: [] };

export function pilotIn({ run, study: days, build: steps }: Pick<Save, 'run' | 'study' | 'build'>): Pilot {
  if (!steps.length) return pilotOf(run);
  const northline = northlineOf(run);
  const brief = briefOf(run, northline, study(northline, days));
  return pilotOf(run, brief, build(brief, steps));
}
export const workOf = (save: Pick<Save, 'run' | 'study' | 'build' | 'steps'>): Work => play(pilotIn(save), save.steps);

export interface Compared { readonly value: number; readonly sure: number; readonly came: number; readonly close: boolean }
export function comparedOf(pilot: Pilot, work: Work): Compared | null {
  const end = endOf(pilot, work);
  if (!end || !work.guess) return null;
  const { value, sure } = work.guess;
  return { value, sure, came: end.net, close: value < 0 ? end.net < 0 : Math.abs(end.net - value) <= NEAR.hours };
}
export const tellStep = ({ scale, value, sure }: Draft): Step | null => (scale && value !== null && sure !== null ? { do: 'tell', scale, guess: { value, sure } } : null);

/* The save */

export const saveKey = (visiting: boolean) => (visiting ? 'agentopolis-visit-pilot' : 'agentopolis-pilot');
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const oneOf = <T extends string | number>(value: unknown, all: readonly T[]) => all.find((one) => one === value) ?? null;
function draftFrom(value: unknown): Draft {
  const saved = isObject(value) ? value : {};
  return { begun: saved.begun === true, scale: oneOf(saved.scale, SCALES), value: oneOf(saved.value, EXPECTED), sure: oneOf(saved.sure, SURE) };
}
/** Null when there is nothing to go on with. A step that is no longer possible is skipped by the rules. */
export function unpackSave(text: string | null): Save | null {
  try {
    const saved: unknown = JSON.parse(text ?? 'null');
    if (!isObject(saved) || !Number.isInteger(saved.run) || ![saved.study, saved.build, saved.steps, saved.past].every(Array.isArray)) return null;
    const { study: days, build: steps, steps: mine, past } = saved as unknown as Save;
    if (!past.every((one) => isObject(one) && Array.isArray(one.judged))) return null;
    const save: Save = { run: saved.run as number, study: days, build: steps, steps: mine, draft: draftFrom(saved.draft), past };
    comparedOf(pilotIn(save), workOf(save));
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
export const usePilot = create<Save>(open);
function put(change: Partial<Save>) {
  usePilot.setState(change);
  const { run, study: days, build: steps, steps: mine, draft, past } = usePilot.getState();
  try {
    browser()?.setItem(saveKey(visiting), JSON.stringify({ run, study: days, build: steps, steps: mine, draft, past }));
  } catch { /* The browser has no room. The work goes on without a save. */ }
}
export const choose = (change: Partial<Draft>) => put({ draft: { ...usePilot.getState().draft, ...change } });

/** Does a step and saves it at once. Gives the reason when it is not possible. */
export function doStep(step: Step): Refusal | null {
  const save = usePilot.getState();
  const pilot = pilotIn(save);
  const work = workOf(save);
  const refusal = refusalOf(pilot, work, step);
  if (refusal) return refusal;
  const compared = comparedOf(pilot, apply(pilot, work, step));
  put({
    steps: [...save.steps, step],
    past: compared && !save.past.some(({ run }) => run === save.run) ? [...save.past, { run: save.run, judged: [{ sure: compared.sure, close: compared.close }] }] : save.past,
  });
  return null;
}
export const another = (same: boolean) => put(same ? { steps: [], draft: noDraft } : { run: usePilot.getState().run + 1, study: [], build: [], steps: [], draft: noDraft });

/* Between the construction and the pilot */

type Before = Pick<Construction, 'run' | 'study' | 'steps'>;
/** Whether this pilot already follows this construction. */
export const follows = (save: Pick<Save, 'run' | 'study' | 'build'>, before: Before) =>
  save.run === before.run && JSON.stringify([save.study, save.build]) === JSON.stringify([before.study, before.steps]);
/** Starts the pilot of a finished construction. One that already follows it goes on. */
export function takeOver(before: Before) {
  if (siteOf(before).phase === 'end' && !follows(usePilot.getState(), before)) put({ run: before.run, study: before.study, build: before.steps, steps: [], draft: noDraft });
}
export const stateOf = (save: Save) => (workOf(save).phase === 'end' ? 'done' : save.steps.length || save.draft.begun ? 'open' : 'new');
