import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/space-grotesk';
import { useState } from 'react';
import { briefIn, doStep, siteOf, useConstruction } from '../../game/construction';
import { refusalText } from '../../levels/construction';
import { visible, type Step } from '../../sim/construction';
import { CopyPage } from '../construction/Copy';
import { CutPage } from '../construction/Cut';
import { EndPage } from '../construction/End';
import { OrderPage } from '../construction/Order';
import type { Desk } from '../construction/parts';
import { TellPage } from '../construction/Tell';
import '../northline/northline.css';

const pages = ['order', 'copy', 'tell'] as const;
type Page = (typeof pages)[number];
const pageNames: Readonly<Record<Page, string>> = { order: 'Work order', copy: 'Test copy', tell: 'Recommendation' };

/** The construction at Northline Freight: agents write the program, the player says what it may do and proves it. */
export default function ConstructionScreen() {
  const save = useConstruction();
  const [page, setPage] = useState<Page>('order');
  const [id, setId] = useState('48225');
  const [note, setNote] = useState('');
  const brief = briefIn(save);
  const site = siteOf(save);
  const { phase } = site;

  function go(next: Page) {
    setPage(next);
    setNote('');
    window.scrollTo(0, 0);
  }
  function act(step: Step): boolean {
    const refusal = doStep(step);
    setNote(refusal ? refusalText(refusal, step.do) : '');
    if (refusal) return false;
    if (step.do === 'cut' || step.do === 'tell') go('order');
    return true;
  }
  const desk: Desk = { save, brief, site, seen: visible(brief, site), act };
  const total = brief.room;
  return (
    <div className="nl">
      <header>
        <h1 lang="en">Northline Freight</h1>
        <p><b>{phase === 'end' ? 'The first week of the pilot' : 'The construction, from week 3'}</b></p>
        {phase === 'work' && (
          <nav aria-label="Pages of your work">
            {pages.map((one) => <button key={one} type="button" aria-pressed={one === page} onClick={() => go(one)}>{pageNames[one]}</button>)}
          </nav>
        )}
        {phase === 'work' && <p className="nl-left">{site.hours} h before the pilot</p>}
      </header>
      <div className="nl-time" aria-hidden="true"><i style={{ width: `${phase === 'cut' ? 0 : (100 * (total - site.hours)) / total}%` }} /></div>
      <div role="status" className="nl-says">{note && <p className="nl-note">{note}</p>}</div>
      {phase === 'cut' && <CutPage desk={desk} />}
      {phase === 'work' && page === 'order' && <OrderPage desk={desk} id={id} open={(next) => { setId(next); setNote(''); }} />}
      {phase === 'work' && page === 'copy' && <CopyPage desk={desk} />}
      {phase === 'work' && page === 'tell' && <TellPage desk={desk} />}
      {phase === 'end' && <EndPage desk={desk} />}
    </div>
  );
}
