import { choose } from '../../game/summit';
import { monthly, summitTerms, type Seen } from '../../levels/summit';
import { HOURS, totalOf, WEEK } from '../../sim/summit';
import { Panel, Terms } from '../northline/parts';

/** What Karen asks for, and all that is left of the one who built it. */
export function StartPage({ seen, begin }: { seen: Seen; begin: () => void }) {
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <section className="nl-result" aria-label="What Karen asks for">
          <p><b>Karen</b>, <span>director</span></p>
          <p className="rw-asks">“It works. It costs {monthly(totalOf(seen.before.bill))} a month, it is slow, and nobody dares to touch it. Make it cheaper.”</p>
        </section>
        <section className="nl-panel" aria-label="Words"><Terms terms={summitTerms} /></section>
      </div>
      <div className="nl-stack">
        <Panel title="A system that somebody else has built" big>
          <p>Summit sells warranties for ovens, boilers and washing machines. Six parts read each claim, decide what Summit pays, and write the letter. After {seen.patience} seconds a customer stops waiting and calls Doug’s claims desk.</p>
          <p>The contractor has left. This is the whole handover note:</p>
          <p className="nl-quote">“Splitter, history reader, contract reader, amount, letter, reviewer. The history reader also fills in the old contract data. All green since April.”</p>
          <ul className="nl-week">
            <li><b>{WEEK}</b> <span>claims a week</span></li>
            <li><b>40</b> <span>old claims that you can send through any version you build</span></li>
            <li><b>{HOURS} h</b> <span>until you meet Karen again</span></li>
          </ul>
        </Panel>
        <Panel title="What you do">
          <p>Follow claims through the system, take out what is not needed, and tell Karen how the new version starts. Reading and replaying are free. Building and visiting people take hours.</p>
          <button type="button" className="nl-go" onClick={() => { choose({ begun: true }); begin(); }}>Open the system</button>
        </Panel>
      </div>
    </div>
  );
}
