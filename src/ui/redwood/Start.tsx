import { choose } from '../../game/redwood';
import { redwoodTerms } from '../../levels/redwood';
import { HOUR, ORDER, REQUESTS } from '../../sim/redwood';
import { Panel, Terms } from '../northline/parts';

/** What the director asks for. */
export function StartPage({ begin }: { begin: () => void }) {
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <section className="nl-result" aria-label="What Paula asks for">
          <p><b>Paula</b>, <span>director</span></p>
          <p className="rw-asks">“Others answer in ten minutes. Can you build us an AI that writes the quotes?”</p>
        </section>
        <section className="nl-panel" aria-label="Words"><Terms terms={redwoodTerms} /></section>
      </div>
      <div className="nl-stack">
        <Panel title="A print shop that you do not know" big>
          <p>Redwood Print makes cards, leaflets and signs. A customer writes what they need, Greg works out a price, and at some point a quote leaves. Nobody has ever written down what happens in between.</p>
          <ul className="nl-week">
            <li><b>{REQUESTS}</b> <span>requests for a quote on an ordinary day</span></li>
            <li><b>8</b> <span>of yesterday’s that you can open, with every hour that somebody wrote down</span></li>
            <li><b>{HOUR} min</b> <span>with the people, before Paula has to leave</span></li>
            <li><b>${ORDER}</b> <span>that the shop keeps of an ordinary order</span></li>
          </ul>
        </Panel>
        <Panel title="What you do">
          <p>Read yesterday. Draw how a quote gets made, and try changes in your drawing. Then ask the people, and tell Paula what to change. It does not have to be an AI.</p>
          <button type="button" className="nl-go" onClick={() => { choose({ begun: true }); begin(); }}>Open yesterday</button>
        </Panel>
      </div>
    </div>
  );
}
