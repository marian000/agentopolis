import { choose } from '../../game/westbridge';
import { westbridgeTerms } from '../../levels/westbridge';
import { COUNT, HOURS, OPEN, OWEN, WEEK } from '../../sim/westbridge';
import { Panel, Terms } from '../northline/parts';

/** A score that nobody can explain, and two people who read the same answer. */
export function StartPage({ begin }: { begin: () => void }) {
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <section className="nl-result" aria-label="What they say">
          <p><b>Loretta</b>, <span>head of customer care</span></p>
          <p className="rw-asks">“I promised the board 95%. Version A has 37 of 40. One more and we are there. Can it start on Monday?”</p>
          <p><b>Harriet</b>, <span>day shift</span></p>
          <p>“I read some of its answers. There are some that I would never send.”</p>
          <p><b>Vince</b>, <span>night shift</span></p>
          <p>“I read the same ones. I would send them. Others not.”</p>
        </section>
        <section className="nl-panel" aria-label="Words"><Terms terms={westbridgeTerms} /></section>
      </div>
      <div className="nl-stack">
        <Panel title="What does “right” mean here?" big>
          <p>Westbridge brings furniture to people’s homes. When something breaks, goes back or comes late, customers write.</p>
          <p>Three versions of an assistant have answered the same {COUNT} old cases. An answer counted as right when it said the same as the reply that somebody sent back then. Nobody has ever written down what a right answer is.</p>
          <ul className="nl-week">
            <li><b>{WEEK}</b> <span>requests a week</span></li>
            <li><b>37 of {COUNT}</b> <span>for version A, by the old replies</span></li>
            <li><b>{HOURS} h</b> <span>until Loretta needs an answer</span></li>
          </ul>
        </Panel>
        <Panel title="What you do">
          <p>Press the words in an answer that people quarrel over, or those that nobody asks about. Find out how such cases ended, and write down when these words are right. Then choose a version, and what people keep.</p>
          <p>Opening an old case takes {OPEN * 60} minutes, and going to Owen in finance {OWEN} hour. Reading answers and changing your rules is free.</p>
          <button type="button" className="nl-go" onClick={() => { choose({ begun: true }); begin(); }}>Read the answers</button>
        </Panel>
      </div>
    </div>
  );
}
