import { choose } from '../../game/pilot';
import { pilotTerms } from '../../levels/pilot';
import { hoursText } from '../../levels/northline';
import { Panel, Terms } from '../northline/parts';
import { repliesIn, type Desk } from './parts';

/** Mark’s green report, and the question behind it. */
export function StartPage({ desk }: { desk: Desk }) {
  const { report } = desk.seen;
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <section className="nl-result" aria-label="Mark’s report">
          <p>Mark’s report for last week</p>
          <p className="nl-huge">{hoursText(report.hours)}</p>
          <p>of staff time saved. {report.requests} requests, all finished, no complaint.</p>
        </section>
        <section className="nl-panel" aria-label="Words"><Terms terms={pilotTerms} /></section>
      </div>
      <div className="nl-stack">
        <Panel title="Week 13. The pilot is green" big>
          <p className="nl-quote">“Every number is green. Next month the evening shift gets it too. Can you sign that?”</p>
          <p>Mark runs operations. You leave in four weeks, and Denise goes back to her own work on Monday. Before you sign, find out what the report does not count, and who will do it when you are gone.</p>
        </Panel>
        <Panel title={report.example ? 'The pilot that you take over' : 'What you built'}>
          {report.example && <p className="nl-example"><b>An example.</b> <span>You take over the pilot of another engineer. To run your own, finish the construction first.</span></p>}
          <p>{repliesIn(desk) ? 'The program answers questions about shipments by rules. It books nothing.' : report.books ? 'The program writes changes into dispatch by itself, within the limits that were agreed.' : 'The program drafts, and a person reads each draft before it counts.'}</p>
          {report.compares && <p>Denise compares every booking with the message. That takes half of the time that she keeps for the pilot.</p>}
          <p>You have {report.room} hours: what the contract gives for support, and some of what the construction left.</p>
          <a className="nl-button" href="#/construction">The construction</a>
        </Panel>
        <section className="nl-panel" aria-label="Start">
          <button type="button" className="nl-go" onClick={() => { choose({ begun: true }); window.scrollTo(0, 0); }}>Look at last week’s shipments</button>
        </section>
      </div>
    </div>
  );
}
