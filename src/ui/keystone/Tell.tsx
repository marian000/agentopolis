import { choose, tellStep } from '../../game/keystone';
import { SURE } from '../../game/northline';
import { hoursOf, ruleText } from '../../levels/keystone';
import { COUNT, sameRule } from '../../sim/keystone';
import { Panel, Picks } from '../northline/parts';
import type { Desk } from './parts';

/** What the player puts on the table, with Marcia and Curtis both there. */
export function TellPage({ desk: { work, seen, draft, act, go } }: { desk: Desk }) {
  const step = tellStep(work, draft);
  const kept = work.rule.who === 'folder';
  return (
    <div className="nl-page rw-half">
      <Panel title="What you recommend" big>
        <ul className="nl-findings">{ruleText(work.rule).map((text) => <li key={text}>{text}</li>)}</ul>
        {!kept && <p>{hoursOf(seen.now.hours)} of people’s time a week, instead of {hoursOf(seen.before.hours)}. {seen.now.waits} of {COUNT} bills wait for a person.</p>}
        {!sameRule(draft.rule, work.rule) && <p className="nl-example">On your drawing board stand other rules. They are not built, so they do not count.</p>}
        <button type="button" className="nl-button" onClick={() => go('rules')}>Change it</button>
      </Panel>
      {kept ? (
        <Panel title="You leave it as it is">
          <p>The agent prepares, and Joyce checks everything in the folder. That is an answer too, and Marcia keeps paying for both.</p>
          <button type="button" className="nl-go" onClick={() => step && act(step)}>Recommend the folder</button>
        </Panel>
      ) : (
        <Panel title="Marcia and Curtis are both there">
          <h3>How sure are you that no supplier can write their own proof?</h3>
          <Picks label="How sure are you?" options={SURE.map((id) => ({ id, name: `${id}%` }))} is={(id) => id === draft.sure} pick={(sure) => choose({ sure })} />
          {!step && <p className="nl-soft">Say how sure you are first.</p>}
          <button type="button" className="nl-go" disabled={!step} onClick={() => step && act(step)}>Recommend it</button>
        </Panel>
      )}
    </div>
  );
}
