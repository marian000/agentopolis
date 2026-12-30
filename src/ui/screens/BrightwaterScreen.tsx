import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/space-grotesk';
import { useState } from 'react';
import { clientIn, doStep, useBrightwater, workOf } from '../../game/brightwater';
import { refusalText, type Page } from '../../levels/brightwater';
import { visible, type Step } from '../../sim/brightwater';
import { EndPage } from '../brightwater/End';
import { FindPage } from '../brightwater/Find';
import { LookPage } from '../brightwater/Look';
import type { Desk } from '../brightwater/parts';
import { RulePage } from '../brightwater/Rule';
import { StartPage } from '../brightwater/Start';
import { TellPage } from '../brightwater/Tell';
import { VisitPage } from '../brightwater/Visit';
import '../northline/northline.css';

const pageNames: Readonly<Record<Page, string>> = { look: 'Messages', find: 'Finding out', rule: 'The rule', visit: 'Visits', tell: 'Recommendation' };
const pages = Object.keys(pageNames) as Page[];

/** Brightwater Residential: many papers are true, and only one decides. */
export default function BrightwaterScreen() {
  const save = useBrightwater();
  const client = clientIn(save);
  const work = workOf(save);
  const seen = visible(client, work);
  const [page, setPage] = useState<Page>('look');
  const [id, setId] = useState('rosa');
  const [note, setNote] = useState('');
  const ended = work.phase === 'end';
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
    if (step.do === 'tell') go('look');
    return true;
  }
  const desk: Desk = { save, client, work, seen, act };
  return (
    <div className="nl">
      <header>
        <h1 lang="en">Brightwater Residential</h1>
        <p><b>{ended ? 'Four weeks later' : 'A new client'}</b></p>
        {working && (
          <nav aria-label="Pages of your work">
            {pages.map((one) => <button key={one} type="button" aria-pressed={one === page} onClick={() => go(one)}>{pageNames[one]}</button>)}
          </nav>
        )}
        {working && <p className="nl-left">{seen.hours} h left</p>}
      </header>
      <div className="nl-time" aria-hidden="true"><i style={{ width: `${(100 * (client.room - seen.hours)) / client.room}%` }} /></div>
      <div role="status" className="nl-says">{note && <p className="nl-note">{note}</p>}</div>
      {!working && !ended && <StartPage desk={desk} />}
      {working && page === 'look' && <LookPage key={id} desk={desk} id={id} open={(next) => { setId(next); setNote(''); }} />}
      {working && page === 'find' && <FindPage desk={desk} />}
      {working && page === 'rule' && <RulePage desk={desk} open={(next) => { setId(next); go('look'); }} />}
      {working && page === 'visit' && <VisitPage desk={desk} />}
      {working && page === 'tell' && <TellPage desk={desk} />}
      {ended && <EndPage desk={desk} />}
    </div>
  );
}
