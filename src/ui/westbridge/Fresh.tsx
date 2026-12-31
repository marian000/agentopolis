import { Fragment } from 'react';
import { choose, startStep } from '../../game/westbridge';
import { EXPECTS, kindNames, kindScore, rightIn, ruleName, topicInfo } from '../../levels/westbridge';
import { COUNT, KINDS, TOPICS, VERSIONS } from '../../sim/westbridge';
import { Panel, Picks } from '../northline/parts';
import { Table } from '../summit/parts';
import type { Desk } from './parts';

function Standard({ desk: { work } }: { desk: Desk }) {
  return <ul className="nl-decided">{TOPICS.map((topic) => <li key={topic}><b>{topicInfo[topic].name}</b><span>{work.standard[topic] ? ruleName(topic, work.standard[topic]) : 'No rule'}</span></li>)}</ul>;
}

/** One look at cases that nobody has seen, and then two decisions: a version, and what people keep. */
export function FreshPage({ desk }: { desk: Desk }) {
  const { seen, draft, act, go } = desk;
  const { fresh } = seen;
  if (!fresh) return (
    <div className="nl-page rw-half">
      <Panel title="Forty cases that nobody has looked at" big>
        <p>While you wrote your rules you saw what each one did to the scores. So the old forty can no longer tell how good a version is.</p>
        <p>These forty show whether your rules put the same version first on cases you have not seen. They cannot show whether the rules themselves are right.</p>
        <p><b>It works once.</b> <span>After that your rules stay as they are, and no more old cases are opened.</span></p>
        <button type="button" className="nl-go" onClick={() => act({ do: 'fresh' })}>Grade the new cases</button>
      </Panel>
      <Panel title="What they are graded by">
        <Standard desk={desk} />
        <p className="nl-soft">Without a rule nobody can grade a new answer, because there is no old reply to compare it with.</p>
        <button type="button" className="nl-button" onClick={() => go('answers')}>Back to the answers</button>
      </Panel>
    </div>
  );
  const { version, people, expect } = draft;
  const step = startStep(draft);
  const all = people.length === KINDS.length;
  return (
    <div className="nl-page rw-half">
      <Panel title="Forty new cases, by your rules" className="wb-fit" big>
        <Table label="The three versions" head={['Version', 'Old replies', 'Your rules', 'New cases']} rows={VERSIONS.map((one) => [
          `Version ${one}`, ...[seen.before[one], seen.now[one], fresh.grades[one]].map((grades, i) => <Fragment key={i}><b>{rightIn(grades)}</b> <small>of {grades.filter((grade) => grade !== null).length}</small></Fragment>),
        ] as const)} />
        <p className="nl-soft">With so few cases, a difference of three or four can be chance.</p>
        <Standard desk={desk} />
      </Panel>
      <Panel title="What starts on Monday" big>
        <h3>Which version</h3>
        <Picks label="Which version" options={VERSIONS.map((id) => ({ id, name: `Version ${id}` }))} is={(id) => id === version} pick={(id) => choose({ version: id })} />
        <h3>What people go on answering</h3>
        <Picks label="What people go on answering" wide options={KINDS.map((id) => ({ id, name: kindNames[id], note: version ? `Version ${version}: ${kindScore(seen, version, id)}` : `${seen.mix[id]} of ${COUNT}` }))} is={(id) => people.includes(id)} pick={(id) => choose({ people: people.includes(id) ? people.filter((one) => one !== id) : [...people, id] })} />
        <p className="nl-soft">People follow your rules. Where there is none, they go on as they always did.</p>
        {!all && (
          <>
            <h3>What do you tell Loretta?</h3>
            <p>Of a hundred answers from the assistant, this many will be right.</p>
            <Picks label="What do you tell Loretta?" options={EXPECTS.map((id) => ({ id, name: `${id}%` }))} is={(id) => id === expect} pick={(id) => choose({ expect: id })} />
          </>
        )}
        <button type="button" className="nl-go" disabled={!step} onClick={() => step && act(step)}>{all ? 'Leave everything to people' : !version ? 'Choose a version first' : !step ? 'Say a number first' : 'Start it'}</button>
      </Panel>
    </div>
  );
}
