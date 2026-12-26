import { useState } from 'react';
import { backToCode, chooseRepair, openBug, openClinic, useGame } from '../../game/store';
import { bugInfo, dayStory, debugPerson, debugPlace, debugSimplified, hannahSays, messageStory, endOf, nextBug, readBy } from '../../levels/debug';
import type { Story } from '../../levels/frank-stories';
import { clinicScene, messageScene } from '../../map/live';
import { BAD_DAY, BUGS, bugRules, debugCredits, isRepaired, MAX_CHANGES, repair, runMessage, worth, type BugId } from '../../sim/debug';
import { JobMap } from '../contracts/JobMap';
import { Portrait } from '../contracts/Portrait';
import { PlayFrame, Playing, useScene } from '../frank/DayFrame';
import { signed } from '../format';
import { Help, useHintsUsed } from '../help/Help';
import { Choice, LiveHead, Simplified } from '../live/LiveHead';
import { LinkButton } from '../parts';
import { NextStop } from '../road/NextStop';

export function DebugScreen() {
  const { bug, fixes, live, badDays: allBadDays, best } = useGame((game) => game.debug);
  // Another program is the next thing to do until all three are repaired.
  const left = Object.values(best).some((one) => one === null);
  const badDays = allBadDays[bug];
  const info = bugInfo[bug];
  const { scene, play, skip, clear } = useScene();
  const [phase, setPhase] = useState<'code' | 'playing' | 'result'>(live ? 'result' : 'code');
  const [line, setLine] = useState<number | null>(null);
  const [lastSent, setSent] = useState<string | null>(null);
  const sent = lastSent !== null && Object.hasOwn(info.messages, lastSent) ? lastSent : null;
  const [arrived, setArrived] = useState(true);
  const [place, setPlace] = useState<string | null>(null);
  const isGood = isRepaired(bug, fixes);

  function reset() {
    clear();
    setLine(null);
    setSent(null);
    setPlace(null);
    setPhase('code');
  }

  function pickLine(next: number) {
    setPlace(null);
    setSent(null);
    setLine(next === line ? null : next);
  }

  function pickRepair(fix: string) {
    clear();
    setPlace(null);
    setSent(null);
    chooseRepair(fix);
  }

  function send(message: string) {
    setPlace(null);
    setSent(message);
    setArrived(false);
    play(messageScene(bug, fixes, message), () => setArrived(true));
  }

  function open() {
    setPlace(null);
    setSent(null);
    setPhase('playing');
    openClinic();
    play(clinicScene(bug, fixes), () => setPhase('result'));
  }

  function story(): Story {
    if (place !== null) {
      const { name, about } = place === 'shop' ? debugPlace.shop : place === 'office' ? debugPlace.office! : debugPlace.buildings[Number(place)]!;
      return { tone: 'plain', title: name, text: about };
    }
    if (phase === 'playing') return { tone: 'plain', title: 'The clinic is open', text: 'Eight owners write. Some of them ask something nobody has asked before.' };
    if (phase === 'result') return dayStory(bug, fixes);
    if (sent !== null) {
      const { pet, day, note } = info.messages[sent]!;
      return arrived ? messageStory(bug, fixes, sent) : { tone: 'plain', title: `${pet}, ${day}`, text: `${note}. What happens now?` };
    }
    if (line !== null) return { tone: 'plain', title: `Line ${line}`, text: info.program[line - 1]!.means };
    if (fixes.length) return { tone: 'plain', title: 'The program changed', text: 'Send an old message again to see what the owner reads now.' };
    return { tone: 'plain', title: 'Where does it go wrong?', text: 'Read what we know, then click the line that you do not trust.' };
  }

  return (
    <PlayFrame
      head={
        <LiveHead title="Willow Vet: find the line" here="#/debug">
          <span>
            Best here <b>{best[bug] === null ? 'none' : signed(best[bug])}</b>
          </span>
        </LiveHead>
      }
      face={<Portrait name={debugPerson} look={debugPlace.portrait} />}
      quote={phase === 'result' ? hannahSays(bug, fixes) : info.quote}
      story={story()}
      phase={phase}
      help={
        <Help
          tour="debug"
          puzzle={bug}
          picked={fixes}
          nameOf={(fix) => info.fixes[fix]!.name}
          active={phase === 'code'}
          signals={{ line, sent: arrived ? sent : null }}
        />
      }
      trayLabel={phase === 'code' ? 'The program' : phase === 'playing' ? 'The clinic is open' : 'How the day went'}
      forecast={
        <>
          <h2>{info.title}</h2>
          <p>{info.now}</p>
          {phase !== 'playing' && (
            <div className="bug-list" role="group" aria-label="Which program">
              {BUGS.map((one, i) => (
                <button key={one} type="button" aria-pressed={one === bug} aria-label={`Program ${i + 1}: ${bugInfo[one].title}`} onClick={() => { if (one !== bug) { reset(); openBug(one); } }}>
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      }
      map={
        <JobMap
          contract={debugPlace}
          picked={[]}
          chosen={place}
          onName={(name) => setPlace(name === place ? null : name)}
          parked={phase === 'code' && sent !== null ? messageScene(bug, fixes, sent, true) : undefined}
          scene={scene}
        />
      }
    >
      {phase === 'playing' ? (
        <Playing title="The clinic is open" text="A tick is a true answer. A clock means that the front desk calls. A cross is a stop. A question mark means that something went wrong without a stop." onSkip={skip} />
      ) : phase === 'result' ? (
        <>
          <DayTable bug={bug} fixes={fixes} badDays={badDays} />
          <div className="tray-side">
            {isGood ? (
              <>
                <p>
                  <b>New word: {info.concept.toLowerCase()}.</b> {info.learned}
                </p>
                <p>{info.think}</p>
              </>
            ) : (
              <p>Real owners met this program, so the day stays on your bill. Look at the ones who read something wrong, or nothing at all. What do they have in common?</p>
            )}
            <div className="row">
              {isGood ? (
                <>
                  <button type="button" className={left ? 'button yellow' : 'button light-blue'} onClick={() => { reset(); openBug(nextBug(bug)); }}>
                    Another program
                  </button>
                  <button type="button" className="button light-blue" onClick={() => { reset(); openBug(bug); }}>
                    Start this one again
                  </button>
                  <LinkButton to="#/city">Your city</LinkButton>
                </>
              ) : (
                <button type="button" className="button yellow" onClick={() => { reset(); backToCode(); }}>
                  Back to the code
                </button>
              )}
            </div>
            {isGood && (
              <>
                <NextStop after="debug" tone={left ? 'light' : 'yellow'} />
                <Simplified text={debugSimplified} />
              </>
            )}
          </div>
        </>
      ) : (
        <>
          <Program bug={bug} fixes={fixes} line={line} onLine={pickLine} onOpen={open} />
          <div className="tray-side debug-side">
            <div className="tabs">
              <button type="button" aria-pressed={line === null} onClick={() => setLine(null)}>
                What we know
              </button>
              {line !== null && (
                <button type="button" aria-pressed>
                  Line {line}
                </button>
              )}
            </div>
            <div className="debug-panel" data-tour="evidence">{line === null ? <Evidence bug={bug} /> : <Repairs bug={bug} fixes={fixes} line={line} onPick={pickRepair} />}</div>
            <p id="old-messages">Send an old message again, for free:</p>
            <div className="chips" data-tour="messages" role="group" aria-labelledby="old-messages">
              {Object.entries(info.messages).filter(([, { isNew }]) => !isNew || badDays > 0).map(([message, { pet, day }]) => (
                <button key={message} type="button" aria-pressed={sent === message} onClick={() => send(message)}>
                  {pet}
                  <small>{day}</small>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </PlayFrame>
  );
}

function Program({ bug, fixes, line, onLine, onOpen }: { bug: BugId; fixes: readonly string[]; line: number | null; onLine: (line: number) => void; onOpen: () => void }) {
  const info = bugInfo[bug];
  return (
    <div className="tray-main">
      <div className="tray-title">
        <h2>The program</h2>
        <span>
          Lines changed: <b>{fixes.length}</b> of {MAX_CHANGES} at most
        </span>
      </div>
      <div className="diff program whole" data-tour="code" role="group" aria-label="The program, line by line">
        {info.program.map(({ code }, i) => {
          const at = i + 1;
          const fix = fixes.find((one) => bugRules[bug].fixes[one] === at);
          const row = (text: string, kind: 'same' | 'removed' | 'added') => (
            <button key={`${at}-${kind}`} type="button" className={kind} aria-pressed={line === at} aria-label={`Line ${at}: ${text.trim()}`} onClick={() => onLine(at)}>
              <code>
                {at} {kind === 'added' ? '+' : kind === 'removed' ? '−' : ' '} {text.replace('\n', '\n    ')}
              </code>
            </button>
          );
          return fix ? [row(code, 'removed'), row(info.fixes[fix]!.code, 'added')] : row(code, 'same');
        })}
      </div>
      <div className="row">
        <button type="button" className="button yellow" data-tour="open" onClick={onOpen}>
          Open the clinic
        </button>
        <span>This is Python. You do not write it: click a line to see what it does.</span>
      </div>
    </div>
  );
}

function Evidence({ bug }: { bug: BugId }) {
  return (
    <dl className="debug-evidence">
      {bugInfo[bug].evidence.map(({ name, code }) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>
            <code>{code}</code>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Repairs({ bug, fixes, line, onPick }: { bug: BugId; fixes: readonly string[]; line: number; onPick: (fix: string) => void }) {
  const here = Object.entries(bugInfo[bug].fixes).filter(([fix]) => bugRules[bug].fixes[fix] === line);
  if (here.length === 0) return <p>Your agents have no other idea for this line.</p>;
  return (
    <>
      <p>Your agents could write this line in another way:</p>
      <div className="plan-cards" role="group" aria-label={`Changes for line ${line}`}>
        {here.map(([fix, { name, note }]) => (
          <Choice key={fix} name={name} note={note} on={fixes.includes(fix)} disabled={repair(bug, fixes, fix) === fixes} onClick={() => onPick(fix)} />
        ))}
      </div>
    </>
  );
}

function DayTable({ bug, fixes, badDays }: { bug: BugId; fixes: readonly string[]; badDays: number }) {
  const hintsUsed = useHintsUsed(bug);
  return (
    <div className="tray-main">
      <table className="evidence tight debug-day">
        <thead>
          <tr>
            <th scope="col">Message</th>
            <th scope="col">What the owner read</th>
            <th scope="col">What was true</th>
            <th scope="col">Credits</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(bugInfo[bug].messages).map(([message, { pet, day, truth }]) => {
            const run = runMessage(bug, fixes, message);
            const many = bugRules[bug].messages[message]!;
            return (
              <tr key={message} className={run.outcome}>
                <th scope="row">
                  {many} × {pet}, {day}
                </th>
                <td>
                  <b>{endOf(run)}</b>
                  <span>{readBy(bug, message, run)}</span>
                </td>
                <td>{truth}</td>
                <td>{signed(many * worth[run.outcome])}</td>
              </tr>
            );
          })}
          {badDays > 0 && (
            <tr>
              <th scope="row" colSpan={3}>
                Earlier days with a broken program: {badDays}
              </th>
              <td>{signed(badDays * BAD_DAY)}</td>
            </tr>
          )}
          <tr className="sum">
            <th scope="row" colSpan={3}>
              {hintsUsed ? `Together. Hints used: ${hintsUsed}` : 'Together'}
            </th>
            <td>{signed(debugCredits(bug, fixes, badDays))}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
