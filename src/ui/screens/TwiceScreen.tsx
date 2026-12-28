import { useState } from 'react';
import { decideTwice, nextTwice, useGame, type TwiceWork } from '../../game/store';
import { jobOf, twiceIdeas } from '../../game/twice';
import { changeInfo, letterText, oldSlips, readingText, shopNames, shopSays, twiceSimplified, twiceStory, weekTexts } from '../../levels/twice';
import {
  apply, askedSoFar, costs, DECISIONS, endOf, HOURS, LAST_WEEKS, needs, nothing, ODD_HOUR, read, SAYING_YES, seasonOf, settingsIn, smudged, work as workOf, weeksIn,
  type ChangeId, type Job, type Opening, type Plan, type Result, type Shape, type WeekLog,
} from '../../sim/twice';
import type { Shop } from '../../sim/weeks';
import { Help, HintsUsed } from '../help/Help';
import { Simplified } from '../live/LiveHead';
import { LinkButton } from '../parts';
import { NextStop } from '../road/NextStop';
import { Goings, Lane, Owner } from '../twice/Lane';
import { Slip } from '../twice/Slip';
import { Street } from '../twice/Street';

/** The story starts with Nora, so she stands first. */
const BOTH = ['nora', 'frank'] as const satisfies readonly Shop[];
const dollars = (amount: number) => (amount < 0 ? `−$${-amount}` : `$${amount}`);
const weekName = (week: number) => (week === DECISIONS - 1 ? `Weeks ${DECISIONS} to ${DECISIONS + LAST_WEEKS - 1}` : `Week ${week + 1}`);

export function TwiceScreen() {
  const work = useGame((game) => game.twice);
  const job = jobOf(work);
  const result = endOf(job);
  const again = (same: boolean) => {
    nextTwice(same);
    window.scrollTo(0, 0);
  };
  return (
    <div className="day morning weeks twice">
      <header className="day-head">
        <h1>{result ? 'Six weeks later' : 'Build it twice?'}</h1>
        {!result && <div className="weeks-money"><span>Hours left <b>{job.hours}</b></span></div>}
        <nav aria-label="Weeks">
          {!result && ['The box', ...Array.from({ length: DECISIONS }, (_, week) => weekName(week))].map((name, i) => (
            <span key={name} aria-current={i === (job.opening ? job.week + 1 : 0) ? 'step' : undefined}>{name}</span>
          ))}
        </nav>
      </header>
      {result ? <End job={job} result={result} onAgain={again} />
        : job.opening ? <Week key={`${work.run}-${job.week}`} work={work} job={job} />
        : <Box key={work.run} work={work} />}
    </div>
  );
}

/* 1. What the agent has packed for Frank */

function Box({ work }: { work: TwiceWork }) {
  const [box, setBox] = useState<Omit<Opening, 'split'>>({ slips: true, password: true, writes: true });
  const [split, setSplit] = useState<boolean | null>(null);
  const { supplier } = seasonOf(work.run);
  const row = (id: keyof typeof box, name: string, why: string, stays: string, goes: string) => (
    <div role="group" aria-label={name}>
      <p><b>{name}</b> <span>{why}</span></p>
      <div className="chips">
        <button type="button" aria-pressed={box[id]} onClick={() => setBox((now) => ({ ...now, [id]: true }))}>{stays}</button>
        <button type="button" aria-pressed={!box[id]} onClick={() => setBox((now) => ({ ...now, [id]: false }))}>{goes}</button>
      </div>
    </div>
  );
  return (
    <main className="twice-box">
      <div>
        <Street split={split} slips={box.slips} password={box.password} />
        <div className="twice-pair">
          {BOTH.map((shop) => (
            <section key={shop} className="card" aria-label={shop === 'nora' ? 'Nora’s slips' : 'Frank’s slips'}>
              <div className="twice-who"><Owner shop={shop} /><div><h2>{shopNames[shop]}</h2><p>Buys from <b>{supplier[shop]}</b></p></div></div>
              <p>“{shopSays[shop]}”</p>
              <ul className="twice-old">
                {oldSlips(work.run, shop).map((line) => <li key={line.what}><Slip line={line} /><span>Right is <b>{readingText(read(line, needs[shop]), line)}</b></span></li>)}
                {shop === 'frank' && (
                  <li>
                    <span className="twice-slip"><span lang="en">{smudged.is}?</span><span>{smudged.what}</span><span lang="en">{smudged.price}</span><i>smudged</i></span>
                    <span>Right is <b>1 piece</b>. The reader saw {smudged.read}</span>
                  </li>
                )}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <div>
        <section className="card">
          <h2>Frank wants Nora’s reader too</h2>
          <p>It reads the slip that comes with a delivery: which part, how many, what price, what date. At Nora’s it works.</p>
        </section>
        <section className="card twice-keep">
          <h2>The agent packed it for Frank. Check the box</h2>
          {row('slips', 'Nora’s old slips', 'The agent tests with them. They show what Nora pays.', 'Leave them in', 'Take them out')}
          {row('password', 'The supplier password', 'The reader fetches the slips with it. It is Nora’s.', 'Leave it in', 'Take it out')}
          {row('writes', 'The right to write in the stock', 'Nora’s list keeps every old number. Frank’s sheet does not.', 'It writes by itself', `It asks Frank first, $${SAYING_YES} a week`)}
        </section>
        <section className="card twice-ways">
          <h2>And the code?</h2>
          <div>
            <button type="button" className="plan-card" aria-pressed={split === false} onClick={() => setSplit(false)}>
              <span><b>One reader for both</b><small>You take out what is only Nora’s. You build a repair once.</small></span><b className="hours">{costs.share} h</b>
            </button>
            <button type="button" className="plan-card" aria-pressed={split === true} onClick={() => setSplit(true)}>
              <span><b>A copy for Frank</b><small>The two live apart. You build a repair for both twice.</small></span><b className="hours">{costs.copy} h</b>
            </button>
          </div>
          <p>You have {HOURS} hours for four changes. The last one has to hold for three weeks. An hour that is left earns ${ODD_HOUR}.</p>
          <button type="button" className="button yellow" disabled={split === null} onClick={() => { if (split !== null) decideTwice({ do: 'open', opening: { ...box, split } }); window.scrollTo(0, 0); }}>
            {split === null ? 'Choose one of the two first' : 'Start at Frank’s'}
          </button>
          <Help puzzle="twice" picked={twiceIdeas(work)} signals={{}} />
        </section>
      </div>
    </main>
  );
}

/* 2. One week */

interface Choice {
  readonly shape: Shape | undefined;
  readonly name: string;
  readonly cost?: number;
}

/** What can be done with one change now. */
function choicesFor(job: Job, id: ChangeId, isSplit: boolean): readonly Choice[] {
  if (!isSplit) {
    const built = job.code[id];
    if (built === 'setting') return [{ shape: 'setting', name: 'It is a setting' }];
    if (built === 'rule') return [{ shape: 'rule', name: 'It is a rule' }, { shape: 'setting', name: 'Make it a setting', cost: costs.turn }];
    return [{ shape: undefined, name: 'Not now' }, { shape: 'rule', name: 'Rule', cost: costs.rule }, { shape: 'setting', name: 'Setting', cost: costs.setting }];
  }
  // Each choice is named after who has the change in the end.
  const { nora, frank } = { nora: job.has.nora[id], frank: job.has.frank[id] };
  const who = (withNora: boolean, withFrank: boolean) => (withNora && withFrank ? 'Both' : withNora ? shopNames.nora : withFrank ? shopNames.frank : 'No');
  return [
    { shape: undefined, name: who(!!nora, !!frank) },
    ...(nora ? [] : [{ shape: 'nora' as const, name: who(true, !!frank), cost: costs.build }]),
    ...(frank ? [] : [{ shape: 'frank' as const, name: who(!!nora, true), cost: costs.build }]),
    ...(nora || frank ? [] : [{ shape: 'both' as const, name: 'Both', cost: 2 * costs.build }]),
    ...(nora === 'rule' ? [{ shape: 'out-nora' as const, name: who(false, !!frank), cost: costs.takeOut }] : []),
    ...(frank === 'rule' ? [{ shape: 'out-frank' as const, name: who(!!nora, false), cost: costs.takeOut }] : []),
  ];
}

function Week({ work, job }: { work: TwiceWork; job: Job }) {
  const [plan, setPlan] = useState<Plan>(() => nothing(job));
  const { asked, supplier } = seasonOf(job.run);
  const { id, asks } = asked[job.week]!;
  const isSplit = job.split || plan.split;
  const ids = askedSoFar(job);
  const fresh = ids.filter((one) => !job.code[one] && plan.shapes[one]).length;
  const isNew = !isSplit && ids.some((one) => plan.shapes[one] !== job.code[one]);
  const built = workOf(job, plan);
  const can = apply(job, { do: 'week', plan }) !== null;
  const gets = BOTH.some((shop) => plan.to[shop] === 'new');
  const weeks = weeksIn(job.week);
  const isIdle = built?.hours === 0 && !plan.split;
  const text = isNew && !gets ? 'Choose who gets it'
    : !built ? 'The other shop needs the new version'
    : built.hours > job.hours ? `It takes ${built.hours} h, and you have ${job.hours} h`
    : isIdle ? (weeks > 1 ? `Change nothing for ${weeks} weeks` : 'Change nothing this week')
    : weeks > 1 ? `Let the ${weeks} weeks begin, ${built.hours} h` : `Let the week begin, ${built.hours} h`;
  // A choice that only fits a new version goes away with it.
  const shape = (one: ChangeId, next: Shape | undefined) => {
    const shapes = { ...plan.shapes, [one]: next };
    const stillNew = ids.some((each) => shapes[each] !== job.code[each]);
    const stillFresh = ids.some((each) => !job.code[each] && shapes[each]);
    const goes = (shop: Shop) => (plan.to[shop] === 'repair' && !stillFresh) || (plan.to[shop] === 'new' && !stillNew && job.at[shop] === job.version) ? 'keep' : plan.to[shop];
    setPlan({ ...plan, shapes, to: isSplit ? plan.to : { nora: goes('nora'), frank: goes('frank') } });
  };
  const settings = isSplit || !gets ? 0 : settingsIn(job);
  return (
    <main className="twice-week">
      <div>
        <section className={`card twice-asks ${id === 'date' ? 'letter' : asks}`} data-tour="asks">
          <p><b>{id === 'date' ? supplier.nora : shopNames[asks]}</b> <span>“{changeInfo[id].ask}”</span></p>
          {job.week === DECISIONS - 2 && <p className="twice-letter"><b>A letter from {supplier.nora}:</b> <span>{letterText(job.run)}</span></p>}
        </section>
        <section className="card twice-build" data-tour="build">
          <h2>{isSplit ? 'Who has each change?' : 'What does the agent build?'}</h2>
          {ids.toReversed().map((one) => (
            <div key={one} role="group" aria-label={changeInfo[one].name}>
              <b>{changeInfo[one].name}</b>
              <div className="chips">
                {choicesFor(job, one, isSplit).map(({ shape: next, name, cost }) => (
                  <button key={next ?? 'none'} type="button" aria-pressed={plan.shapes[one] === next} onClick={() => shape(one, next)}>{name}{cost !== undefined && <small> {cost} h</small>}</button>
                ))}
              </div>
            </div>
          ))}
          {job.week < DECISIONS - 2 && <p>{isSplit ? 'Each shop has its own code. Nothing goes from one to the other.' : 'A rule does the same in every shop. With a setting each shop keeps its own way, but the agent tests it again before every later version: 1 h.'}</p>}
          {!job.split && (
            <button type="button" className="text-button" aria-pressed={plan.split} onClick={() => setPlan(plan.split ? nothing(job) : { ...nothing(job), shapes: {}, split: true })}>
              {plan.split ? 'Keep one reader' : 'Split it into two copies, 0 h'}
            </button>
          )}
        </section>
        <section className="card twice-go" data-tour="go">
          <p>{weeks > 1 ? <b>This one runs for three weeks. You are not back before that.</b> : 'What you install stays in the shop. A trial costs nothing.'} {settings > 0 && (settings === 1 ? '1 h is for testing the setting again.' : `${settings} h are for testing the settings again.`)}</p>
          <button type="button" className="button yellow" disabled={!can} onClick={() => { decideTwice({ do: 'week', plan }); window.scrollTo(0, 0); }}>{text}</button>
        </section>
        {job.log.length > 0 && <LastWeek job={job} log={job.log.at(-1)!} />}
      </div>
      <div data-tour="shops">
        {BOTH.map((shop) => (
          <Lane key={shop} shop={shop} job={job} plan={plan}>
            {!isSplit && <Goings shop={shop} job={job} plan={plan} fresh={fresh} isNew={isNew} onChange={(goes) => setPlan({ ...plan, to: { ...plan.to, [shop]: goes } })} />}
          </Lane>
        ))}
        <Help tour="twice" puzzle="twice" picked={twiceIdeas(work)} signals={{}} />
      </div>
    </main>
  );
}

const Told = ({ job, log, shop }: { job: Job; log: WeekLog; shop: Shop }) => (
  <span>
    {weekTexts(log, shop).map((text) => <span key={text}>{text} </span>)}
    {shop === 'frank' && !job.opening!.writes && <span>Saying yes: ${SAYING_YES * weeksIn(log.week)}.</span>}
  </span>
);

const LastWeek = ({ job, log }: { job: Job; log: WeekLog }) => (
  <section className="card twice-last" aria-label="Last week">
    <h2>Last week cost ${log.lost}</h2>
    {BOTH.map((shop) => <p key={shop}><b>{shopNames[shop]}:</b> <Told job={job} log={log} shop={shop} /></p>)}
  </section>
);

/* The end */

function End({ job, result, onAgain }: { job: Job; result: Result; onAgain: (same: boolean) => void }) {
  const story = twiceStory(job, result);
  const { fee, lost, leaks, odd, total } = result;
  return (
    <main className="twice-end">
      <section className={`card story ${story.tone}`} role="status">
        <h2>{story.title}</h2>
        <div className="twice-who"><Owner shop={story.who} /><p>“{story.says}”</p></div>
        <p>{story.text}</p>
        <p>{story.now}</p>
        <p><b>Think about it:</b> {story.think}</p>
        <NextStop after="twice" />
        <HintsUsed puzzles={['twice']} />
        <div className="row">
          <button type="button" className="button pale" onClick={() => onAgain(false)}>Other suppliers</button>
          <button type="button" className="button pale" onClick={() => onAgain(true)}>The same weeks again</button>
          <LinkButton to="#/city">Your city</LinkButton>
        </div>
      </section>
      <div>
        <div className="twice-pair">
          <section className="card">
            <h2>What happened</h2>
            <ul className="twice-log">
              {job.log.map((log) => (
                <li key={log.week}>
                  <div><b>{weekName(log.week)}</b><span>{log.hours} h of work</span></div>
                  {BOTH.map((shop) => <p key={shop}><b>{shopNames[shop]}:</b> <Told job={job} log={log} shop={shop} /></p>)}
                  <b>{dollars(-log.lost)}</b>
                </li>
              ))}
            </ul>
          </section>
          <section className="card">
            <h2>The money</h2>
            <dl className="weeks-lines">
              <div><dt>Both shops paid</dt><dd>{dollars(fee)}</dd></div>
              <div><dt>Wrong lines and work by hand</dt><dd>{dollars(-lost)}</dd></div>
              {leaks > 0 && <div><dt>Frank saw what was Nora’s</dt><dd>{dollars(-leaks)}</dd></div>}
              <div><dt>Odd jobs, {job.hours} h for ${ODD_HOUR} each</dt><dd>{dollars(odd)}</dd></div>
              <div><dt><b>Together</b></dt><dd>{dollars(total)}</dd></div>
            </dl>
            <Simplified text={twiceSimplified} />
          </section>
        </div>
        {BOTH.map((shop) => <Lane key={shop} shop={shop} job={job} plan={null} />)}
      </div>
    </main>
  );
}
