import { useMemo, useState } from 'react';
import { doStep, firmIn, useHarbor, useUnsaved, workOf } from '../../game/harbor';
import { refusalText, type Page } from '../../levels/harbor';
import { BEFORE, hoursLeft, LATER, visible, type Step } from '../../sim/harbor';
import { EndPage } from '../harbor/End';
import type { Desk } from '../harbor/parts';
import { PlanPage } from '../harbor/Plan';
import { ReadPage } from '../harbor/Read';
import { PastPage, StartPage } from '../harbor/Start';
import { harbor } from '../../map/site/harbor';
import { dayHour } from '../../map/site/site';
import { Shell, UNSAVED, type PageButton } from '../game/Shell';

const pages: readonly PageButton<Page>[] = [
  { id: 'past', name: 'The old figures', icon: 'chart' },
  { id: 'plan', name: 'The two weeks', icon: 'month' },
];
const tags = { figures: { name: 'The figures' }, floor: { name: 'Four teams' }, dana: { name: 'Dana', isPerson: true } } as const;

/** Harbor Appliances: replies became faster, and nobody knows whether that was the assistant. */
export default function HarborScreen() {
  const { run, steps, draft } = useHarbor();
  const { unsaved } = useUnsaved();
  const [page, setPage] = useState<Page>(draft.apart ? 'plan' : 'past');
  const [note, setNote] = useState('');
  const { firm, work, seen, shown } = useMemo(() => {
    const now = { firm: firmIn({ run }), work: workOf({ run, steps }) };
    return { ...now, ...visible(now.firm, now.work) };
  }, [run, steps]);
  const working = !work.sent && (draft.begun || steps.length > 0), planning = working && !work.ran;
  // Somebody who begins again has not seen these figures yet.
  const at: Page = draft.apart ? page : 'past';
  const left = hoursLeft(work), most = work.ran ? LATER : BEFORE;

  function go(next: Page) {
    setPage(next);
    setNote('');
  }
  function act(step: Step): boolean {
    const refusal = doStep(step);
    setNote(refusal ? refusalText(refusal) : '');
    return !refusal;
  }
  const desk: Desk = { firm, work, seen, shown, draft, act, go };
  return (
    <Shell
      title="Harbor Appliances" line={work.sent ? 'What you told Dana' : work.ran ? 'Two weeks later' : 'Would it have happened anyway?'}
      left={working && (work.ran ? (left ? '1 hour left' : 'No hour left') : `${left} of ${most} hours left`)} clock={working ? { left, unit: 'h' } : undefined} progress={work.sent ? 1 : (most - left) / most}
      site={harbor} tags={tags} place={planning ? (at === 'past' ? 'figures' : 'floor') : working ? 'meeting' : null} hour={dayHour((most - left) / most)} lookName="The floor"
      onPlace={planning ? (to) => go(to === 'floor' && draft.apart ? 'plan' : 'past') : undefined}
      pages={planning ? pages.map((one) => ({ ...one, disabled: one.id === 'plan' && !draft.apart })) : []} page={at} go={go} isWide={working && (!!work.ran || at === 'plan')}
      says={[unsaved ? UNSAVED : '', note]} view={`${working} ${!!work.ran} ${!!work.sent} ${at}`}
    >
      {!working && !work.sent && <StartPage desk={desk} />}
      {planning && at === 'past' && <PastPage desk={desk} />}
      {planning && at === 'plan' && <PlanPage desk={desk} />}
      {working && work.ran && <ReadPage desk={desk} />}
      {work.sent && <EndPage desk={desk} />}
    </Shell>
  );
}
