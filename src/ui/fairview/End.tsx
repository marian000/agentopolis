import { useMemo } from 'react';
import { another, turnOf, useFairview } from '../../game/fairview';
import { answerText, causeNames, cratesText, headText, idleText, letterText, settingText, singleText, toldOf, turnText, wantText } from '../../levels/fairview';
import { CRATES, DAYS, endOf, INK, lostIn, openedOf, PENCIL } from '../../sim/fairview';
import { Panel } from '../northline/parts';
import type { Desk } from './Papers';

/** First what the player can say, then what was true, then how they went about it. */
export function EndPage({ desk: { town, work } }: { desk: Desk }) {
  const { run, steps, before } = useFairview();
  const end = useMemo(() => endOf(town, work), [town, work]);
  const turn = useMemo(() => turnOf({ run, steps, before }), [run, steps, before]);
  if (!end || !work.said) return null;
  const mine = openedOf(town, work).slice(2), { result } = end;
  const lost = Array.from({ length: CRATES }, (_, crate) => lostIn(town, crate)).filter(Boolean).length;
  return (
    <div className="nl-page nl-end">
      <section className="nl-result" aria-label="The result">
        <p className="sm-head">{headText(end)}</p>
        <p>You wrote: <b>{causeNames[work.said.cause]}</b></p>
      </section>
      <div className="nl-stack">
        <div className="sm-three">
          <section className="nl-panel" aria-label="Lost clauses within reach"><h2 className="nl-mid">Lost clauses within reach</h2><p className="sm-num">{result.kept}</p><p>{result.most === 1 ? 'One was possible.' : `${result.most} were possible.`}</p></section>
          <section className={`nl-panel ${result.gone ? 'sm-broken' : ''}`} aria-label="Lost clauses in storage"><h2 className="nl-mid">Lost clauses in storage</h2><p className="sm-num">{result.gone}</p><p>The register says “none” for each.</p></section>
          <section className="nl-panel" aria-label="Walt’s days"><h2 className="nl-mid">Walt’s days</h2><p className="sm-num">{result.days}</p><p>{result.idle ? idleText(result.idle, result.idle * DAYS) : 'None of them for nothing.'}</p></section>
        </div>
        <Panel title="What you can tell Lorraine">
          <ul className="hb-lines">
            {toldOf(end, work.place!, town.found[0].scanner).map((text) => <li key={text}>{text}</li>)}
            <li>{letterText(work.said.letter, end)}</li>
          </ul>
        </Panel>
        <Panel title="What really happened">
          <p className="nl-soft">This arrived on Monday. At a real client it might never arrive.</p>
          <ul className="hb-lines">
            <li>{settingText(town.truth)}</li>
            {cratesText(end, lost).map((text) => <li key={text}>{text}</li>)}
            <li>The 97% was true. It says how sure the program was of the images it got. It cannot know about an image that it never got.</li>
          </ul>
        </Panel>
        <Panel title="How you went about it">
          <ol className="fv-asked">{mine.map((deed) => <li key={deed.no}><span>{wantText(deed)}</span>: <b>{answerText(deed)}</b></li>)}</ol>
          <p>{singleText(end.single, mine.length)}</p>
          <p>You choose the next case so that the stories you still believe predict different results. This is a controlled comparison.</p>
          {turn && <p>{turnText(turn)}</p>}
          <p className="nl-soft">To say how much is wrong, you would need deeds drawn by chance. Even 150 drawn that way, all of them right, leave room for about 800 wrong ones in 40,000.</p>
        </Panel>
        <Panel title="A question from an interview">
          <p className="nl-quote">“Your pipeline reports high confidence and a customer finds two errors. What is the third case you look at, and why that one?”</p>
          <p className="nl-soft">Say it aloud, with Fairview as your example.</p>
        </Panel>
        <section className="nl-panel" aria-label="What next">
          <div className="nl-row">
            <button type="button" className="nl-go" onClick={() => another(false)}>Another Fairview</button>
            <button type="button" className="nl-button" onClick={() => another(true)}>Do this one again</button>
          </div>
          <p className="nl-soft">In another one something else may have happened. All firms, people and numbers are invented. Real scanners decide by how dark a page is, so some ink would be lost too. In each crate here, {PENCIL} deeds have a clause in pencil on the back and {INK} have one in ink.</p>
          <p>After this come many firms, and all of them stay with you: <a className="nl-button" href="#/career">On your own</a></p>
        </section>
      </div>
    </div>
  );
}
