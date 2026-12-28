import {
  clinicOf, copiesOf, pilesOf, play, seasonOf, START, startVisit, trace, unseen, written,
  type Animal, type Fact, type MessageKind, type Passed, type Pile, type Place, type Plan, type Promise, type Sentence, type Visit,
} from '../sim/doors';
import type { DoorsWork } from './store';

/** What follows from the saved steps of “Behind closed doors”. */

export const visitOf = ({ run, steps }: Pick<DoorsWork, 'run' | 'steps'>): Visit => play(run, steps);

/** A sentence keeps its name wherever it goes, also when only a part of it goes on. */
export const nameOf = ({ source, line }: Sentence): string => `${source} ${line}`;

/** How a sentence arrives somewhere: word for word, as a form, or not at all. */
export type Arrives = 'whole' | 'form' | null;
const arrival = (list: readonly Passed[] | undefined, name: string): Arrives => {
  const found = list?.find((one) => nameOf(one) === name);
  return found ? (found.form ? 'form' : 'whole') : null;
};
export interface Way { readonly from: Sentence['source']; readonly file: Arrives; readonly claim: Arrives; readonly reply: Arrives }
/** Where one sentence of a message goes with these doors. */
export function wayOf(plan: Plan, animal: Animal, name: string): Way {
  const { file, claim, reply } = trace(plan, animal);
  return { from: name.split(' ')[0] as Sentence['source'], file: arrival(file, name), claim: arrival(claim, name), reply: arrival(reply, name) };
}

/** How far each promise has been looked at with these doors. Of `all` kinds that somebody could receive, `left` were not followed. */
export const progressOf = (visit: Visit, plan: Plan, promise: Promise) => ({ all: unseen(startVisit(visit.run), plan, promise).length, left: unseen(visit, plan, promise).length });

/** `new`: never opened. `again`: opened, but with other doors. */
export type PileState = 'new' | 'again' | 'seen';
export function stateOf(visit: Visit, plan: Plan, kind: MessageKind): PileState {
  if (!visit.looks.some((look) => look.kind === kind)) return 'new';
  return (['home', 'health', 'order'] as const).some((promise) => unseen(visit, plan, promise).includes(kind)) ? 'again' : 'seen';
}

/** The sentence that somebody wants to have deleted at the end: the one about the key, or what happened to an animal. */
export interface Wanted { readonly kind: MessageKind; readonly sentence: Sentence; readonly places: readonly Place[] }
export function wantedOf(run: number, signed: Plan | 'refused'): Wanted {
  const clinic = clinicOf(seasonOf(run));
  const piles = pilesOf(clinic);
  const find = (kinds: readonly MessageKind[]): Pile | undefined => piles.find(({ kind }) => kinds.includes(kind));
  const away = find(['trip', 'stay']);
  const { kind, animal } = away ?? find(['accident'])!;
  const fact: Fact = away ? 'key' : 'cause';
  // Without a program, Hannah still files everything by hand.
  const plan: Plan = signed === 'refused' ? { ...START, jobs: [] } : signed;
  return { kind, sentence: written(animal).find(({ facts }) => facts.includes(fact))!, places: copiesOf(plan, clinic, animal, fact) };
}

/** What the player is trying, in the words of the hints. A door of a job that is not taken is no idea. */
export function doorsIdeas({ jobs, mail, letter, claim, reply }: Plan): readonly string[] {
  const has = (job: Plan['jobs'][number]) => jobs.includes(job);
  return [
    ...(has('mail') && mail === 'animal' ? ['sort'] : []),
    ...(has('claims') && claim === 'result' ? ['thin'] : []),
    ...(has('mail') && reply === 'every' ? ['every'] : []),
    ...(jobs.length === 3 && mail !== 'all' && letter !== 'all' && claim !== 'all' && reply !== 'every' ? ['walls'] : []),
  ];
}
