import { clockText, customerOf, eventsOf, minutesText } from '../../levels/redwood';
import { REQUESTS } from '../../sim/redwood';
import { Panel } from '../northline/parts';
import type { Desk } from './parts';

/** The line runs from 09:00 to 17:00. What comes later stands at its right end. */
const placeOf = (minute: number) => `${(Math.min(minute, 500) / 500) * 97}%`;

/** Yesterday, request by request. */
export function DayPage({ desk, id, show }: { desk: Desk; id: number | null; show: (id: number) => void }) {
  const { client, seen, act, go } = desk;
  const place = seen.requests.findIndex((one) => one.id === id);
  const one = seen.requests[place];
  const customer = one && customerOf(client, place);
  const read = one?.open && customer ? (one.open.unusual ? customer.unusual : customer.plain) : null;
  return (
    <div className="nl-page rw-wide">
      <div className="nl-stack">
        <Panel title="Eight requests from yesterday" big>
          <p className="rw-key" aria-hidden="true"><span><i className="rw-asked" />asked</span><span><i className="rw-quote" />quote written</span><span><i className="rw-confirmed" />machine confirmed</span><span><i className="rw-sent" />quote sent</span></p>
          <ul className="rw-lines">
            {seen.requests.map((request, i) => (
              <li key={request.id}>
                <button type="button" aria-pressed={request.id === id} onClick={() => { if (!request.open) act({ do: 'open', id: request.id }); show(request.id); }}>
                  <span className="rw-who"><b>{customerOf(client, i).name}</b><small>{clockText(request.at)} asked, {clockText(request.sent)} sent</small></span>
                  <span className="rw-line" aria-hidden="true">
                    <u style={{ left: placeOf(request.at), right: `calc(100% - ${placeOf(request.sent)})` }} />
                    <i className="rw-asked" style={{ left: placeOf(request.at) }} />
                    <i className="rw-quote" style={{ left: placeOf(request.quote) }} />
                    {request.confirmed !== null && <i className="rw-confirmed" style={{ left: placeOf(request.confirmed) }} />}
                    <i className="rw-sent" style={{ left: placeOf(request.sent) }} />
                  </span>
                  <strong className={request.ordered ? 'nl-good' : 'rw-none'}>{request.ordered ? 'Ordered' : 'No order'}</strong>
                </button>
              </li>
            ))}
          </ul>
          <p>All {REQUESTS} customers of yesterday waited {minutesText(seen.wait)} on average, and {seen.won} of them ordered.</p>
          <p className="nl-soft">The line runs from 09:00 to 17:00. Its right end is the next day.</p>
        </Panel>
      </div>
      <div className="nl-stack">
        {one && read && customer ? (
          <Panel title={customer.name}>
            <h3>{read[0]}</h3>
            <p className="nl-message">{read[1]}</p>
            <ul className="rw-events">{eventsOf(one).map(([time, text]) => <li key={text}><b>{time}</b><span>{text}</span></li>)}</ul>
          </Panel>
        ) : (
          <Panel title="Open a request">
            <p>You see the email and every hour that somebody wrote down. The papers say when. They do not say why.</p>
          </Panel>
        )}
        <Panel title="How does a quote get made here?">
          <p>Draw it, and run yesterday again to see whether you are right.</p>
          <button type="button" className="nl-go" onClick={() => go('sketch')}>Go to the sketch</button>
        </Panel>
      </div>
    </div>
  );
}
