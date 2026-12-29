import { create } from 'zustand';
import {
  APPROVALS, apply, briefOf, CLASHES, CUTS, DEPOTS, endOf, firstOrder, messageOf, messagesFor, play, PROOFS, refusalOf, RETRIES, SCOPES, startSite,
  type Brief, type Cut, type Order, type Proof, type Refusal, type Scope, type Site, type Step,
} from '../sim/construction';
import { northlineOf, play as study, type Step as StudyStep } from '../sim/northline';
import { NEAR, SURE, workOf, type Judged, type Save as Northline } from './northline';

/** The save of the construction. It keeps a copy of the ten days that it follows, so a new Northline does not change it. */

export interface Draft {
  readonly cut: Cut | null;
  readonly order: Order;
  readonly scope: Scope | null;
  readonly show: readonly Proof[];
  readonly value: number | null;
  readonly sure: number | null;
}
export const noDraft: Draft = { cut: null, order: firstOrder, scope: null, show: [], value: null, sure: null };
/** Hours a week. The first one means nothing saved, or worse. */
export const EXPECTED = [0, 10, 20, 30, 40] as const;

export interface Save {
  readonly run: number;
  /** The steps of the ten days. Empty: somebody else’s plan, as an example. */
  readonly study: readonly StudyStep[];
  readonly steps: readonly Step[];
  readonly draft: Draft;
  /** Only the first ending of every beginning, because a second time is no guess. */
  readonly past: readonly { readonly run: number; readonly judged: readonly Judged[] }[];
}
export const newSave: Save = { run: 0, study: [], steps: [], draft: noDraft, past: [] };

export const briefIn = ({ run, study: days }: Pick<Save, 'run' | 'study'>): Brief => briefOf(run, northlineOf(run), study(northlineOf(run), days));
export const siteOf = (save: Pick<Save, 'run' | 'study' | 'steps'>): Site => play(briefIn(save), save.steps);

export interface Compared { readonly value: number; readonly sure: number; readonly came: number; readonly close: boolean }
export function comparedOf(brief: Brief, site: Site): Compared | null {
  const end = endOf(brief, site);
  if (!end || !site.guess) return null;
  const { value, sure } = site.guess;
  return { value, sure, came: end.net, close: value === 0 ? end.net <= NEAR.hours : Math.abs(end.net - value) <= NEAR.hours };
}
export const tellStep = ({ scope, show, value, sure }: Draft): Step | null => (scope && show.length === 2 && value !== null && sure !== null ? { do: 'tell', scope, show, guess: { value, sure } } : null);

/* The save */

export const saveKey = (visiting: boolean) => (visiting ? 'agentopolis-visit-construction' : 'agentopolis-construction');
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const oneOf = <T extends string | number>(value: unknown, all: readonly T[]) => all.find((one) => one === value) ?? null;
const listOf = <T extends string>(value: unknown, all: readonly T[]) => (Array.isArray(value) ? all.filter((one) => value.includes(one)) : []);
function orderFrom(value: unknown): Order {
  const saved = isObject(value) ? value : {};
  return {
    examples: Array.isArray(saved.examples) ? [...new Set(saved.examples)].filter((id): id is string => typeof id === 'string' && !!messageOf(id)) : [], books: saved.books === true,
    reply: oneOf(saved.reply, RETRIES) ?? 'again', booking: oneOf(saved.booking, RETRIES) ?? 'again', clash: oneOf(saved.clash, CLASHES) ?? 'over', depot: oneOf(saved.depot, DEPOTS) ?? 'trust', approval: oneOf(saved.approval, APPROVALS) ?? 'none',
  };
}
function draftFrom(value: unknown): Draft {
  const saved = isObject(value) ? value : {};
  return { cut: oneOf(saved.cut, CUTS), order: orderFrom(saved.order), scope: oneOf(saved.scope, SCOPES), show: listOf(saved.show, PROOFS).slice(0, 2), value: oneOf(saved.value, EXPECTED), sure: oneOf(saved.sure, SURE) };
}
/** Null when there is nothing to go on with. A step that is no longer possible is skipped by the rules. */
export function unpackSave(text: string | null): Save | null {
  try {
    const saved: unknown = JSON.parse(text ?? 'null');
    if (!isObject(saved) || !Number.isInteger(saved.run) || !Array.isArray(saved.study) || !Array.isArray(saved.steps) || !Array.isArray(saved.past)) return null;
    if (!saved.past.every((one) => isObject(one) && Array.isArray(one.judged))) return null;
    const save: Save = { run: saved.run as number, study: saved.study as StudyStep[], steps: saved.steps as Step[], draft: draftFrom(saved.draft), past: saved.past as Save['past'] };
    comparedOf(briefIn(save), siteOf(save));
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
export const useConstruction = create<Save>(open);
function put(change: Partial<Save>) {
  useConstruction.setState(change);
  const { run, study: days, steps, draft, past } = useConstruction.getState();
  try {
    browser()?.setItem(saveKey(visiting), JSON.stringify({ run, study: days, steps, draft, past }));
  } catch { /* The browser has no room. The work goes on without a save. */ }
}
export const choose = (change: Partial<Draft>) => put({ draft: { ...useConstruction.getState().draft, ...change } });
export const order = (change: Partial<Order>) => { const { draft } = useConstruction.getState(); put({ draft: { ...draft, order: { ...draft.order, ...change } } }); };

/** Does a step and saves it at once. Gives the reason when it is not possible. */
export function doStep(step: Step): Refusal | null {
  const save = useConstruction.getState();
  const brief = briefIn(save);
  const site = siteOf(save);
  const refusal = refusalOf(brief, site, step);
  if (refusal) return refusal;
  const after = apply(brief, site, step);
  const compared = comparedOf(brief, after);
  // The first example is the message that everybody has already talked about.
  const certain = step.do === 'cut' ? messagesFor(step.cut).filter(({ id }) => startSite(brief).known.includes(id)) : [];
  const first = certain.find(({ kind }) => kind === 'change') ?? certain[0];
  put({
    steps: [...save.steps, step], draft: first ? { ...save.draft, order: { ...firstOrder, examples: [first.id] } } : save.draft,
    past: compared && !save.past.some(({ run }) => run === save.run) ? [...save.past, { run: save.run, judged: [{ sure: compared.sure, close: compared.close }] }] : save.past,
  });
  return null;
}
export const another = (same: boolean) => put(same ? { steps: [], draft: noDraft } : { run: useConstruction.getState().run + 1, study: [], steps: [], draft: noDraft });

/* Between the ten days and the construction */

/** Whether this construction already follows these ten days. */
export const follows = (save: Pick<Save, 'run' | 'study'>, days: Pick<Northline, 'run' | 'steps'>) => save.run === days.run && JSON.stringify(save.study) === JSON.stringify(days.steps);
/** Starts the construction of a recommendation. One that already follows it goes on. */
export function takeOver(days: Pick<Northline, 'run' | 'steps'>) {
  if (workOf(days).phase === 'end' && !follows(useConstruction.getState(), days)) put({ run: days.run, study: days.steps, steps: [], draft: noDraft });
}
export const stateOf = (save: Save) => (siteOf(save).phase === 'end' ? 'done' : save.steps.length || save.draft.cut ? 'open' : 'new');
