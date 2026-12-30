import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/space-grotesk';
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
import '../northline/northline.css';

const pageNames: Readonly<Record<Page, string>> = { payment: 'One payment', rules: 'Your rules', people: 'The people', tell: 'Your recommendation' };
const pages = Object.keys(pageNames) as Page[];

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
    window.scrollTo(0, 0);
  }
  function act(step: Step): boolean {
    const refusal = doStep(step);
    setNote(refusal ? refusalText(refusal, step.do) : '');
    if (refusal) return false;
    if (step.do === 'recommend') go('payment');
    return true;
  }
  const desk: Desk = { save, client, work, seen, draft: save.draft, act, go, id, show: setId };
  return (
    <div className="nl">
      <header>
        <h1 lang="en">Keystone Supply</h1>
        <p><b>{ended ? 'At the table' : 'An agent that wants to pay'}</b></p>
        {working && (
          <nav aria-label="Pages of your work">
            {pages.map((one) => <button key={one} type="button" aria-pressed={one === page} onClick={() => go(one)}>{pageNames[one]}</button>)}
          </nav>
        )}
        {working && <p className="nl-left">{seen.hours} of {HOURS} hours left</p>}
      </header>
      <div className="nl-time" aria-hidden="true"><i style={{ width: `${(100 * (HOURS - seen.hours)) / HOURS}%` }} /></div>
      <div role="status" className="nl-says">{unsaved && <p className="nl-note">Your browser keeps nothing. This work is lost when you close the tab.</p>}{note && <p className="nl-note">{note}</p>}</div>
      {!working && !ended && <StartPage seen={seen} begin={() => { setId(0); go('payment'); }} />}
      {working && page === 'payment' && <PaymentPage desk={desk} />}
      {working && page === 'rules' && <RulesPage desk={desk} />}
      {working && page === 'people' && <PeoplePage desk={desk} />}
      {working && page === 'tell' && <TellPage desk={desk} />}
      {ended && <EndPage desk={desk} />}
    </div>
  );
}
