import { another, comparedOf } from '../../game/redwood';
import { assumedText, drawnText, factsOf, heldText, lessonsOf, moneyText, paulaEnds, planText, sketchInfo, weekRows } from '../../levels/redwood';
import type { Sketch } from '../../sim/redwood';
import { Panel } from '../northline/parts';
import type { Desk } from './parts';

/** An ordinary week with the change, the real shop beside the sketch, and what the papers could not say. */
export function EndPage({ desk: { client, work, seen: { end } } }: { desk: Desk }) {
  const guess = comparedOf(client, work);
  if (!end || !guess || !work.proposal) return null;
  const { parts, open } = work.proposal;
  const { sketch } = work;
  return (
    <div className="nl-page nl-end">
      <section className="nl-result" aria-label="The result">
        <p className="nl-huge">{moneyText(end.gain)}</p>
        <p>{!parts.length ? 'You changed nothing, and nothing changed.' : end.gain < 0 ? 'a week, so the shop earned more before you came' : 'a week more than before you came'}</p>
        <p><b>Your proposal</b> <span>{planText(parts)}</span></p>
        <p><b>Paula</b> <span>{paulaEnds(end, parts)}</span></p>
      </section>
      <div className="nl-stack">
        <Panel title="An ordinary week, before and after" big>
          <div className="nl-sides rw-table" tabIndex={0} role="region" aria-label="An ordinary week, before and after">
            <table>
              <thead><tr><th scope="col">Each week</th><th scope="col">Before</th><th scope="col">After</th></tr></thead>
              <tbody>{weekRows(end).map(([name, before, after]) => <tr key={name}><th scope="row">{name}</th><td>{before}</td><td>{after}</td></tr>)}</tbody>
            </table>
          </div>
          <p className="nl-soft">The average of many weeks. What the change cost to build is spread over six months.</p>
          {lessonsOf(end, parts).map((text) => <p key={text}>{text}</p>)}
        </Panel>
        <Panel title="Your sketch and the real shop">
          <div className="nl-sides rw-table" tabIndex={0} role="region" aria-label="Your sketch and the real shop">
            <table>
              <thead><tr><th scope="col">Confirmation</th><th scope="col">Your sketch</th><th scope="col">The shop</th></tr></thead>
              <tbody>
                {(Object.keys(sketchInfo) as (keyof Sketch)[]).map((part) => {
                  const same = sketch[part] === end.truth[part];
                  return <tr key={part}><th scope="row">{sketchInfo[part].title}</th><td><strong className={same ? 'nl-good' : 'rw-none'}>{drawnText(sketch, part)}</strong></td><td>{drawnText(end.truth, part)}</td></tr>;
                })}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="What yesterday’s papers did not show">
          <ul className="nl-decided">{factsOf(end).map(([who, text]) => <li key={who}><b>{text}</b><span>{work.asked.includes(who) ? 'You found out.' : 'You did not ask about this.'}</span></li>)}</ul>
        </Panel>
        <Panel title="What you expected, and what you left open">
          <p>{guess.value < 0 ? <>You expected a loss and were {guess.sure}% sure.</> : guess.value ? <>You expected {moneyText(guess.value)} more and were {guess.sure}% sure.</> : <>You expected about the same and were {guess.sure}% sure.</>} <strong className={guess.close ? 'nl-good' : 'nl-bad'}>{guess.close ? 'About right' : 'Far off'}</strong></p>
          {end.held !== null && <p>You said that you had not checked this: <b>{assumedText(open, parts)}.</b> <span>{heldText(end.held)}</span></p>}
        </Panel>
        <Panel title="A question from an interview">
          <p className="nl-quote">“A client asks for an AI. What do you want to know before you say yes?”</p>
          <p className="nl-soft">Say it aloud, with what you asked here and what you wish you had asked.</p>
        </Panel>
        <section className="nl-panel" aria-label="What next">
          <div className="nl-row">
            <button type="button" className="nl-go" onClick={() => another(false)}>Another Redwood Print</button>
            <button type="button" className="nl-button" onClick={() => another(true)}>Do this one again</button>
          </div>
          <p className="nl-soft">In another one, Paula says the same sentence, and something else may be wrong. All firms, people and numbers are invented.</p>
          <p>The next client already has an AI system, and nobody knows why it works: <a className="nl-button" href="#/summit">Go to Summit Home Warranty</a></p>
        </section>
      </div>
    </div>
  );
}
