import { useState } from 'react';
import { startOver } from '../../game/career';
import { careerTerms, missedNames, moneyText } from '../../levels/career';
import { guessesOf, HELPS, missedOf, type Job } from '../../sim/career';
import { Panel, Terms } from '../northline/parts';
import type { Desk } from './parts';

/** What came of the work so far. No mark: numbers that the player can judge. */
export function RecordPage({ desk }: { desk: Desk }) {
  const { seen, go } = desk;
  const [sure, setSure] = useState(false);
  // Every job that has run for a month shows all its facts, so this counts only what is known.
  const jobs = seen.jobs.filter(({ saved }) => saved !== null) as unknown as readonly Job[];
  const helped = jobs.filter(({ firm, saved }) => saved! >= firm.loses * HELPS);
  const missed = missedOf({ jobs });
  const years = Array.from({ length: Math.ceil(seen.books.length / 12) }, (_, i) => seen.books.slice(i * 12, i * 12 + 12));
  return (
    <div className="nl-page rw-half">
      <div className="nl-stack">
        <Panel title="Your firm so far" big>
          {!years.length ? <p>Nothing yet. The first month has to end first.</p> : (
            <div className="ca-scroll">
              <table className="ca-paper">
                <thead><tr><th>Year</th><th>Money at the end</th><th>Systems in use</th><th>Without you</th><th>From looking after</th></tr></thead>
                <tbody>{years.map((all, i) => { const last = all.at(-1)!; return <tr key={i}><td>{i + 1}</td><td>{moneyText(last.money)}</td><td>{last.standing}</td><td>{last.free}</td><td>{moneyText(all.reduce((sum, one) => sum + one.support, 0))}</td></tr>; })}</tbody>
              </table>
            </div>
          )}
          <p>You have taken {seen.jobs.length} clients. {helped.length} of the {jobs.length} systems that have run helped their firm.</p>
        </Panel>
        <Panel title="What you did not look at">
          {missed.length ? <><p>In the systems that did not help, this decided it, and you had not looked:</p><ul className="nl-week">{missed.map(({ fact, times }) => <li key={fact}><b>{times}</b> <span>{missedNames[fact]}</span></li>)}</ul></> : <p>Nothing so far that cost you a client.</p>}
        </Panel>
      </div>
      <div className="nl-stack">
        <Panel title="How well you know yourself">
          <p>How often you were right when you said how sure you were.</p>
          <table className="ca-paper">
            <thead><tr><th>You said</th><th>Times</th><th>It helped</th></tr></thead>
            <tbody>{guessesOf({ jobs }).map(({ sure: said, said: times, right }) => <tr key={said}><td>{said}%</td><td>{times}</td><td>{right}</td></tr>)}</tbody>
          </table>
          <p className="nl-soft">Fewer than ten in a row say little.</p>
        </Panel>
        <Panel title="Words and honest limits">
          <Terms terms={careerTerms} />
          <p>The firms, the prices and the hours are invented. Real clients pay late, change their minds and rarely write such short letters. Here every fact is simply true or not. At a real firm you find out by degrees.</p>
        </Panel>
        <Panel title="Another career">
          {sure ? <><p>This career is gone then, with all its clients. That cannot be undone.</p><div className="nl-row"><button type="button" className="nl-button" onClick={() => { startOver(); go('month'); }}>Begin again anyway</button><button type="button" className="nl-button" onClick={() => setSure(false)}>Keep this one</button></div></> : <button type="button" className="nl-button" onClick={() => setSure(true)}>Begin again with other firms</button>}
        </Panel>
      </div>
    </div>
  );
}
