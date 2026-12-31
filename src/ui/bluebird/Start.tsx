import { choose } from '../../game/bluebird';
import { bluebirdTerms, contractText, TRIPS } from '../../levels/bluebird';
import { COUNT, HOURS, LOOK, RAY } from '../../sim/bluebird';
import { Panel, Terms } from '../northline/parts';
import type { Desk } from './parts';

/** An agent whose log says Completed, and a traveler at a hotel desk. */
export function StartPage({ desk: { seen } }: { desk: Desk }) {
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <section className="nl-result" aria-label="What they say">
          <p><b>Paula</b>, <span>head of operations</span></p>
          <p className="rw-asks">“Last night a traveler called me from the airport. The agent had written Completed next to every step. Then the hotel said no, and nobody was there to notice.”</p>
          <p><b>Ray</b>, <span>night shift</span></p>
          <p>“I am the one who picks them up. Ask me what Completed means.”</p>
        </section>
        <section className="nl-panel" aria-label="Words"><Terms terms={bluebirdTerms} /></section>
      </div>
      <div className="nl-stack">
        <Panel title="What must hold when it stops halfway?" big>
          <p>Bluebird books trips for companies. When a flight does not suit any more, an agent moves the traveler: another seat, another room, a message. It books, cancels and writes by itself.</p>
          <div className="nl-two">
            <section className="nl-zone" aria-label="The old plan"><h3>The old plan</h3><p>Tonight to Boston, and a room there.</p></section>
            <section className="nl-zone" aria-label="The new plan"><h3>The new plan</h3><p>In the morning from another airport, and tonight a room at that airport.</p></section>
          </div>
          <p>It can stop at any minute. A booking is refused, or the program goes down.</p>
          <p><b>{contractText[seen.contract]}</b></p>
          <ul className="nl-week">
            <li><b>{TRIPS}</b> <span>travelers a month, of these {COUNT} kinds</span></li>
            <li><b>{HOURS} h</b> <span>until Paula needs an answer</span></li>
            <li><b>{RAY.most}</b> <span>of the six Ray can move by hand</span></li>
          </ul>
        </Panel>
        <Panel title="What you do">
          <p>You write down what must hold at every minute, once for all six. The agent looks for its own way through that. You never tell it the steps.</p>
          <p>Then you stop it at a minute that you choose, and say first what becomes of the traveler. At the end you decide who goes to Ray, and say what the month will bring.</p>
          <p>Looking up one thing takes {LOOK} hour. Changing a promise and stopping the agent are free, because here nothing is really booked.</p>
          <button type="button" className="nl-go" onClick={() => { choose({ begun: true }); window.scrollTo(0, 0); }}>See what the agent plans</button>
        </Panel>
      </div>
    </div>
  );
}
