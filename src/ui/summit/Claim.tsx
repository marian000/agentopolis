import { callText, customerOf, decisionText, reasonText, wrongText } from '../../levels/summit';
import { Panel } from '../northline/parts';
import { Flow, type Desk } from './parts';

const LISTED = 12;

/** One old claim, and its way through the system of today. */
export function ClaimPage({ desk }: { desk: Desk }) {
  const { client, seen, id, show, go } = desk;
  const { name, what, say, amount } = customerOf(client.run, id);
  const opened = seen.claims[id]!.open;
  return (
    <div className="nl-page sm-trace">
      <section className="nl-panel nl-list" aria-label="Claims from last month">
        <h2 className="nl-mid">Claims from last month</h2>
        <ul>
          {seen.claims.slice(0, LISTED).map((claim) => {
            const one = customerOf(client.run, claim.id);
            return (
              <li key={claim.id}>
                <button type="button" aria-pressed={claim.id === id && !!opened} onClick={() => show(claim.id)}>
                  <b lang="en">{one.name}</b><span>{one.what}</span>
                  <small>{claim.open ? decisionText(claim.open.claim, one.amount, claim.open.before.wrong) : 'Not opened yet'}</small>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      {opened ? (
        <div className="nl-stack">
          <Panel title={name} big>
            <h3>{what}</h3>
            <p className="nl-message">{say}</p>
            <p>The folder has {opened.pages} pages. The answer took {opened.before.seconds} seconds and cost {callText(opened.before.cost)}: <b>{decisionText(opened.claim, amount, opened.before.wrong)}.</b></p>
            <p>{opened.before.wrong ? <><strong className="nl-bad">Doug’s desk found out later that this was wrong.</strong> <span>{wrongText[opened.before.wrong]}</span></> : <><strong className="nl-good">Doug’s desk found nothing wrong.</strong> <span>{reasonText(opened.claim)}</span></>}</p>
          </Panel>
          <Panel title="Follow one thing through the system"><Flow desk={desk} now={false} /></Panel>
          <Panel title="Seen enough?">
            <p>You can build another version whenever you like. The old one keeps running until you say so.</p>
            <div className="nl-row"><button type="button" className="nl-go" onClick={() => go('build')}>Build your version</button></div>
          </Panel>
        </div>
      ) : (
        <Panel title="Open a claim" big><p>You see what the customer wrote, what each part got, and what it made of it.</p></Panel>
      )}
    </div>
  );
}
