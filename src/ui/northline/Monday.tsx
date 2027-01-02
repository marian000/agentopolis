import { useState } from 'react';
import { choose, HOURS, sendStep, type Draft } from '../../game/northline';
import { evidenceNames, leadInfo } from '../../levels/northline';
import { EVIDENCE, FIRST, leadHours, type Evidence, type Leads } from '../../sim/northline';
import { Case } from './Requests';
import { Icon, type IconName } from '../game/icons';
import { Expect, HOURS_LABEL, Picks, PromiseForm, type Desk } from './parts';

export const MONDAY = ['letter', 'case', 'evidence', 'others', 'promise', 'expect'] as const;
export type MondayStep = (typeof MONDAY)[number];
const names: Readonly<Record<MondayStep, string>> = {
  letter: 'The letter', case: 'One request', evidence: 'Your evidence', others: 'Two other clients', promise: 'Your promise', expect: 'Your guess',
};
const isDone: Readonly<Record<MondayStep, (draft: Draft) => boolean>> = {
  letter: () => true, case: () => true,
  evidence: ({ evidence }) => evidence.length === 2,
  others: ({ payroll, property }) => !!payroll && !!property,
  promise: ({ metric, scope, unclear }) => !!metric && !!scope && !!unclear,
  expect: ({ value, sure }) => value !== null && sure !== null,
};
/** Where a player comes back to: the first step with something open. */
export const firstOpen = (draft: Draft): MondayStep =>
  (draft.evidence.length || draft.metric || draft.payroll ? MONDAY.find((step) => !isDone[step](draft)) ?? 'expect' : 'letter');
const papers: Readonly<Record<Evidence, IconName>> = { threads: 'mail', events: 'scan', denise: 'person' };

function Lead<K extends keyof Leads>({ lead, now }: { lead: K; now: Leads[K] | null }) {
  const { name, text, choices } = leadInfo[lead];
  const hours = leadHours[lead] as Readonly<Record<string, number>>;
  return (
    <div className="nlg-bubble wide">
      <h3>{name}</h3>
      <p>{text}</p>
      <Picks
        label={name} small options={Object.entries(choices).map(([id, choice]) => ({ id, name: choice, ...(hours[id] ? { note: `${hours[id]} h` } : {}) }))}
        is={(id) => id === now} pick={(id) => choose({ [lead]: id } as Partial<Draft>)}
      />
    </div>
  );
}

/** The first day, one step at a time. Every step stays open until the letter goes. */
export function Monday({ desk, at, go }: { desk: Desk; at: MondayStep; go: (step: MondayStep) => void }) {
  const { save: { draft }, act } = desk;
  const [seen, setSeen] = useState(MONDAY.indexOf(at));
  const step = sendStep(draft);
  const now = MONDAY.indexOf(at);
  const open = MONDAY.filter((one) => !isDone[one](draft));
  const toggle = (id: Evidence) => choose({ evidence: draft.evidence.includes(id) ? draft.evidence.filter((one) => one !== id) : [...draft.evidence, id].slice(-2) });
  function to(next: MondayStep) {
    setSeen(Math.max(seen, MONDAY.indexOf(next)));
    go(next);
  }
  return (
    <>
      <ol className="nlg-steps">
        {MONDAY.map((one, i) => (
          <li key={one}>
            <button type="button" aria-current={one === at ? 'step' : undefined} className={i <= seen && isDone[one](draft) ? 'done' : ''} onClick={() => to(one)}><b>{i + 1}</b> <span>{names[one]}</span></button>
          </li>
        ))}
      </ol>
      <div className="nlg-sheet" key={at}>
        {at === 'letter' && (
          <>
            <h2 className="nl-big">You meet Northline tomorrow at 10:00</h2>
            <p>Regional freight, eight depots, 240 people. You are the engineer whom your company sends to its clients. Ellen, the commercial director, wrote to you:</p>
            <div className="nlg-letter"><p className="nl-message">“We receive a thousand emails a week about deliveries. I want AI answering 70% of them before our autumn peak. Can you demonstrate something in two weeks?”</p></div>
            <p className="nl-soft">After the demonstration: ten weeks, $32,000, 30 hours of engineering a week.</p>
          </>
        )}
        {at === 'case' && <Case desk={desk} id={FIRST} />}
        {at === 'evidence' && (
          <>
            <h2 className="nl-big">Two of these can be ready tomorrow</h2>
            <div role="group" aria-label="Evidence for tomorrow" className="nlg-cards">
              {EVIDENCE.map((id) => (
                <button key={id} type="button" aria-pressed={draft.evidence.includes(id)} onClick={() => toggle(id)}>
                  <Icon name={papers[id]} />
                  <b>{evidenceNames[id][0]}</b>
                  <small>{evidenceNames[id][1]}</small>
                </button>
              ))}
            </div>
            <p className="nl-soft">The third one can still come later. It costs hours and takes two days.</p>
          </>
        )}
        {at === 'others' && (
          <>
            <h2 className="nl-big">Two more clients need an answer</h2>
            <p className="nl-soft">The hours come out of your ten days. Here you play only Northline to the end.</p>
            <Lead lead="payroll" now={draft.payroll} />
            <Lead lead="property" now={draft.property} />
          </>
        )}
        {at === 'promise' && (
          <>
            <h2 className="nl-big">What you write to Ellen tonight</h2>
            <PromiseForm draft={draft} />
          </>
        )}
        {at === 'expect' && (
          <>
            <h2 className="nl-big">What you expect yourself, ten weeks after the start</h2>
            <p className="nl-soft">Nobody at Northline sees this. You will.</p>
            <Expect draft={draft} values={HOURS} unit="h" label={HOURS_LABEL} />
            {open.length > 0 && (
              <div className="nl-column">
                <h3>Still open</h3>
                <div className="nl-row nl-small">{open.map((one) => <button key={one} type="button" className="nl-button" onClick={() => to(one)}>{names[one]}</button>)}</div>
              </div>
            )}
          </>
        )}
      </div>
      <div className="nlg-next">
        {now > 0 && <button type="button" className="nl-button" onClick={() => to(MONDAY[now - 1]!)}>Back</button>}
        {at === 'expect'
          ? <button type="button" className="nl-go" disabled={!step} onClick={() => step && act(step)}>Send it and start tomorrow</button>
          : <button type="button" className="nl-go" onClick={() => to(MONDAY[now + 1]!)}>Next: <span>{names[MONDAY[now + 1]!]}</span></button>}
      </div>
    </>
  );
}
