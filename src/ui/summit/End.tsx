import { another, comparedOf } from '../../game/summit';
import { decidingOf, dollars, gapsText, headText, karenEnds, lessonsOf, monthly, monthRows, versionText } from '../../levels/summit';
import { CLAIMS, sameVersion, TODAY, totalOf } from '../../sim/summit';
import { Panel } from '../northline/parts';
import type { Desk } from './parts';

/** The first month: three results that are never added up, and what the system had done without anybody asking. */
export function EndPage({ desk: { client, work, seen: { end } } }: { desk: Desk }) {
  if (!end) return null;
  const { month, before, after } = end;
  const { version } = work;
  const guess = comparedOf(client, work);
  const rows = monthRows(end, version);
  const today = sameVersion(version, TODAY);
  const deciding = decidingOf(end);
  return (
    <div className="nl-page nl-end">
      <section className="nl-result" aria-label="The result">
        <p className="sm-head">{headText(end, version)}</p>
        <p><b>Karen</b> <span>{karenEnds(end, version)}</span></p>
        <ul className="nl-findings">{versionText(version).map((text) => <li key={text}>{text}</li>)}</ul>
      </section>
      <div className="nl-stack">
        <div className="sm-three">
          <section className="nl-panel" aria-label="The bill and the wait">
            <h2 className="nl-mid">The bill and the wait</h2>
            <p className="sm-num">{monthly(totalOf(after.bill))}</p>
            <p>a month when it runs. Before, it was {monthly(totalOf(before.bill))}.</p>
            {!today && <p>{month.saved >= 0 ? <>In the first four weeks Karen saved {dollars(month.saved)}.</> : <>The first four weeks cost {dollars(-month.saved)} more.</>}</p>}
            <p>{after.late} of {CLAIMS} answers come too late. Before, it was {before.late}.</p>
          </section>
          <section className={`nl-panel ${after.wrong > before.wrong ? 'sm-broken' : ''}`} aria-label="The decisions">
            <h2 className="nl-mid">The decisions</h2>
            <p className="sm-num">{after.wrong} of {CLAIMS}</p>
            <p>are wrong. Before, it was {before.wrong}.</p>
            {deciding.map((text) => <p key={text}>{text}</p>)}
          </section>
          <section className={`nl-panel ${month.gaps.length ? 'sm-broken' : ''}`} aria-label="Other people’s work">
            <h2 className="nl-mid">Other people’s work</h2>
            <p className="sm-num">{gapsText(end)}</p>
            <p>{month.gaps.length ? 'Somebody had to fill them in by hand.' : 'Nobody lost anything that they work with.'}</p>
          </section>
        </div>
        {rows.length > 0 && <Panel title="The first month"><dl className="nl-rows">{rows.map(([when, what]) => <div key={what}><dt>{when}</dt><dd>{what}</dd></div>)}</dl></Panel>}
        <Panel title="What did it do that nobody had asked you to keep?" big>{lessonsOf(end, version).map((text) => <p key={text}>{text}</p>)}</Panel>
        {guess && <Panel title="What you expected"><p>You were {guess.sure}% sure that it still runs and that nobody works around it. <strong className={guess.close ? 'nl-good' : 'nl-bad'}>{guess.close ? 'It came true.' : 'It did not come true.'}</strong></p></Panel>}
        <Panel title="A question from an interview">
          <p className="nl-quote">“You take over a system that works, and nobody knows why. What do you do in the first week?”</p>
          <p className="nl-soft">Say it aloud, with what you looked at here and what you wish you had looked at.</p>
        </Panel>
        <section className="nl-panel" aria-label="What next">
          <div className="nl-row">
            <button type="button" className="nl-go" onClick={() => another(false)}>Another inherited system</button>
            <button type="button" className="nl-button" onClick={() => another(true)}>Do this one again</button>
          </div>
          <p className="nl-soft">In another one, Karen says the same sentence, and something else is true inside. All firms, people and numbers are invented, and next month’s claims are of the same kinds as the forty.</p>
          <p>The next client wants an agent to pay its bills: <a className="nl-button" href="#/keystone">Go to Keystone Supply</a></p>
          <p>After this come many firms, and all of them stay with you: <a className="nl-button" href="#/career">On your own</a></p>
        </section>
      </div>
    </div>
  );
}
