import { useMemo, useState } from 'react';
import { choose, doStep, pageOf, townIn, useFairview, useUnsaved, workOf, type Page } from '../../game/fairview';
import { refusalTexts } from '../../levels/fairview';
import { fairview, type FairviewPlace } from '../../map/site/fairview';
import { dayHour } from '../../map/site/site';
import { ASKS, visible, type Step } from '../../sim/fairview';
import { EndPage } from '../fairview/End';
import { AskPage, SayPage, StartPage, TwoPage } from '../fairview/Pages';
import type { Desk } from '../fairview/Papers';
import { Shell, UNSAVED } from '../game/Shell';

const lines: Readonly<Record<Page, string>> = { start: 'A short case', two: 'Two deeds', ask: 'The next deed', say: 'Before Friday', end: 'Monday' };
const order = Object.keys(lines) as Page[];
const places: Readonly<Record<Page, FairviewPlace | null>> = { start: null, two: 'table', ask: 'archive', say: 'room', end: null };
const tags = { table: { name: 'Naomi’s two deeds' }, archive: { name: 'Walt', isPerson: true }, room: { name: 'Room for six crates' } } as const;

/** Fairview Title: two wrong deeds, and the player chooses which one to look at next. */
export default function FairviewScreen() {
  const { run, steps, draft } = useFairview();
  const { unsaved } = useUnsaved();
  const [note, setNote] = useState('');
  const { town, work, now } = useMemo(() => {
    const one = townIn({ run }), done = workOf({ steps });
    return { town: one, work: done, now: visible(one, done) };
  }, [run, steps]);
  const page = pageOf(work, draft), share = order.indexOf(page) / (order.length - 1), canGo = page === 'ask' || page === 'say';

  function act(step: Step): boolean {
    const refusal = doStep(step);
    setNote(refusal ? refusalTexts[refusal] : '');
    return !refusal;
  }
  function go(at: 'ask' | 'say') {
    setNote('');
    choose({ at });
  }
  const desk: Desk = { town, work, now, act };
  return (
    <Shell
      title="Fairview Title" line={lines[page]} left={canGo && <>{now.trips} of {ASKS} trips left</>} progress={share}
      site={fairview} tags={tags} place={places[page]} hour={dayHour(share)} lookName="The archive"
      pages={canGo ? [{ id: 'ask', name: 'The deeds', icon: 'search' }, { id: 'say', name: 'What happened', icon: 'pen', disabled: !work.asked.length }] as const : []} page={page === 'say' ? 'say' : 'ask'} go={go}
      onPlace={canGo ? (place) => go(place === 'room' && work.asked.length ? 'say' : 'ask') : undefined}
      isWide={page !== 'start' && page !== 'end'} says={[unsaved ? UNSAVED : '', note]} view={`${page} ${work.asked.length}`}
    >
      {page === 'start' && <StartPage />}
      {page === 'two' && <TwoPage desk={desk} open={Math.min(draft.deed, 1)} />}
      {page === 'ask' && <AskPage desk={desk} open={draft.deed} />}
      {page === 'say' && <SayPage desk={desk} draft={draft} />}
      {page === 'end' && <EndPage desk={desk} />}
    </Shell>
  );
}
