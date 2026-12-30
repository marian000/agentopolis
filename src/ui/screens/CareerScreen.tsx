import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/space-grotesk';
import { useState } from 'react';
import { begin, choose, doStep, noDraft, useCareer } from '../../game/career';
import { careerTerms, moneyText, refusalText } from '../../levels/career';
import { EXTRA, HOURS, LIVING, needOf, visible, type Step } from '../../sim/career';
import { MonthPage } from '../career/Month';
import { Money, type Desk, type Page } from '../career/parts';
import { TownMap } from '../career/TownMap';
import { RecordPage } from '../career/Record';
import { SystemsPage } from '../career/Systems';
import '../northline/northline.css';
import { Panel, Terms } from '../northline/parts';

const pageNames: Readonly<Record<Page, string>> = { month: 'This month', systems: 'Your systems', record: 'Your record' };

/** The career: a month at a time, without a last month. */
export default function CareerScreen() {
  const { begun, state, draft, unsaved } = useCareer();
  const seen = visible(state);
  const [page, setPage] = useState<Page>('month');
  const [note, setNote] = useState('');
  function go(next: Page) {
    setPage(next);
    setNote('');
    window.scrollTo(0, 0);
  }
  function act(step: Step): boolean {
    const refusal = doStep(step);
    setNote(refusal ? refusalText(refusal) : '');
    if (!refusal && (step.do === 'next' || step.do === 'take')) window.scrollTo(0, 0);
    return !refusal;
  }
  const books = seen.books;
  const gain = books.length ? books.at(-1)!.money - (books.at(-2)?.money ?? 0) : undefined;
  const desk: Desk = { seen, draft, act, go, hours: (step) => needOf(state, step) };
  return (
    <div className="nl">
      <header>
        <h1>On your own</h1>
        {begun && <p><b>Month {seen.month + 1}</b></p>}
        {begun && (
          <nav aria-label="Pages of your work">
            {(Object.keys(pageNames) as Page[]).map((one) => <button key={one} type="button" aria-pressed={one === page} onClick={() => { if (one === 'month' && page === 'month') choose(noDraft); go(one); }}>{pageNames[one]}</button>)}
          </nav>
        )}
        {begun && <p className="nl-left ca-money"><b><Money amount={seen.money} /></b>{gain !== undefined && <span className={`ca-delta ${gain < 0 ? 'down' : ''}`}>{gain < 0 ? '−' : '+'}{moneyText(Math.abs(gain))} last month</span>} <span>{seen.own} h left</span>{seen.left > seen.own && <> <span>and {seen.left - seen.own} h to buy</span></>}</p>}
      </header>
      {begun && <div className="nl-time" aria-hidden="true"><i style={{ width: `${Math.min(100, (100 * (seen.used + seen.promised)) / HOURS)}%` }} /></div>}
      <div role="status" className="nl-says">{unsaved && <p className="nl-note">Your browser keeps nothing. This work is lost when you close the tab.</p>}{note && <p className="nl-note">{note}</p>}</div>
      {!begun && (
        <div className="nl-page nl-promise">
          <div className="nl-stack">
            <Panel title="You work for yourself now" big>
              <p>Firms write to you every month. All of them want an AI. Some need one, some need something else, and you have {HOURS} hours.</p>
              <p>What you leave behind goes on without you, or it does not. The programs that your clients use change, and then somebody has to be there.</p>
              <button type="button" className="nl-go" onClick={begin}>Open the first letters</button>
            </Panel>
          </div>
          <div className="nl-stack">
            <TownMap desk={desk} onLetter={begin} />
            <Panel title="A month">
              <ul className="nl-week">
                <li><b>{HOURS} h</b> <span>of work. You may buy {EXTRA} more once you have money</span></li>
                <li><b>{moneyText(LIVING)}</b> <span>for your living and your tools, every month</span></li>
                <li><b>1–3</b> <span>letters. You may refuse all of them</span></li>
              </ul>
              <p>There is no last month. Stop whenever you like, everything is kept.</p>
              <Terms terms={careerTerms} />
            </Panel>
          </div>
        </div>
      )}
      {begun && page === 'month' && <MonthPage desk={desk} />}
      {begun && page === 'systems' && <SystemsPage desk={desk} />}
      {begun && page === 'record' && <RecordPage desk={desk} />}
    </div>
  );
}
