import type { Draft } from '../../game/bluebird';
import { clock, nameOf, type Page, type Seen } from '../../levels/bluebird';
import type { Firm, Step, Trouble, Work } from '../../sim/bluebird';

/** What every page of Bluebird gets: the save, what follows from it, what may be shown, and the ways to act. */
export interface Desk {
  readonly firm: Firm;
  readonly work: Work;
  readonly seen: Seen;
  readonly draft: Draft;
  readonly act: (step: Step) => boolean;
  readonly go: (page: Page) => void;
  /** The traveler that the player looks at, and what goes wrong in the rehearsal. */
  readonly id: number;
  readonly show: (id: number) => void;
  readonly trouble: Trouble;
  readonly wrong: (trouble: Trouble) => void;
}

/** All six stay in sight while a promise changes, also on a phone: what holds for one holds for everybody. */
export function Travelers({ desk: { seen, id, show } }: { desk: Desk }) {
  const longest = Math.max(1, ...seen.trips.map(({ moves }) => moves.at(-1)?.to ?? 0));
  return (
    <section className="nl-panel bb-all" aria-label="The six travelers">
      {seen.trips.map(({ moves, close }, who) => (
        <button key={who} type="button" aria-pressed={who === id} onClick={() => show(who)}>
          <b>{nameOf(who)}</b>
          <span>{close === 'never' ? 'No way' : `until ${clock(moves.at(-1)!.to)}`}</span>
          <i aria-hidden="true">{moves.map(({ act, from, to, refused }) => <u key={from} className={refused ? 'bb-no' : act === 'wait' ? 'bb-wait' : ''} style={{ width: `${(100 * (to - from)) / longest}%` }} />)}</i>
        </button>
      ))}
    </section>
  );
}
