import { create } from 'zustand';
import { act, BASES, KEEPS, refusalOf, SCOPES, start, SURE, validOffer, visible, type Base, type Keep, type Offer, type Refusal, type Scope, type State, type Step } from '../sim/career';

/** The save of the career. It keeps the whole state, because there is no last month and a list of steps would only grow. */

/** Raise it when the same state would go on differently, or when its shape changes. */
export const RULES = 1;
/** An offer in work. It belongs to one firm. */
export interface Draft {
  readonly firm: number | null;
  readonly scope: Scope | null;
  readonly check: boolean;
  readonly piece: number | 'new' | null;
  readonly base: Exclude<Base, 'new'> | null;
  readonly keep: Keep | null;
  readonly sure: number | null;
}
export const noDraft: Draft = { firm: null, scope: null, check: false, piece: null, base: null, keep: null, sure: null };
export interface Save { readonly rules: number; readonly begun: boolean; readonly state: State; readonly draft: Draft }
export const newSave = (seed = 1): Save => ({ rules: RULES, begun: false, state: start(seed), draft: noDraft });

/** The offer that the draft stands for, or null while something is missing. */
export function offerOf(state: State, draft: Draft): Offer | null {
  const { scope, check, piece, base, keep } = draft;
  const firm = state.offers.find(({ id }) => id === draft.firm);
  if (!firm || !scope) return null;
  // Another way of working is no program, so there is nothing to look after.
  if (scope === 'flow') return { scope, check: false, base: null, piece: null, keep: 'leave' };
  if (!keep) return null;
  const offer: Offer | null = piece === 'new' ? { scope, check, base: 'new', piece: null, keep } : piece !== null && base ? { scope, check, base, piece, keep } : null;
  return offer && validOffer(state, firm, offer) ? offer : null;
}
export const takeStep = (state: State, draft: Draft): Step | null => {
  const offer = offerOf(state, draft);
  return offer && draft.sure !== null ? { do: 'take', firm: draft.firm!, offer, sure: draft.sure } : null;
};

/* The save */

export const saveKey = (visiting: boolean) => (visiting ? 'agentopolis-visit-career' : 'agentopolis-career');
const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const oneOf = <T,>(value: unknown, all: readonly T[]) => all.find((one) => one === value) ?? null;
function draftFrom(value: unknown): Draft {
  const saved = isObject(value) ? value : {};
  return {
    firm: Number.isInteger(saved.firm) ? (saved.firm as number) : null, scope: oneOf(saved.scope, SCOPES), check: saved.check === true,
    piece: saved.piece === 'new' || Number.isInteger(saved.piece) ? (saved.piece as number | 'new') : null,
    base: oneOf(saved.base, BASES.filter((one): one is Exclude<Base, 'new'> => one !== 'new')), keep: oneOf(saved.keep, KEEPS), sure: oneOf(saved.sure, SURE),
  };
}
/** Null when it was made with other rules or is damaged. */
export function unpackSave(text: string | null): Save | null {
  try {
    const saved: unknown = JSON.parse(text ?? 'null');
    if (!isObject(saved) || saved.rules !== RULES || !isObject(saved.state)) return null;
    const state = saved.state as unknown as State;
    const model = start(1);
    for (const key of Object.keys(model) as (keyof State)[]) if (Array.isArray(state[key]) !== Array.isArray(model[key]) || typeof state[key] !== typeof model[key]) return null;
    // It has to go on for a month without an error.
    const later = act(state, { do: 'next' });
    visible(state);
    return Number.isFinite(later.money) ? { rules: RULES, begun: saved.begun === true, state, draft: draftFrom(saved.draft) } : null;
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
    if (text !== null && !save) store?.setItem(`${saveKey(visiting)}-old`, text);
  } catch { /* No room for a copy. The game still starts. */ }
  return save ?? newSave();
}
export const useCareer = create<Save & { readonly unsaved: boolean }>(() => ({ ...open(), unsaved: false }));
function put(change: Partial<Save>) {
  useCareer.setState(change);
  const { rules, begun, state, draft } = useCareer.getState();
  let unsaved = true;
  try {
    const store = browser();
    store?.setItem(saveKey(visiting), JSON.stringify({ rules, begun, state, draft }));
    unsaved = !store;
  } catch { /* The browser has no room. The work goes on, and the screen says so. */ }
  useCareer.setState({ unsaved });
}
export const begin = () => put({ begun: true });
export const choose = (change: Partial<Draft>) => put({ draft: { ...useCareer.getState().draft, ...change } });
/** Does it, and saves at once. Returns why not. */
export function doStep(step: Step): Refusal | null {
  const { state, draft } = useCareer.getState();
  const refusal = refusalOf(state, step);
  if (!refusal) put({ state: act(state, step), draft: step.do === 'take' || step.do === 'next' ? noDraft : draft });
  return refusal;
}
/** Other firms come, and other changes. */
export const startOver = () => put({ ...newSave(useCareer.getState().state.seed + 1), begun: true });
export const stateOf = ({ begun }: Pick<Save, 'begun'>): 'new' | 'open' => (begun ? 'open' : 'new');
