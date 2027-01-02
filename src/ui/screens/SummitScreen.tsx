import { useState } from 'react';
import { clientIn, doStep, useSummit, useUnsaved, workOf } from '../../game/summit';
import { refusalText, type Info, type Page, type Tile } from '../../levels/summit';
import { HOURS, visible, type Step } from '../../sim/summit';
import { BuildPage } from '../summit/Build';
import { ClaimPage } from '../summit/Claim';
import { EndPage } from '../summit/End';
import type { Desk } from '../summit/parts';
import { ReadersPage } from '../summit/Readers';
import { StartPage } from '../summit/Start';
import { TellPage } from '../summit/Tell';
import { summit, type SummitPlace } from '../../map/site/summit';
import { dayHour } from '../../map/site/site';
import { Shell, UNSAVED, type PageButton } from '../game/Shell';

const pages: readonly PageButton<Page>[] = [
  { id: 'claim', name: 'One claim', icon: 'mail' },
  { id: 'build', name: 'Your version', icon: 'parts' },
  { id: 'readers', name: 'Who reads it', icon: 'people' },
  { id: 'tell', name: 'Your recommendation', icon: 'room' },
];
const placeOf: Readonly<Record<Page, SummitPlace>> = { claim: 'system', build: 'bench', readers: 'log', tell: 'karen' };
const pageAt: Readonly<Record<SummitPlace, Page>> = { system: 'claim', bench: 'build', log: 'readers', doug: 'readers', karen: 'tell' };
const tags = { system: { name: 'The system' }, bench: { name: 'Your bench' }, log: { name: 'The server' }, karen: { name: 'Karen', isPerson: true }, doug: { name: 'Doug', isPerson: true } } as const;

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
  const used = (HOURS - seen.hours) / HOURS;
  return (
    <Shell
      title="Summit Home Warranty" line={ended ? 'After the first month' : 'An inherited system'}
      left={working && <>{seen.hours} of {HOURS} hours left</>} clock={working ? { left: seen.hours, unit: 'h' } : undefined} progress={ended ? 1 : used}
      site={summit} tags={tags} place={working ? placeOf[page] : null} hour={dayHour(used)} lookName="The office" onPlace={working ? (at) => go(pageAt[at]) : undefined}
      pages={working ? pages : []} page={page} go={go} isWide={working && (page === 'claim' || page === 'build')} says={[unsaved ? UNSAVED : '', note]} view={`${working} ${ended} ${page}`}
    >
      {!working && !ended && <StartPage seen={seen} begin={() => { setTile(null); setInfo('amount'); go('claim'); show(1); }} />}
      {working && page === 'claim' && <ClaimPage desk={desk} />}
      {working && page === 'build' && <BuildPage desk={desk} />}
      {working && page === 'readers' && <ReadersPage desk={desk} />}
      {working && page === 'tell' && <TellPage desk={desk} />}
      {ended && <EndPage desk={desk} />}
    </Shell>
  );
}
