import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/space-grotesk';
import { useState } from 'react';
import { doStep, planIn, useNorthline, workOf } from '../../game/northline';
import { evidenceNames, refusalText } from '../../levels/northline';
import { AFTER, BEFORE, DAY, FIRST, hoursLeft, leadHours, northlineOf, visible, type Step } from '../../sim/northline';
import { BenchPage } from '../northline/Bench';
import { Monday } from '../northline/Monday';
import '../northline/northline.css';
import type { Desk } from '../northline/parts';
import { RequestsPage } from '../northline/Requests';
import { DemoPage, PromisePage } from '../northline/Room';
import { TellPage } from '../northline/Tell';
import { WeeksPage } from '../northline/Weeks';

type Page = 'requests' | 'bench' | 'promise' | 'tell';
const pageNames: Readonly<Record<Page, string>> = { requests: 'Requests', bench: 'Test bench', promise: 'Your promise', tell: 'Recommendation' };

/** Ten days at Northline Freight. A simulator for grown-ups: its own look, no stars, no tour. */
export default function NorthlineScreen() {
  const save = useNorthline();
  const [page, setPage] = useState<Page>('requests');
  const [id, setId] = useState(FIRST);
  const [note, setNote] = useState('');
  const northline = northlineOf(save.run);
  const work = workOf(save);
  const { phase } = work;

  function go(next: Page) {
    setPage(next);
    setNote('');
    window.scrollTo(0, 0);
  }
  function act(step: Step): boolean {
    const refusal = doStep(step);
    if (refusal) {
      setNote(refusalText(refusal, step.do, phase));
      return false;
    }
    const after = workOf(useNorthline.getState());
    const came = work.coming && after.evidence.includes(work.coming.evidence) ? work.coming.evidence : null;
    setNote(came ? `${evidenceNames[came][0]}: it has arrived.` : '');
    if (after.phase !== phase) {
      setId(FIRST);
      setPage(after.phase === 'after' ? 'tell' : 'requests');
      window.scrollTo(0, 0);
    }
    return true;
  }
  const desk: Desk = {
    save, work, seen: visible(northline, work), act,
    open(next) {
      if (work.opened.includes(next) ? (setNote(''), true) : act({ do: 'open', id: next })) {
        setId(next);
        setPage('requests');
      }
    },
  };

  const working = phase === 'work' || phase === 'after';
  const pages: readonly Page[] = phase === 'after' ? ['tell', 'requests', 'bench'] : ['requests', 'bench', 'promise'];
  const now = pages.includes(page) ? page : pages[0]!;
  const plan = phase === 'after' ? planIn(save.draft) : null;
  const { payroll, property } = save.draft;
  const left = phase === 'day' ? BEFORE - DAY - (payroll ? leadHours.payroll[payroll] : 0) - (property ? leadHours.property[property] : 0) : hoursLeft(work);
  return (
    <div className="nl">
      <header>
        <h1 lang="en">Northline Freight</h1>
        <p><b>{phase === 'day' ? 'Monday, day 1 of 10' : phase === 'demo' ? 'Day 10, the demonstration' : phase === 'end' ? 'Ten weeks later' : `Day ${Math.min(10, 1 + Math.floor(work.used / DAY))} of 10`}</b></p>
        {working && (
          <nav aria-label="Pages of your work">
            {pages.map((one) => <button key={one} type="button" aria-pressed={one === now} onClick={() => go(one)}>{pageNames[one]}</button>)}
          </nav>
        )}
        {(phase === 'day' || working) && <p className="nl-left">{phase === 'after' ? <>{left} h before Ellen decides</> : <>{left} h before the demonstration</>}</p>}
      </header>
      <div className="nl-time" aria-hidden="true"><i style={{ width: `${phase === 'end' ? 100 : (100 * (phase === 'day' ? BEFORE - left - DAY : work.used)) / (BEFORE + AFTER)}%` }} /></div>
      <div role="status" className="nl-says">{note && <p className="nl-note">{note}</p>}</div>
      {phase === 'day' && <Monday desk={desk} />}
      {working && now === 'requests' && <RequestsPage desk={desk} id={id} plan={plan} />}
      {working && now === 'bench' && <BenchPage desk={desk} plan={plan} say={setNote} />}
      {working && now === 'promise' && <PromisePage desk={desk} />}
      {working && now === 'tell' && <TellPage desk={desk} />}
      {phase === 'demo' && <DemoPage desk={desk} />}
      {phase === 'end' && <WeeksPage desk={desk} />}
    </div>
  );
}
