import { useState } from 'react';
import { briefIn, doStep, siteOf, useConstruction } from '../../game/construction';
import { refusalText } from '../../levels/construction';
import { visible, type Step } from '../../sim/construction';
import { CopyPage } from '../construction/Copy';
import { CutPage } from '../construction/Cut';
import { EndPage } from '../construction/End';
import { OrderPage } from '../construction/Order';
import { Ruth, type Desk } from '../construction/parts';
import { TellPage } from '../construction/Tell';
import { depot, type DepotPlace } from '../../map/site/depot';
import { dayHour } from '../../map/site/site';
import { Shell, type PageButton } from '../game/Shell';

type Page = 'order' | 'copy' | 'tell';
const pages: readonly PageButton<Page>[] = [
  { id: 'order', name: 'Work order', icon: 'pen' },
  { id: 'copy', name: 'Test copy', icon: 'bench' },
  { id: 'tell', name: 'Recommendation', icon: 'room' },
];
const placeOf: Readonly<Record<Page, DepotPlace>> = { order: 'bench', copy: 'dispatch', tell: 'meeting' };
const pageAt: Readonly<Record<DepotPlace, Page>> = { bench: 'order', denise: 'order', dispatch: 'copy', alan: 'copy', meeting: 'tell', irene: 'tell' };
const tags = { dispatch: { name: 'Dispatch' }, bench: { name: 'Your bench' }, meeting: { name: 'Meeting room' }, denise: { name: 'Denise', isPerson: true }, alan: { name: 'Alan', isPerson: true }, irene: { name: 'Irene', isPerson: true } } as const;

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
  }
  function act(step: Step): boolean {
    const refusal = doStep(step);
    setNote(refusal ? refusalText(refusal, step.do) : '');
    if (refusal) return false;
    if (step.do === 'cut' || step.do === 'tell') go('order');
    return true;
  }
  const desk: Desk = { save, brief, site, seen: visible(brief, site), act };
  const used = phase === 'cut' ? 0 : (brief.room - site.hours) / brief.room;
  return (
    <Shell
      title="Northline Freight" line={phase === 'end' ? 'The first week of the pilot' : 'The construction, from week 3'}
      left={phase === 'work' && <>{site.hours} h before the pilot</>} clock={phase === 'work' ? { left: site.hours, unit: 'h' } : undefined} progress={phase === 'end' ? 1 : used}
      site={depot} tags={tags} place={phase === 'work' ? placeOf[page] : phase === 'cut' ? 'meeting' : null} hour={dayHour(used)} lookName="The depot" onPlace={phase === 'work' ? (at) => go(pageAt[at]) : undefined}
      pages={phase === 'work' ? pages : []} page={page} go={go} isWide={phase === 'work' && page === 'order'} says={[note]} view={`${phase} ${page}`}
      beside={phase !== 'end' && <Ruth desk={desk} />}
    >
      {phase === 'cut' && <CutPage desk={desk} />}
      {phase === 'work' && page === 'order' && <OrderPage desk={desk} id={id} open={(next) => { setId(next); setNote(''); }} />}
      {phase === 'work' && page === 'copy' && <CopyPage desk={desk} />}
      {phase === 'work' && page === 'tell' && <TellPage desk={desk} />}
      {phase === 'end' && <EndPage desk={desk} />}
    </Shell>
  );
}
