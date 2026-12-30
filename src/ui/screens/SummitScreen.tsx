import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/space-grotesk';
import { useState } from 'react';
import { clientIn, doStep, useSummit, useUnsaved, workOf } from '../../game/summit';
import { refusalText, type Info, type Page, type Tile } from '../../levels/summit';
import { HOURS, visible, type Step } from '../../sim/summit';
import '../northline/northline.css';
import { BuildPage } from '../summit/Build';
import { ClaimPage } from '../summit/Claim';
import { EndPage } from '../summit/End';
import type { Desk } from '../summit/parts';
import { ReadersPage } from '../summit/Readers';
import { StartPage } from '../summit/Start';
import { TellPage } from '../summit/Tell';

const pageNames: Readonly<Record<Page, string>> = { claim: 'One claim', build: 'Your version', readers: 'Who reads it', tell: 'Your recommendation' };
const pages = Object.keys(pageNames) as Page[];

/** Summit Home Warranty: a system that works, and nobody who knows why. */
export default function SummitScreen() {
  const save = useSummit();
  const { unsaved } = useUnsaved();
  const client = clientIn(save);
  const work = workOf(save);
  const seen = visible(client, work);
  const [page, setPage] = useState<Page>('claim');
  const [id, setId] = useState(1);
  const [info, setInfo] = useState<Info>('amount');
  const [tile, setTile] = useState<Tile | null>(null);
  const [note, setNote] = useState('');
  const ended = work.release !== null;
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
    if (step.do === 'release') go('claim');
    return true;
  }
  function show(next: number) {
    if (!seen.claims[next]!.open) act({ do: 'open', id: next });
    setId(next);
  }
  const desk: Desk = { save, client, work, seen, draft: save.draft, act, go, id, show, info, follow: setInfo, tile, press: setTile };
  return (
    <div className="nl">
      <header>
        <h1 lang="en">Summit Home Warranty</h1>
        <p><b>{ended ? 'After the first month' : 'An inherited system'}</b></p>
        {working && (
          <nav aria-label="Pages of your work">
            {pages.map((one) => <button key={one} type="button" aria-pressed={one === page} onClick={() => go(one)}>{pageNames[one]}</button>)}
          </nav>
        )}
        {working && <p className="nl-left">{seen.hours} of {HOURS} hours left</p>}
      </header>
      <div className="nl-time" aria-hidden="true"><i style={{ width: `${(100 * (HOURS - seen.hours)) / HOURS}%` }} /></div>
      <div role="status" className="nl-says">{unsaved && <p className="nl-note">Your browser keeps nothing. This work is lost when you close the tab.</p>}{note && <p className="nl-note">{note}</p>}</div>
      {!working && !ended && <StartPage seen={seen} begin={() => { setTile(null); setInfo('amount'); go('claim'); show(1); }} />}
      {working && page === 'claim' && <ClaimPage desk={desk} />}
      {working && page === 'build' && <BuildPage desk={desk} />}
      {working && page === 'readers' && <ReadersPage desk={desk} />}
      {working && page === 'tell' && <TellPage desk={desk} />}
      {ended && <EndPage desk={desk} />}
    </div>
  );
}
