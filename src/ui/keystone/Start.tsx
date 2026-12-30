import { choose } from '../../game/keystone';
import { hoursOf, keystoneTerms, type Seen } from '../../levels/keystone';
import { HOURS } from '../../sim/keystone';
import { Panel, Terms } from '../northline/parts';

/** What Marcia wants, what Curtis wants, and what the agent does today. */
export function StartPage({ seen, begin }: { seen: Seen; begin: () => void }) {
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <section className="nl-result" aria-label="What they ask for">
          <p><b>Marcia</b>, <span>head of finance</span></p>
          <p className="rw-asks">“Every check is green, and Joyce still opens the paper folder for every single bill. Let the agent pay.”</p>
          <p><b>Curtis</b>, <span>head of security</span></p>
          <p className="rw-asks">“I sign nothing that I cannot follow to its beginning.”</p>
        </section>
        <section className="nl-panel" aria-label="Words"><Terms terms={keystoneTerms} /></section>
      </div>
      <div className="nl-stack">
        <Panel title="An agent that wants to pay" big>
          <p>Keystone sells building materials. An agent reads the mail of the suppliers, matches bills with orders, looks after the supplier records, and calls a supplier when an account changes.</p>
          <p>Then it asks the payment service to pay. Today the service waits until Joyce has gone through the paper folder and presses “Pay”.</p>
          <ul className="nl-week">
            <li><b>{seen.weekly}</b> <span>bills a week</span></li>
            <li><b>{hoursOf(seen.before.hours)}</b> <span>of people’s time a week, with the folder</span></li>
            <li><b>{HOURS} h</b> <span>until Marcia and Curtis sit at one table</span></li>
          </ul>
        </Panel>
        <Panel title="What you do">
          <p>Decide what the payment service takes from the agent, and what it looks up itself. Following a payment back, visiting the warehouse and building take hours. Replaying old payments is free.</p>
          <button type="button" className="nl-go" onClick={() => { choose({ begun: true }); begin(); }}>Open last month’s payments</button>
        </Panel>
      </div>
    </div>
  );
}
