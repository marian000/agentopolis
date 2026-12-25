import { useEffect, useState, type ReactNode } from 'react';
import { jobOf, partIdeas } from '../../game/part';
import { decidePart, nextPart, useGame, type PartWork } from '../../game/store';
import {
  benchRows, crowd, endNames, extraHours, letters, PADS, partSimplified, partStory, promiseInfo, ruleNames, STOPS, stopNames, stopTexts, testsText, versionText,
  type Stop,
} from '../../levels/part';
import { noraLook } from '../../levels/weeks';
import {
  afterLaunch, apply, ASK_MINUTES, count, endOf, hoursFor, isSame, isSecondHere, nextVersion, ODD_HOUR, partsOf, promisePay, PROMISES, SLIP, START, TEST_HOURS, TESTS_AT_ONCE, testsOf, trace, WEEKS_BROKEN, WEEKS_KEPT, WRONG_MINUTES,
  type Count, type Job, type Period, type Promise, type Result, type Rule, type Version,
} from '../../sim/part';
import { newTests } from '../../sim/part-catalog';
import { Portrait } from '../contracts/Portrait';
import { Help, HintsUsed } from '../help/Help';
import { Simplified } from '../live/LiveHead';
import { LinkButton } from '../parts';
import { Line } from '../part/Line';
import { Pads } from '../part/Pads';
import { Replay } from '../part/Replay';
import { NextStop } from '../road/NextStop';

const ROOMS = ['part', 'bench', 'promise', 'second'] as const;
type Room = (typeof ROOMS)[number];
const roomNames: Readonly<Record<Room, string>> = { part: 'The part', bench: 'The bench', promise: 'The promise', second: 'Two suppliers' };
const dollars = (amount: number) => (amount < 0 ? `−$${-amount}` : `$${amount}`);

const Nora = ({ children }: { children: ReactNode }) => (
  <div className="part-nora">
    <Portrait name="Nora" look={noraLook} />
    <p>{children}</p>
  </div>
);

interface RoomProps {
  work: PartWork;
  job: Job;
  go: (room: Room) => void;
}

export function PartScreen() {
  const work = useGame((game) => game.part);
  const job = jobOf(work);
  const result = endOf(job);
  const launched = isSecondHere(job);
  const [room, setRoom] = useState<Room>(launched ? 'promise' : work.steps.length ? 'bench' : 'part');
  const go = (next: Room) => {
    setRoom(next);
    window.scrollTo(0, 0);
  };
  const props = { work, job, go };
  return (
    <div className="day morning weeks part">
      <header className="day-head">
        <h1>{result ? 'Eight weeks later' : 'The wrong part'}</h1>
        {!result && (
          <div className="weeks-money">
            <span>Visit <b>{!launched ? (room === 'promise' ? 2 : 1) : 3}</b></span>
            <span>Hours <b>{job.hours}</b></span>
          </div>
        )}
        <nav aria-label="Steps" data-tour="steps">
          {!result && ROOMS.map((one) => (
            <button key={one} type="button" aria-current={one === room ? 'step' : undefined} disabled={one === 'second' && !launched} onClick={() => go(one)}>
              {roomNames[one]}
            </button>
          ))}
          <a href="#/city">Your city</a>
        </nav>
      </header>
      {result ? <End work={work} job={job} result={result} onAgain={(same) => { nextPart(same); go('part'); }} />
        : room === 'part' ? <Returned {...props} />
        : room === 'bench' ? <Bench {...props} />
        : room === 'promise' ? (launched ? <Launched {...props} /> : <ThePromise {...props} />)
        : <Second {...props} />}
    </div>
  );
}

/* 1. The returned part */

function Returned({ work, job, go }: RoomProps) {
  const { known } = job.season;
  const pads = known.find(({ text }) => text === PADS)!;
  const [stop, setStop] = useState<Stop>('search');
  const at = STOPS.indexOf(stop);
  const texts = stopTexts(pads, START, false);
  const { found, place, taken } = trace(pads, START, false);
  return (
    <>
      <section className="day-map" aria-label="Nora’s system">
        <Line version={START} request={{ id: pads.id, at: stop }} />
        <div className="corner part-call">
          <Nora>“You sent me the wrong pads. They look the same, and they do not fit!”</Nora>
          <p>This was request {pads.id} this morning. Follow it through your system.</p>
          <p>“{crowd[work.run % crowd.length]}”</p>
        </div>
        <div className="corner part-pads">
          <h2>Look closely</h2>
          <div>
            <Pads name="This came" side="front" isRight={false} />
            <Pads name="This was needed" side="rear" isRight />
          </div>
        </div>
      </section>
      <section className="tray part-steps" aria-label="One request, step by step">
        <h2><span>{pads.text}</span></h2>
        <div className="chips">
          {STOPS.map((one) => <button key={one} type="button" aria-pressed={one === stop} onClick={() => setStop(one)}>{stopNames[one]}</button>)}
        </div>
        <div className="part-said" role="status">
          <p><b>{stopNames[stop]}</b> {texts[stop]}</p>
          {stop === 'search' && (
            <ol>
              {found.slice(0, 3).map((page, i) => (
                <li key={page.name} className={i + 1 === place ? 'right' : undefined}>
                  <b>{page.name}</b>
                  {(i + 1 === place || page === taken) && <span>{i + 1 === place ? 'The right one' : 'The one that you sent'}</span>}
                </li>
              ))}
            </ol>
          )}
        </div>
        <div className="row">
          <button type="button" className="button pale" disabled={at === 0} onClick={() => setStop(STOPS[at - 1]!)}>Back</button>
          <button type="button" className={at < STOPS.length - 1 ? 'button yellow' : 'button pale'} disabled={at === STOPS.length - 1} onClick={() => setStop(STOPS[at + 1]!)}>Next step</button>
          <button type="button" className={at === STOPS.length - 1 ? 'button yellow' : 'button pale'} onClick={() => go('bench')}>Open the bench</button>
        </div>
      </section>
    </>
  );
}

/* 2. The bench */

function Bench({ work, job, go }: RoomProps) {
  const { live, bench, paid, hours } = job;
  const [draft, setDraft] = useState<Version>(bench ?? live);
  // Writing tests or launching starts a new comparison.
  const running = JSON.stringify([live, bench]);
  useEffect(() => setDraft(bench ?? live), [running]);
  const cost = hoursFor(job, draft);
  const isBack = bench !== null && isSame(draft, live);
  const isBuilt = isSame(draft, bench ?? live);
  const canBuild = isBack || apply(job, { do: 'build', version: draft }) !== null;
  const requests = testsOf(job);
  const isSecond = isSecondHere(job);
  const pads = requests.find(({ text }) => text === PADS)!;
  const text = isBack ? 'Go back to the running version' : isBuilt ? (bench ? 'Built and compared' : 'Change something first') : cost > hours ? `It takes ${cost} h, and you have ${hours} h` : cost ? `Let the agent build it, ${cost} h` : 'Compare again, 0 h';
  return (
    <main className="part-bench">
      <section className="card" aria-label="Your system">
        <div data-tour="line"><Line version={draft} isSecond={isSecond} /></div>
        <div className="part-rows" data-tour="parts">
          {benchRows.map(({ part, name, without, withIt, change }) => {
            const isOn = partsOf(draft).includes(part);
            return (
              <div key={part} role="group" aria-label={name}>
                <b>{name}</b>
                <button type="button" aria-pressed={!isOn} onClick={() => setDraft(change(draft, false))}>{without}</button>
                <button type="button" aria-pressed={isOn} onClick={() => setDraft(change(draft, true))}>
                  <span>{withIt}</span> <small>{paid.includes(part) ? 'Built' : extraHours(part)}</small>
                </button>
              </div>
            );
          })}
        </div>
        <button type="button" className="button yellow" data-tour="build" disabled={!canBuild} onClick={() => decidePart(isBack ? { do: 'undo' } : { do: 'build', version: draft })}>{text}</button>
      </section>
      <section className="card" aria-label="The same requests again" data-tour="replay">
        <div className="row spread">
          <h2>{bench ? 'The same morning again' : 'This morning'}</h2>
          <Help key="bench" tour="part" puzzle="part" picked={partIdeas(work)} inPage signals={{}} />
        </div>
        <Replay requests={requests} version={bench ?? live} before={bench ? live : undefined} isSecond={isSecond} start={pads.id}>
          <div className="row spread">
            <p>{isBuilt ? (bench ? 'Yellow steps have changed. Nora still uses the old version.' : 'This is what Nora has today.') : 'You changed the drawing. The agent has not built it yet.'}</p>
            <button type="button" className={bench ? 'button dark' : 'button pale'} onClick={() => go(isSecond ? 'second' : 'promise')}>{isSecond ? 'To the two suppliers' : 'To the promise'}</button>
          </div>
        </Replay>
      </section>
    </main>
  );
}

/* 3. The promise */

const VersionList = ({ version }: { version: Version }) => <ul className="part-version">{versionText(version).map((text) => <li key={text}>{text}</li>)}</ul>;

function ThePromise({ work, job, go }: RoomProps) {
  const [promise, setPromise] = useState<Promise | null>(null);
  const version = nextVersion(job);
  const spent = jobOf({ run: work.run, steps: [] }).hours - job.hours;
  const { right, wrong, busy } = count(job.season.known, version, false);
  return (
    <div className="morning-page part-promise">
      <section className="card">
        <h2>What do you promise Nora?</h2>
        <div className="stack">
          {PROMISES.map((one) => (
            <button key={one} type="button" className="plan-card" aria-pressed={one === promise} onClick={() => setPromise(one)}>
              <span><b>{promiseInfo[one].name}</b><small>{promiseInfo[one].note}</small></span>
              <b className="hours">${promisePay[one]} a week</b>
            </button>
          ))}
        </div>
        <p>Nora looks at it twice: after the launch, and with two suppliers. A kept promise pays {WEEKS_KEPT} weeks each time, a broken one {WEEKS_BROKEN}.</p>
        <p>A question takes Nora {ASK_MINUTES} minutes, a wrong part {WRONG_MINUTES}. And every wrong part costs you ${SLIP} a week.</p>
      </section>
      <section className="card part-letter">
        <h2>A letter on the counter</h2>
        <p>“In two weeks we deliver to you too. Our catalog comes with it. Here are three pages.” <b>Velo Freight</b></p>
        <ul>{letters[work.run % letters.length]!.map(({ page, note }) => <li key={page}><b>{page}</b><span>{note}</span></li>)}</ul>
      </section>
      <section className="card">
        <h2>The version that you launch</h2>
        <VersionList version={version} />
        <dl className="weeks-lines">
          <div><dt>Hours so far</dt><dd>{spent}</dd></div>
          <div><dt>This morning: right</dt><dd>{right} of 12</dd></div>
          <div><dt>Wrong parts</dt><dd>{wrong}</dd></div>
          <div><dt>Questions during a repair</dt><dd>{busy}</dd></div>
        </dl>
        <p>After the launch, twelve requests come that nobody has seen before.</p>
        <div className="foot">
          <button type="button" className="button yellow" disabled={!promise} onClick={() => { if (promise) decidePart({ do: 'launch', promise }); go('promise'); }}>{promise ? 'Launch it' : 'Choose a promise first'}</button>
          <button type="button" className="button pale" onClick={() => go('bench')}>Back to the bench</button>
          <Help puzzle="part" picked={partIdeas(work)} inPage signals={{}} />
        </div>
      </section>
    </div>
  );
}

const Rules = ({ rules }: { rules: readonly Rule[] }) => (
  <ul className="part-rules">
    {rules.map(({ id, got, isKept }) => (
      <li key={id}><span>{ruleNames[id]}</span><b>{got}</b><b className={isKept ? 'kept' : 'broken'}>{isKept ? 'Kept' : 'Broken'}</b></li>
    ))}
  </ul>
);

function Launched({ job, go }: RoomProps) {
  const period = afterLaunch(job)!;
  return (
    <main className="part-bench">
      <section className={`card story ${period.isKept ? 'good' : 'bad'}`} role="status">
        <h2>{period.isKept ? 'You kept your promise' : 'You broke your promise'}</h2>
        <p><b>{promiseInfo[job.promise!].name}</b></p>
        <Rules rules={period.rules} />
        <p>{period.isKept ? `Nora pays ${period.weeks} weeks: ${dollars(period.paid)}.` : `Nora pays 1 week, not ${WEEKS_KEPT}: ${dollars(period.paid)}.`}</p>
        <h2>It runs like this</h2>
        <VersionList version={job.first!} />
        <p>Two weeks later the van of Velo Freight stands at the door.</p>
        <div className="foot"><button type="button" className="button yellow" onClick={() => go('second')}>Two weeks later</button></div>
      </section>
      <section className="card" aria-label="Twelve new requests">
        <h2>Twelve requests that nobody knew</h2>
        <Replay requests={job.season.launch} version={job.first!} isSecond={false} />
      </section>
    </main>
  );
}

/* 4. The second supplier */

function Second({ work, job, go }: RoomProps) {
  const { season, first, tests, hours } = job;
  const [chosen, setChosen] = useState<readonly string[]>([]);
  const version = nextVersion(job);
  const same = season.known.filter((request) => trace(request, version, true).end === trace(request, first!, false).end).length;
  const written = newTests.filter(({ id }) => tests.includes(id));
  const left = newTests.filter(({ id }) => !tests.includes(id));
  const toggle = (id: string) => setChosen(chosen.includes(id) ? chosen.filter((one) => one !== id) : [...chosen, id]);
  return (
    <div className="morning-page part-second">
      <section className="card">
        <Nora>“The new catalog is in. Can I send everything through your system now?”</Nora>
        <h2>Your saved tests</h2>
        <p><b>{same} of 12 end as they did at the launch.</b> None of the twelve asks for a part from the new catalog.</p>
        <h2>What would run</h2>
        <VersionList version={version} />
        <p>You promised: <b>{promiseInfo[job.promise!].name}</b></p>
        <div className="foot">
          <button type="button" className="button yellow" onClick={() => decidePart({ do: 'open' })}>Open it for both suppliers</button>
          <button type="button" className="button pale" onClick={() => go('bench')}>Back to the bench</button>
          <Help puzzle="part" picked={partIdeas(work)} inPage signals={{}} />
        </div>
      </section>
      <section className="card">
        <h2>Tests from the new catalog</h2>
        <p>Pick a page of the new catalog, and what a customer could ask for. The agent makes a test from it. A test that you keep runs again after every change.</p>
        {left.length > 0 && (
          <>
            <div className="part-tests">
              {left.map(({ id, text }) => (
                <button key={id} type="button" className="plan-card" aria-pressed={chosen.includes(id)} disabled={hours < TEST_HOURS || (!chosen.includes(id) && chosen.length >= TESTS_AT_ONCE)} onClick={() => toggle(id)}>
                  <b>{text}</b>
                </button>
              ))}
            </div>
            <div className="row">
              <button type="button" className={written.length ? 'button pale' : 'button yellow'} disabled={hours < TEST_HOURS || !chosen.length} onClick={() => { decidePart({ do: 'tests', ids: chosen }); setChosen([]); }}>Write the tests, {TEST_HOURS} h</button>
              <p>{hours < TEST_HOURS ? 'No hours left.' : `Up to ${TESTS_AT_ONCE} at once. Chosen: ${chosen.length}.`}</p>
            </div>
          </>
        )}
        {written.length > 0 && (
          <div role="status" className="stack">
            <h2>Written and kept</h2>
            <ul className="part-written">
              {written.map((request) => {
                const { end } = trace(request, version, true);
                return <li key={request.id} className={end}><span>{request.text}</span><b>{endNames[end]}</b></li>;
              })}
            </ul>
            <p>{testsText(job, written)} You can open them on the bench.</p>
          </div>
        )}
      </section>
    </div>
  );
}

/* The end */

function End({ work, job, result, onAgain }: { work: PartWork; job: Job; result: Result; onAgain: (same: boolean) => void }) {
  const { launch, second, odd, total } = result;
  const story = partStory(job, result);
  const start = count(job.season.known, START, false);
  const row = (name: string, of: (count: Count) => number) => (
    <tr><th scope="row">{name}</th>{[start, launch.count, second.count].map((one, i) => <td key={i}>{of(one)}</td>)}</tr>
  );
  const back = -launch.sentBack - second.sentBack;
  const worst = job.season.second.find((request) => trace(request, job.second!, true).end === 'wrong') ?? job.season.second.find((request) => trace(request, job.second!, true).end === 'ask');
  const paid = (name: string, { paid: amount, weeks }: Period) => <div><dt>{name}, {weeks === 1 ? '1 week' : `${weeks} weeks`}</dt><dd>{dollars(amount)}</dd></div>;
  return (
    <main className="part-bench part-end-page">
      <section className={`card story ${story.tone}`} role="status">
        <h2>{story.title}</h2>
        <Nora>“{story.says}”</Nora>
        <p>{story.text}</p>
        <p>You promised: <b>{promiseInfo[job.promise!].name}</b></p>
        <Rules rules={second.rules} />
        <p><b>Think about it:</b> {story.think}</p>
        <NextStop after="part" />
        <HintsUsed puzzles={['part']} />
        <div className="row">
          <button type="button" className="button pale" onClick={() => onAgain(false)}>Another season</button>
          <button type="button" className="button pale" onClick={() => onAgain(true)}>The same season again</button>
          <LinkButton to="#/city">Your city</LinkButton>
        </div>
      </section>
      <section className="card" aria-label="Twelve requests, two suppliers">
        <h2>Which request changed your mind?</h2>
        <Replay key={work.finished} requests={job.season.second} version={job.second!} isSecond start={worst?.id} />
      </section>
      <section className="card">
        <h2>Three times twelve requests</h2>
        <table className="part-table">
          <thead><tr><td /><th scope="col">First morning</th><th scope="col">Launch</th><th scope="col">Two suppliers</th></tr></thead>
          <tbody>
            {row('Right', ({ right }) => right)}
            {row('Wrong parts', ({ wrong }) => wrong)}
            {row('Questions', ({ ask }) => ask)}
            {row('Questions during a repair', ({ busy }) => busy)}
            {row('Minutes of Nora’s day', ({ minutes }) => minutes)}
          </tbody>
        </table>
      </section>
      <section className="card">
        <h2>The money</h2>
        <dl className="weeks-lines">
          {paid('After the launch', launch)}
          {paid('With two suppliers', second)}
          {back !== 0 && <div><dt>Parts sent back</dt><dd>{dollars(back)}</dd></div>}
          <div><dt>Odd jobs, {job.hours} h for ${ODD_HOUR} each</dt><dd>{dollars(odd)}</dd></div>
          <div><dt><b>Together</b></dt><dd>{dollars(total)}</dd></div>
        </dl>
        <Simplified text={partSimplified} />
      </section>
    </main>
  );
}
