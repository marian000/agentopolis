import { useState } from 'react';
import { choose, clientIn, doStep, heldDraft, useRedwood, useUnsaved, withIdea, workOf } from '../../game/redwood';
import { refusalText, type Page } from '../../levels/redwood';
import { HOUR, visible, type Idea, type Step } from '../../sim/redwood';
import { DayPage } from '../redwood/Day';
import { EndPage } from '../redwood/End';
import type { Desk } from '../redwood/parts';
import { PeoplePage } from '../redwood/People';
import { SketchPage } from '../redwood/Sketch';
import { StartPage } from '../redwood/Start';
import { TellPage } from '../redwood/Tell';
import { redwood, type RedwoodPlace } from '../../map/site/redwood';
import { dayHour } from '../../map/site/site';
import { Shell, UNSAVED, type PageButton } from '../game/Shell';

const pages: readonly PageButton<Page>[] = [
  { id: 'day', name: 'Yesterday', icon: 'clock' },
  { id: 'sketch', name: 'The sketch', icon: 'pen' },
  { id: 'people', name: 'The people', icon: 'people' },
  { id: 'tell', name: 'Your proposal', icon: 'room' },
];
const placeOf: Readonly<Record<Page, RedwoodPlace>> = { day: 'mail', sketch: 'sketch', people: 'machines', tell: 'paula' };
const pageAt: Readonly<Record<RedwoodPlace, Page>> = { mail: 'day', sketch: 'sketch', machines: 'people', greg: 'people', paula: 'tell' };
const tags = { mail: { name: 'The mailbox' }, sketch: { name: 'Drawing table' }, machines: { name: 'The machines' }, paula: { name: 'Paula', isPerson: true }, greg: { name: 'Greg', isPerson: true } } as const;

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
  const used = (HOUR - seen.minutes) / HOUR;
  return (
    <Shell
      title="Redwood Print" line={ended ? 'What it brought' : 'A new client'}
      left={working && <>{seen.minutes} min left with the people</>} clock={working ? { left: seen.minutes, unit: 'min' } : undefined} progress={ended ? 1 : used}
      site={redwood} tags={tags} place={working ? placeOf[page] : null} hour={dayHour(used)} lookName="The print shop" onPlace={working ? (at) => go(pageAt[at]) : undefined}
      pages={working ? pages : []} page={page} go={go} isWide={working && page === 'sketch'} says={[unsaved ? UNSAVED : '', note]} view={`${working} ${ended} ${page}`}
    >
      {!working && !ended && <StartPage begin={() => { setId(null); go('day'); }} />}
      {working && page === 'day' && <DayPage desk={desk} id={id} show={setId} />}
      {working && page === 'sketch' && <SketchPage desk={desk} />}
      {working && page === 'people' && <PeoplePage desk={desk} />}
      {working && page === 'tell' && <TellPage desk={desk} />}
      {ended && <EndPage desk={desk} />}
    </Shell>
  );
}
