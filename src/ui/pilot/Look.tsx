import { clock, countedText, countTexts, minutesText, payerNames, sideNames, storyOf } from '../../levels/pilot';
import { cases, costs } from '../../sim/pilot';
import { Panel } from '../northline/parts';
import { repliesIn, Ruth, tenth, type Desk } from './parts';

function Shipments({ desk, id, open }: { desk: Desk; id: string; open: (id: string) => void }) {
  return (
    <Panel title="Seven shipments of last week" className="nl-list">
      <p className="nl-soft">The report shows every one as done, if it shows it at all.</p>
      <ul tabIndex={-1}>
        {desk.seen.cases.map((one) => {
          const { who, day, at } = storyOf(one.id, repliesIn(desk));
          return (
            <li key={one.id}>
              <button type="button" aria-pressed={one.id === id} onClick={() => open(one.id)}>
                <b lang="en">NL-{one.id}</b>
                <span lang="en">{who.split(', ').at(-1)}</span>
                <small>
                  <span>{day}</span> <span lang="en">{at}</span>
                  <strong>{one.sign ? 'You followed it' : one.reported ? 'Done' : 'Only in the mailbox'}</strong>
                </small>
              </button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

function BothWays({ desk: { seen, act } }: { desk: Desk }) {
  const { both } = seen;
  if (!both) return <button type="button" className="nl-button" onClick={() => act({ do: 'both' })}>Do it both ways with Sam, {costs.both} h</button>;
  const keys = ['find', 'dock', 'correct', 'send'] as const;
  const sum = (way: 'hand' | 'program') => keys.reduce((all, key) => all + both[way][key], 0);
  return (
    <div className="nl-zone nl-sides">
      <h3>The same request, both ways</h3>
      <table>
        <thead><tr><td /><th scope="col">By hand</th><th scope="col">In the program</th></tr></thead>
        <tbody>
          {keys.map((key) => <tr key={key}><th scope="row">{sideNames[key]}</th><td lang="en">{clock(both.hand[key])}</td><td lang="en">{clock(both.program[key])}</td></tr>)}
          <tr><th scope="row">Together</th><td lang="en">{clock(sum('hand'))}</td><td lang="en">{clock(sum('program'))}</td></tr>
        </tbody>
      </table>
    </div>
  );
}

function Shipment({ desk, id }: { desk: Desk; id: string }) {
  const { seen, act } = desk;
  const { who, plan, did, end } = storyOf(id, repliesIn(desk));
  const one = seen.cases.find((other) => other.id === id)!;
  const each = tenth((seen.report.hours * 60) / seen.report.requests);
  return (
    <section className="nl-panel" aria-label="The open shipment">
      <div className="nl-title">
        <h2 className="nl-big" lang="en">NL-{id}</h2>
        <p lang="en">{who}</p>
      </div>
      <div className="nl-zone">
        <h3>What the report says</h3>
        <p>{one.reported ? <>Done, without a complaint. {each} minutes saved.</> : 'Nothing. An email came in, and no request in the program belongs to it.'}</p>
      </div>
      {!one.paid ? <button type="button" className="nl-go" onClick={() => act({ do: 'follow', id })}>Follow this shipment, {costs.follow} h</button> : (
        <>
          <dl className="nl-rows">
            <div><dt>The program proposed</dt><dd>{plan}</dd></div>
            <div><dt>What people did</dt><dd>{did}</dd></div>
            <div><dt>What happened</dt><dd>{end}</dd></div>
            <div><dt>Who paid for it</dt><dd>{one.paid.map((payer) => <p key={payer.who}><b>{payerNames[payer.who]}</b>: <span>{minutesText(payer.minutes)}</span></p>)}</dd></div>
          </dl>
          {one.sign === 'hand' && <BothWays desk={desk} />}
        </>
      )}
    </section>
  );
}

export function LookPage({ desk, id, open }: { desk: Desk; id: string; open: (id: string) => void }) {
  const { seen, act } = desk;
  const now = cases.some((one) => one.id === id) ? id : cases[0]!.id;
  return (
    <div className="nl-page nl-requests">
      <Shipments desk={desk} id={now} open={open} />
      <Shipment desk={desk} id={now} />
      <div className="nl-stack">
        <Ruth desk={desk} page="look" />
        <Panel title="Count it for a whole week">
          <ul className="nl-cards">
            {seen.counts.map(({ what, may, known }) => (
              <li key={what} className="nl-card">
                <h3>{countTexts[what][0]}</h3>
                {known ? <p>{countedText(what, seen)}</p> : may ? <button type="button" className="nl-button" onClick={() => act({ do: 'count', what })}>Count, {costs.count} h</button> : <p className="nl-soft">{countTexts[what][1]}</p>}
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
