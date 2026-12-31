import type { ReactNode } from 'react';
import type { Draft } from '../../game/harbor';
import { elsewhereText, factInfo, foundText, lettersText, type Page } from '../../levels/harbor';
import { FACTS, hoursLeft, WORTH, type Firm, type Seen, type Step, type visible, type Work } from '../../sim/harbor';
import { Panel } from '../northline/parts';

/** What every page of Harbor gets: the save, what follows from it, what may be shown, and the ways to act. */
export interface Desk {
  /** The truth is in here too. Only the ending may read it. */
  readonly firm: Firm;
  readonly work: Work;
  readonly seen: Seen;
  readonly shown: ReturnType<typeof visible>['shown'];
  readonly draft: Draft;
  readonly act: (step: Step) => boolean;
  readonly go: (page: Page) => void;
}

export function Facts({ desk: { work, seen, act }, children }: { desk: Desk; children?: ReactNode }) {
  const left = hoursLeft(work);
  return (
    <Panel title="Ask before you believe">
      <ul className="bb-facts">
        {FACTS.map((fact) => (
          <li key={fact}>
            <b>{factInfo[fact].who}</b>
            <span>{factInfo[fact].asks}</span>
            {seen.asked[fact] ? (
              <div className="hb-told">
                <p>{foundText(fact, seen)}</p>
                {seen.asked[fact] === 'yes' && <small>{elsewhereText(fact)}</small>}
                {fact === 'drafts' && <p>{lettersText(seen.letters!)}</p>}
              </div>
            ) : <button type="button" className="nl-button" disabled={left < 1} onClick={() => act({ kind: 'ask', fact })}>Ask, 1 hour</button>}
          </li>
        ))}
      </ul>
      {children}
      {left < 1 && <p className="nl-soft">Your hours are used up.</p>}
    </Panel>
  );
}

const LOW = -2, HIGH = 4;
export const placeOf = (value: number) => (100 * (Math.min(HIGH, Math.max(LOW, value)) - LOW)) / (HIGH - LOW);
/** Minutes saved, from two too many to four, with the price of the licence. */
export function Axis({ tall, label, children }: { tall?: boolean; label: string; children: ReactNode }) {
  return (
    <div className="hb-scale" role="img" aria-label={label}>
      <div className={`hb-axis ${tall ? 'hb-tall' : ''}`}>{children}<i className="hb-worth" style={{ left: `${placeOf(WORTH)}%` }} /></div>
      <p aria-hidden="true"><span>−2</span><span style={{ left: `${placeOf(0)}%` }}>0</span><span>+4 min</span></p>
    </div>
  );
}
export const Band = ({ from, to, wide }: { from: number; to: number; wide?: boolean }) => <i className={wide ? 'hb-wide' : 'hb-band'} style={{ left: `${placeOf(from)}%`, width: `${placeOf(to) - placeOf(from)}%` }} />;
