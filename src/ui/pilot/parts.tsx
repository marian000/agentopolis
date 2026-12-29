import type { Save } from '../../game/pilot';
import { asksText, countedText, leadText, repliesOnly, ruthAsks, type Page, type Seen } from '../../levels/pilot';
import { COUNTS, type Pilot, type Step, type Work } from '../../sim/pilot';
import { Panel } from '../northline/parts';

/** What every page of the pilot gets: the save, what follows from it, what may be shown, and one way to act. */
export interface Desk {
  readonly save: Save;
  readonly pilot: Pilot;
  readonly work: Work;
  readonly seen: Seen;
  readonly act: (step: Step) => boolean;
}
export const repliesIn = ({ pilot }: Desk) => repliesOnly(pilot);
export const tenth = (hours: number) => Math.round(hours * 10) / 10;

export function Ruth({ desk: { seen, work }, page }: { desk: Desk; page: Page }) {
  return (
    <aside className="nl-ruth" aria-label="Ruth">
      <h2>Ruth, your senior colleague</h2>
      <p>{ruthAsks(seen, work, page)}</p>
    </aside>
  );
}

/** Everything that the player has found out so far. */
export function Known({ desk: { seen } }: { desk: Desk }) {
  const facts = [...COUNTS.map((what) => countedText(what, seen)), seen.asks === null ? null : asksText(seen.asks), seen.lead === null ? null : leadText(seen.lead)].filter((one) => one !== null);
  return (
    <Panel title="What you know">
      {facts.length ? <ul className="nl-findings">{facts.map((text) => <li key={text}>{text}</li>)}</ul> : <p className="nl-soft">Only what the report says. One case shows that something happens, and a count shows how often.</p>}
    </Panel>
  );
}
