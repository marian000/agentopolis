import type { ReactNode } from 'react';
import { choose, HOURS, SURE, type Draft, type Save } from '../../game/northline';
import { metricNames, ruthAsks, scopeNames, unclearNames, type Seen } from '../../levels/northline';
import type { Plan, Promised, Step, Work } from '../../sim/northline';

/** What every page of Northline gets: the save, what follows from it, what may be shown, and one way to act. */
export interface Desk {
  readonly save: Save;
  readonly work: Work;
  readonly seen: Seen;
  readonly act: (step: Step) => boolean;
  /** Opens a request on the first page. */
  readonly open: (id: string) => void;
}

export function Panel({ title, big, className, children }: { title: string; big?: boolean; className?: string; children: ReactNode }) {
  return (
    <section className={`nl-panel ${className ?? ''}`} aria-label={title}>
      <h2 className={big ? 'nl-big' : 'nl-mid'}>{title}</h2>
      {children}
    </section>
  );
}

export interface Option<T> { readonly id: T; readonly name: string; readonly note?: string }
/** A group of buttons of which some are chosen. */
export function Picks<T extends string | number>({ label, options, is, pick, wide, small }: { label: string; options: readonly Option<T>[]; is: (id: T) => boolean; pick: (id: T) => void; wide?: boolean; small?: boolean }) {
  return (
    <div role="group" aria-label={label} className={`nl-row ${wide ? 'nl-wide' : ''} ${small ? 'nl-small' : ''}`}>
      {options.map(({ id, name, note }) => (
        <button key={id} type="button" className="nl-button" aria-pressed={is(id)} onClick={() => pick(id)}>
          <span>{name}</span>
          {note && <small>{note}</small>}
        </button>
      ))}
    </div>
  );
}
export const optionsOf = <T extends string>(names: Readonly<Record<T, string>>) => (Object.entries(names) as [T, string][]).map(([id, name]) => ({ id, name }));

export function Ruth({ work, seen, metric, plan }: { work: Work; seen: Seen; metric: Promised['metric'] | null; plan: Plan | null }) {
  return (
    <aside className="nl-ruth" aria-label="Ruth">
      <h2>Ruth, your senior colleague</h2>
      <p>{ruthAsks(work, seen, { metric, plan })}</p>
    </aside>
  );
}

export function PromiseForm({ draft }: { draft: Draft }) {
  const { metric, scope, unclear } = draft;
  return (
    <>
      <p className="nl-quote">
        “In ten days we show you how to improve <b>{metric ? metricNames[metric] : '…'}</b>, for <b>{scope ? scopeNames[scope] : '…'}</b>. Unclear cases <b>{unclear ? unclearNames[unclear] : '…'}</b>.”
      </p>
      <h3>What gets better</h3>
      <Picks label="What gets better" options={optionsOf(metricNames)} is={(id) => id === metric} pick={(id) => choose({ metric: id })} />
      <h3>For which emails</h3>
      <Picks label="For which emails" options={optionsOf(scopeNames)} is={(id) => id === scope} pick={(id) => choose({ scope: id })} />
      <h3>Unclear cases</h3>
      <Picks label="Unclear cases" options={optionsOf(unclearNames)} is={(id) => id === unclear} pick={(id) => choose({ unclear: id })} />
    </>
  );
}

/** What the player expects, before it can be known. */
export function Expect({ draft, values, unit, label }: { draft: Draft; values: readonly number[] | null; unit: 'h' | '%'; label: string }) {
  return (
    <div className="nl-expect">
      {values && (
        <div>
          <h3>{label}</h3>
          <Picks label={label} options={values.map((id) => ({ id, name: unit === 'h' ? `${id} h` : `${id}%` }))} is={(id) => id === draft.value} pick={(id) => choose({ value: id })} />
        </div>
      )}
      <div>
        <h3>How sure are you?</h3>
        <Picks label="How sure are you?" options={SURE.map((id) => ({ id, name: `${id}%` }))} is={(id) => id === draft.sure} pick={(id) => choose({ sure: id })} />
      </div>
    </div>
  );
}
export const HOURS_LABEL = 'Staff time saved each week';
export { HOURS };

export function Terms({ terms }: { terms: readonly (readonly [string, string])[] }) {
  return (
    <details className="nl-terms">
      <summary>Words used here</summary>
      <dl>
        {terms.map(([word, text]) => (
          <div key={word}>
            <dt>{word}</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
