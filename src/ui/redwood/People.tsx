import { answerText, customerOf, questionInfo } from '../../levels/redwood';
import { Panel } from '../northline/parts';
import type { Desk } from './parts';

/** One hour, and six questions that need more. */
export function PeoplePage({ desk }: { desk: Desk }) {
  const { client, seen, act, go } = desk;
  const lost = customerOf(client, seen.requests.findIndex(({ id }) => id === seen.lost)).name;
  return (
    <div className="nl-page nl-monday">
      <div className="nl-stack">
        <Panel title="Who do you ask?" big>
          <p>You cannot ask them all. Reading and drawing cost no time.</p>
          <p className="nl-week"><b className="rw-fits">{seen.minutes} min</b></p>
          <button type="button" className="nl-go" onClick={() => go('tell')}>Go to your proposal</button>
        </Panel>
      </div>
      <section className="nl-panel" aria-label="The people">
        <ul className="nl-cards">
          {seen.asked.map(({ who, minutes, done, shows }) => {
            const [name, role, asks] = questionInfo[who];
            return (
              <li key={who} className="nl-card">
                <h3>{name || lost}</h3>
                <p className="nl-soft">{role}</p>
                <p>{asks}</p>
                {done ? <p className="nl-quote" role="status">{answerText(who, shows, seen.left)}</p>
                  : <button type="button" className="nl-button" disabled={minutes > seen.minutes} aria-label={`${asks} ${minutes} min`} onClick={() => act({ do: 'ask', who })}>{minutes > seen.minutes ? `Needs ${minutes} min` : `Ask, ${minutes} min`}</button>}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
