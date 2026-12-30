import { doorText, stopNote, supplierOf } from '../../levels/keystone';
import { VISIT } from '../../sim/keystone';
import { Panel } from '../northline/parts';
import type { Desk } from './parts';

/** Joyce, who remembers, the warehouse, which counts, and Curtis, who signs. */
export function PeoplePage({ desk: { client: { run: firm }, seen, act } }: { desk: Desk }) {
  return (
    <div className="nl-page rw-half">
      <Panel title="Joyce, payments" big>
        <p className="nl-message">“The checks are green every time, so they tell me nothing. I open the folder. And sometimes I see a name and remember what we agreed.”</p>
        <h3>What she stopped, of these forty</h3>
        <ul className="sm-saw">{seen.payments.filter(({ stopped }) => stopped).map(({ id }) => <li key={id}><b lang="en">{supplierOf(firm, id).name}</b><p>“{stopNote(firm, seen.payments, id)}”</p></li>)}</ul>
        <p className="nl-soft">None of this is in a program. She remembers it whenever a payment reaches her, whatever it came for.</p>
      </Panel>
      <div className="nl-stack">
        <Panel title="The warehouse">
          <p>Every delivery has a slip that somebody at Keystone has signed. It lies in Joyce’s folder. Whether it is scanned too, they know at the door.</p>
          {seen.door ? <p className="nl-message" role="status">{doorText(seen.door)}</p> : <button type="button" className="nl-button" disabled={seen.hours < VISIT} onClick={() => act({ do: 'visit' })}><span>Walk over and ask what they scan</span><small>{VISIT} h</small></button>}
        </Panel>
        <Panel title="Curtis, security">
          <p className="nl-message">“I open the checks of a few payments and ask one thing: who wrote this down first? If it was only the one who gets the money, I do not sign.”</p>
          <p className="nl-message">“News of an account always comes from the supplier. So there I ask whose number was called.”</p>
        </Panel>
      </div>
    </div>
  );
}
