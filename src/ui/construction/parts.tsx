import type { Save } from '../../game/construction';
import { ruthAsks, type Seen } from '../../levels/construction';
import type { Brief, Site, Step } from '../../sim/construction';

/** What every page of the construction gets: the save, what follows from it, what may be shown, and one way to act. */
export interface Desk {
  readonly save: Save;
  readonly brief: Brief;
  readonly site: Site;
  readonly seen: Seen;
  readonly act: (step: Step) => boolean;
}

export function Ruth({ desk: { save, site, seen } }: { desk: Desk }) {
  return (
    <aside className="nl-ruth" aria-label="Ruth">
      <h2>Ruth, your senior colleague</h2>
      <p>{ruthAsks(seen, site, save.draft)}</p>
    </aside>
  );
}
/** Numbers of shipments and code stay as they are in every language. */
export const Numbers = ({ ids }: { ids: readonly string[] }) => <span lang="en">{ids.map((id) => `NL-${id}`).join(', ')}</span>;
