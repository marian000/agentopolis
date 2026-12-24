import { useEffect, useState } from 'react';
import { callOf, isExample, yesterdayIdeas } from '../../game/yesterday';
import { decideCall, nextCall, packBags, useGame, type YesterdayWork } from '../../game/store';
import { noraLook, shopInfo } from '../../levels/weeks';
import {
  agentSays, callQuotes, callText, dearest, fixInfo, lastStory, linesOf, lookInfo, minutesText, noteFrom, nothingWrong, oldTest, pilotCell, ruleNames, ruleText, viewText, yesterdayCell, yesterdaySimplified,
  type Cell,
} from '../../levels/yesterday';
import { casesOf, ODD_PAY, solvedBy, type Firm, type Shop } from '../../sim/weeks';
import {
  apply, count, fixHours, FIXES, keeps, LOOKS, lookHours, mayStart, PILOT_HOURS, pilotDays, pilotOf, RULE_CHOICES, RULES, SEND_HOURS, takeHours, versionOf, yesterday,
  type Call, type CallResult, type Fix, type Look, type Rule, type Step,
} from '../../sim/yesterday';
import frank from '../art/frank.svg';
import { prefersReducedMotion } from '../browser';
import { Portrait } from '../contracts/Portrait';
import { Help, HintsUsed } from '../help/Help';
import { Choice, Simplified } from '../live/LiveHead';
import { LinkButton } from '../parts';
import { Place } from '../yesterday/Place';

const dollars = (amount: number) => (amount < 0 ? `−$${-amount}` : `$${amount}`);
const ROOMS = ['look', 'repair', 'pilot'] as const;
type Room = (typeof ROOMS)[number];
const roomNames: Readonly<Record<Room, string>> = { look: 'Look', repair: 'Repair', pilot: 'Pilot' };
const REQUESTS = yesterday.length;
/** Milliseconds for one request, while the player watches. */
const PACE = 1100;

export function YesterdayScreen() {
  const work = useGame((game) => game.yesterday);
  const { firm, call, result } = callOf(work);
  const [room, setRoom] = useState<Room>('look');
  const go = (next: Room) => {
    setRoom(next);
    window.scrollTo(0, 0);
  };
  const props = { work, firm, call, go };
  return (
    <div className="day morning weeks yesterday">
      <header className="day-head">
        <h1>{result ? 'Seven weeks later' : 'It worked yesterday'}</h1>
        <div className="weeks-money" data-tour="hours">
          <span>Week <b>{result ? 12 : 5}</b></span>
          {!result && <span>Hours until Thursday <b>{call.hours}</b></span>}
        </div>
        <nav aria-label="Steps" data-tour="steps">
          {!result && ROOMS.map((one) => (
            <button key={one} type="button" aria-current={one === room ? 'step' : undefined} onClick={() => go(one)}>
              {roomNames[one]}
            </button>
          ))}
          <a href="#/city">Your city</a>
        </nav>
      </header>
      {result ? <End firm={firm} call={call} result={result} onNew={() => go('look')} /> : room === 'look' ? <LookAround key={work.run} {...props} /> : room === 'repair' ? <Repair {...props} /> : <Pilot {...props} />}
    </div>
  );
}

interface RoomProps {
  work: YesterdayWork;
  firm: Firm;
  call: Call;
  go: (room: Room) => void;
}

const can = (call: Call, step: Step) => apply(call, step) !== null;
const Face = ({ shop }: { shop: Shop }) => (shop === 'frank' ? <img src={frank} alt="Frank" /> : <Portrait name="Nora" look={noraLook} />);

const Cells = ({ cells, now }: { cells: readonly Cell[]; now?: number }) => (
  <ul className="requests">
    {cells.map(({ name, small, text, tone }, i) => (
      <li key={i} className={tone} aria-current={i === now ? 'step' : undefined}>
        <b>{name}</b>
        <span>{small}</span>
        <strong>{text}</strong>
      </li>
    ))}
  </ul>
);

function Notes({ call, firm }: { call: Call; firm: Firm }) {
  const looks = call.looks.filter((look) => look !== 'watch' || call.watched);
  return (
    <>
      <h2>Your notes</h2>
      {looks.length ? (
        <ul className="morning-notes">
          {looks.map((look) => <li key={look}>{noteFrom(call, firm, look)}</li>)}
        </ul>
      ) : (
        <p>Nothing yet. Spend an hour or two and find out what changed.</p>
      )}
    </>
  );
}

/* Look */

function LookAround({ work, firm, call, go }: RoomProps) {
  const { shop, cause, looks, watched } = call;
  const [view, setView] = useState<'call' | Look>('call');
  /** How many requests of the day are over. */
  const [done, setDone] = useState(watched ? REQUESTS : 0);
  const [isPlaying, setPlaying] = useState(false);
  const { outcomes } = count(yesterday, cause, {});
  const isWatch = view === 'watch';

  function moveTo(next: number) {
    setDone(next);
    if (next < REQUESTS) return;
    setPlaying(false);
    decideCall({ do: 'watched' });
  }
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => moveTo(done + 1), PACE);
    return () => clearTimeout(timer);
  }, [isPlaying, done]);

  function watch() {
    if (isPlaying) return setPlaying(false);
    if (prefersReducedMotion()) return moveTo(REQUESTS);
    if (done >= REQUESTS) setDone(0);
    setPlaying(true);
  }
  function open(look: Look) {
    if (!looks.includes(look)) decideCall({ do: 'look', look });
    setPlaying(false);
    setView(look);
  }

  const cells = yesterday.map((_, i): Cell => (isWatch && i >= done ? { ...yesterdayCell(call, 'watch', i), text: 'Later', tone: 'plain' } : yesterdayCell(call, view === 'test' ? 'call' : view, i)));
  const isRunning = isWatch && done > 0 && done < REQUESTS;
  return (
    <>
      <section className="day-map" aria-label={shopInfo[shop].name}>
        <Place shop={shop} cause={cause} outcome={isRunning ? outcomes[done - 1]! : null} />
        <div className="corner yesterday-call">
          <div className="row">
            <Face shop={shop} />
            <p>“{callQuotes[shop]}”</p>
          </div>
          <p>{callText}</p>
          {isExample(work) && <p><b>An example:</b> nobody from your own firm calls. So here you sold Nora the program for her codes, with a clear contract.</p>}
        </div>
        <div className="corner morning-side" data-tour="notes">
          <Notes call={call} firm={firm} />
        </div>
        <Help tour="yesterday" puzzle="yesterday" picked={yesterdayIdeas(work)} signals={{}} />
      </section>
      <section className="tray morning-tray" aria-label="Look into it">
        <div className="plan-cards three" data-tour="looks">
          {LOOKS.map((look) => (
            <Choice
              key={look} {...lookInfo[shop][look]} side={!looks.includes(look) ? `${lookHours[look]} h` : look === 'watch' && !watched ? 'Go on' : 'Done'}
              on={view === look} disabled={!looks.includes(look) && !can(call, { do: 'look', look })} onClick={() => open(look)}
            />
          ))}
        </div>
        <div className="row yesterday-bar">
          <p aria-live="polite"><b>{viewText(call, view)}</b></p>
          {isWatch && (
            <>
              <button type="button" className="button dark" onClick={watch}>{isPlaying ? 'Pause' : done >= REQUESTS ? 'Watch again' : done > 0 ? 'Go on' : 'Watch the day'}</button>
              <input type="range" min={0} max={REQUESTS} step={1} value={done} aria-label="Requests of the day" onChange={(event) => { setPlaying(false); moveTo(Number(event.target.value)); }} />
            </>
          )}
          <button type="button" className={looks.length ? 'button yellow' : 'button pale'} onClick={() => go('repair')}>{looks.length ? 'I know what to repair' : 'Repair without looking'}</button>
        </div>
        {view === 'test' ? (
          <ul className="requests wide">
            {oldTest(call, firm).map(({ text, works }) => (
              <li key={text} className={works ? 'good' : 'plain'}>
                <span>“{text}”</span>
                <strong>{works ? 'Works' : 'Was never promised'}</strong>
              </li>
            ))}
          </ul>
        ) : (
          <Cells cells={cells} now={isRunning ? done - 1 : undefined} />
        )}
      </section>
    </>
  );
}

/* Repair */

function Repair({ work, firm, call, go }: RoomProps) {
  const { shop, fixes, sent, hours } = call;
  const [fix, setFix] = useState<Fix | null>((Object.keys(fixes) as Fix[])[0] ?? null);
  const [line, setLine] = useState<number | null>(null);
  /** The agent looked at a line and did not change it. */
  const [refused, setRefused] = useState(false);

  function pick(next: Fix) {
    setFix(next);
    setLine(null);
    setRefused(false);
  }
  function sendBack() {
    if (fix === null || line === null) return;
    const isFound = !sent.includes(fix) && apply(call, { do: 'send', fix, line })?.sent.includes(fix);
    decideCall({ do: 'send', fix, line });
    setRefused(!isFound);
    setLine(null);
  }

  const version = fix && versionOf(call, fix);
  const isIn = fix !== null && fixes[fix] === version;
  return (
    <div className="morning-page">
      <section className="card yesterday-left">
        <div className="row spread">
          <h2>What should the agent change?</h2>
          <Help puzzle="yesterday" picked={yesterdayIdeas(work)} inPage signals={{}} />
        </div>
        <div className="stack">
          {FIXES.map((one) => <Choice key={one} {...fixInfo[shop][one]} side={fixes[one] ? 'In place' : `${fixHours[one]} h`} on={fix === one} onClick={() => pick(one)} />)}
        </div>
        <Notes call={call} firm={firm} />
      </section>
      <section className="card yesterday-code">
        {fix === null ? (
          <>
            <h2>The agent waits for you</h2>
            <p>Pick a repair and the agent writes it. You read the change before it goes in. Reading is free.</p>
          </>
        ) : (
          <>
            <h2>{fixInfo[shop][fix].name}</h2>
            <p>The agent: “{agentSays(call, fix)}”</p>
            <div className="diff program" role="group" aria-label="The changed lines">
              {linesOf(call, fix).map(({ sign, code }, i) => (
                <button key={`${version}-${i}`} type="button" className={sign === '+' ? 'added' : sign === '-' ? 'removed' : undefined} aria-pressed={line === i} onClick={() => { setLine(line === i ? null : i); setRefused(false); }}>
                  <code lang="en">{sign} {code}</code>
                </button>
              ))}
            </div>
            <p className="yesterday-means" role="status">
              {refused ? nothingWrong : line !== null ? linesOf(call, fix)[line]!.means : 'Green comes in, red goes out. Click a line to read what it does.'}
            </p>
            {fix === 'check' && <p>Good to know: the dearest one yesterday was ${dearest(shop)}.</p>}
            <div className="row">
              {isIn ? (
                <p><b>This change is in place.</b> A pilot shows what it does.</p>
              ) : (
                <button type="button" className="button yellow" disabled={!can(call, { do: 'take', fix })} onClick={() => decideCall({ do: 'take', fix })}>
                  {fixes[fix] ? 'Put the new version in' : `Put it in, ${fixHours[fix]} h`}
                </button>
              )}
              <button type="button" className="button pale" disabled={line === null || hours < SEND_HOURS} onClick={sendBack}>Send this line back, {SEND_HOURS} h</button>
              {fixes[fix] && <button type="button" className="button pale" onClick={() => decideCall({ do: 'remove', fix })}>Take it out again</button>}
            </div>
            {!isIn && hours < takeHours(call, fix) && <p>Not enough hours until Thursday.</p>}
          </>
        )}
        <div className="foot">
          <button type="button" className={Object.keys(fixes).length ? 'button yellow' : 'button pale'} onClick={() => go('pilot')}>To the pilot</button>
        </div>
      </section>
    </div>
  );
}

/* Pilot */

function Pilot({ work, call, go }: RoomProps) {
  const { shop, pilot, pilots, hours } = call;
  const [draft, setDraft] = useState<Partial<Rule>>({});
  const rule: Partial<Rule> = pilot?.rule ?? draft;
  const found = pilotOf(call);
  const names = ruleNames(shop);
  const isWritten = RULES.every((part) => rule[part] !== undefined);
  const isOut = pilots >= pilotDays.length;
  const cells = pilotDays[0]!.map((_, i) => pilotCell(call, found?.outcomes ?? null, i));
  const got = (part: keyof Rule) => (found === null ? 'Not yet' : part === 'checking' ? `${found.checking} min` : `${found[part]}`);
  return (
    <div className="morning-page">
      <section className="card">
        <div className="row spread">
          <h2>1. When may it start again?</h2>
          <Help puzzle="yesterday" picked={yesterdayIdeas(work)} inPage signals={{}} />
        </div>
        {RULES.map((part) => (
          <div key={part} className="yesterday-rule" role="group" aria-label={names[part]}>
            <span>{names[part]}</span>
            <div className="chips">
              {RULE_CHOICES[part].map((value) => (
                <button key={value} type="button" aria-pressed={rule[part] === value} disabled={found !== null} onClick={() => setDraft({ ...draft, [part]: value })}>
                  {ruleText(part, value)}
                </button>
              ))}
            </div>
          </div>
        ))}
        <p>
          <b>New word: acceptance criteria.</b> What has to be true before something may start. You write it down before you see the results, and then it stays.
        </p>
        <div className="foot">
          {found === null ? (
            <>
              <button type="button" className="button yellow" disabled={!isWritten || isOut || hours < PILOT_HOURS} onClick={() => decideCall({ do: 'pilot', rule: draft as Rule })}>Run the pilot, {PILOT_HOURS} h</button>
              <p>{isOut ? 'You had two pilots. There is no quiet day left.' : hours < PILOT_HOURS ? 'Not enough hours until Thursday.' : isWritten ? `Pilot ${pilots + 1} of ${pilotDays.length}.` : 'Choose all three first.'}</p>
            </>
          ) : (
            <p>The rule is written down. It stays as it is for this pilot.</p>
          )}
        </div>
      </section>
      <section className="card">
        <h2>2. What does your rule say?</h2>
        <table className="evidence">
          <thead>
            <tr>
              <th scope="col">One day</th>
              <th scope="col">Your rule</th>
              <th scope="col">Result</th>
              <th scope="col">Verdict</th>
            </tr>
          </thead>
          <tbody>
            {RULES.map((part) => {
              const limit = rule[part];
              const isKept = found !== null && keeps(found, rule as Rule, part);
              return (
                <tr key={part}>
                  <th scope="row">{names[part]}</th>
                  <td>{limit === undefined ? 'Open' : ruleText(part, limit)}</td>
                  <td><b>{got(part)}</b></td>
                  <td className={found && !isKept ? 'below' : undefined}>{found ? (isKept ? 'Kept' : 'Not kept') : ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p role="status"><b>{found === null ? 'No pilot yet for what is in place now.' : mayStart(call) ? 'Your rule says yes.' : 'Your rule says no. It cannot start like this.'}</b></p>
        <div className="foot">
          {found && <button type="button" className="button yellow" disabled={!mayStart(call)} onClick={() => decideCall({ do: 'start' })}>Start it</button>}
          <button type="button" className="button pale" onClick={() => go('repair')}>{found ? 'Repair something else' : 'Back to the repairs'}</button>
          <button type="button" className="button pale" onClick={() => decideCall({ do: 'off' })}>Tell {shopInfo[shop].person} the truth and switch it off</button>
        </div>
      </section>
      <section className="card whole-row">
        <h2>Twelve new requests on a quiet day</h2>
        <Cells cells={cells} />
        <p>
          <b>New word: shadow mode.</b> The system answers for one day, but nobody uses the answers. People work as before, and in the evening you compare. Twelve requests are few: a rare mistake can still hide.
        </p>
      </section>
    </div>
  );
}

/* Week 12 */

function End({ firm, call, result, onNew }: { firm: Firm; call: Call; result: CallResult; onNew: () => void }) {
  const { shop, end, looks } = call;
  const { before, yesterday: bad, later, spent, fees, paidWeeks, extra, firm: after, planned } = result;
  const { person } = shopInfo[shop];
  const story = lastStory(call, result);
  const promise = `${solvedBy(firm.cast, firm.jobs[shop].deal!.ware)} of ${casesOf(shop, firm.cast)}`;
  const isOff = end === 'off';
  const days = [before, bad, later];
  const row = (name: string, value: (day: typeof later) => string) => (
    <tr>
      <th scope="row">{name}</th>
      {days.map((day, i) => <td key={i}>{isOff && i === 2 ? 'Off' : value(day)}</td>)}
    </tr>
  );
  const again = (same: boolean) => () => {
    nextCall(same);
    onNew();
  };
  return (
    <div className="morning-page">
      <section className="card">
        <h2>One day at {shopInfo[shop].name}</h2>
        <table className="evidence numbers-right">
          <thead>
            <tr>
              <th scope="col">What you can count</th>
              <th scope="col">Week 4</th>
              <th scope="col">The bad day</th>
              <th scope="col">Week 12</th>
            </tr>
          </thead>
          <tbody>
            {row('The promise in the contract', () => promise)}
            {row('Went through your system', ({ used }) => `${used} of 12`)}
            {row('Solved quickly', ({ quick }) => `${quick} of 12`)}
            {row(shop === 'nora' ? 'Wrong parts' : 'Wrong answers', ({ wrong }) => `${wrong}`)}
            {row('Time saved', ({ saved }) => minutesText(saved))}
          </tbody>
        </table>
        <p>
          <b>New word: adoption.</b> How much people really use what you built. On the bad day, the first line of this table was as good as before.
        </p>
        <h2>Weeks 5 to 12</h2>
        <dl className="weeks-lines">
          <div><dt>{person} pays for {paidWeeks} weeks</dt><dd>{dollars(fees)}</dd></div>
          {extra !== 0 && <div><dt>{isOff ? 'A visit to a friend' : 'Wrong answers'}</dt><dd>{dollars(extra)}</dd></div>}
          <div><dt>Odd jobs that you missed, {spent} h</dt><dd>{dollars(-spent * ODD_PAY || 0)}</dd></div>
          <div><dt>In the bank after week 12</dt><dd>{dollars(after.later)}</dd></div>
          <div><dt>What you expected in week 4</dt><dd>{dollars(planned.later)}</dd></div>
        </dl>
      </section>
      <section className={`card story ${story.tone}`} role="status">
        <h2>{story.title}</h2>
        <div className="frank-says">
          <Face shop={shop} />
          <p>“{story.says}”</p>
        </div>
        <p>{story.text}</p>
        {looks.length === 0 && <p>You never looked at that day. How did you know what to repair?</p>}
        <p>
          <b>Think about it:</b> {story.think}
        </p>
        <HintsUsed puzzles={['yesterday']} />
        <Simplified text={yesterdaySimplified} />
        <p><b>And if you are not there?</b> In week 7 you want to go to a lake, for five days, without signal.</p>
        <div className="row">
          <a className="button yellow" href="#/holiday" onClick={packBags}>Pack your bags</a>
          <button type="button" className="button pale" onClick={again(false)}>Another call</button>
          <button type="button" className="button pale" onClick={again(true)}>The same call again</button>
          <LinkButton to="#/city">Your city</LinkButton>
        </div>
      </section>
    </div>
  );
}
