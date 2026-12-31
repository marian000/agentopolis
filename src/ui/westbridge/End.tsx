import { another } from '../../game/westbridge';
import { brokenIn, CLOSE, dollars, headText, kindNames, lessonsOf, lorettaEnds, percent, shareOf, topicInfo } from '../../levels/westbridge';
import { COUNT, TOPICS, WEEK } from '../../sim/westbridge';
import { Panel } from '../northline/parts';
import { Table } from '../summit/parts';
import type { Desk } from './parts';

/** Three results that are never added up, and one version that has four scores. */
export function EndPage({ desk: { client, work, seen: { end } } }: { desk: Desk }) {
  if (!end) return null;
  const { plan, week, before, scores, expect, unwritten } = end;
  const share = shareOf(week);
  const broken = brokenIn(week);
  const lines: readonly (readonly [string, number, number])[] = [
    ['Compared with the old replies', scores.replies, COUNT], ['By your rules, old cases', scores.standard, COUNT], ...(scores.graded ? [['By your rules, new cases', scores.fresh, scores.graded] as const] : []), ['In the first week', week.right, week.answered],
  ];
  return (
    <div className="nl-page nl-end">
      <section className="nl-result" aria-label="The result">
        <p className="sm-head">{headText(end)}</p>
        <p>{share === null ? 'The assistant has nothing to do.' : `Version ${plan.version} answered ${week.answered} of ${WEEK} requests in its first week.`}</p>
        <p><b>Loretta</b> <span>{lorettaEnds(end)}</span></p>
        {share !== null && <p>You had told her {expect}%. {Math.abs(share - expect) <= CLOSE ? 'That was close.' : share < expect ? 'That was too much.' : 'It went better.'}</p>}
      </section>
      <div className="nl-stack">
        <div className="sm-three">
          <section className="nl-panel" aria-label="Right answers">
            <h2 className="nl-mid">Right answers</h2>
            <p className="sm-num">{week.right} of {week.answered}</p>
            <p>from the assistant</p>
          </section>
          <section className={`nl-panel ${broken ? 'sm-broken' : ''}`} aria-label="Wrong promises">
            <h2 className="nl-mid">Wrong promises</h2>
            <p className="sm-num">{broken}</p>
            <p>They cost {dollars(week.lost)}. Before, it was {dollars(before.lost)} a week.</p>
          </section>
          <section className="nl-panel" aria-label="Left to people">
            <h2 className="nl-mid">Left to people</h2>
            <p className="sm-num">{week.people} of {WEEK}</p>
            <p>{plan.people.length ? plan.people.map((kind, i) => <span key={kind}>{i > 0 && ', '}{kindNames[kind]}</span>) : 'The assistant answers everything.'}</p>
          </section>
        </div>
        {share !== null && (
          <Panel title="One version, and what it is worth" big>
            <div className="wb-scores">
              {lines.map(([name, right, of]) => <p key={name}><span>{name}</span><i aria-hidden="true"><u style={{ width: `${(100 * right) / of}%` }} /></i><b>{percent(right, of)}%</b></p>)}
            </div>
            <p>The version is the same in every line. Only the question changes.</p>
            {unwritten.length > 0 && <p className="nl-soft">Of the new cases, only those count here that could be graded: {scores.graded} of {COUNT}.</p>}
          </Panel>
        )}
        <Panel title="What happened in the week" className="wb-fit">
          <Table label="What happened in the week" head={['', 'This week', 'Before']} rows={[
            ...TOPICS.map((topic) => [`Promised wrongly: ${topicInfo[topic].name}`, week.broken[topic], before.broken[topic]] as const),
            ['Held back without need, so the customer wrote again', week.needless, before.needless],
            ['Answered something that nobody asked', week.slips, before.slips],
          ]} />
        </Panel>
        <Panel title="What counts as right?" big>{lessonsOf(client, work, end).map((text) => <p key={text}>{text}</p>)}</Panel>
        <Panel title="A question from an interview">
          <p className="nl-quote">“The client asks for 95% correct. What do you ask before you measure anything?”</p>
          <p className="nl-soft">Say it aloud, with one case from here as your example.</p>
        </Panel>
        <section className="nl-panel" aria-label="What next">
          <div className="nl-row">
            <button type="button" className="nl-go" onClick={() => another(false)}>Another Westbridge</button>
            <button type="button" className="nl-button" onClick={() => another(true)}>Do this one again</button>
          </div>
          <p className="nl-soft">In another one Harriet and Vince quarrel over the same words, and something else is right. All firms, people and numbers are invented. In real life grading again takes days, and three old cases are not enough to settle a rule.</p>
          <p>The next client has an agent that stops halfway: <a className="nl-button" href="#/bluebird">Go to Bluebird Travel</a></p>
          <p>After this come many firms, and all of them stay with you: <a className="nl-button" href="#/career">On your own</a></p>
        </section>
      </div>
    </div>
  );
}
