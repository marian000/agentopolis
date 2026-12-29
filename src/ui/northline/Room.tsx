import { promiseIn } from '../../game/northline';
import { answerText, demoStory, lastText, messages, modelInfo } from '../../levels/northline';
import { costs, FIRST, requestOf } from '../../sim/northline';
import { Findings } from './Requests';
import { Panel, PromiseForm, Ruth, type Desk } from './parts';

export function PromisePage({ desk }: { desk: Desk }) {
  const { save: { draft }, work, seen, act } = desk;
  const promise = promiseIn(draft);
  const now = work.promise;
  const changed = promise && now && (promise.metric !== now.metric || promise.scope !== now.scope || promise.unclear !== now.unclear);
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <Ruth work={work} seen={seen} metric={draft.metric} plan={null} />
        <Findings desk={desk} />
      </div>
      <div className="nl-stack">
        <Panel title="What Ellen expects" big>
          <PromiseForm draft={draft} />
          {changed ? (
            <button type="button" className="nl-button" onClick={() => act({ do: 'promise', promise })}>Call Ellen and change it, {costs.promise} h</button>
          ) : (
            <p className="nl-soft">This is what you wrote to her. A change is a call with Ellen and costs {costs.promise} h.</p>
          )}
        </Panel>
        <Panel title="The demonstration" big>
          <p>Ellen, Mark from operations and Denise will be in the room. The last candidate that you tested answers a real request.</p>
          <p className="nl-soft">Hours that you leave free give your engineers a head start: one hour for every two.</p>
          <button type="button" className="nl-go" onClick={() => act({ do: 'demo' })}>Go to the demonstration</button>
        </Panel>
      </div>
    </div>
  );
}

export function DemoPage({ desk: { work, seen, act } }: { desk: Desk }) {
  if (!seen.demo) return null;
  const { model, answer, rule, delivered } = seen.demo;
  const { good, ellen, denise, often } = demoStory(seen.demo, work.found.includes('count') ? seen.misleading : null);
  return (
    <div className="nl-demo">
      <section className="nl-panel" aria-label="The answer">
        <h2 className="nl-big">{modelInfo[model].name} answers NL-{FIRST}</h2>
        <p>“{messages[FIRST]![1]}”</p>
        <p className="nl-answer">{answerText(requestOf(FIRST)!, answer, rule, delivered)}</p>
        <p className="nl-soft">{work.runs.length ? lastText(seen) : 'You ran no test. You show the rules on one request.'}</p>
      </section>
      <section className="nl-panel nl-room" aria-label="The room">
        <p><b>Ellen</b> <span>{ellen}</span></p>
        <p><b>Denise</b> <span>{denise}</span></p>
        {!good && <p className="nl-message">The candidate, the tracking system and the old reply agree. The customer is right.</p>}
        <p>{often}</p>
        <p>Ellen decides tomorrow morning. You have six hours.</p>
        <button type="button" className="nl-go" onClick={() => act({ do: 'back' })}>Back to work</button>
      </section>
    </div>
  );
}
