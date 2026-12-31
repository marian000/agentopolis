import { another } from '../../game/bluebird';
import { dollars, factInfo, fateNames, harmText, headText, isClosest, leftOver, lessonsOf, MOVED, nameOf, paulaEnds, TRIPS, WORSE } from '../../levels/bluebird';
import { FATES, wholeOf } from '../../sim/bluebird';
import { Panel } from '../northline/parts';
import { Table } from '../summit/parts';
import type { Desk } from './parts';

/** Three results that are never added up, and where the others got stuck. */
export function EndPage({ desk: { firm, work, seen: { end } } }: { desk: Desk }) {
  if (!end) return null;
  const { whole, month, before, expect, called, surprises } = end;
  const old = wholeOf(before.fates);
  const harms = end.harms.filter(({ trips }) => trips >= 0.5).slice(0, 6);
  const more = leftOver(end);
  const near = [isClosest(MOVED, expect.moved, month.fates.moved), isClosest(WORSE, expect.worse, month.fates.worse)];
  return (
    <div className="nl-page nl-end">
      <section className="nl-result" aria-label="The result">
        <p className="sm-head">{headText(end)}</p>
        <p><b>Paula</b> <span>{paulaEnds(end)}</span></p>
        <p>You expected about {expect.moved} moved and about {expect.worse} worse off. {near[0] && near[1] ? 'Both were close.' : near[0] ? 'The first was close.' : near[1] ? 'The second was close.' : 'Neither was close.'}</p>
        {called.of > 0 && <p>Of your stops you called {called.right} of {called.of} right.</p>}
      </section>
      <div className="nl-stack">
        <div className="sm-three">
          <section className="nl-panel" aria-label="Moved"><h2 className="nl-mid">Moved</h2><p className="sm-num">{whole.moved} of {TRIPS}</p><p>with a seat, a bed and the right message</p></section>
          <section className={`nl-panel ${whole.worse ? 'sm-broken' : ''}`} aria-label="Left worse off"><h2 className="nl-mid">Left worse off</h2><p className="sm-num">{whole.worse}</p><p>They go by a plan that is not booked.</p></section>
          <section className="nl-panel" aria-label="Work for Ray"><h2 className="nl-mid">Work for Ray</h2><p className="sm-num">{Math.round(month.byRay) + more}</p><p>{Math.round(month.byRay)} that you gave him, and {more} that the agent left.</p></section>
        </div>
        <Panel title="Where the trips went" className="wb-fit">
          <Table label="Where the trips went" head={['', 'This month', 'With the contract alone']} rows={[...FATES.map((fate) => [fateNames[fate], whole[fate], old[fate]] as const), ['Paid for bookings', dollars(month.paid), dollars(before.paid)]]} />
          <p className="nl-soft">A month like this one, on average. With the contract alone, nobody goes to Ray and you ask for nothing more.</p>
        </Panel>
        {harms.length > 0 && (
          <Panel title="Where it did not work out">
            <ul className="bb-harms">
              {harms.map(({ traveler, fate, how, at, byRay, trips }) => <li key={[traveler, fate, how, at].join()}><b>{Math.round(trips)}×</b><p><b>{nameOf(traveler)}</b>: <span>{harmText({ how, at, byRay })}</span>. <span>{fateNames[fate]}</span>.</p></li>)}
            </ul>
          </Panel>
        )}
        {surprises.length > 0 && (
          <Panel title="What was different from the paper">
            <ul className="bb-news">{surprises.map((fact) => <li key={fact}><b>{factInfo[fact].asks}</b> <span>{factInfo[fact].real(firm.situation.truth[fact])}</span></li>)}</ul>
          </Panel>
        )}
        <Panel title="What must hold when it stops halfway?" big>{lessonsOf(firm, work, end).map((text) => <p key={text}>{text}</p>)}</Panel>
        <Panel title="A question from an interview">
          <p className="nl-quote">“An agent takes five steps in three systems. What do you ask before you start it?”</p>
          <p className="nl-soft">Say it aloud, with one traveler from here as your example.</p>
        </Panel>
        <section className="nl-panel" aria-label="What next">
          <div className="nl-row">
            <button type="button" className="nl-go" onClick={() => another(false)}>Another Bluebird</button>
            <button type="button" className="nl-button" onClick={() => another(true)}>Do this one again</button>
          </div>
          <p className="nl-soft">In another one the airline, the hotel and the contract are different, and so is what is worth asking for. All firms, people and numbers are invented. This agent knows every step and every price. A real one can miss a way, or choose another one tomorrow.</p>
          <p>The next client does not know whether its assistant helps: <a className="nl-button" href="#/harbor">Go to Harbor Appliances</a></p>
          <p>After this come many firms, and all of them stay with you: <a className="nl-button" href="#/career">On your own</a></p>
        </section>
      </div>
    </div>
  );
}
