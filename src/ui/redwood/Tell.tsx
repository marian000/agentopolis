import { choose, EXPECTED, tellStep } from '../../game/redwood';
import { SURE } from '../../game/northline';
import { assumedText, customerOf, minutesText, moneyText } from '../../levels/redwood';
import { ORDER, REQUESTS } from '../../sim/redwood';
import { Panel, Picks } from '../northline/parts';
import { Ideas, type Desk } from './parts';

/** What the player tells Paula: a change, what it brings, what it rests on, and what nobody has checked. */
export function TellPage({ desk }: { desk: Desk }) {
  const { client, work, seen, draft, act, go } = desk;
  const { plain, trial, fits, proofs } = seen;
  const step = tellStep(client, work, draft);
  const nameOf = (id: number) => customerOf(client, seen.requests.findIndex((one) => one.id === id)).name;
  return (
    <div className="nl-page rw-half">
      <div className="nl-stack">
        <Panel title="What should Redwood Print change?" big>
          <Ideas desk={desk} label="What should change" prices />
          <Picks label="No change" options={[{ id: 'none', name: 'Change nothing' }]} is={() => !draft.parts.length} pick={() => choose({ parts: [] })} />
          {plain ? <p>In your sketch, {fits} of {REQUESTS} quotes from yesterday leave when they really did. {trial && minutesText(trial.wait) === minutesText(plain.wait) ? <>With this change it says that a customer waits as long as before, {minutesText(plain.wait)}.</> : trial ? <>With this change it says that a customer waits {minutesText(trial.wait)}, not {minutesText(plain.wait)}.</> : <>In it, a customer waits {minutesText(plain.wait)}.</>}</p> : <p>You have not finished the sketch, so there is nothing to compare this with.</p>}
          <p className="nl-soft">Yesterday {seen.won} of {REQUESTS} customers ordered. The shop keeps ${ORDER} of an ordinary order.</p>
        </Panel>
      </div>
      <div className="nl-stack">
        <Panel title="Paula asks: “How do you know how we work?”">
          {proofs.length ? (
            <>
              <p>Show her one request from yesterday that left when your sketch says.</p>
              <Picks label="The request that you show" options={proofs.map((id) => ({ id, name: nameOf(id) }))} is={(id) => id === draft.proof} pick={(proof) => choose({ proof })} />
            </>
          ) : (
            <>
              <p>{plain ? 'None of the requests that you have opened left when your sketch says.' : 'You need a finished sketch and an opened request.'}</p>
              <div className="nl-row"><button type="button" className="nl-button" onClick={() => go('day')}>Yesterday</button><button type="button" className="nl-button" onClick={() => go('sketch')}>The sketch</button></div>
            </>
          )}
        </Panel>
        <Panel title="What will it bring the shop each week?">
          <p>Count what it costs to set up, spread over six months.</p>
          <Picks label="What it brings" options={EXPECTED.map((id) => ({ id, name: id < 0 ? 'A loss' : id ? `${moneyText(id)} more` : 'About the same' }))} is={(id) => id === draft.value} pick={(value) => choose({ value })} />
          <h3>How sure are you?</h3>
          <Picks label="How sure are you?" options={SURE.map((id) => ({ id, name: `${id}%` }))} is={(id) => id === draft.sure} pick={(sure) => choose({ sure })} />
        </Panel>
        <Panel title="One thing that you have not checked">
          <p>Say it to Paula before somebody else does.</p>
          <Picks label="One thing that you have not checked" wide options={seen.assumed.map((id) => ({ id, name: assumedText(id, draft.parts) }))} is={(id) => id === draft.open} pick={(open) => choose({ open })} />
          {!step && <p className="nl-soft">Choose a request, what you expect, how sure you are and what you have not checked.</p>}
          <button type="button" className="nl-go" disabled={!step} onClick={() => step && act(step)}>Give Paula your proposal</button>
        </Panel>
      </div>
    </div>
  );
}
