import { useMemo, useState } from 'react';
import { doStep, firmIn, useBluebird, useUnsaved, workOf } from '../../game/bluebird';
import { refusalText, type Page } from '../../levels/bluebird';
import { HOURS, visible, type Step, type Trouble } from '../../sim/bluebird';
import { EndPage } from '../bluebird/End';
import { EveningPage } from '../bluebird/Evening';
import { MonthPage } from '../bluebird/Month';
import type { Desk } from '../bluebird/parts';
import { StartPage } from '../bluebird/Start';
import { bluebird } from '../../map/site/bluebird';
import { Shell, UNSAVED, type PageButton } from '../game/Shell';

const pages: readonly PageButton<Page>[] = [{ id: 'evening', name: 'One evening', icon: 'clock' }, { id: 'month', name: 'The month', icon: 'month' }];
const tags = { evening: { name: 'The gate' }, month: { name: 'The office' }, ray: { name: 'Ray', isPerson: true } } as const;

/** Bluebird Travel: an agent that may stop at any minute, and what has to hold until then. */
export default function BluebirdScreen() {
  const save = useBluebird();
  const { unsaved } = useUnsaved();
  const [page, setPage] = useState<Page>('evening');
  const [id, setId] = useState(0);
  const [trouble, setTrouble] = useState<Trouble>('none');
  const [note, setNote] = useState('');
  const { firm, work, seen } = useMemo(() => {
    const now = { firm: firmIn(save), work: workOf(save) };
    return { ...now, seen: visible(now.firm, now.work, trouble) };
  }, [save, trouble]);
  const working = !work.end && (save.draft.begun || save.steps.length > 0);

  function go(next: Page) {
    setPage(next);
    setTrouble('none');
    setNote('');
  }
  function act(step: Step): boolean {
    const refusal = doStep(step);
    setNote(refusal ? refusalText(refusal) : '');
    if (!refusal && step.do === 'start') { go('evening'); setId(0); }
    return !refusal;
  }
  const desk: Desk = { firm, work, seen, draft: save.draft, act, go, id, show: setId, trouble, wrong: setTrouble };
  return (
    <Shell
      title="Bluebird Travel" line={work.end ? 'A month later' : 'What must hold when it stops halfway?'}
      left={working && <>{seen.hours} of {HOURS} hours left</>} clock={working ? { left: seen.hours, unit: 'h' } : undefined} progress={work.end ? 1 : work.spent / HOURS}
      site={bluebird} tags={tags} place={!working ? null : page} hour={17 + work.spent / HOURS} lookName="The airport" onPlace={working ? (at) => go(at === 'evening' ? 'evening' : 'month') : undefined}
      pages={working ? pages : []} page={page} go={go} isWide={working && page === 'evening'} says={[unsaved ? UNSAVED : '', note]} view={`${working} ${page}`}
    >
      {!working && !work.end && <StartPage desk={desk} />}
      {working && page === 'evening' && <EveningPage desk={desk} />}
      {working && page === 'month' && <MonthPage desk={desk} />}
      {work.end && <EndPage desk={desk} />}
    </Shell>
  );
}
