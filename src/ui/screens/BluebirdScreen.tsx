import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/space-grotesk';
import { useMemo, useState } from 'react';
import { doStep, firmIn, useBluebird, useUnsaved, workOf } from '../../game/bluebird';
import { refusalText, type Page } from '../../levels/bluebird';
import { HOURS, visible, type Step, type Trouble } from '../../sim/bluebird';
import { EndPage } from '../bluebird/End';
import { EveningPage } from '../bluebird/Evening';
import { MonthPage } from '../bluebird/Month';
import type { Desk } from '../bluebird/parts';
import { StartPage } from '../bluebird/Start';
import '../northline/northline.css';

const pageNames: Readonly<Record<Page, string>> = { evening: 'One evening', month: 'The month' };
const pages = Object.keys(pageNames) as Page[];

/** Bluebird Travel: an agent that may stop at any minute, and what has to hold until then. */
export default function BluebirdScreen() {
  const save = useBluebird();
  const { unsaved } = useUnsaved();
  const [page, setPage] = useState<Page>('evening');
  const [id, setId] = useState(0);
  const [trouble, setTrouble] = useState<Trouble>('none');
  const [note, setNote] = useState('');
  const { firm, work, seen } = useMemo(() => {
    const now = { firm: firmIn(save), work: workOf(save) };
    return { ...now, seen: visible(now.firm, now.work, trouble) };
  }, [save, trouble]);
  const working = !work.end && (save.draft.begun || save.steps.length > 0);

  function go(next: Page) {
    setPage(next);
    setTrouble('none');
    setNote('');
    window.scrollTo(0, 0);
  }
  function act(step: Step): boolean {
    const refusal = doStep(step);
    setNote(refusal ? refusalText(refusal) : '');
    if (!refusal && step.do === 'start') { go('evening'); setId(0); }
    return !refusal;
  }
  const desk: Desk = { firm, work, seen, draft: save.draft, act, go, id, show: setId, trouble, wrong: setTrouble };
  return (
    <div className="nl">
      <header>
        <h1 lang="en">Bluebird Travel</h1>
        <p><b>{work.end ? 'A month later' : 'What must hold when it stops halfway?'}</b></p>
        {working && (
          <nav aria-label="Pages of your work">
            {pages.map((to) => <button key={to} type="button" aria-pressed={to === page} onClick={() => go(to)}>{pageNames[to]}</button>)}
          </nav>
        )}
        {working && <p className="nl-left">{seen.hours} of {HOURS} hours left</p>}
      </header>
      <div className="nl-time" aria-hidden="true"><i style={{ width: `${(100 * work.spent) / HOURS}%` }} /></div>
      <div role="status" className="nl-says">{unsaved && <p className="nl-note">Your browser keeps nothing. This work is lost when you close the tab.</p>}{note && <p className="nl-note">{note}</p>}</div>
      {!working && !work.end && <StartPage desk={desk} />}
      {working && page === 'evening' && <EveningPage desk={desk} />}
      {working && page === 'month' && <MonthPage desk={desk} />}
      {work.end && <EndPage desk={desk} />}
    </div>
  );
}
