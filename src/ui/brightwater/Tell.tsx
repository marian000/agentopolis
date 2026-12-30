import { choose, EXPECTED, tellStep } from '../../game/brightwater';
import { SURE } from '../../game/northline';
import { hoursText } from '../../levels/northline';
import { assumedText, keyOf, messageTexts, ruleInfo, ruleTitles, supportInfo, visitInfo } from '../../levels/brightwater';
import type { Rule } from '../../sim/brightwater';
import { Panel, Picks } from '../northline/parts';
import { Ruth, type Desk } from './parts';

/** The rule and the visits, in words. */
export function Decided({ desk: { work: { plan } } }: { desk: Desk }) {
  return (
    <ul className="nl-decided">
      {(Object.keys(ruleTitles) as (keyof Rule)[]).map((part) => (
        <li key={part}><span>{ruleTitles[part]}</span><b>{(ruleInfo[part] as Readonly<Record<string, readonly [string, string]>>)[keyOf(plan.rule, part)]![0]}</b></li>
      ))}
      <li><span>When does somebody drive out?</span><b>{visitInfo[plan.visit][0]}</b></li>
    </ul>
  );
}

/** A week on paper, one message that the program does not answer, and a guess. */
export function TellPage({ desk }: { desk: Desk }) {
  const { save: { draft }, client, work, seen, act } = desk;
  const step = tellStep(client, work, draft);
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <Ruth desk={desk} page="tell" />
        <Panel title="An ordinary week, on paper">
          <ul className="nl-week"><li><b>{hoursText(seen.estimate.net)}</b> <span>of staff time saved in a week</span></li></ul>
          <h3>This number takes for granted</h3>
          <ul className="nl-findings">{seen.assumed.map((one) => <li key={one}>{assumedText[one]}</li>)}</ul>
        </Panel>
      </div>
      <div className="nl-stack">
        <Panel title="What you recommend" big>
          <Decided desk={desk} />
          <p>{seen.support ? <>Northline: <b>{supportInfo[seen.support][0]}</b></> : 'Mark at Northline is still waiting for your answer. Without one, it is a no.'}</p>
        </Panel>
        <Panel title="Karen asks: “What does it do when it does not know?”">
          {seen.refused.length ? (
            <>
              <p>Show her one message that your program leaves to a person.</p>
              <Picks label="The message that you show" wide options={seen.refused.map((id) => ({ id, name: messageTexts[id]![0], note: messageTexts[id]![1] }))} is={(id) => id === draft.show} pick={(id) => choose({ show: id })} />
            </>
          ) : <p>You have nothing to show. Your program has an answer to each of the twelve messages.</p>}
        </Panel>
        <Panel title="What you expect">
          <div className="nl-expect">
            <div>
              <h3>Staff time really saved in a week, four weeks from now</h3>
              <Picks label="Staff time really saved" options={EXPECTED.map((id) => ({ id, name: id < 0 ? 'A loss' : id ? `${id} h` : 'About nothing' }))} is={(id) => id === draft.value} pick={(id) => choose({ value: id })} />
            </div>
            <div>
              <h3>How sure are you?</h3>
              <Picks label="How sure are you?" options={SURE.map((id) => ({ id, name: `${id}%` }))} is={(id) => id === draft.sure} pick={(id) => choose({ sure: id })} />
            </div>
          </div>
          {seen.due > 0 ? <p className="nl-soft">Karen pays for a report. Counts that it still needs: {seen.due}</p> : !step && <p className="nl-soft">{seen.refused.length ? 'Choose what you show and what you expect.' : 'Choose what you expect.'}</p>}
          <button type="button" className="nl-go" disabled={!step || seen.due > 0} onClick={() => step && act(step)}>Recommend it to Karen</button>
        </Panel>
      </div>
    </div>
  );
}
