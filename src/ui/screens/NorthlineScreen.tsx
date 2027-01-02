import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/space-grotesk';
import { useEffect, useRef, useState } from 'react';
import { doStep, planIn, useNorthline, workOf } from '../../game/northline';
import { evidenceNames, findingText, modelInfo, refusalText } from '../../levels/northline';
import { depotHour, type DepotPlace } from '../../map/site/depot';
import { AFTER, BEFORE, DAY, FIRST, hoursLeft, leadHours, northlineOf, visible, type Person, type Step } from '../../sim/northline';
import { BenchPage } from '../northline/Bench';
import { Icon, type IconName } from '../northline/icons';
import { firstOpen, Monday, type MondayStep } from '../northline/Monday';
import '../northline/northline.css';
import '../northline/game.css';
import { Ruth, type Desk } from '../northline/parts';
import { Board, RequestsPage } from '../northline/Requests';
import { DemoPage, PromisePage } from '../northline/Room';
import { Stage } from '../northline/Stage';
import { TellPage } from '../northline/Tell';
import { WeeksPage } from '../northline/Weeks';

type Page = 'requests' | 'bench' | 'promise' | 'tell';
const pageNames: Readonly<Record<Page, string>> = { requests: 'Requests', bench: 'Test bench', promise: 'Your promise', tell: 'Recommendation' };
const pageIcons: Readonly<Record<Page, IconName>> = { requests: 'mail', bench: 'bench', promise: 'room', tell: 'room' };
const placeOfPage: Readonly<Record<Page, DepotPlace>> = { requests: 'dispatch', bench: 'bench', promise: 'meeting', tell: 'meeting' };
const placeOfStep: Readonly<Record<MondayStep, DepotPlace | null>> = { letter: null, case: 'dispatch', evidence: 'dispatch', others: null, promise: 'meeting', expect: null };
const isPerson = (place: DepotPlace): place is DepotPlace & Person => place === 'denise' || place === 'alan' || place === 'irene';

/** How much of the scene a panel covers. On a narrow screen it stands below the scene and covers nothing. */
function useCover<T extends HTMLElement>(size: 'offsetWidth' | 'offsetHeight') {
  const panel = useRef<T>(null);
  const [cover, setCover] = useState(0);
  useEffect(() => {
    const element = panel.current;
    if (!element) return setCover(0);
    const measure = () => setCover(getComputedStyle(element).position === 'absolute' ? element[size] + 16 : 0);
    const watch = new ResizeObserver(measure);
    watch.observe(element);
    measure();
    return () => watch.disconnect();
  });
  return [panel, cover] as const;
}
/** The bar on top covers about as much as this. */
const BAR = 84;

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
  const [spent, setSpent] = useState({ hours: 0, count: 0 });
  const [isBoardOpen, setBoardOpen] = useState(false);
  const [isAway, setAway] = useState(false);
  const [panel, cover] = useCover<HTMLElement>('offsetWidth');
  const [side, below] = useCover<HTMLDivElement>('offsetHeight');
  const northline = northlineOf(save.run);
  const work = workOf(save);
  const { phase } = work;

  function toTop() {
    // The work may only now come back, so this waits until it stands there.
    requestAnimationFrame(() => {
      const work = panel.current;
      work?.scrollTo(0, 0);
      // On a narrow screen the page itself scrolls, and the work begins far below the depot.
      if (work && getComputedStyle(work).position !== 'absolute') work.scrollIntoView({ block: 'start' });
    });
  }
  function go(next: Page) {
    setPage(next);
    setAway(false);
    setNote('');
    setCalled(0);
    toTop();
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
    const hours = after.used - work.used;
    if (hours > 0 && phase !== 'day' && after.phase === phase) setSpent({ hours, count: spent.count + 1 });
    if (after.phase !== phase) {
      setId(FIRST);
      setAway(false);
      setBoardOpen(false);
      setPage(after.phase === 'after' ? 'tell' : 'requests');
      if (after.phase === 'day') setStep('letter');
      toTop();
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
        toTop();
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
  const place = phase === 'day' ? placeOfStep[step] : phase === 'demo' ? 'meeting' : phase === 'end' || isAway ? null : now === 'requests' && who ? who : placeOfPage[now];

  function pick(at: DepotPlace) {
    if (isPerson(at)) {
      setPage('requests');
      setAway(false);
      setNote('');
      setWho(at);
      setCalled(called + 1);
    } else {
      setWho(null);
      go(at === 'dispatch' ? 'requests' : at === 'bench' ? 'bench' : phase === 'after' ? 'tell' : 'promise');
    }
  }
  return (
    <div className={`nl nlg ${isAway ? 'away' : ''}`}>
      <Stage place={place} isMeeting={phase === 'demo'} hour={phase === 'demo' ? 15.5 : phase === 'end' ? 17.6 : depotHour(used, DAY)} cover={cover} under={Math.max(0, below - BAR)} onPick={working ? pick : undefined} />
      <header>
        <h1 lang="en">Northline Freight</h1>
        <p><b>{phase === 'day' ? 'Monday, day 1 of 10' : phase === 'demo' ? 'Day 10, the demonstration' : phase === 'end' ? 'Ten weeks later' : `Day ${day} of 10`}</b></p>
        <div className="nlg-days" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i}><u style={{ width: `${100 * Math.max(0, Math.min(1, used / DAY - i))}%` }} /></i>)}</div>
        {(phase === 'day' || working) && (
          <p className="nl-left">
            {phase === 'after' ? <>{left} h before Ellen decides</> : <>{left} h before the demonstration</>}
            {spent.count > 0 && <i key={spent.count} className="nlg-spent" aria-hidden="true">−{spent.hours} h</i>}
          </p>
        )}
      </header>
      <div role="status" className="nlg-says">{note && <p>{note}</p>}</div>
      {(phase === 'day' || working) && (
        <div ref={side} className="nlg-side">
          {isBoardOpen && working && <Board desk={desk} />}
          <Ruth work={phase === 'after' ? { ...work, show: save.draft.show } : work} seen={desk.seen} metric={save.draft.metric} plan={plan} />
          {working && (
            <nav aria-label="Pages of your work">
              {pages.map((one) => <button key={one} type="button" aria-pressed={one === now && !isAway} onClick={() => { setWho(null); go(one); }}><Icon name={pageIcons[one]} /><span>{pageNames[one]}</span></button>)}
              <button type="button" aria-expanded={isBoardOpen} onClick={() => setBoardOpen(!isBoardOpen)}><Icon name="board" /><span>Your board</span> <b key={work.found.length}>{work.found.length}</b></button>
              <button type="button" className="nlg-look" aria-pressed={isAway} onClick={() => setAway(!isAway)}><Icon name="depot" /><span>The depot</span></button>
            </nav>
          )}
        </div>
      )}
      {!isAway && (
        <section ref={panel} className="nlg-work" aria-label="Your work">
          {phase === 'day' && <Monday desk={desk} at={step} go={(next) => { setStep(next); toTop(); }} />}
          {working && now === 'requests' && <RequestsPage desk={desk} id={id} who={who} called={called} onWho={setWho} />}
          {working && now === 'bench' && <BenchPage desk={desk} say={setNote} />}
          {working && now === 'promise' && <PromisePage desk={desk} />}
          {working && now === 'tell' && <TellPage desk={desk} />}
          {phase === 'demo' && <DemoPage desk={desk} />}
          {phase === 'end' && <WeeksPage desk={desk} />}
        </section>
      )}
    </div>
  );
}
