import { useState } from 'react';
import { checkNames, dollars, filterInfo, FILTERS, flagsOf, lastMonth, stopNote, supplierOf, type Check, type Filter } from '../../levels/keystone';
import { COUNT, OPEN } from '../../sim/keystone';
import { Panel, Picks } from '../northline/parts';
import { RequestCode, type Desk } from './parts';
import { Trail } from './Trail';

/** One payment of last month: the request, its green checks, and who wrote each of them first. */
export function PaymentPage({ desk: { client: { run: firm }, seen, id, show, act, go } }: { desk: Desk }) {
  const [filter, setFilter] = useState<Filter>('all');
  const payment = seen.payments[id]!;
  const { origins, request, stopped, billed } = payment;
  const { name, what, count } = supplierOf(firm, id);
  const listed = seen.payments.filter(filterInfo[filter][1]);
  return (
    <div className="nl-page sm-trace">
      <section className="nl-panel nl-list kw-list" aria-label="Last month’s payments">
        <h2 className="nl-mid">Last month’s payments</h2>
        <Picks label="Which ones" small options={FILTERS.map((one) => ({ id: one, name: filterInfo[one][0] }))} is={(one) => one === filter} pick={setFilter} />
        <ul>
          {listed.map((one) => (
            <li key={one.id}>
              <button type="button" aria-pressed={one.id === id} onClick={() => show(one.id)}>
                <b lang="en">{supplierOf(firm, one.id).name}</b><span>{dollars(one.billed)}</span>
                <small>{flagsOf(one).map((flag, i) => <i key={flag}>{i > 0 && ', '}{flag}</i>)}</small>
                {one.origins && <small className="kw-followed">Followed back</small>}
              </button>
            </li>
          ))}
        </ul>
      </section>
      <div className="nl-stack">
        <Panel title={name} big>
          <p><b>{dollars(billed)}</b> <span>{what}: {count}</span></p>
          <RequestCode firm={firm} payment={payment} />
          <p>{lastMonth(firm, payment)}{stopped && <> <span>“{stopNote(firm, seen.payments, id)}”</span></>}</p>
        </Panel>
        <Panel title="Why the agent wants to pay">
          {origins ? <Trail firm={firm} payment={{ ...payment, ...origins }} /> : (
            <>
              <ul className="kw-checks">{request.because.map((one: Check) => <li key={one} className="kw-check"><b>{checkNames[one]}</b></li>)}</ul>
              <p>All green. Every program logs by itself who wrote what, and the agent cannot change that log. So you can go back to whoever wrote it first.</p>
              <button type="button" className="nl-button" disabled={seen.hours < OPEN} onClick={() => act({ do: 'open', id })}><span>Follow it back</span><small>30 minutes</small></button>
            </>
          )}
        </Panel>
        <Panel title="Seen enough?">
          <p>These are {COUNT} of last month’s payments. You can change what the service believes whenever you like.</p>
          <div className="nl-row"><button type="button" className="nl-go" onClick={() => go('rules')}>Set your rules</button></div>
        </Panel>
      </div>
    </div>
  );
}
