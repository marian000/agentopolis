import { useState } from 'react';
import { doStep, planIn, useNorthline, workOf } from '../../game/northline';
import { evidenceNames, findingText, modelInfo, refusalText } from '../../levels/northline';
import { depot, depotHour, type DepotPlace } from '../../map/site/depot';
import { AFTER, BEFORE, DAY, FIRST, hoursLeft, leadHours, northlineOf, visible, type Person, type Step } from '../../sim/northline';
import { Icon, type IconName } from '../game/icons';
import { Shell } from '../game/Shell';
import { BenchPage } from '../northline/Bench';
import { firstOpen, Monday, type MondayStep } from '../northline/Monday';
import { Ruth, type Desk } from '../northline/parts';
import { Board, RequestsPage } from '../northline/Requests';
import { DemoPage, PromisePage } from '../northline/Room';
import { TellPage } from '../northline/Tell';
import { WeeksPage } from '../northline/Weeks';

type Page = 'requests' | 'bench' | 'promise' | 'tell';
const pageNames: Readonly<Record<Page, string>> = { requests: 'Requests', bench: 'Test bench', promise: 'Your promise', tell: 'Recommendation' };
const pageIcons: Readonly<Record<Page, IconName>> = { requests: 'mail', bench: 'bench', promise: 'room', tell: 'room' };
const placeOfPage: Readonly<Record<Page, DepotPlace>> = { requests: 'dispatch', bench: 'bench', promise: 'meeting', tell: 'meeting' };
const placeOfStep: Readonly<Record<MondayStep, DepotPlace | null>> = { letter: null, case: 'dispatch', evidence: 'dispatch', others: null, promise: 'meeting', expect: null };
const isPerson = (place: DepotPlace): place is DepotPlace & Person => place === 'denise' || place === 'alan' || place === 'irene';

const people = { denise: { name: 'Denise', isPerson: true }, alan: { name: 'Alan', isPerson: true }, irene: { name: 'Irene', isPerson: true } } as const;
const rooms = { dispatch: { name: 'Dispatch' }, bench: { name: 'Test bench' }, meeting: { name: 'Meeting room' } } as const;
const everybody = { ...rooms, ...people };

/** Ten days at Northline Freight, played in its depot. A simulator for grown-ups: its own look, no stars, no tour. */
export default function NorthlineScreen() {
  const save = useNorthline();
  const [page, setPage] = useState<Page>('requests');
  const [step, setStep] = useState<MondayStep>(() => firstOpen(save.draft));
  const [id, setId] = useState(FIRST);
  const [who, setWho] = useState<Person | null>(null);
  /** Grows with every click on somebody in the depot, and is 0 when the player came to the requests in another way. */
  const [called, setCalled] = useState(0);
  const [note, setNote] = useState('');
  const [isBoardOpen, setBoardOpen] = useState(false);
  const northline = northlineOf(save.run);
  const work = workOf(save);
  const { phase } = work;

  function go(next: Page) {
    setPage(next);
    setNote('');
    setCalled(0);
  }
  function act(what: Step): boolean {
    const refusal = doStep(what);
    if (refusal) {
      setNote(refusalText(refusal, what.do, phase));
      return false;
    }
    const after = workOf(useNorthline.getState());
    const now = visible(northline, after);
    const came = work.coming && after.evidence.includes(work.coming.evidence) ? work.coming.evidence : null;
    const fresh = after.found.filter((one) => !work.found.includes(one) && one !== 'bench');
    // A grade that the player corrected moves the score of the last test at once.
    const [before, moved] = [desk.seen.runs.at(-1), now.runs.at(-1)];
    setNote(came ? `${evidenceNames[came][0]}: it has arrived.`
      : phase === 'work' && fresh.length ? `New on your board: ${findingText(fresh[0]!, now)}`
        : what.do === 'mark' && before && moved && before.right !== moved.right ? `The last test of ${modelInfo[moved.model].name} now counts ${moved.right} right. It was ${before.right}.` : '');
    if (after.phase !== phase) {
      setId(FIRST);
        setBoardOpen(false);
      setPage(after.phase === 'after' ? 'tell' : 'requests');
      if (after.phase === 'day') setStep('letter');
      }
    return true;
  }
  const desk: Desk = {
    save, work, seen: visible(northline, work), act,
    open(next) {
      if (work.opened.includes(next) ? (setNote(''), true) : act({ do: 'open', id: next })) {
        setId(next);
        setPage('requests');
        setWho(null);
        setCalled(0);
          }
    },
  };

  const working = phase === 'work' || phase === 'after';
  const pages: readonly Page[] = phase === 'after' ? ['tell', 'requests', 'bench'] : ['requests', 'bench', 'promise'];
  const now = pages.includes(page) ? page : pages[0]!;
  const plan = phase === 'after' ? planIn(save.draft) : null;
  const { payroll, property } = save.draft;
  const taken = DAY + (payroll ? leadHours.payroll[payroll] : 0) + (property ? leadHours.property[property] : 0);
  const left = phase === 'day' ? BEFORE - taken : hoursLeft(work);
  const used = phase === 'day' ? 0 : phase === 'end' ? BEFORE + AFTER : work.used;
  const day = Math.min(10, 1 + Math.floor(used / DAY));
  const place = phase === 'day' ? placeOfStep[step] : phase === 'demo' ? 'meeting' : phase === 'end' ? null : now === 'requests' && who ? who : placeOfPage[now];

  function pick(at: DepotPlace) {
    if (isPerson(at)) {
      setPage('requests');
        setNote('');
      setWho(at);
      setCalled(called + 1);
    } else {
      setWho(null);
      go(at === 'dispatch' ? 'requests' : at === 'bench' ? 'bench' : phase === 'after' ? 'tell' : 'promise');
    }
  }
  return (
    <Shell
      title="Northline Freight"
      line={phase === 'day' ? 'Monday, day 1 of 10' : phase === 'demo' ? 'Day 10, the demonstration' : phase === 'end' ? 'Ten weeks later' : `Day ${day} of 10`}
      left={phase === 'day' || working ? phase === 'after' ? <>{left} h before Ellen decides</> : <>{left} h before the demonstration</> : null}
      clock={working ? { left, unit: 'h' } : undefined}
      progress={<div className="nlg-days" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i}><u style={{ width: `${100 * Math.max(0, Math.min(1, used / DAY - i))}%` }} /></i>)}</div>}
      site={depot} tags={phase === 'demo' ? rooms : everybody} place={place} isMeeting={phase === 'demo'} hour={phase === 'demo' ? 15.5 : phase === 'end' ? 17.6 : depotHour(used, DAY)}
      onPlace={working ? pick : undefined} lookName="The depot"
      pages={working ? pages.map((one) => ({ id: one, name: pageNames[one], icon: pageIcons[one] })) : []} page={now} go={(one) => { setWho(null); go(one); }}
      more={working && <button type="button" aria-expanded={isBoardOpen} onClick={() => setBoardOpen(!isBoardOpen)}><Icon name="board" /><span>Your board</span> <b key={work.found.length}>{work.found.length}</b></button>}
      beside={(phase === 'day' || working) && (
        <>
          {isBoardOpen && working && <Board desk={desk} />}
          <Ruth work={phase === 'after' ? { ...work, show: save.draft.show } : work} seen={desk.seen} metric={save.draft.metric} plan={plan} />
        </>
      )}
      says={[note]}
      // Who clicks on somebody lands at the questions, not at the top.
      view={called ? null : `${phase} ${phase === 'day' ? step : now} ${now === 'requests' ? id : ''}`}
    >
      {phase === 'day' && <Monday desk={desk} at={step} go={setStep} />}
      {working && now === 'requests' && <RequestsPage desk={desk} id={id} who={who} called={called} onWho={setWho} />}
      {working && now === 'bench' && <BenchPage desk={desk} say={setNote} />}
      {working && now === 'promise' && <PromisePage desk={desk} />}
      {working && now === 'tell' && <TellPage desk={desk} />}
      {phase === 'demo' && <DemoPage desk={desk} />}
      {phase === 'end' && <WeeksPage desk={desk} />}
    </Shell>
  );
}
