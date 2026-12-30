import { useState } from 'react';
import type { Save } from '../../game/brightwater';
import { countedText, graveText, luisText, registerText, ruthAsks, type Page, type Seen } from '../../levels/brightwater';
import { hoursLeft, type Client, type Plan, type Step, type Work } from '../../sim/brightwater';
import { Panel } from '../northline/parts';

/** What every page of Brightwater gets: the save, what follows from it, what may be shown, and one way to act. */
export interface Desk {
  readonly save: Save;
  readonly client: Client;
  readonly work: Work;
  readonly seen: Seen;
  readonly act: (step: Step) => boolean;
}
export const tenth = (hours: number) => Math.round(hours * 10) / 10;

/** She answers with a question, and only when she is asked. */
export function Ruth({ desk: { seen, work }, page }: { desk: Desk; page: Page }) {
  const [called, setCalled] = useState(false);
  if (!called) return <section className="nl-panel" aria-label="Ruth"><button type="button" className="nl-button" onClick={() => setCalled(true)}>Ask Ruth, your senior colleague</button></section>;
  return (
    <aside className="nl-ruth" aria-label="Ruth">
      <h2>Ruth, your senior colleague</h2>
      <p>{ruthAsks(seen, work, page)}</p>
    </aside>
  );
}

/** Everything that the player has found out so far, apart from single messages. */
export function Known({ desk: { seen } }: { desk: Desk }) {
  const facts = [
    ...seen.counts.flatMap(({ what, count }) => (count === null ? [] : [countedText(what, count)])),
    ...(seen.register ? [registerText(seen.register.late)] : []),
    ...(seen.luis ? [luisText(seen.luis.minutes), graveText(seen.luis.grave)] : []),
  ];
  return (
    <Panel title="What you know">
      {facts.length ? <ul className="nl-findings">{facts.map((text) => <li key={text}>{text}</li>)}</ul> : <p className="nl-soft">Only single messages. One message shows that something happens, and a count shows how often.</p>}
    </Panel>
  );
}

/** A note under a choice: what it means, and the hours that it takes or gives back. */
export function noteOf({ client, work }: Desk, plan: Plan, note: string): string {
  const cost = hoursLeft(client, work) - hoursLeft(client, { ...work, plan, linked: work.linked || plan.rule.empty === 'register' });
  const hours = cost > 0 ? `${cost} h` : cost < 0 ? `${-cost} h back` : '';
  return [note, hours].filter(Boolean).join(' ');
}
