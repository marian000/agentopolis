import { create } from 'zustand';
import { apply, clientOf, endOf, play, refusalOf, refusedBy, type Client, type Opening, type Refusal, type Step, type Work } from '../sim/brightwater';
import { northlineOf, play as study, type Step as StudyStep } from '../sim/northline';
import { briefOf, play as build, type Step as BuildStep } from '../sim/construction';
import type { Step as PilotStep } from '../sim/pilot';
import { NEAR, SURE, type Judged } from './northline';
import { pilotIn, workOf as pilotWork, type Save as Pilot } from './pilot';

/** The save of Brightwater. It keeps a copy of everything that was done at Northline, so a new Northline does not change it. */

export interface Draft {
  readonly begun: boolean;
  /** The refusal that Karen gets to see. */
  readonly show: string | null;
  readonly value: number | null;
  readonly sure: number | null;
}
export const noDraft: Draft = { begun: false, show: null, value: null, sure: null };
/** Hours a week. The first one means a loss. */
export const EXPECTED = [-10, 0, 10, 20, 30, 40] as const;
export const OPENINGS = ['call', 'paid', 'no'] as const satisfies readonly Opening[];

export interface Save {
  readonly run: number;
  readonly study: readonly StudyStep[];
  readonly build: readonly BuildStep[];
  /** The steps of the pilot. Empty: nobody has worked at Northline, and the beginning is an example. */
  readonly pilot: readonly PilotStep[];
  /** Chosen by hand only where no answer from Northline is known. */
  readonly opening: Opening;
  readonly steps: readonly Step[];
  readonly draft: Draft;
  /** Only the first ending of every beginning, because a second time is no guess. */
  readonly past: readonly { readonly run: number; readonly judged: readonly Judged[] }[];
}
export const newSave: Save = { run: 0, study: [], build: [], pilot: [], opening: 'call', steps: [], draft: noDraft, past: [] };
type Basis = Pick<Save, 'run' | 'study' | 'build' | 'pilot' | 'opening'>;

/** What the player answered to the notice of Brightwater, on the first day at Northline. */
export const answered = ({ run, study: days }: Pick<Save, 'run' | 'study'>): Opening | null => (days.length ? study(northlineOf(run), days).leads?.property ?? null : null);
export function clientIn(save: Basis): Client {
  const { run, study: days, build: steps, pilot: weeks } = save;
  const opening = answered(save) ?? save.opening;
  const before = { run, study: days, build: steps, steps: weeks };
  const own = weeks.length ? { pilot: pilotIn(before), work: pilotWork(before) } : {};
  if (!steps.length) return clientOf(run, { opening, ...own });
  const northline = northlineOf(run);
  const brief = briefOf(run, northline, study(northline, days));
  return clientOf(run, { opening, brief, site: build(brief, steps), ...own });
}
export const workOf = (save: Basis & Pick<Save, 'steps'>): Work => play(clientIn(save), save.steps);

export interface Compared { readonly value: number; readonly sure: number; readonly came: number; readonly close: boolean }
export function comparedOf(client: Client, work: Work): Compared | null {
  const end = endOf(client, work);
  if (!end || !work.guess) return null;
  const { value, sure } = work.guess;
  return { value, sure, came: end.net, close: value < 0 ? end.net < 0 : Math.abs(end.net - value) <= NEAR.hours };
}
/** A program that always answers has nothing to show. */
export function tellStep(client: Client, work: Work, { show, value, sure }: Draft): Step | null {
  const refused = refusedBy(client, work);
  const one = refused.includes(show ?? '') ? show : null;
  return value !== null && sure !== null && (one || !refused.length) ? { do: 'tell', show: one, guess: { value, sure } } : null;
}
/** Trying a rule out is not worth a line each. But whoever has linked the register has paid for it, so that step stays. */
export function withStep(steps: readonly Step[], step: Step): readonly Step[] {
  const last = steps.at(-1);
  const same = step.do === 'plan' && last?.do === 'plan' && (last.plan.rule.empty !== 'register' || step.plan.rule.empty === 'register');
  return [...(same ? steps.slice(0, -1) : steps), step];
}

/* The save */

export const saveKey = (visiting: boolean) => (visiting ? 'agentopolis-visit-brightwater' : 'agentopolis-brightwater');
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const oneOf = <T extends string | number>(value: unknown, all: readonly T[]) => all.find((one) => one === value) ?? null;
function draftFrom(value: unknown): Draft {
  const saved = isObject(value) ? value : {};
  return { begun: saved.begun === true, show: typeof saved.show === 'string' ? saved.show : null, value: oneOf(saved.value, EXPECTED), sure: oneOf(saved.sure, SURE) };
}
/** Null when there is nothing to go on with. A step that is no longer possible is skipped by the rules. */
export function unpackSave(text: string | null): Save | null {
  try {
    const saved: unknown = JSON.parse(text ?? 'null');
    if (!isObject(saved) || !Number.isInteger(saved.run) || ![saved.study, saved.build, saved.pilot, saved.steps, saved.past].every(Array.isArray)) return null;
    const { run, study: days, build: steps, pilot, steps: mine, past } = saved as unknown as Save;
    if (!past.every((one) => isObject(one) && Array.isArray(one.judged))) return null;
    const save: Save = { run, study: days, build: steps, pilot, opening: oneOf(saved.opening, OPENINGS) ?? 'call', steps: mine, draft: draftFrom(saved.draft), past };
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
export const useBrightwater = create<Save>(open);
function put(change: Partial<Save>) {
  useBrightwater.setState(change);
  const { run, study: days, build: steps, pilot, opening, steps: mine, draft, past } = useBrightwater.getState();
  try {
    browser()?.setItem(saveKey(visiting), JSON.stringify({ run, study: days, build: steps, pilot, opening, steps: mine, draft, past }));
  } catch { /* The browser has no room. The work goes on without a save. */ }
}
export const choose = (change: Partial<Draft>) => put({ draft: { ...useBrightwater.getState().draft, ...change } });
/** Only before the work begins, and only where Northline does not say it. */
export function chooseOpening(opening: Opening) {
  const save = useBrightwater.getState();
  if (!save.steps.length && !save.draft.begun && !answered(save)) put({ opening });
}

/** Does a step and saves it at once. Gives the reason when it is not possible. */
export function doStep(step: Step): Refusal | null {
  const save = useBrightwater.getState();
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
export const another = (same: boolean) => put(same ? { steps: [], draft: noDraft } : { run: useBrightwater.getState().run + 1, study: [], build: [], pilot: [], steps: [], draft: noDraft });

/* Between the pilot and Brightwater */

type Before = Pick<Pilot, 'run' | 'study' | 'build' | 'steps'>;
/** Whether this client already follows this pilot. */
export const follows = (save: Basis, before: Before) =>
  save.run === before.run && JSON.stringify([save.study, save.build, save.pilot]) === JSON.stringify([before.study, before.build, before.steps]);
/** Starts at Brightwater after a finished pilot. One that already follows it goes on. */
export function takeOver(before: Before) {
  if (pilotWork(before).phase === 'end' && !follows(useBrightwater.getState(), before)) put({ run: before.run, study: before.study, build: before.build, pilot: before.steps, steps: [], draft: noDraft });
}
export const stateOf = (save: Save) => (workOf(save).phase === 'end' ? 'done' : save.steps.length || save.draft.begun ? 'open' : 'new');
