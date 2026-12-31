import { rightIn, versionInfo, type Page, type Seen, type SeenCase, type Words } from '../../levels/westbridge';
import type { Draft } from '../../game/westbridge';
import { COUNT, VERSIONS, type Client, type Side, type Step, type Version, type Work } from '../../sim/westbridge';

/** What every page of Westbridge gets: the save, what follows from it, what may be shown, and the ways to act. */
export interface Desk {
  readonly client: Client;
  readonly work: Work;
  readonly seen: Seen;
  readonly draft: Draft;
  readonly act: (step: Step) => boolean;
  readonly go: (page: Page) => void;
  /** The version, the case and the words that the player looks at. */
  readonly version: Version;
  readonly read: (version: Version) => void;
  readonly one: SeenCase;
  readonly show: (id: number) => void;
  readonly words: Pressed | null;
  readonly press: (words: Pressed | null) => void;
}
export interface Pressed { readonly words: Words; readonly side: Side }

/** The three scores. They stay in sight while a rule changes, also on a phone. The best one is marked, and the order does not jump. */
export function Ranking({ desk: { seen, work, version, read } }: { desk: Desk }) {
  const own = Object.keys(work.standard).length > 0;
  const now = VERSIONS.map((one) => rightIn(seen.now[one]));
  const top = Math.max(...now);
  return (
    <section className="nl-panel wb-rank" aria-label="The three versions">
      <h2 className="nl-mid">{own ? 'Right, by your rules' : 'Right, compared with the old replies'}</h2>
      <div>
        {VERSIONS.map((one, i) => {
          const before = rightIn(seen.before[one]);
          return (
            <button key={one} type="button" aria-pressed={one === version} onClick={() => read(one)}>
              <b>Version {one}</b>
              <strong>{now[i]}<small> of {COUNT}</small></strong>
              <span>{versionInfo[one]}</span>
              <i aria-hidden="true"><u className={now[i] === top ? 'wb-top' : ''} style={{ width: `${(100 * now[i]!) / COUNT}%` }} /></i>
              <em>{now[i] === top && <b>First</b>} {own && now[i] !== before && <span>Before: {before}</span>}</em>
            </button>
          );
        })}
      </div>
    </section>
  );
}
