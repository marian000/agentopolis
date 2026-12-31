import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/space-grotesk';
import { useMemo, useState } from 'react';
import { doStep, firmIn, useHarbor, useUnsaved, workOf } from '../../game/harbor';
import { refusalText, type Page } from '../../levels/harbor';
import { BEFORE, hoursLeft, LATER, visible, type Step } from '../../sim/harbor';
import { EndPage } from '../harbor/End';
import type { Desk } from '../harbor/parts';
import { PlanPage } from '../harbor/Plan';
import { ReadPage } from '../harbor/Read';
import { PastPage, StartPage } from '../harbor/Start';
import '../northline/northline.css';

const pageNames: Readonly<Record<Page, string>> = { past: 'The old figures', plan: 'The two weeks' };
const pages = Object.keys(pageNames) as Page[];

/** Harbor Appliances: replies became faster, and nobody knows whether that was the assistant. */
export default function HarborScreen() {
  const { run, steps, draft } = useHarbor();
  const { unsaved } = useUnsaved();
  const [page, setPage] = useState<Page>(draft.apart ? 'plan' : 'past');
  const [note, setNote] = useState('');
  const { firm, work, seen, shown } = useMemo(() => {
    const now = { firm: firmIn({ run }), work: workOf({ run, steps }) };
    return { ...now, ...visible(now.firm, now.work) };
  }, [run, steps]);
  const working = !work.sent && (draft.begun || steps.length > 0), planning = working && !work.ran;
  // Somebody who begins again has not seen these figures yet.
  const at: Page = draft.apart ? page : 'past';
  const left = hoursLeft(work), most = work.ran ? LATER : BEFORE;

  function go(next: Page) {
    setPage(next);
    setNote('');
    window.scrollTo(0, 0);
  }
  function act(step: Step): boolean {
    const refusal = doStep(step);
    setNote(refusal ? refusalText(refusal) : '');
    if (!refusal && (step.kind === 'run' || step.kind === 'send')) window.scrollTo(0, 0);
    return !refusal;
  }
  const desk: Desk = { firm, work, seen, shown, draft, act, go };
  return (
    <div className="nl">
      <header>
        <h1 lang="en">Harbor Appliances</h1>
        <p><b>{work.sent ? 'What you told Dana' : work.ran ? 'Two weeks later' : 'Would it have happened anyway?'}</b></p>
        {planning && (
          <nav aria-label="Pages of your work">
            {pages.map((to) => <button key={to} type="button" disabled={to === 'plan' && !draft.apart} aria-pressed={to === at} onClick={() => go(to)}>{pageNames[to]}</button>)}
          </nav>
        )}
        {working && <p className="nl-left">{work.ran ? (left ? '1 hour left' : 'No hour left') : `${left} of ${most} hours left`}</p>}
      </header>
      <div className="nl-time" aria-hidden="true"><i style={{ width: `${(100 * (most - left)) / most}%` }} /></div>
      <div role="status" className="nl-says">{unsaved && <p className="nl-note">Your browser keeps nothing. This work is lost when you close the tab.</p>}{note && <p className="nl-note">{note}</p>}</div>
      {!working && !work.sent && <StartPage desk={desk} />}
      {planning && at === 'past' && <PastPage desk={desk} />}
      {planning && at === 'plan' && <PlanPage desk={desk} />}
      {working && work.ran && <ReadPage desk={desk} />}
      {work.sent && <EndPage desk={desk} />}
    </div>
  );
}
