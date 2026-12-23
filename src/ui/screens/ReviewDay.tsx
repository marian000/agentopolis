import { useState } from 'react';
import { hoursLeft, isSafe } from '../../game/week';
import { planDay, useGame } from '../../game/store';
import { agentReport, dayStory, frankTime, replayStory, type Story } from '../../levels/frank-stories';
import { dayInfo, fixCode, fixInfo, REPLAY_HOURS, testCode, type Place } from '../../levels/frank-week';
import { lostReplyScene, releaseScene, twoCars } from '../../map/district';
import type { FixId, TestId } from '../../sim/release';
import { DayFrame, DayResult, Hours, PlanCard, Playing, useDay, useScene } from '../frank/DayFrame';
import { DistrictMap } from '../frank/DistrictMap';
import type { Name } from '../frank/Stage';

const names: readonly Name[] = [
  { id: 'assistant', text: 'Assistant', at: [3.8, 1.6, 64] },
  { id: 'list', text: 'Booking list', at: [8.5, 1.65, 38] },
  { id: 'office', text: 'Frank’s office', at: [3.2, 4.85, 32] },
  { id: 'garage', text: 'Garage', at: [6.9, 4.75, 50] },
];

const about: Readonly<Record<string, Story>> = {
  assistant: { tone: 'plain', title: 'The assistant', text: 'It makes bookings now. Yesterday your agent changed how: it tries again when no answer comes.' },
  list: { tone: 'plain', title: 'The booking list', text: 'Frank’s own computer. It is slow, and sometimes its answer gets lost on the way back.' },
  office: { tone: 'plain', title: 'Frank’s office', text: 'When the program is not sure, it can ask Frank. His time costs 5 credits for each case.' },
  garage: { tone: 'plain', title: 'The garage', text: 'One slot, one car. Two cars mean somebody drives home angry.' },
};

const fixIds = Object.keys(fixInfo) as FixId[];
const tests: readonly (readonly [TestId, string])[] = [['new', 'New: one or more'], ['old', 'Old: exactly one']];

export function ReviewDay() {
  const plan = useGame((game) => game.frank.plan);
  const { phase, start, finish, again } = useDay(2);
  const { scene, play, skip, clear } = useScene();
  const [line, setLine] = useState<number | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [replay, setReplay] = useState<'running' | 'done' | null>(null);

  const fix = plan.fix ?? 'none';
  const code = [...fixCode[fix], ...testCode[plan.test]];
  const chosen = line === null ? undefined : code[line];
  const left = hoursLeft(plan, 2);

  function change(next: { fix?: FixId; test?: TestId }) {
    planDay(2, next);
    setLine(null);
    setName(null);
    setReplay(null);
    clear();
  }

  function replayBoth() {
    if (!plan.replayed) planDay(2, { replayed: true });
    setLine(null);
    setName(null);
    setReplay('running');
    play(lostReplyScene(fix), () => setReplay('done'));
  }

  function release() {
    setLine(null);
    setName(null);
    setReplay(null);
    start();
    play(releaseScene(fix, !isSafe(plan, 2)), finish);
  }

  const story: Story = name
    ? about[name]!
    : phase === 'result'
      ? dayStory(plan, 2)
      : phase === 'playing'
        ? { tone: 'plain', title: 'The change is live', text: 'A quiet week. Ten times the answer gets lost, and on Friday the agent works on this code again.' }
        : chosen
          ? { tone: 'plain', title: 'In plain English', text: chosen.means }
          : replay === 'running'
            ? { tone: 'plain', title: 'The answer gets lost', text: 'The list saves the booking, but the “yes” never comes back. What does the program do?' }
            : replay === 'done'
              ? replayStory(plan)
              : plan.fix && plan.fix !== 'none'
                ? { tone: 'plain', title: 'The agent wrote a new version', text: 'Read what changed before you release it.' }
                : { tone: 'bad', title: 'Two cars, one door', text: 'Emily booked once. The garage has her down twice.' };

  const lit: Place | null = phase === 'plan' ? (chosen?.place ?? null) : null;

  return (
    <DayFrame
      day={2}
      phase={phase}
      story={story}
      forecast={
        <>
          <h2>Next two weeks</h2>
          <p>Quiet week: about 10 lost answers, and on Friday the agent changes this code again. Then snow: 50 to 70. {frankTime(plan)}</p>
        </>
      }
      map={
        <DistrictMap
          label="Frank’s district: the assistant, the booking list, Frank’s office and the garage"
          city="list"
          lit={lit}
          names={names}
          chosen={name}
          onName={(id) => {
            setLine(null);
            setName(id === name ? null : id);
          }}
          parked={phase === 'plan' && fix === 'none' ? twoCars : undefined}
          scene={scene}
        />
      }
    >
      {phase === 'plan' && (
        <>
          <div className="tray-main">
            <div className="tray-title">
              <h2>Review desk</h2>
              <span>Agent: {agentReport(plan)} Press a line to see what it does.</span>
            </div>
            <div className="diff" role="group" aria-label="The change, line by line">
              {code.map(({ code: text }, i) => (
                <button
                  key={text}
                  type="button"
                  className={text[0] === '+' ? 'added' : text[0] === '-' ? 'removed' : ''}
                  aria-pressed={i === line}
                  onClick={() => {
                    setName(null);
                    setLine(i === line ? null : i);
                  }}
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
          <div className="tray-side review">
            <div className="tray-title">
              <h2>What now?</h2>
              <Hours left={left} all={dayInfo[2].hours} />
            </div>
            <div className="review-choices">
              <div className="stack">
                {fixIds.map((id) => (
                  <PlanCard key={id} {...fixInfo[id]} on={plan.fix === id} disabled={plan.fix !== id && fixInfo[id].hours > left + fixInfo[fix].hours} onClick={() => change({ fix: id })} />
                ))}
              </div>
              <div className="stack">
                <div className="which-test" role="group" aria-label="Which test stays?">
                  <span>Which test stays?</span>
                  {tests.map(([id, text]) => (
                    <button key={id} type="button" aria-pressed={plan.test === id} onClick={() => change({ test: id })}>
                      {text}
                    </button>
                  ))}
                </div>
                <button type="button" className="button dark" disabled={!plan.replayed && left < REPLAY_HOURS} onClick={replayBoth}>
                  {plan.replayed ? 'Replay both tests, free' : `Replay both tests, ${REPLAY_HOURS} h`}
                </button>
                <button type="button" className="button yellow" disabled={plan.fix === null} onClick={release}>
                  {plan.fix === null ? 'Choose what to release' : 'Release it'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
      {phase === 'playing' && <Playing text="Each yellow truck is a booking. Watch how many cars arrive for the same slot." onSkip={skip} />}
      {phase === 'result' && <DayResult day={2} onAgain={() => { clear(); again(); }} />}
    </DayFrame>
  );
}
