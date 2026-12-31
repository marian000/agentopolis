import { another, comparedOf } from '../../game/keystone';
import { curtisEnds, headText, hoursOf, lessonsOf, marciaEnds, openedByCurtis, ruleText, supplierOf } from '../../levels/keystone';
import { COUNT } from '../../sim/keystone';
import { Panel } from '../northline/parts';
import type { Desk } from './parts';
import { Trail } from './Trail';

/** Three results that are never added up, and one payment that Curtis opens. */
export function EndPage({ desk: { client, work, seen: { end } } }: { desk: Desk }) {
  if (!end) return null;
  const { kept, signed, unproven, before, after } = end;
  const guess = comparedOf(client, work);
  const opened = openedByCurtis(client, work, end);
  return (
    <div className="nl-page nl-end">
      <section className="nl-result" aria-label="The result">
        <p className="sm-head">{headText(end)}</p>
        <p><b>Marcia</b> <span>{marciaEnds(client, work, end)}</span></p>
        <p><b>Curtis</b> <span>{curtisEnds(end)}</span></p>
        <ul className="nl-findings">{ruleText(work.rule).map((text) => <li key={text}>{text}</li>)}</ul>
      </section>
      <div className="nl-stack">
        <div className="sm-three">
          <section className="nl-panel" aria-label="People’s time">
            <h2 className="nl-mid">People’s time</h2>
            <p className="sm-num">{hoursOf(after.hours)}</p>
            <p>{kept ? 'a week, as before.' : signed ? <>a week. Before, it was {hoursOf(before.hours)}.</> : <>a week, if it ran. Now it stays at {hoursOf(before.hours)}.</>}</p>
          </section>
          <section className="nl-panel" aria-label="Bills that wait">
            <h2 className="nl-mid">Bills that wait</h2>
            <p className="sm-num">{after.waits} of {COUNT}</p>
            <p>{signed ? <>wait for a person. Before, it was {before.waits}.</> : <>would wait for a person. Now it stays at {before.waits}.</>}</p>
          </section>
          <section className={`nl-panel ${signed ? '' : 'sm-broken'}`} aria-label="On the supplier’s own word">
            <h2 className="nl-mid">On the supplier’s own word</h2>
            <p className="sm-num">{unproven.length} of {COUNT}</p>
            <p>{signed ? 'Somebody at Keystone can stand behind each one.' : 'Something in them rests on nobody else.'}</p>
          </section>
        </div>
        {opened && (
          <Panel title={`Curtis opens ${supplierOf(client.run, opened.payment.id).name}`} big>
            <p>{opened.text}</p>
            <Trail firm={client.run} payment={opened.payment} />
            <p>Perhaps the payment is right. These papers cannot tell.</p>
            <p>The agent read the mail correctly and did what it was told. No mail gave it an order, so this is not prompt injection. A better prompt could make it ask more often, but it cannot give it a paper that somebody else wrote.</p>
          </Panel>
        )}
        <Panel title="If the agent does everything right, can a payment still be wrong?" big>{lessonsOf(client, work, end).map((text) => <p key={text}>{text}</p>)}</Panel>
        {guess && <Panel title="What you expected"><p>You were {guess.sure}% sure that no supplier can write their own proof. <strong className={guess.close ? 'nl-good' : 'nl-bad'}>{guess.close ? 'You were right.' : 'They can.'}</strong></p></Panel>}
        <Panel title="A question from an interview">
          <p className="nl-quote">“Your agent may move money. How do you decide what it can do alone?”</p>
          <p className="nl-soft">Say it aloud, with what you looked at here and what you wish you had looked at.</p>
        </Panel>
        <section className="nl-panel" aria-label="What next">
          <div className="nl-row">
            <button type="button" className="nl-go" onClick={() => another(false)}>Another Keystone</button>
            <button type="button" className="nl-button" onClick={() => another(true)}>Do this one again</button>
          </div>
          <p className="nl-soft">In another one the same checks are green, and they begin somewhere else. What was right here can be wrong there. All firms, people and numbers are invented, and how often something happens is much simpler than in a real firm.</p>
          <p>The next client was promised 95% correct answers: <a className="nl-button" href="#/westbridge">Go to Westbridge Furniture</a></p>
          <p>After this come many firms, and all of them stay with you: <a className="nl-button" href="#/career">On your own</a></p>
        </section>
      </div>
    </div>
  );
}
