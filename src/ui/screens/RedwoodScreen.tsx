import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/space-grotesk';
import { useState } from 'react';
import { choose, clientIn, doStep, heldDraft, useRedwood, useUnsaved, withIdea, workOf } from '../../game/redwood';
import { refusalText, type Page } from '../../levels/redwood';
import { HOUR, visible, type Idea, type Step } from '../../sim/redwood';
import '../northline/northline.css';
import { DayPage } from '../redwood/Day';
import { EndPage } from '../redwood/End';
import type { Desk } from '../redwood/parts';
import { PeoplePage } from '../redwood/People';
import { SketchPage } from '../redwood/Sketch';
import { StartPage } from '../redwood/Start';
import { TellPage } from '../redwood/Tell';

const pageNames: Readonly<Record<Page, string>> = { day: 'Yesterday', sketch: 'The sketch', people: 'The people', tell: 'Your proposal' };
const pages = Object.keys(pageNames) as Page[];

/** Redwood Print: the director asks for an AI, and nobody knows where the time goes. */
export default function RedwoodScreen() {
  const save = useRedwood();
  const { unsaved } = useUnsaved();
  const client = clientIn(save);
  const work = workOf(save);
  const draft = heldDraft(client, work, save.draft);
  const seen = visible(client, work, draft.parts);
  const [page, setPage] = useState<Page>('day');
  const [id, setId] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const ended = work.proposal !== null;
  const working = !ended && (save.draft.begun || save.steps.length > 0);

  function go(next: Page) {
    setPage(next);
    setNote('');
    window.scrollTo(0, 0);
  }
  function act(step: Step): boolean {
    const refusal = doStep(step);
    setNote(refusal ? refusalText(refusal, step.do) : '');
    if (refusal) return false;
    if (step.do === 'propose') go('day');
    return true;
  }
  function toggle(idea: Idea) {
    const next = withIdea(draft.parts, idea);
    setNote(!next ? 'Two changes at most. Take one out first.' : !draft.parts.includes(idea) && next.length <= draft.parts.length ? 'These two do not go together, so the other one is out.' : '');
    if (next) choose({ parts: next });
  }
  const desk: Desk = { save, client, work, seen, draft, act, toggle, go };
  return (
    <div className="nl">
      <header>
        <h1 lang="en">Redwood Print</h1>
        <p><b>{ended ? 'What it brought' : 'A new client'}</b></p>
        {working && (
          <nav aria-label="Pages of your work">
            {pages.map((one) => <button key={one} type="button" aria-pressed={one === page} onClick={() => go(one)}>{pageNames[one]}</button>)}
          </nav>
        )}
        {working && <p className="nl-left">{seen.minutes} min left with the people</p>}
      </header>
      <div className="nl-time" aria-hidden="true"><i style={{ width: `${(100 * (HOUR - seen.minutes)) / HOUR}%` }} /></div>
      <div role="status" className="nl-says">{unsaved && <p className="nl-note">Your browser keeps nothing. This work is lost when you close the tab.</p>}{note && <p className="nl-note">{note}</p>}</div>
      {!working && !ended && <StartPage begin={() => { setId(null); go('day'); }} />}
      {working && page === 'day' && <DayPage desk={desk} id={id} show={setId} />}
      {working && page === 'sketch' && <SketchPage desk={desk} />}
      {working && page === 'people' && <PeoplePage desk={desk} />}
      {working && page === 'tell' && <TellPage desk={desk} />}
      {ended && <EndPage desk={desk} />}
    </div>
  );
}
