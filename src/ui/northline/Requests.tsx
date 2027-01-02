import { useEffect, useRef, useState } from 'react';
import { evidenceNames, findingText, kindNames, messages, nextText, personNames, questionNames, replySteps, replyText, requestTerms, sentText, stamp } from '../../levels/northline';
import { costs, EVIDENCE, minutes, PATIENCE, PEOPLE, QUESTIONS, requestOf, requests, type Person } from '../../sim/northline';
import { Icon } from '../game/icons';
import { Picks, Terms, type Desk } from './parts';
import { Trail } from './Trail';

const signs = { right: 'Reply marked right', wrong: 'Reply marked wrong' } as const;

/** The 24 letters. A closed one costs an hour to open. */
function Inbox({ desk: { work, open }, id }: { desk: Desk; id: string }) {
  return (
    <section className="nlg-inbox" aria-label="24 requests">
      <h2 className="nl-mid">24 requests</h2>
      <p className="nl-soft">Ellen’s office picked them. Studying a new one takes an hour.</p>
      <ul tabIndex={-1}>
        {requests.map((one) => {
          const mark = work.marks[one.id];
          const isOpen = work.opened.includes(one.id);
          return (
            <li key={one.id}>
              <button type="button" className={isOpen ? 'read' : ''} aria-pressed={one.id === id} onClick={() => open(one.id)}>
                <Icon name={isOpen ? 'open' : 'mail'} />
                <span><b lang="en">{one.id}</b>{!isOpen && <i>{costs.open} h</i>}</span>
                <small>{kindNames[one.kind]}</small>
                {mark && <strong>{signs[mark]}</strong>}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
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
    <section className="nlg-case" aria-label="The open request">
      <div className="nl-title">
        <h2 className="nl-big" lang="en">NL-{id}</h2>
        <p><span>{kindNames[one.kind]}</span>, <span lang="en">{one.contact}, {messages[id]![0]}</span></p>
      </div>
      <div className="nlg-chat">
        <div className="nlg-bubble">
          <h3 lang="en">{one.contact}</h3>
          <p className="nl-message">“{messages[id]![1]}”</p>
        </div>
        <div className="nlg-bubble ours">
          <h3>What Northline replied</h3>
          <p>{sentText(one)}</p>
        </div>
      </div>
      <div className="nlg-screen">
        <h3>What the tracking API returns</h3>
        <p lang="en"><b>{paper.status}</b> <span>{stamp(paper.at)}</span></p>
      </div>
      {paper.scans && <Trail one={one} scans={paper.scans} />}
      {work.evidence.includes('threads') && working && (
        <div className="nlg-bubble">
          <h3>What happened next in the thread</h3>
          <p>{nextText(one, paper.why)}</p>
        </div>
      )}
      {working && (
        <div className="nlg-verdict">
          <h3>Was that reply right?</h3>
          <Picks label="Was that reply right?" options={[{ id: 'right', name: 'The reply was right' }, { id: 'wrong', name: 'The reply was wrong' }] as const} is={(as) => work.marks[id] === as} pick={(as) => act({ do: 'mark', id, as })} />
        </div>
      )}
      <details className="nl-terms">
        <summary>How the reply was made, {minutes[one.kind]} minutes</summary>
        <div className="nl-column">
          <div role="group" aria-label="Steps of the reply" className="nl-steps">
            {steps.map(([time], i) => (
              <button key={time} type="button" className={`nl-button ${i < at ? 'nl-past' : ''}`} aria-pressed={i === at} onClick={() => setAt(i)}>{time}</button>
            ))}
          </div>
          <p role="status">{steps[at]![1]}</p>
        </div>
      </details>
      <Terms terms={requestTerms} />
    </section>
  );
}

function Ask({ desk: { work, seen, act }, id, who, onWho }: { desk: Desk; id: string; who: Person; onWho: (who: Person) => void }) {
  const hasDenise = work.evidence.includes('denise');
  const one = requestOf(id)!;
  const answers = work.asked.filter((asked) => asked.id === id);
  const later = EVIDENCE.filter((evidence) => !work.evidence.includes(evidence) && work.coming?.evidence !== evidence);
  const canCount = work.found.includes('contra') && work.evidence.includes('events') && !work.found.includes('count');
  const isAway = who === 'denise' && !hasDenise;
  return (
    <section className="nlg-ask" aria-label="Ask about this request">
      <h2 className="nl-mid">Ask about <span lang="en">NL-{id}</span>, {costs.ask} h each</h2>
      <div role="group" aria-label="Whom you ask" className="nlg-people">
        {PEOPLE.map((person) => (
          <button key={person} type="button" className={person} aria-pressed={person === who} onClick={() => onWho(person)}>
            <Icon name="person" />
            <b>{personNames[person][0]}</b>
            <small>{personNames[person][1]}</small>
          </button>
        ))}
      </div>
      {answers.filter((asked) => asked.who === who).map((asked) => (
        <div key={`${asked.what}${asked.knew}`} className="nlg-bubble">
          <h3>{questionNames[asked.what]}</h3>
          <p>{replyText(asked.who, asked.what, one, asked.knew, seen)}</p>
        </div>
      ))}
      {isAway ? <p className="nl-soft">Denise has no time booked with you yet.</p> : (
        <>
          <Picks label="Your question" small options={QUESTIONS.map((what) => ({ id: what, name: questionNames[what] }))} is={(what) => answers.some((asked) => asked.who === who && asked.what === what)} pick={(what) => act({ do: 'ask', id, who, what })} />
          <p className="nl-soft">{PATIENCE - work.asked.filter((asked) => asked.who === who).length} of {PATIENCE} questions left</p>
        </>
      )}
      {(canCount || later.length > 0 || work.coming) && (
        <div className="nl-column nl-line">
          {canCount && <button type="button" className="nl-button" onClick={() => act({ do: 'count' })}>Count it in a full week of events, {costs.count} h</button>}
          {work.coming && <p className="nl-soft"><b>{evidenceNames[work.coming.evidence][0]}</b>: on its way, two working days.</p>}
          {later.length > 0 && !work.coming && (
            <>
              <h3>Ask for more, {costs.later} h</h3>
              <Picks label="Ask for more" small options={later.map((evidence) => ({ id: evidence, name: evidenceNames[evidence][0] }))} is={() => false} pick={(evidence) => act({ do: 'later', evidence })} />
              <p className="nl-soft">{work.phase === 'after' ? 'It can be here within the hour now.' : 'It takes two working days to arrive.'}</p>
            </>
          )}
        </div>
      )}
    </section>
  );
}

/** What the player can show to somebody else. Only what has been found has a card, and nothing says how many there could be. */
export function Board({ desk: { work, seen } }: { desk: Desk }) {
  return (
    <section className="nlg-board" aria-label="What you can show">
      <h2 className="nl-mid">What you can show</h2>
      {work.found.length === 0 && <p className="nl-soft">Nothing yet.</p>}
      <ul>{work.found.map((finding) => <li key={finding}>{findingText(finding, seen)}</li>)}</ul>
    </section>
  );
}

export function RequestsPage({ desk, id, who, called, onWho }: { desk: Desk; id: string; who: Person | null; /** Grows when somebody was clicked in the depot. */ called: number; onWho: (who: Person) => void }) {
  const ask = useRef<HTMLDivElement>(null);
  useEffect(() => { if (called) ask.current?.scrollIntoView({ block: 'start' }); }, [called]);
  return (
    <div className="nlg-desk">
      <Inbox desk={desk} id={id} />
      <div className="nlg-file">
        <Case key={id} desk={desk} id={id} />
        <div ref={ask} className="nlg-asked"><Ask key={id} desk={desk} id={id} who={who ?? (desk.work.evidence.includes('denise') ? 'denise' : 'alan')} onWho={onWho} /></div>
      </div>
    </div>
  );
}
