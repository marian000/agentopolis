import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/space-grotesk';
import { useState } from 'react';
import { doStep, pilotIn, usePilot, workOf } from '../../game/pilot';
import { refusalText, type Page } from '../../levels/pilot';
import { visible, type Step } from '../../sim/pilot';
import { DayPage } from '../pilot/Day';
import { EndPage } from '../pilot/End';
import { LookPage } from '../pilot/Look';
import type { Desk } from '../pilot/parts';
import { StartPage } from '../pilot/Start';
import { TellPage } from '../pilot/Tell';
import { WorkPage } from '../pilot/Work';
import '../northline/northline.css';

const pageNames: Readonly<Record<Page, string>> = { look: 'Shipments', work: 'Way of working', day: 'A day without you', tell: 'Recommendation' };
const pages = Object.keys(pageNames) as Page[];

/** The pilot at Northline Freight: who does the work that nobody counts, and who does it when the player is gone? */
export default function PilotScreen() {
  const save = usePilot();
  const pilot = pilotIn(save);
  const work = workOf(save);
  const { phase, hours } = work;
  // A day that has begun goes on after a reload.
  const [page, setPage] = useState<Page>(phase === 'day' ? 'day' : 'look');
  const [id, setId] = useState('49104');
  const [note, setNote] = useState('');
  const begun = save.draft.begun || save.steps.length > 0;
  const working = begun && phase !== 'end';

  function go(next: Page) {
    setPage(next);
    setNote('');
    window.scrollTo(0, 0);
  }
  function act(step: Step): boolean {
    const refusal = doStep(step);
    setNote(refusal ? phase === 'day' ? 'The day without you is not over yet.' : refusalText(refusal, step.do) : '');
    if (refusal) return false;
    if (step.do === 'tell') go('look');
    return true;
  }
  const desk: Desk = { save, pilot, work, seen: visible(save.run, pilot, work), act };
  return (
    <div className="nl">
      <header>
        <h1 lang="en">Northline Freight</h1>
        <p><b>{phase === 'end' ? 'Four weeks after you left' : 'The pilot, from week 13'}</b></p>
        {working && (
          <nav aria-label="Pages of your work">
            {pages.map((one) => <button key={one} type="button" aria-pressed={one === page} onClick={() => go(one)}>{pageNames[one]}</button>)}
          </nav>
        )}
        {working && <p className="nl-left">{hours} h left</p>}
      </header>
      <div className="nl-time" aria-hidden="true"><i style={{ width: `${(100 * (pilot.room - hours)) / pilot.room}%` }} /></div>
      <div role="status" className="nl-says">{note && <p className="nl-note">{note}</p>}</div>
      {!begun && <StartPage desk={desk} />}
      {working && page === 'look' && <LookPage desk={desk} id={id} open={(next) => { setId(next); setNote(''); }} />}
      {working && page === 'work' && <WorkPage desk={desk} />}
      {working && page === 'day' && <DayPage desk={desk} />}
      {working && page === 'tell' && <TellPage desk={desk} />}
      {phase === 'end' && <EndPage desk={desk} />}
    </div>
  );
}
