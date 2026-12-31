import { create } from 'zustand';
import { EVERYBODY, firmOf, KINDS, lots, play, refusalOf, SEATS, TEAMS, TILTS, VERDICTS, WEEKS, type Firm, type PerKind, type Refusal, type Rota, type Step, type Tilt, type Verdict, type Work } from '../sim/harbor';

/** The save of Harbor Appliances. The steps are saved, and the plan and the answers in work as `draft`. */

export interface Draft {
  readonly begun: boolean;
  /** The old figures were pulled apart by kind. */
  readonly apart: boolean;
  readonly rota: Rota;
  readonly tilt: Tilt | null;
  readonly say: PerKind<Verdict | null>;
  readonly keep: PerKind<boolean | null>;
  readonly clean: boolean | null;
}
export const noDraft: Draft = { begun: false, apart: false, rota: EVERYBODY, tilt: null, say: { parts: null, claims: null }, keep: { parts: null, claims: null }, clean: null };
export interface Save {
  readonly run: number;
  readonly steps: readonly Step[];
  readonly draft: Draft;
}
export const newSave: Save = { run: 0, steps: [], draft: noDraft };
export const firmIn = ({ run }: Pick<Save, 'run'>): Firm => firmOf(run);
export const workOf = ({ run, steps }: Pick<Save, 'run' | 'steps'>): Work => play(firmOf(run), steps);
export const runStep = ({ rota, tilt }: Draft): Step | null => (tilt ? { kind: 'run', rota, tilt } : null);
/** Null until Dana has an answer for everything. The templates count only for somebody who knows of them. */
export function sendStep({ say, keep, clean }: Draft, asked: boolean): Step | null {
  if (!say.parts || !say.claims || keep.parts === null || keep.claims === null || (asked && clean === null)) return null;
  return { kind: 'send', say: { parts: say.parts, claims: say.claims }, choice: { keep: { parts: keep.parts, claims: keep.claims }, clean: asked && clean === true } };
}

/* The plan */

export type Fill = 'all' | 'none' | 'lots' | 'other';
/** Fills a week of one team, or of all of them. */
export const fill = (firm: Pick<Firm, 'run'>, { has, counts }: Rota, team: number | null, week: number, how: Fill): Rota => ({
  counts, has: has.map((all, at) => (team !== null && at !== team ? all : all.map((row, when) => (when !== week ? row : how === 'all' || how === 'none' ? row.map(() => how === 'all') : lots(firm, at).map((keeps) => keeps === (how === 'lots')))))),
});
export const press = ({ has, counts }: Rota, team: number, week: number, seat: number): Rota => ({ counts, has: has.map((all, at) => (at !== team ? all : all.map((row, when) => (when !== week ? row : row.map((one, who) => (who === seat ? !one : one)))))) });
export const leaveOut = ({ has, counts }: Rota, team: number, week: number): Rota => ({ has, counts: counts.map((all, at) => (at !== team ? all : all.map((one, when) => (when === week ? !one : one)))) });

/* The save */

export const saveKey = (visiting: boolean) => (visiting ? 'agentopolis-visit-harbor' : 'agentopolis-harbor');
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const isList = (value: unknown, length: number, test: (one: unknown) => boolean): boolean => Array.isArray(value) && value.length === length && value.every(test);
const isYes = (value: unknown): value is boolean => typeof value === 'boolean';
const isRota = (value: unknown): value is Rota => isObject(value) && isList(value.has, TEAMS, (all) => isList(all, WEEKS, (row) => isList(row, SEATS, isYes))) && isList(value.counts, TEAMS, (all) => isList(all, WEEKS, isYes));
const isVerdict = (value: unknown): value is Verdict => VERDICTS.includes(value as Verdict);
const isTilt = (value: unknown): value is Tilt => TILTS.includes(value as Tilt);
const isBoth = (value: unknown, test: (one: unknown) => boolean) => isObject(value) && KINDS.every((kind) => test(value[kind]));
function draftFrom(saved: unknown): Draft {
  if (!isObject(saved)) return noDraft;
  const per = <T,>(value: unknown, test: (one: unknown) => one is T): PerKind<T | null> => { const of = (kind: string) => { const one = isObject(value) ? value[kind] : null; return test(one) ? one : null; }; return { parts: of('parts'), claims: of('claims') }; };
  return { begun: saved.begun === true, apart: saved.apart === true, rota: isRota(saved.rota) ? saved.rota : EVERYBODY, tilt: isTilt(saved.tilt) ? saved.tilt : null, say: per(saved.say, isVerdict), keep: per(saved.keep, isYes), clean: isYes(saved.clean) ? saved.clean : null };
}
const isWhole = (step: Step) => (step.kind === 'run' ? isRota(step.rota) && isTilt(step.tilt) : step.kind === 'send' ? isBoth(step.say, isVerdict) && isObject(step.choice) && isBoth(step.choice.keep, isYes) && isYes(step.choice.clean) : step.kind === 'count' || step.kind === 'ask');
/** Null when there is nothing to go on with. A step that is no longer possible is skipped by the rules. */
export function unpackSave(text: string | null): Save | null {
  try {
    const saved: unknown = JSON.parse(text ?? 'null');
    if (!isObject(saved) || !Number.isInteger(saved.run) || (saved.run as number) < 0 || !Array.isArray(saved.steps)) return null;
    const { run, steps } = saved as unknown as Save;
    return steps.every(isWhole) ? { run, steps, draft: draftFrom(saved.draft) } : null;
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
export const useHarbor = create<Save>(open);
/** Whether the last change is only in this tab, because the browser did not keep it. */
export const useUnsaved = create<{ readonly unsaved: boolean }>(() => ({ unsaved: false }));
function put(change: Partial<Save>) {
  useHarbor.setState(change);
  const { run, steps, draft } = useHarbor.getState();
  let unsaved = true;
  try {
    const store = browser();
    store?.setItem(saveKey(visiting), JSON.stringify({ run, steps, draft }));
    unsaved = !store;
  } catch { /* The browser has no room. The work goes on without a save, and the screen says so. */ }
  useUnsaved.setState({ unsaved });
}
export const choose = (change: Partial<Draft>) => put({ draft: { ...useHarbor.getState().draft, ...change } });
/** A new plan needs a new guess. */
export const plan = (rota: Rota) => choose({ rota, tilt: null });

/** Does a step and saves it at once. Gives the reason when it is not possible. */
export function doStep(step: Step): Refusal | null {
  const save = useHarbor.getState();
  const refusal = refusalOf(firmIn(save), workOf(save), step);
  // What was said before a new finding was said about something else.
  const news = step.kind === 'count' || step.kind === 'ask';
  if (!refusal) put({ steps: [...save.steps, step], draft: news ? { ...save.draft, tilt: null, say: noDraft.say } : save.draft });
  return refusal;
}
export const another = (same: boolean) => put({ run: useHarbor.getState().run + (same ? 0 : 1), steps: [], draft: noDraft });
export const stateOf = (save: Save) => (workOf(save).sent ? 'done' : save.steps.length || save.draft.begun ? 'open' : 'new');
