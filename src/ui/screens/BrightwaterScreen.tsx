import { useState } from 'react';
import { clientIn, doStep, useBrightwater, workOf } from '../../game/brightwater';
import { refusalText, type Page } from '../../levels/brightwater';
import { visible, type Step } from '../../sim/brightwater';
import { EndPage } from '../brightwater/End';
import { FindPage } from '../brightwater/Find';
import { LookPage } from '../brightwater/Look';
import { Ruth, type Desk } from '../brightwater/parts';
import { RulePage } from '../brightwater/Rule';
import { StartPage } from '../brightwater/Start';
import { TellPage } from '../brightwater/Tell';
import { VisitPage } from '../brightwater/Visit';
import { brightwater, type BrightwaterPlace } from '../../map/site/brightwater';
import { dayHour } from '../../map/site/site';
import { Shell, type PageButton } from '../game/Shell';

const pages: readonly PageButton<Page>[] = [
  { id: 'look', name: 'Messages', icon: 'mail' },
  { id: 'find', name: 'Finding out', icon: 'search' },
  { id: 'rule', name: 'The rule', icon: 'folder' },
  { id: 'visit', name: 'Visits', icon: 'truck' },
  { id: 'tell', name: 'Recommendation', icon: 'room' },
];
const placeOf: Readonly<Record<Page, BrightwaterPlace>> = { look: 'inbox', find: 'register', rule: 'folder', visit: 'yard', tell: 'meeting' };
const pageAt: Readonly<Record<BrightwaterPlace, Page>> = { inbox: 'look', register: 'find', phone: 'find', folder: 'rule', yard: 'visit', meeting: 'tell' };
const tags = { inbox: { name: 'The messages' }, folder: { name: 'The folder' }, yard: { name: 'The van' }, meeting: { name: 'Meeting room' }, register: { name: 'Peter', isPerson: true }, phone: { name: 'Luis', isPerson: true } } as const;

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
  }
  function act(step: Step): boolean {
    const refusal = doStep(step);
    setNote(refusal ? refusalText(refusal, step.do) : '');
    if (refusal) return false;
    if (step.do === 'tell') go('look');
    return true;
  }
  const desk: Desk = { save, client, work, seen, act };
  const used = (client.room - seen.hours) / client.room;
  return (
    <Shell
      title="Brightwater Residential" line={ended ? 'Four weeks later' : 'A new client'}
      left={working && <>{seen.hours} h left</>} clock={working ? { left: seen.hours, unit: 'h' } : undefined} progress={ended ? 1 : used}
      site={brightwater} tags={tags} place={working ? placeOf[page] : null} hour={dayHour(used)} lookName="The houses" onPlace={working ? (at) => go(pageAt[at]) : undefined}
      pages={working ? pages : []} page={page} go={go} isWide={working && (page === 'look' || page === 'rule')} says={[note]} view={`${working} ${ended} ${page}`}
      beside={working && <Ruth key={page} desk={desk} page={page} />}
    >
      {!working && !ended && <StartPage desk={desk} />}
      {working && page === 'look' && <LookPage key={id} desk={desk} id={id} open={(next) => { setId(next); setNote(''); }} />}
      {working && page === 'find' && <FindPage desk={desk} />}
      {working && page === 'rule' && <RulePage desk={desk} open={(next) => { setId(next); go('look'); }} />}
      {working && page === 'visit' && <VisitPage desk={desk} />}
      {working && page === 'tell' && <TellPage desk={desk} />}
      {ended && <EndPage desk={desk} />}
    </Shell>
  );
}
