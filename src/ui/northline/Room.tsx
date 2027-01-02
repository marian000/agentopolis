import { useState } from 'react';
import { promiseIn } from '../../game/northline';
import { answerText, demoStory, lastText, messages, modelInfo } from '../../levels/northline';
import { costs, FIRST, requestOf } from '../../sim/northline';
import { Panel, PromiseForm, type Desk } from './parts';

export function PromisePage({ desk }: { desk: Desk }) {
  const { save: { draft }, work, act } = desk;
  const promise = promiseIn(draft);
  const now = work.promise;
  const changed = promise && now && (promise.metric !== now.metric || promise.scope !== now.scope || promise.unclear !== now.unclear);
  return (
    <div className="nl-stack">
      <Panel title="The demonstration" big>
        <p>Ellen, Mark from operations and Denise will be in the room. The last candidate that you tested answers a real request.</p>
        <p className="nl-soft">Hours that you leave free give your engineers a head start: one hour for every two.</p>
        <button type="button" className="nl-go" onClick={() => act({ do: 'demo' })}>Go to the demonstration</button>
      </Panel>
      <Panel title="What Ellen expects" big>
        <PromiseForm draft={draft} />
        {changed ? (
          <button type="button" className="nl-button" onClick={() => act({ do: 'promise', promise })}>Call Ellen and change it, {costs.promise} h</button>
        ) : (
          <p className="nl-soft">This is what you wrote to her. A change is a call with Ellen and costs {costs.promise} h.</p>
        )}
      </Panel>
    </div>
  );
}

/** The demonstration, one voice after the other. */
export function DemoPage({ desk: { work, seen, act } }: { desk: Desk }) {
  const [said, setSaid] = useState(0);
  if (!seen.demo) return null;
  const { model, answer, rule, delivered } = seen.demo;
  const { good, ellen, denise, often } = demoStory(seen.demo, work.found.includes('count') ? seen.misleading : null);
  return (
    <div className="nlg-sheet">
      <h2 className="nl-big">{modelInfo[model].name} answers NL-{FIRST}</h2>
      <div className="nlg-bubble">
        <h3 lang="en">{requestOf(FIRST)!.contact}</h3>
        <p>“{messages[FIRST]![1]}”</p>
      </div>
      <p className="nl-answer">{answerText(requestOf(FIRST)!, answer, rule, delivered)}</p>
      <p className="nl-soft">{work.runs.length ? lastText(seen) : 'You ran no test. You show the rules on one request.'}</p>
      <div className="nlg-voices" role="log" aria-label="The room">
        {said > 0 && <div className="nlg-bubble ellen"><h3>Ellen</h3><p>{ellen}</p></div>}
        {said > 1 && <div className="nlg-bubble denise"><h3>Denise</h3><p>{denise}</p></div>}
        {said > 1 && !good && <p className="nl-message">The candidate, the tracking system and the old reply agree. The customer is right.</p>}
        {said > 2 && <div className="nlg-bubble ellen"><h3>Ellen</h3><p>{often}</p></div>}
        {said > 2 && <p>Ellen decides tomorrow morning. You have six hours.</p>}
      </div>
      {said < 3
        ? <button type="button" className="nl-go" onClick={() => setSaid(said + 1)}>{said === 0 ? 'Look at the room' : 'Go on'}</button>
        : <button type="button" className="nl-go" onClick={() => act({ do: 'back' })}>Back to work</button>}
    </div>
  );
}
