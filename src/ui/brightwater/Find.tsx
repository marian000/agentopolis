import { hoursText } from '../../levels/northline';
import { countedText, countTexts, graveText, luisText, registerText, supportInfo } from '../../levels/brightwater';
import { compareHours, costs, SUPPORTS, supports } from '../../sim/brightwater';
import { Panel, Picks } from '../northline/parts';
import { Ruth, tenth, type Desk } from './parts';

/** Counting, comparing, listening, and a call from Northline. All of it takes hours. */
export function FindPage({ desk }: { desk: Desk }) {
  const { client, seen, act } = desk;
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <Ruth desk={desk} page="find" />
        <Panel title="Mark is on the line">
          <p className="nl-quote">“Something here still needs looking after. Will you do it?”</p>
          <p>Looking after everything that you left open would save Northline {tenth(seen.offer)} h a week. It is counted apart from Brightwater. Your answer is final.</p>
          {seen.support ? <p><b>{supportInfo[seen.support][0]}</b></p> : (
            <Picks label="Your answer to Mark" wide options={SUPPORTS.map((id) => ({ id, name: supportInfo[id][0], note: `${supportInfo[id][1]} ${supports[id].hours ? hoursText(supports[id].hours) : ''}`.trim() }))} is={() => false} pick={(what) => act({ do: 'support', what })} />
          )}
        </Panel>
      </div>
      <div className="nl-stack">
        <Panel title="How often does it happen?" big>
          <p>You have seen single messages. Joan’s list goes back a year, so you can count.</p>
          {seen.due > 0 && <p className="nl-example">Karen pays for a report. Counts that it still needs: {seen.due}</p>}
          <ul className="nl-cards">
            {seen.counts.map(({ what, count }) => (
              <li key={what} className={`nl-card ${count === null ? '' : 'nl-done'}`}>
                <h3>{countTexts[what]}</h3>
                {count === null ? <button type="button" className="nl-button" onClick={() => act({ do: 'count', what })}>Count, {costs.count} h</button> : <p>{countedText(what, count)}</p>}
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Whom can you rely on?" big>
          <ul className="nl-cards">
            <li className={`nl-card ${seen.register ? 'nl-done' : ''}`}>
              <h3>Peter’s register</h3>
              <p>It says for every paper whether it is signed and still valid. Peter can compare it with the letters of this year.</p>
              {seen.register ? <p><b>{registerText(seen.register.late)}</b></p> : <button type="button" className="nl-button" onClick={() => act({ do: 'compare' })}>Compare it with Peter, {compareHours(client)} h</button>}
            </li>
            <li className={`nl-card ${seen.luis ? 'nl-done' : ''}`}>
              <h3>Luis on the phone line</h3>
              <p>He takes the calls about damage. He hears what no message says: a voice, a baby, water running.</p>
              {seen.luis ? <><p><b>{luisText(seen.luis.minutes)}</b></p><p><b>{graveText(seen.luis.grave)}</b></p></> : <button type="button" className="nl-button" onClick={() => act({ do: 'sit' })}>Listen with Luis, {costs.sit} h</button>}
            </li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}
