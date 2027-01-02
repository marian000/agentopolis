import { useState } from 'react';
import { doStep, pilotIn, usePilot, workOf } from '../../game/pilot';
import { refusalText, type Page } from '../../levels/pilot';
import { visible, type Step } from '../../sim/pilot';
import { DayPage } from '../pilot/Day';
import { EndPage } from '../pilot/End';
import { LookPage } from '../pilot/Look';
import { Ruth, type Desk } from '../pilot/parts';
import { StartPage } from '../pilot/Start';
import { TellPage } from '../pilot/Tell';
import { WorkPage } from '../pilot/Work';
import { depot, type DepotPlace } from '../../map/site/depot';
import { dayHour } from '../../map/site/site';
import { Shell, type PageButton } from '../game/Shell';

const pages: readonly PageButton<Page>[] = [
  { id: 'look', name: 'Shipments', icon: 'box' },
  { id: 'work', name: 'Way of working', icon: 'parts' },
  { id: 'day', name: 'A day without you', icon: 'clock' },
  { id: 'tell', name: 'Recommendation', icon: 'room' },
];
/** The day without the player has no place of its own: they see the whole depot. */
const placeOf: Readonly<Record<Page, DepotPlace | null>> = { look: 'dispatch', work: 'bench', day: null, tell: 'meeting' };
const pageAt: Readonly<Partial<Record<DepotPlace, Page>>> = { dispatch: 'look', denise: 'look', bench: 'work', meeting: 'tell' };
const tags = { dispatch: { name: 'Dispatch' }, bench: { name: 'Your bench' }, meeting: { name: 'Meeting room' }, denise: { name: 'Denise', isPerson: true } } as const;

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
  }
  function act(step: Step): boolean {
    const refusal = doStep(step);
    setNote(refusal ? phase === 'day' ? 'The day without you is not over yet.' : refusalText(refusal, step.do) : '');
    if (refusal) return false;
    if (step.do === 'tell') go('look');
    return true;
  }
  const desk: Desk = { save, pilot, work, seen: visible(save.run, pilot, work), act };
  const used = (pilot.room - hours) / pilot.room;
  return (
    <Shell
      title="Northline Freight" line={phase === 'end' ? 'Four weeks after you left' : 'The pilot, from week 13'}
      left={working && <>{hours} h left</>} clock={working ? { left: hours, unit: 'h' } : undefined} progress={phase === 'end' ? 1 : used}
      site={depot} tags={tags} place={working ? placeOf[page] : null} hour={dayHour(used)} lookName="The depot" onPlace={working ? (at) => go(pageAt[at] ?? 'look') : undefined}
      pages={working ? pages : []} page={page} go={go} isWide={working && page === 'look'} says={[note]} view={`${working} ${phase === 'end'} ${page}`}
      beside={working && <Ruth desk={desk} page={page} />}
    >
      {!begun && <StartPage desk={desk} />}
      {working && page === 'look' && <LookPage desk={desk} id={id} open={(next) => { setId(next); setNote(''); }} />}
      {working && page === 'work' && <WorkPage desk={desk} />}
      {working && page === 'day' && <DayPage desk={desk} />}
      {working && page === 'tell' && <TellPage desk={desk} />}
      {phase === 'end' && <EndPage desk={desk} />}
    </Shell>
  );
}
