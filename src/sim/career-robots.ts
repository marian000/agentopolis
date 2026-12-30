import { act, BASES, FACTS, FIRST, HOURS, hoursLeft, hoursOf, KEEPS, LOOK, MEND, mendable, needOf, promised, restOf, readsOf, refusalOf, savesOf, SCOPES, sharing, soon, SPARE, start, SUPPORT, waysAt, type Base, type Fact, type Facts, type Firm, type Keep, type Offer, type Scope, type State } from './career';

/** Players made of habits, only for tests and balance. They know what the screen shows, and nothing else. */
export interface Habit {
  /** Facts to look at, in this order. `wise` stops when the rest cannot change the choice. */
  readonly look: readonly Fact[] | 'wise';
  readonly scopes?: readonly Scope[];
  readonly bases?: readonly Base[];
  readonly keeps?: readonly Keep[];
  /** Always or never with a check of the register. */
  readonly check?: boolean;
  /** Does nothing about announced changes. */
  readonly deaf?: boolean;
  /** Takes nobody after this month. */
  readonly until?: number;
  /** What a month of a lasting system is worth, beyond the first pay. */
  readonly worth?: number;
  /** How much dearer an hour gets when every hour is promised. */
  readonly press?: number;
}
const ODDS: Readonly<Record<Fact, number>> = { waits: 0.35, behind: 0.45, odd: 0.5, final: 0.5, keeper: 0.5 };
const yesNo = [false, true] as const;
const everyFacts: readonly Facts[] = yesNo.flatMap((waits) => yesNo.flatMap((behind) => yesNo.flatMap((odd) => yesNo.flatMap((final) => yesNo.map((keeper) => ({ waits, behind, odd, final, keeper }))))));
const weight = (facts: Facts) => FACTS.reduce((all, one) => all * (facts[one] ? ODDS[one] : 1 - ODDS[one]), 1);

const weights = new Map(everyFacts.map((one) => [one, weight(one)]));

/** Everything that could be offered to this firm. */
export function offersFor(state: State, firm: Firm, habit: Habit): Offer[] {
  // Of two pieces that read the same, the one that fewer firms share is as good.
  const mine = state.pieces.filter(({ kind }) => kind === firm.kind).sort((a, b) => sharing(state, a.id).length - sharing(state, b.id).length)
    .filter((one, i, all) => all.findIndex(({ ways }) => [...ways].sort().join() === [...one.ways].sort().join()) === i);
  const all: Offer[] = [];
  const keeps = habit.keeps ?? KEEPS;
  for (const scope of habit.scopes ?? SCOPES) {
    if (scope === 'flow') { for (const keep of keeps) if (keep !== 'support') all.push({ scope, check: false, base: null, piece: null, keep }); continue; }
    let bases = (habit.bases ?? BASES).filter((base) => base === 'new' || mine.length);
    if (!bases.length) bases = ['new'];
    for (const base of bases) for (const piece of base === 'new' ? [null] : mine.map(({ id }) => id)) for (const check of habit.check === undefined ? yesNo : [habit.check]) for (const keep of keeps) all.push({ scope, check, base, piece, keep });
  }
  return all;
}
/** What an offer is worth to the player, by what is known. */
export function worthOf(state: State, firm: Firm, offer: Offer, facts: readonly Facts[], habit: Habit): number {
  const way = state.known.includes(firm.software) ? waysAt(state.seed, state.month)[firm.software] : null;
  const old = state.pieces.find(({ id }) => id === offer.piece);
  const fits = offer.base !== 'as' ? 1 : way === null ? old!.ways.length / 4 : old!.ways.includes(way) ? 1 : 0;
  // Another firm on a piece that is looked after anyway costs little. A new piece costs hours every month.
  const joins = offer.base !== 'new' && offer.base !== 'copy' && offer.piece !== null && sharing(state, offer.piece).length > 0;
  const monthly = SUPPORT.hours + (joins ? 0 : SUPPORT.piece) + (offer.base === 'both' && (way === null || !old!.ways.includes(way)) ? SUPPORT.way : 0);
  // The more is promised already, the dearer is every hour.
  const price = SPARE + (habit.press ?? 60) * promised(state) / HOURS;
  let [sum, all] = [0, 0];
  const month = habit.worth ?? 120;
  for (const one of facts) {
    const w = (weights.get(one) ?? weight(one));
    all += w;
    for (const reads of yesNo) {
      const share = reads ? fits : 1 - fits;
      if (!share) continue;
      const saved = savesOf(firm, offer, reads, one.keeper, one);
      const minds = offer.keep === 'teach' && one.keeper;
      const later = saved < firm.loses * 0.5 ? -3000
        : offer.scope === 'flow' ? 24 * month
        : offer.keep === 'support' ? 18 * (SUPPORT.fee - monthly * price - 60 + month)
        : minds ? 18 * month : 9 * month - 0.7 * MEND * SPARE * 1.2;
      sum += w * share * (restOf(firm, saved) + later);
    }
  }
  // Changing a piece hurts those who share it and write in another way.
  const hurt = offer.base === 'change' && way !== null ? sharing(state, offer.piece!).filter((job) => waysAt(state.seed, state.month)[job.firm.software] !== way).length : offer.base === 'change' ? sharing(state, offer.piece!).length * 0.75 : 0;
  return firm.loses * FIRST + sum / all - hoursOf(state, offer) * price - hurt * 5000;
}
const left = (state: State, firm: Firm) => everyFacts.filter((facts) => (state.looked[firm.id] ?? []).every((one) => facts[one] === firm.facts[one]));
export function best(state: State, firm: Firm, habit: Habit, facts = left(state, firm)): { offer: Offer | null; worth: number } {
  let [offer, worth]: [Offer | null, number] = [null, 0];
  for (const one of offersFor(state, firm, habit)) {
    if (needOf(state, { do: 'take', firm: firm.id, offer: one, sure: 50 }) > hoursLeft(state)) continue;
    const value = worthOf(state, firm, one, facts, habit);
    if (value > worth) [offer, worth] = [one, value];
  }
  return { offer, worth };
}
function investigate(state: State, firm: Firm, habit: Habit): State {
  if (habit.look !== 'wise') { for (const fact of habit.look) state = act(state, { do: 'look', firm: firm.id, fact }); return state; }
  for (;;) {
    const facts = left(state, firm);
    const now = best(state, firm, habit, facts).worth;
    let [pick, gain]: [Fact | null, number] = [null, LOOK * SPARE * 1.5];
    for (const fact of FACTS) {
      if (state.looked[firm.id]?.includes(fact)) continue;
      const after = yesNo.reduce((sum, value) => sum + (value ? ODDS[fact] : 1 - ODDS[fact]) * best(state, firm, habit, facts.filter((one) => one[fact] === value)).worth, 0) - now;
      if (after > gain) [pick, gain] = [fact, after];
    }
    if (!pick || refusalOf(state, { do: 'look', firm: firm.id, fact: pick })) return state;
    state = act(state, { do: 'look', firm: firm.id, fact: pick });
  }
}
export function month(state: State, habit: Habit): State {
  if (!habit.deaf) {
    for (const { id, ways } of state.pieces) for (const way of ways) state = act(state, { do: 'drop', piece: id, way });
    const change = soon(state);
    if (change) {
      const way = waysAt(state.seed, state.month + 1)[change.software];
      for (const { id } of state.pieces) if (sharing(state, id).some((job) => job.firm.software === change.software && !readsOf(state, job).includes(way))) state = act(state, { do: 'adapt', piece: id });
    }
    for (const job of state.jobs) if (mendable(job) && hoursLeft(state) > 40) state = act(state, { do: 'mend', firm: job.firm.id });
  }
  if (state.month >= (habit.until ?? Infinity)) return act(state, { do: 'next' });
  for (const firm of [...state.offers].sort((a, b) => b.loses - a.loses)) {
    if (hoursLeft(state) < 40) break;
    state = investigate(state, firm, habit);
    if (state.pieces.some(({ kind }) => kind === firm.kind) && !state.known.includes(firm.software) && habit.look === 'wise') state = act(state, { do: 'try', firm: firm.id });
    const { offer } = best(state, firm, habit);
    if (offer) state = act(state, { do: 'take', firm: firm.id, offer, sure: 50 });
  }
  return act(state, { do: 'next' });
}
export function live(seed: number, months: number, habit: Habit): State {
  let state = start(seed);
  for (let i = 0; i < months; i++) state = month(state, habit);
  return state;
}
