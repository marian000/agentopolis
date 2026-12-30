import { answered, choose, chooseOpening, OPENINGS } from '../../game/brightwater';
import { brightwaterTerms, doublesText, markSays, openings, pieceTexts } from '../../levels/brightwater';
import { Panel, Picks, Terms } from '../northline/parts';
import type { Desk } from './parts';

/** What Brightwater wants, and what the player brings along. */
export function StartPage({ desk: { save, seen } }: { desk: Desk }) {
  const { karen, means, name } = openings[seen.opening];
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <section className="nl-result" aria-label="Brightwater in one number">
          <p>Messages a week that ask who pays</p>
          <p className="nl-huge">450</p>
          <p>Somebody needs ten minutes to look up each one. Tenants wait two days.</p>
        </section>
        <section className="nl-panel" aria-label="Words"><Terms terms={brightwaterTerms} /></section>
      </div>
      <div className="nl-stack">
        <Panel title="A second client" big>
          <p className="nl-quote">{karen}</p>
          <p>Karen is in charge of operations at a firm with 60 buildings of rented flats. When something breaks, tenants ask who pays. The answer is in a folder with leases, amendments and house rules. All of them are genuine. Which one counts, if any, is another question.</p>
          <p>You get the folder of two neighbours, Linden Court and Linden Place. What you build there will answer for all buildings, so each of their messages stands for many like it.</p>
        </Panel>
        {answered(save) ? (
          <Panel title="How you got here"><p><b>{name}</b></p><p>{means}</p></Panel>
        ) : (
          <Panel title="How did you get here?">
            <p className="nl-soft">You decide this on your first day at Northline. Without that day, choose it here.</p>
            <Picks label="How did you get here?" wide options={OPENINGS.map((id) => ({ id, name: openings[id].name }))} is={(id) => id === seen.opening} pick={chooseOpening} />
            <p>{means}</p>
          </Panel>
        )}
        <Panel title="What you bring from Northline">
          {seen.example && <p className="nl-example"><b>An example.</b> <span>You take over the part that another engineer built. To bring your own, finish the construction at Northline first.</span></p>}
          <p>Your part from Northline decides when a case goes to a person. {pieceTexts[seen.piece]}</p>
          {seen.doubles && <p>{doublesText}</p>}
          {seen.word && <><h3>Mark, when Karen rang him</h3>{markSays(seen.word).map((text) => <p key={text}>{text}</p>)}</>}
        </Panel>
        <section className="nl-panel" aria-label="Start">
          <p>You have {seen.room} hours.</p>
          <button type="button" className="nl-go" onClick={() => { choose({ begun: true }); window.scrollTo(0, 0); }}>Read last week’s messages</button>
        </section>
      </div>
    </div>
  );
}
