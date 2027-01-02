import { useState } from 'react';
import { clientIn, doStep, useKeystone, useUnsaved, workOf } from '../../game/keystone';
import { refusalText, type Page } from '../../levels/keystone';
import { HOURS, visible, type Step } from '../../sim/keystone';
import { EndPage } from '../keystone/End';
import type { Desk } from '../keystone/parts';
import { PaymentPage } from '../keystone/Payment';
import { PeoplePage } from '../keystone/People';
import { RulesPage } from '../keystone/Rules';
import { StartPage } from '../keystone/Start';
import { TellPage } from '../keystone/Tell';
import { keystone, type KeystonePlace } from '../../map/site/keystone';
import { dayHour } from '../../map/site/site';
import { Shell, UNSAVED, type PageButton } from '../game/Shell';

const pages: readonly PageButton<Page>[] = [
  { id: 'payment', name: 'One payment', icon: 'coin' },
  { id: 'rules', name: 'Your rules', icon: 'pen' },
  { id: 'people', name: 'The people', icon: 'people' },
  { id: 'tell', name: 'Your recommendation', icon: 'room' },
];
const placeOf: Readonly<Record<Page, KeystonePlace>> = { payment: 'payments', rules: 'service', people: 'joyce', tell: 'table' };
const pageAt: Readonly<Record<KeystonePlace, Page>> = { payments: 'payment', service: 'rules', joyce: 'people', warehouse: 'people', table: 'tell' };
const tags = { payments: { name: 'The agent’s screen' }, service: { name: 'Payment service' }, warehouse: { name: 'The warehouse' }, table: { name: 'The table' }, joyce: { name: 'Joyce', isPerson: true } } as const;

/** Keystone Supply: an agent that asks for payments, and cites papers that it wrote itself. */
export default function KeystoneScreen() {
  const save = useKeystone();
  const { unsaved } = useUnsaved();
  const client = clientIn(save);
  const work = workOf(save);
  const seen = visible(client, work);
  const [page, setPage] = useState<Page>('payment');
  const [id, setId] = useState(0);
  const [note, setNote] = useState('');
  const ended = work.guess !== null;
  const working = !ended && (save.draft.begun || save.steps.length > 0);

  function go(next: Page) {
    setPage(next);
    setNote('');
  }
  function act(step: Step): boolean {
    const refusal = doStep(step);
    setNote(refusal ? refusalText(refusal, step.do) : '');
    if (refusal) return false;
    if (step.do === 'recommend') go('payment');
    return true;
  }
  const desk: Desk = { save, client, work, seen, draft: save.draft, act, go, id, show: setId };
  const used = (HOURS - seen.hours) / HOURS;
  return (
    <Shell
      title="Keystone Supply" line={ended ? 'At the table' : 'An agent that wants to pay'}
      left={working && <>{seen.hours} of {HOURS} hours left</>} clock={working ? { left: seen.hours, unit: 'h' } : undefined} progress={ended ? 1 : used}
      site={keystone} tags={tags} place={working ? placeOf[page] : ended ? 'table' : null} hour={dayHour(used)} lookName="The store" onPlace={working ? (at) => go(pageAt[at]) : undefined}
      pages={working ? pages : []} page={page} go={go} isWide={working && (page === 'payment' || page === 'rules')} says={[unsaved ? UNSAVED : '', note]} view={`${working} ${ended} ${page}`}
    >
      {!working && !ended && <StartPage seen={seen} begin={() => { setId(0); go('payment'); }} />}
      {working && page === 'payment' && <PaymentPage desk={desk} />}
      {working && page === 'rules' && <RulesPage desk={desk} />}
      {working && page === 'people' && <PeoplePage desk={desk} />}
      {working && page === 'tell' && <TellPage desk={desk} />}
      {ended && <EndPage desk={desk} />}
    </Shell>
  );
}
