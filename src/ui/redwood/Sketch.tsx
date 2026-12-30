import { behindText, clockText, customerOf, fitText, minutesText, paulaTries, sketchInfo, trustText } from '../../levels/redwood';
import { REQUESTS, type Sketch } from '../../sim/redwood';
import { optionsOf, Panel, Picks } from '../northline/parts';
import { Ideas, type Desk } from './parts';

function Choose<Part extends keyof Sketch>({ desk: { work: { sketch }, act }, part }: { desk: Desk; part: Part }) {
  const { title, names } = sketchInfo[part];
  return (
    <div className="nl-column">
      <h4>{title}</h4>
      <Picks label={title} options={optionsOf(names as Readonly<Record<NonNullable<Sketch[Part]>, string>>)} is={(id) => id === sketch[part]} pick={(id) => act({ do: 'draw', sketch: { ...sketch, [part]: id } })} />
    </div>
  );
}

/** Three cards that say how a quote gets made, and yesterday again by these cards. */
export function SketchPage({ desk }: { desk: Desk }) {
  const { client, work: { sketch }, seen: { requests, plain, trial, fits, asked }, draft: { parts }, go } = desk;
  const asks = sketch.who !== 'none';
  return (
    <div className="nl-page rw-half">
      <Panel title="How a quote gets made" big>
        <ol className="rw-cards">
          <li><h3>1. Greg writes the quote</h3><p>He starts after the customer’s request. One at a time, in the order in which they came.</p></li>
          <li>
            <h3>2. Production confirms a day and a machine</h3>
            <Choose desk={desk} part="who" />
            {asks && <><Choose desk={desk} part="after" /><Choose desk={desk} part="when" /></>}
          </li>
          <li><h3>3. The quote leaves</h3>{asks ? <Choose desk={desk} part="sends" /> : <p>As soon as it is written.</p>}</li>
        </ol>
      </Panel>
      <div className="nl-stack">
        {plain ? (
          <Panel title="Yesterday, by your sketch">
            <p className="nl-title"><b className="rw-fits">{fits} of {REQUESTS}</b> <span>quotes leave exactly when they really did.</span> <span>{fitText(fits!)}</span></p>
            <div className="nl-sides rw-table" tabIndex={0} role="region" aria-label="Yesterday, by your sketch">
              <table>
                <thead><tr><th scope="col">Request</th><th scope="col">Really sent</th><th scope="col">Your sketch</th>{trial && <th scope="col">With the change</th>}</tr></thead>
                <tbody>
                  {requests.map((one, i) => {
                    const mine = plain.sent[one.id]!;
                    const same = Math.abs(mine - one.sent) < 0.5;
                    return (
                      <tr key={one.id}>
                        <th scope="row">{customerOf(client, i).name}</th><td>{clockText(one.sent)}</td>
                        <td>{same ? clockText(mine) : <strong className="rw-none">{clockText(mine)}</strong>}{!same && <small> does not fit</small>}</td>
                        {trial && <td>{clockText(trial.sent[one.id]!)}</td>}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Panel>
        ) : (
          <Panel title="Yesterday, by your sketch"><p>Finish cards 2 and 3. Then yesterday’s requests run again, the way you drew it.</p></Panel>
        )}
        {plain && (
          <Panel title="Try a change in your sketch">
            <p className="nl-soft">Two at most. This runs in your sketch, not in the shop.</p>
            <Ideas desk={desk} label="Try a change" />
            {trial ? (
              <div className="nl-zone" role="status">
                {minutesText(trial.wait) === minutesText(plain.wait) ? <p className="nl-mid">A customer waits as long as before, {minutesText(plain.wait)}</p> : <p className="nl-mid">A customer waits {minutesText(trial.wait)}, not {minutesText(plain.wait)}</p>}
                {trial.behind > 0 && <p><strong className="rw-none">{behindText(trial.behind)}</strong></p>}
                {parts.includes('assistant') && <p>{trustText(asked.some(({ who, done }) => who === 'greg' && done))}</p>}
                <p><b>Paula</b> <span>{paulaTries(plain, trial, parts)}</span></p>
              </div>
            ) : <p>Now a customer waits {minutesText(plain.wait)} on average.</p>}
          </Panel>
        )}
        <section className="nl-panel" aria-label="Next">
          <div className="nl-row">
            <button type="button" className="nl-button" onClick={() => go('people')}>Ask the people</button>
            <button type="button" className="nl-button" onClick={() => go('tell')}>Go to your proposal</button>
          </div>
        </section>
      </div>
    </div>
  );
}
