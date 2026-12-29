import { choose, HOURS, sendStep, type Draft } from '../../game/northline';
import { evidenceNames, leadInfo } from '../../levels/northline';
import { EVIDENCE, FIRST, leadHours, type Leads } from '../../sim/northline';
import { Case } from './Requests';
import { Expect, HOURS_LABEL, Panel, Picks, PromiseForm, Ruth, type Desk } from './parts';

/** What still has to be decided before the letter can go. */
const missing = ({ payroll, property, evidence, metric, scope, unclear, value, sure }: Draft) => [
  ...(!payroll || !property ? ['an answer for the other two clients'] : []),
  ...(evidence.length < 2 ? ['two kinds of evidence'] : []),
  ...(!metric || !scope || !unclear ? ['the whole sentence to Ellen'] : []),
  ...(value === null || sure === null ? ['what you expect'] : []),
];

function Lead<K extends keyof Leads>({ lead, now }: { lead: K; now: Leads[K] | null }) {
  const { name, text, choices } = leadInfo[lead];
  const hours = leadHours[lead] as Readonly<Record<string, number>>;
  return (
    <div className="nl-column">
      <h3>{name}</h3>
      <p>{text}</p>
      <Picks
        label={name} small options={Object.entries(choices).map(([id, choice]) => ({ id, name: choice, ...(hours[id] ? { note: `${hours[id]} h` } : {}) }))}
        is={(id) => id === now} pick={(id) => choose({ [lead]: id } as Partial<Draft>)}
      />
    </div>
  );
}

export function Monday({ desk }: { desk: Desk }) {
  const { save: { draft }, work, seen, act } = desk;
  const step = sendStep(draft);
  const open = missing(draft);
  const toggle = (id: (typeof EVIDENCE)[number]) =>
    choose({ evidence: draft.evidence.includes(id) ? draft.evidence.filter((one) => one !== id) : [...draft.evidence, id].slice(-2) });
  return (
    <div className="nl-page nl-monday">
      <div className="nl-stack">
        <Panel title="You meet Northline tomorrow at 10:00" big>
          <p>Regional freight, eight depots, 240 people. You are the engineer whom your company sends to its clients. Ellen, the commercial director, wrote to you:</p>
          <p className="nl-message">“We receive a thousand emails a week about deliveries. I want AI answering 70% of them before our autumn peak. Can you demonstrate something in two weeks?”</p>
          <p className="nl-soft">After the demonstration: ten weeks, $32,000, 30 hours of engineering a week.</p>
        </Panel>
        <Ruth work={work} seen={seen} metric={draft.metric} plan={null} />
        <Panel title="Two more clients need an answer">
          <p className="nl-soft">The hours come out of your ten days. Here you play only Northline to the end.</p>
          <Lead lead="payroll" now={draft.payroll} />
          <Lead lead="property" now={draft.property} />
        </Panel>
      </div>
      <div className="nl-stack">
        <Case desk={desk} id={FIRST} />
        <Panel title="Two of these can be ready tomorrow" big>
          <Picks label="Evidence for tomorrow" wide options={EVIDENCE.map((id) => ({ id, name: evidenceNames[id][0], note: evidenceNames[id][1] }))} is={(id) => draft.evidence.includes(id)} pick={toggle} />
        </Panel>
        <Panel title="What you write to Ellen tonight" big>
          <PromiseForm draft={draft} />
          <div className="nl-column nl-line">
            <h3>What you expect yourself, ten weeks after the start</h3>
            <p className="nl-soft">Nobody at Northline sees this. You will.</p>
            <Expect draft={draft} values={HOURS} unit="h" label={HOURS_LABEL} />
          </div>
          {open.length > 0 && <p className="nl-soft">Still open: <span>{open.map((what, i) => <span key={what}>{i > 0 && ', '}<span>{what}</span></span>)}</span>.</p>}
          <button type="button" className="nl-go" disabled={!step} onClick={() => step && act(step)}>Send it and start tomorrow</button>
        </Panel>
      </div>
    </div>
  );
}
