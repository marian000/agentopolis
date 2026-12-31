import { choose } from '../../game/harbor';
import { danaAsks, harborTerms, kindNames, minutes, pastText, signed } from '../../levels/harbor';
import { BEFORE, KINDS, LATER, PAST, SEATS, TEAMS } from '../../sim/harbor';
import { Panel, Picks, Terms } from '../northline/parts';
import type { Desk } from './parts';

export function StartPage({ desk: { go } }: { desk: Desk }) {
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <section className="nl-result" aria-label="What they say">
          <p><b>Dana</b>, <span>finance</span></p>
          <p className="rw-asks">“Since the assistant came, a reply takes 8 minutes and not 10. The report says 768 hours in twelve weeks. The licence ends this month. Do I sign for another year?”</p>
        </section>
        <section className="nl-panel" aria-label="Words"><Terms terms={harborTerms} /></section>
      </div>
      <div className="nl-stack">
        <Panel title="Would it have happened anyway?" big>
          <p>Harbor Appliances repairs washing machines and ovens. {TEAMS * SEATS} people in {TEAMS} teams answer what customers write. Since autumn all of them have an assistant that drafts the reply.</p>
          <p>23,040 replies, two minutes less for each. The sum is right. Nobody has asked where the two minutes come from.</p>
          <p>The licence is for 26,000 replies of each kind, spare parts and complaints. It earns its price where a reply saves <b>more than half a minute</b>.</p>
        </Panel>
        <Panel title="What you do">
          <p>Dana gives you two more weeks. You decide who works without the assistant, and what is compared.</p>
          <p>Before that you can ask {BEFORE} questions of an hour each, and {LATER} more when the two weeks are over. Then you write one sentence for each kind of reply, and decide about next year.</p>
          <button type="button" className="nl-go" onClick={() => { choose({ begun: true }); go('past'); }}>Open the old figures</button>
        </Panel>
      </div>
    </div>
  );
}

function Bar({ name, share, value, was }: { name: string; share: number; value: number; was?: number }) {
  return (
    <div className="hb-past">
      <span><b>{name}</b> <small>{Math.round(share * 100)} of 100 replies</small></span>
      <i aria-hidden="true"><u style={{ width: `${(100 * value) / 15}%` }} /></i>
      <span><b>{minutes(value)}</b> {was !== undefined && <small className={value > was ? 'hb-up' : 'hb-down'}>{signed(value - was)}</small>}</span>
    </div>
  );
}

/** The average that everybody quotes, and what is under it. */
export function PastPage({ desk: { seen: { story }, draft: { apart }, go } }: { desk: Desk }) {
  const { before, now } = PAST[story];
  return (
    <div className="nl-demo">
      <Panel title="From 10 minutes to 8" big>
        <Picks label="How to look at it" options={[{ id: 'all', name: 'All replies together' }, { id: 'apart', name: 'Pull them apart by kind' }]} is={(id) => (id === 'apart') === apart} pick={(id) => choose({ apart: id === 'apart' })} />
        <h3>September, before the assistant</h3>
        {apart ? KINDS.map((kind) => <Bar key={kind} name={kindNames[kind]} share={kind === 'parts' ? before.share : 1 - before.share} value={before[kind]} />) : <Bar name="All replies" share={1} value={10} />}
        <h3>December, with the assistant</h3>
        {apart ? KINDS.map((kind) => <Bar key={kind} name={kindNames[kind]} share={kind === 'parts' ? now.share : 1 - now.share} value={now[kind]} was={before[kind]} />) : <Bar name="All replies" share={1} value={8} was={10} />}
        {apart && (
          <section className="nl-zone" aria-label="What this shows" role="status">
            <p><b>{pastText[story]}</b></p>
            <p><b>Dana</b> <span>{danaAsks[story]}</span></p>
            <p>Other things have changed since September too. The old figures cannot say what would have happened without the assistant.</p>
          </section>
        )}
        <div className="nl-row">
          <button type="button" className="nl-go" disabled={!apart} onClick={() => go('plan')}>Plan the two weeks</button>
          {!apart && <p className="nl-soft">Pull them apart first.</p>}
        </div>
      </Panel>
    </div>
  );
}
