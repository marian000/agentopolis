import { useMemo } from 'react';
import { another } from '../../game/harbor';
import { danaEnds, factInfo, foundText, hardest, headText, hours, kindNames, lessonsOf, lettersText, lostText, missedOf, danaLine, rangeText, sentenceNames, signed, tellsText, tiltIn, worstSentence } from '../../levels/harbor';
import { DRAWS, endOf, FACTS, KINDS, reading, seenOf } from '../../sim/harbor';
import { Panel } from '../northline/parts';
import { Axis, placeOf, type Desk } from './parts';

/** Three results that are judged apart, and only then the truth. */
export function EndPage({ desk: { firm, work, shown } }: { desk: Desk }) {
  const end = useMemo(() => endOf(firm, work), [firm, work]);
  if (!end || !shown) return null;
  const worst = worstSentence(end), missed = missedOf(firm, work), hard = hardest(end), all = seenOf(firm, FACTS);
  return (
    <div className="nl-page nl-end">
      <section className="nl-result" aria-label="The result">
        <p className="sm-head">{headText(end)}</p>
        <p><b>Dana</b> <span>{danaEnds(end, work)}</span></p>
        <p>From an assistant that does nothing you expected <b>{tiltIn[work.ran!.tilt]}</b>. This plan would show <b>{tiltIn[end.tilt]}</b>.</p>
      </section>
      <div className="nl-stack">
        <div className="sm-three">
          <section className="nl-panel" aria-label="The comparison"><h2 className="nl-mid">The comparison</h2><p className="sm-num">{end.tells[hard].right} of {DRAWS}</p><p>other fortnights would have led you to a true sentence, for the harder kind</p></section>
          <section className={`nl-panel ${worst === 'over' ? 'sm-broken' : ''}`} aria-label="The sentence"><h2 className="nl-mid">The sentence</h2><p className="sm-num">{sentenceNames[worst][0]}</p><p>{sentenceNames[worst][1]}</p></section>
          <section className="nl-panel" aria-label="The year"><h2 className="nl-mid">The year</h2><p className="sm-num">{hours(end.year)}</p><p>The best decision: {hours(end.best)}. The licence for everything: {hours(end.all)}. For nothing: {hours(end.none)}.</p></section>
        </div>
        <Panel title="What you wrote, and what you saw">
          <ul className="hb-lines">
            {KINDS.map((kind) => (
              <li key={kind}>
                <p><b>{danaLine[kind][work.sent!.say[kind]]}</b></p>
                <p>{rangeText(reading(shown[kind].limits, shown[kind].result.gap))}</p>
                <p><b>{sentenceNames[end.sentence[kind]][0]}.</b> <span>{sentenceNames[end.sentence[kind]][1]}</span></p>
              </li>
            ))}
          </ul>
          <p className="nl-soft">The price is half a minute. A range on one side of it tells something. A range on both sides cannot tell.</p>
        </Panel>
        <Panel title="The same plan in 40 other fortnights">
          <p>Every dot is a gap that you could have seen. Chance spreads the dots. When their middle stands away from the green line, that is not chance: something in this plan has moved them all.</p>
          {KINDS.map((kind) => (
            <section key={kind} className="hb-more" aria-label={kindNames[kind]}>
              <h3>{kindNames[kind]}</h3>
              <Axis tall label={tellsText(end.tells[kind])}>
                {end.elsewhere[kind].map((gap, at) => <i key={at} className="hb-dot" style={{ left: `${placeOf(gap)}%`, top: `${8 + ((at * 7) % 10) * 8}%` }} />)}
                <i className="hb-truth" style={{ left: `${placeOf(firm.saves[kind])}%` }} /><i className="hb-gap" style={{ left: `${placeOf(shown[kind].result.gap)}%` }} />
              </Axis>
              <p>You saw <b>{signed(shown[kind].result.gap)}</b>. In truth it is <b>{signed(firm.saves[kind])}</b> minutes a reply. <span>{tellsText(end.tells[kind])}</span></p>
            </section>
          ))}
          <p className="hb-key"><i className="hb-gap" /> <span>what you saw</span> <i className="hb-truth" /> <span>what it really saves</span> <i className="hb-worth" /> <span>half a minute, the price</span></p>
        </Panel>
        <Panel title="What else was going on">
          <ul className="hb-lines">
            {missed.map((fact) => <li key={fact}><b>{factInfo[fact].who}</b> <span>{foundText(fact, all)}</span></li>)}
            {!missed.length && <li>Nothing that you had not asked about.</li>}
            <li>{work.sent!.choice.clean ? 'Somebody has read every template. No letter promises the old warranty any more.' : lettersText(firm.letters)}</li>
          </ul>
          <p><b>What the two weeks cost:</b> <span>{lostText(end.lost)}</span></p>
        </Panel>
        <Panel title="Would it have happened anyway?" big>{lessonsOf(end).map((text) => <p key={text}>{text}</p>)}</Panel>
        <Panel title="A question from an interview">
          <p className="nl-quote">“Time per case is down by 20% since we went live. How do you find out whether that was us?”</p>
          <p className="nl-soft">Say it aloud, with Harbor as your example.</p>
        </Panel>
        <section className="nl-panel" aria-label="What next">
          <div className="nl-row">
            <button type="button" className="nl-go" onClick={() => another(false)}>Another Harbor</button>
            <button type="button" className="nl-button" onClick={() => another(true)}>Do this one again</button>
          </div>
          <p className="nl-soft">In another one something else is going on, and it is worth asking somebody else. All firms, people and numbers are invented. A real comparison often runs longer than two weeks, also counts how good the replies are, and asks the people first.</p>
          <p>The next client has a person who approves everything: <a className="nl-button" href="#/cedar">Go to Cedar Basin</a></p>
          <p>After this come many firms, and all of them stay with you: <a className="nl-button" href="#/career">On your own</a></p>
        </section>
      </div>
    </div>
  );
}
