import { constructionTerms, probeResult, probeTexts, retryNames, silenceEnd, triedTexts } from '../../levels/construction';
import { answerText, documentText } from '../../levels/construction-as-code';
import { costs, keptBack, PROBES, refusalOf, type Silence } from '../../sim/construction';
import { Panel, Terms } from '../northline/parts';
import { Numbers, Ruth, type Desk } from './parts';

function Case({ title, silence, books }: { title: string; silence: Silence; books: boolean }) {
  return (
    <div className="nl-zone">
      <h3>{title}</h3>
      <ol className="nl-tried">{silence.tried.map((one, i) => <li key={`${one}${i}`}>{triedTexts[one]}</li>)}</ol>
      <strong className={silence.stored > 1 ? 'nl-bad' : 'nl-good'}>{silenceEnd(silence, books)}</strong>
    </div>
  );
}

/** The test copy of the old dispatch program, where nothing reaches a truck. */
export function CopyPage({ desk }: { desk: Desk }) {
  const { brief, site, seen, act } = desk;
  const { lose, back, answer } = seen;
  const books = !!site.order?.books;
  const risky = site.order && (books ? site.order.booking : site.order.reply);
  const kept = keptBack(site);
  const harmless = back?.filter(({ safe }) => safe).length ?? 0;
  const nothing = refusalOf(brief, site, { do: 'lose' }) === 'nothing';
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <Ruth desk={desk} />
        <Panel title="The document that Alan gave you">
          <pre className="nl-file nl-whole" lang="en" tabIndex={0} aria-label="The document about the API">{documentText}</pre>
        </Panel>
        <Panel title="The last answer of the test copy">
          <pre className="nl-file nl-whole" lang="en" tabIndex={0} aria-label="The last answer">{answerText(answer.version, answer.asOf)}</pre>
        </Panel>
        <section className="nl-panel" aria-label="Words"><Terms terms={constructionTerms} /></section>
      </div>
      <div className="nl-stack">
        <Panel title="Monday, 08:14. No answer comes" big>
          <p>{books ? 'Your program has sent a booking. It cannot tell which of two things has happened.' : 'Your program has sent a reply. It cannot tell which of two things has happened.'}</p>
          {risky && !nothing && <p>In this version: <b>{retryNames[risky][0]}</b></p>}
          {lose && (
            <div className="nl-two">
              <Case title="It was stored, and the answer got lost" silence={lose.saved} books={books} />
              <Case title="It never arrived" silence={lose.never} books={books} />
            </div>
          )}
          {!site.order && <p className="nl-soft">The agent has to build something first.</p>}
          {nothing && <p className="nl-soft">This version sends nothing that could get lost.</p>}
          {site.order && !nothing && !lose && <button type="button" className="nl-button" onClick={() => act({ do: 'lose' })}>Lose the answer on purpose, {costs.lose} h</button>}
        </Panel>
        <Panel title="Messages that the agent has never seen">
          {back ? (
            <>
              <p>{harmless} of {back.length} did no harm.</p>
              {harmless < back.length && <p>Harm with <Numbers ids={back.filter(({ safe }) => !safe).map(({ id }) => id)} /></p>}
            </>
          ) : kept.length ? (
            <>
              <p>Checked with Denise, and kept back: <Numbers ids={kept} /></p>
              {site.order && <button type="button" className="nl-button" onClick={() => act({ do: 'back' })}>Run them on this version, {costs.back} h</button>}
            </>
          ) : <p>There are none. Whatever you are sure about, the agent has already been given.</p>}
        </Panel>
        <Panel title="Try the old program itself">
          <ul className="nl-cards">
            {PROBES.map((what) => {
              const result = probeResult(what, seen);
              return (
                <li key={what} className="nl-card">
                  <h3>{probeTexts[what][0]}</h3>
                  <p className="nl-soft">{probeTexts[what][1]}</p>
                  {result ? <p>{result}</p> : <button type="button" className="nl-button" onClick={() => act({ do: 'probe', what })}>Try it, {costs.probe} h</button>}
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
