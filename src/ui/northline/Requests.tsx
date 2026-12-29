import { useState } from 'react';
import {
  evidenceNames, findingText, kindNames, messages, nextText, personNames, questionNames, replySteps, replyText, requestTerms, sentText, signText, stamp,
} from '../../levels/northline';
import { costs, EVIDENCE, minutes, PATIENCE, PEOPLE, QUESTIONS, requestOf, requests, type Person } from '../../sim/northline';
import { Panel, Picks, Ruth, Terms, type Desk } from './parts';

const signs = { right: 'Reply marked right', wrong: 'Reply marked wrong' } as const;

export function RequestList({ desk: { work, open }, id }: { desk: Desk; id: string }) {
  return (
    <Panel title="24 requests" className="nl-list">
      <p className="nl-soft">Ellen’s office picked them. Studying a new one takes an hour.</p>
      <ul tabIndex={-1}>
        {requests.map((one) => {
          const mark = work.marks[one.id];
          return (
            <li key={one.id}>
              <button type="button" aria-pressed={one.id === id} onClick={() => open(one.id)}>
                <b lang="en">NL-{one.id}</b>
                <span lang="en">{messages[one.id]![0]}</span>
                {!work.opened.includes(one.id) && <i>{costs.open} h</i>}
                <small>
                  {kindNames[one.kind]}
                  {mark && <strong>{signs[mark]}</strong>}
                </small>
              </button>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

/** One request: what the customer wrote, what Northline answered, and what is known about it. */
export function Case({ desk: { work, seen, act }, id }: { desk: Desk; id: string }) {
  const [at, setAt] = useState(0);
  const one = requestOf(id)!;
  const paper = seen.papers.find((paper) => paper.id === id);
  if (!paper) return null;
  const steps = replySteps[one.kind];
  const working = work.phase !== 'day';
  return (
    <section className="nl-panel" aria-label="The open request">
      <div className="nl-title">
        <h2 className="nl-big" lang="en">NL-{id}</h2>
        <p><span>{kindNames[one.kind]}</span>, <span lang="en">{one.contact}, {messages[id]![0]}</span></p>
      </div>
      <p className="nl-message">“{messages[id]![1]}”</p>
      <div className="nl-two">
        <div className="nl-zone">
          <h3>What Northline replied</h3>
          <p>{sentText(one)}</p>
        </div>
        <div className="nl-zone">
          <h3>What the tracking API returns</h3>
          <p className="nl-mono" lang="en">{paper.status}<br />{stamp(paper.at)}</p>
        </div>
      </div>
      <div className="nl-column">
        <h3>How the reply was made, {minutes[one.kind]} minutes</h3>
        <div role="group" aria-label="Steps of the reply" className="nl-steps">
          {steps.map(([time], i) => (
            <button key={time} type="button" className={`nl-button ${i < at ? 'nl-past' : ''}`} aria-pressed={i === at} onClick={() => setAt(i)}>{time}</button>
          ))}
        </div>
        <p role="status">{steps[at]![1]}</p>
      </div>
      {paper.scans && (
        <div className="nl-column">
          <h3>Raw tracking events. Going to: <span lang="en">{one.to}</span></h3>
          <ul className="nl-scans">
            {paper.scans.map((scan) => (
              <li key={`${scan.at}${scan.parcel}${scan.event}`}>
                <span lang="en">{stamp(scan.at)}</span>
                <b lang="en">{scan.event}</b>
                <span>Parcel {scan.parcel}</span>
                <span lang="en">{scan.place}</span>
                <span>{signText(scan)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {work.evidence.includes('threads') && working && (
        <div className="nl-zone">
          <h3>What happened next in the thread</h3>
          <p>{nextText(one, paper.why)}</p>
        </div>
      )}
      {working && (
        <div className="nl-column">
          <h3>Was that reply right?</h3>
          <Picks label="Was that reply right?" options={[{ id: 'right', name: 'The reply was right' }, { id: 'wrong', name: 'The reply was wrong' }] as const} is={(as) => work.marks[id] === as} pick={(as) => act({ do: 'mark', id, as })} />
        </div>
      )}
      <Terms terms={requestTerms} />
    </section>
  );
}

function Ask({ desk: { work, seen, act }, id }: { desk: Desk; id: string }) {
  const hasDenise = work.evidence.includes('denise');
  const [chosen, setChosen] = useState<Person | null>(null);
  const who = chosen ?? (hasDenise ? 'denise' : 'alan');
  const one = requestOf(id)!;
  const answers = work.asked.filter((asked) => asked.id === id);
  const later = EVIDENCE.filter((evidence) => !work.evidence.includes(evidence) && work.coming?.evidence !== evidence);
  return (
    <section className="nl-panel" aria-label="Ask about this request">
      <h2 className="nl-mid">Ask about <span lang="en">NL-{id}</span>, {costs.ask} h each</h2>
      {answers.map((asked) => (
        <div key={`${asked.who}${asked.what}${asked.knew}`} className="nl-zone">
          <h3><span>{personNames[asked.who][0]}</span>: <span>{questionNames[asked.what]}</span></h3>
          <p>{replyText(asked.who, asked.what, one, asked.knew, seen)}</p>
        </div>
      ))}
      <Picks label="Whom you ask" options={PEOPLE.filter((person) => person !== 'denise' || hasDenise).map((person) => ({ id: person, name: personNames[person][0] }))} is={(person) => person === who} pick={setChosen} />
      <p><b>{personNames[who][1]}</b> <span className="nl-soft">{PATIENCE - work.asked.filter((asked) => asked.who === who).length} of {PATIENCE} questions left</span></p>
      <Picks label="Your question" small options={QUESTIONS.map((what) => ({ id: what, name: questionNames[what] }))} is={(what) => answers.some((asked) => asked.who === who && asked.what === what)} pick={(what) => act({ do: 'ask', id, who, what })} />
      {!hasDenise && <p className="nl-soft">Denise has no time booked with you yet.</p>}
      {work.coming && <p className="nl-soft"><b>{evidenceNames[work.coming.evidence][0]}</b>: on its way, two working days.</p>}
      {later.length > 0 && !work.coming && (
        <div className="nl-column">
          <h3>Ask for more, {costs.later} h</h3>
          <Picks label="Ask for more" small options={later.map((evidence) => ({ id: evidence, name: evidenceNames[evidence][0] }))} is={() => false} pick={(evidence) => act({ do: 'later', evidence })} />
          <p className="nl-soft">{work.phase === 'after' ? 'It can be here within the hour now.' : 'It takes two working days to arrive.'}</p>
        </div>
      )}
    </section>
  );
}

export function Findings({ desk: { work, seen, act } }: { desk: Desk }) {
  const canCount = work.found.includes('contra') && work.evidence.includes('events') && !work.found.includes('count');
  return (
    <Panel title="What you can show">
      <ul className="nl-findings">
        {work.found.map((finding) => <li key={finding}>{findingText(finding, seen)}</li>)}
      </ul>
      {canCount && <button type="button" className="nl-button" onClick={() => act({ do: 'count' })}>Count it in a full week of events, {costs.count} h</button>}
    </Panel>
  );
}

export function RequestsPage({ desk, id, plan }: { desk: Desk; id: string; plan: Parameters<typeof Ruth>[0]['plan'] }) {
  return (
    <div className="nl-page nl-requests">
      <RequestList desk={desk} id={id} />
      <Case key={id} desk={desk} id={id} />
      <div className="nl-stack">
        <Ruth work={desk.work} seen={desk.seen} metric={desk.save.draft.metric} plan={plan} />
        <Ask key={id} desk={desk} id={id} />
        <Findings desk={desk} />
      </div>
    </div>
  );
}
