import { choose, EXPECTED, tellStep } from '../../game/construction';
import { SURE } from '../../game/northline';
import { assumedIn, proofText, scopeInfo } from '../../levels/construction';
import { hoursText } from '../../levels/northline';
import { PROOFS, SCOPES, type Proof } from '../../sim/construction';
import { Panel, Picks } from '../northline/parts';
import { Ruth, type Desk } from './parts';

/** A trial week, two papers for Irene, and a guess. */
export function TellPage({ desk }: { desk: Desk }) {
  const { save: { draft }, site, seen, act } = desk;
  const { scope, show, value, sure } = draft;
  const step = tellStep(draft);
  if (!site.order) {
    return (
      <div className="nl-page nl-promise">
        <Ruth desk={desk} />
        <Panel title="There is nothing to recommend yet" big><p>The agent has to build something first.</p></Panel>
      </div>
    );
  }
  const scopes = SCOPES.filter((one) => seen.estimates[one] !== null);
  const ready = PROOFS.filter((one) => one === 'green' || one === 'document' || site.found.includes(one));
  const picked = scope && scopes.includes(scope) ? scope : null;
  const flip = (id: Proof) => choose({ show: show.includes(id) ? show.filter((one) => one !== id) : [...show.filter((one) => ready.includes(one)), id].slice(-2) });
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <Ruth desk={desk} />
        <Panel title="A trial week, on paper">
          <p>Staff time saved in a week, if everything that you have not looked at is fine:</p>
          <ul className="nl-week">{scopes.map((one) => <li key={one}><b>{hoursText(seen.estimates[one]!)}</b> <span>{scopeInfo[one][0]}</span></li>)}</ul>
          {picked && <Assumed texts={assumedIn(seen, site, picked)} />}
        </Panel>
      </div>
      <div className="nl-stack">
        <Panel title="What may the program write by itself?" big>
          <Picks label="What the program may write" wide options={scopes.map((id) => ({ id, name: scopeInfo[id][0], note: scopeInfo[id][1] }))} is={(id) => id === picked} pick={(id) => choose({ scope: id })} />
          {scopes.length === 1 && <p className="nl-soft">This version books nothing, so there is nothing more to allow.</p>}
        </Panel>
        <Panel title="Which two papers do you show Irene?">
          <p>Irene gives the program its account. Without proof that convinces her, Denise compares every booking.</p>
          <Picks label="Papers to show" wide options={ready.map((id) => ({ id, name: proofText(id, seen)[0], note: proofText(id, seen)[1] }))} is={(id) => show.includes(id)} pick={flip} />
        </Panel>
        <Panel title="What you expect">
          <div className="nl-expect">
            <div>
              <h3>Staff time saved each week</h3>
              <Picks label="Staff time saved each week" options={EXPECTED.map((id) => ({ id, name: id ? `${id} h` : 'Nothing, or a loss' }))} is={(id) => id === value} pick={(id) => choose({ value: id })} />
            </div>
            <div>
              <h3>How sure are you?</h3>
              <Picks label="How sure are you?" options={SURE.map((id) => ({ id, name: `${id}%` }))} is={(id) => id === sure} pick={(id) => choose({ sure: id })} />
            </div>
          </div>
          {!(step && picked) && <p className="nl-soft">Choose what the program may do, two papers and what you expect.</p>}
          <button type="button" className="nl-go" disabled={!step || !picked} onClick={() => step && act(step)}>Start the pilot</button>
        </Panel>
      </div>
    </div>
  );
}
function Assumed({ texts }: { texts: readonly string[] }) {
  if (!texts.length) return <p>You have looked at everything that this number stands on.</p>;
  return (
    <>
      <h3>This number takes for granted</h3>
      <ul className="nl-findings">{texts.map((text) => <li key={text}>{text}</li>)}</ul>
    </>
  );
}
