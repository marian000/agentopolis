import { useState } from 'react';
import { incidentsOf, lossOf, partOf } from '../../game/live';
import { callAgain, decide, prepare, useGame, type IncidentWork } from '../../game/store';
import type { Story } from '../../levels/frank-stories';
import { causeStories, guards as guardInfo, hotelMoves, incidentPlace, incidentQuestion, incidentSimplified, quarterStory, runOf, smallStories, teamMoves, tests, traces, type NightInfo } from '../../levels/incident';
import { quarterScene } from '../../map/live';
import {
  averageLoss, averageNight, CAUSES, firstMoves, fixQuarters, GUARD_HOURS, guardHours, guardHoursLeft, GUARDS, HOTEL_MOVES, playQuarter,
  QUARTERS, TEAM_MOVES, testPasses, type Guard, type HotelMove, type Incident, type Move, type TeamMove, type TestId,
} from '../../sim/incident';
import { JobMap } from '../contracts/JobMap';
import { Portrait } from '../contracts/Portrait';
import { PlayFrame, Playing, useScene } from '../frank/DayFrame';
import { Choice, LiveHead, Simplified } from '../live/LiveHead';
import { LinkButton } from '../parts';
import { NextStop } from '../road/NextStop';

const causeNames = { version: 'the new version', model: 'the model', calendar: 'the calendar' } as const;
const times = ['12:00', '12:15', '12:30', '12:45'] as const;

export function IncidentScreen() {
  const saved = useGame((game) => game.incident);
  // A decision is saved before its consequences are seen. Until the scene ends, the screen shows the work from before it.
  const [before, setBefore] = useState<IncidentWork | null>(null);
  const playing = before !== null;
  const work = before ?? saved;
  const part = partOf(work);
  const { night, forecast } = runOf(work.run);
  const { first, second, stopped } = incidentsOf(work);
  const isLater = part === 'second' || part === 'done';
  const incident = isLater ? second : first;
  const here = isLater ? forecast : night;
  const { scene, play, skip, clear } = useScene();
  const [team, setTeam] = useState<TeamMove | null>(null);
  const [hotel, setHotel] = useState<HotelMove | null>(null);
  const [test, setTest] = useState<TestId | null>(null);
  const [place, setPlace] = useState<string | null>(null);
  const [prepared, setPrepared] = useState<readonly Guard[]>([]);

  function reset() {
    setTeam(null);
    setHotel(null);
    setTest(null);
    setPlace(null);
  }

  function run(move: Move) {
    const next = playQuarter(incident, here.guests, move);
    setBefore(work);
    setTest(null);
    setPlace(null);
    decide(move);
    play(quarterScene(here.guests, next.works ? null : next.cause, move.hotel, incident.seen, next.works && next.changed === 'backup'), () => {
      setBefore(null);
      reset();
    });
  }

  function again(same: boolean) {
    clear();
    reset();
    setPrepared([]);
    callAgain(same);
  }

  function story(): Story {
    if (place !== null) {
      const { name, about } = place === 'shop' ? incidentPlace.shop : place === 'office' ? incidentPlace.office! : incidentPlace.buildings[Number(place)]!;
      return { tone: 'plain', title: name, text: about };
    }
    if (playing) return { tone: 'plain', title: 'Fifteen minutes', text: 'A question mark is a booking nobody can find.' };
    if (part === 'between') return ending(first);
    if (part === 'done') return stopped ? { tone: 'good', ...smallStories[second.cause] } : ending(second);
    if (test) return testStory(incident, test);
    if (incident.reports.length) return quarterStory(incident);
    return { tone: 'bad', title: 'The phone rings', text: 'Time stands still until you decide. Then a quarter of an hour passes, and it costs what it costs.' };
  }

  return (
    <PlayFrame
      head={
        <LiveHead title={`Harbor Hotel: ${here.title}`} here="#/incident">
          <span>
            Lost so far <b>{lossOf(work)}</b>
          </span>
        </LiveHead>
      }
      face={<Portrait name="Grace" look={incidentPlace.portrait} />}
      quote={part === 'between' ? 'That was not a nice hour. What will be different next month?' : part === 'done' ? 'Thank you for picking up the phone.' : here.quote}
      story={story()}
      phase={playing ? 'playing' : `${part}-${incident.reports.length}`}
      trayLabel={playing ? 'Fifteen minutes pass' : 'Your decisions'}
      forecast={
        <>
          <h2>{part === 'between' ? 'What is coming' : 'What you know'}</h2>
          <ul className="clues">
            {(part === 'between' ? forecast : here).clues.map((clue) => (
              <li key={clue}>{clue}</li>
            ))}
          </ul>
        </>
      }
      map={<JobMap contract={incidentPlace} picked={[]} chosen={place} onName={(name) => setPlace(name === place ? null : name)} scene={scene} />}
    >
      {playing ? (
        <Playing title="Fifteen minutes pass" text="One car stands for two bookings on a Saturday, or for one on a quiet day. A tick is a room, a cross or a question mark is a booking that failed, a clock is a guest sent away." onSkip={skip} />
      ) : part === 'between' ? (
        <Prepare night={night} incident={first} move={firstMove(work.first)} prepared={prepared} onChange={setPrepared} onDone={() => { clear(); reset(); prepare(prepared); }} />
      ) : part === 'done' ? (
        <Done forecast={forecast} guards={work.guards ?? []} incident={second} stopped={stopped} loss={lossOf(work)} onAgain={again} />
      ) : (
        <Quarter
          key={incident.reports.length}
          incident={incident}
          version={isLater ? 'Version 9' : 'Version 8'}
          earlier={here.earlier}
          team={team}
          hotel={hotel}
          test={test}
          onTeam={setTeam}
          onHotel={setHotel}
          onTest={(one) => { setPlace(null); setTest(one); }}
          onRun={() => hotel && run({ team, hotel })}
          onOver={() => { clear(); reset(); decide('over'); }}
        />
      )}
    </PlayFrame>
  );
}

const firstMove = (steps: readonly (Move | 'over')[]) => steps.find((step): step is Move => step !== 'over')!;

function ending({ cause, called, works }: Incident): Story {
  const { title, text } = causeStories[cause];
  if (called && !works) return { tone: 'bad', title: 'It was not over', text: `The hotel opened again, and bookings went on failing. ${title}. ${text}` };
  if (!works) return { tone: 'bad', title: `One o’clock. ${title}`, text: `${text} Somebody else repaired it in the end.` };
  return { tone: 'good', title, text };
}

function testStory(incident: Incident, test: TestId): Story {
  const { booking, day } = tests[test];
  return testPasses(incident, test)
    ? { tone: 'good', title: `${booking}: it is there`, text: `You opened the calendar on ${day}, and your test booking is in it.` }
    : { tone: 'bad', title: `${booking}: “Thank you!”`, text: `The guest page says thank you. The calendar has nothing on ${day}.` };
}

function Quarter({ incident, version, earlier, team, hotel, test, onTeam, onHotel, onTest, onRun, onOver }: {
  incident: Incident;
  version: string;
  earlier: string | undefined;
  team: TeamMove | null;
  hotel: HotelMove | null;
  test: TestId | null;
  onTeam: (move: TeamMove) => void;
  onHotel: (move: HotelMove) => void;
  onTest: (test: TestId) => void;
  onRun: () => void;
  onOver: () => void;
}) {
  const { busy, changed, seen, reports } = incident;
  const isReady = hotel !== null && (busy !== null || team !== null);
  return (
    <>
      <div className="tray-main">
        <div className="tray-title">
          <h2 id="team">Your team, for the next 15 minutes</h2>
          <span>
            <b>{times[reports.length]}</b>, quarter {reports.length + 1} of {QUARTERS}
          </span>
        </div>
        {busy ? (
          <p>Your team is still busy: {teamMoves[busy].name.toLowerCase()}. It will be ready after this quarter.</p>
        ) : (
          <div className="plan-cards pairs" role="group" aria-labelledby="team">
            {TEAM_MOVES.map((move) => (
              <Choice key={move} {...teamMoves[move]} side={move !== 'look' && fixQuarters(move) === 2 ? '30 min' : '15 min'} on={team === move} disabled={move === 'look' ? seen : changed === move} onClick={() => onTeam(move)} />
            ))}
          </div>
        )}
        <h2 id="guests">Grace asks: what about the guests meanwhile?</h2>
        <div className="plan-cards three" role="group" aria-labelledby="guests">
          {HOTEL_MOVES.map((move) => (
            <Choice key={move} {...hotelMoves[move]} on={hotel === move} onClick={() => onHotel(move)} />
          ))}
        </div>
      </div>
      <div className="tray-side">
        {seen ? <Evidence incident={incident} version={version} earlier={earlier} /> : (
          <p>
            You do not know the cause yet. A wrong change costs <b>40</b> to take back. An open door costs money as long as bookings fail.
          </p>
        )}
        {changed && (
          <div className="which-test" role="group" aria-label="Test the change, as often as you like">
            {(['easy', 'failed'] as const).map((one) => (
              <button key={one} type="button" aria-pressed={test === one} onClick={() => onTest(one)}>
                {tests[one].name}
              </button>
            ))}
          </div>
        )}
        <div className="row">
          <button type="button" className="button yellow" disabled={!isReady} onClick={onRun}>
            Do it for 15 minutes
          </button>
          {changed && !busy && (
            <button type="button" className="button light-blue" onClick={onOver}>
              Tell Grace it is over
            </button>
          )}
        </div>
      </div>
    </>
  );
}

function Evidence({ incident: { cause }, version, earlier }: { incident: Incident; version: string; earlier: string | undefined }) {
  const [failed, worked] = traces(cause, version, earlier);
  const rows = [['Guests', 'guests'], ['Time', 'time'], ['Your program', 'version'], ['Model', 'model'], ['Calendar', 'calendar']] as const;
  return (
    <table className="evidence tight">
      <thead>
        <tr>
          <th scope="col">Compare</th>
          <th scope="col">This one failed</th>
          <th scope="col">This one worked</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, key]) => (
          <tr key={key}>
            <th scope="row">{name}</th>
            <td>{failed[key]}</td>
            <td>{worked[key]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Prepare({ night, incident, move, prepared, onChange, onDone }: {
  night: NightInfo;
  incident: Incident;
  move: Move;
  prepared: readonly Guard[];
  onChange: (guards: readonly Guard[]) => void;
  onDone: () => void;
}) {
  const left = guardHoursLeft(prepared);
  return (
    <>
      <div className="tray-main">
        <div className="tray-title">
          <h2 id="prepare">Two hours for next month</h2>
          <span>
            Hours left: <b>{left}</b> of {GUARD_HOURS}
          </span>
        </div>
        <div className="plan-cards pairs" role="group" aria-labelledby="prepare">
          {GUARDS.map((guard) => {
            const on = prepared.includes(guard);
            return <Choice key={guard} {...guardInfo[guard]} side={`${guardHours[guard]} h`} on={on} disabled={!on && guardHours[guard] > left} onClick={() => onChange(on ? prepared.filter((one) => one !== guard) : [...prepared, guard])} />;
          })}
        </div>
        <div className="row">
          <button type="button" className="button yellow" onClick={onDone}>
            Go to next month
          </button>
        </div>
      </div>
      <div className="tray-side">
        <h2>Was it a good decision, or good luck?</h2>
        <p>{luck(night, incident)}</p>
        <p>
          Your first decision costs <b>{Math.round(averageLoss(night, move))}</b> on average on a night like this, and the best one <b>{Math.round(firstMoves(night)[0]!.cost)}</b>. You had to decide before you knew.
        </p>
      </div>
    </>
  );
}

const luck = ({ odds }: NightInfo, { cause }: Incident) =>
  `This time it was ${causeNames[cause]}. In 100 calls with the same clues it would be ${CAUSES.map((one) => `${causeNames[one]} ${Math.round(odds[one] * 100)} times`).join(', ')}.`;

function Done({ forecast, guards, incident, stopped, loss, onAgain }: {
  forecast: NightInfo;
  guards: readonly Guard[];
  incident: Incident;
  stopped: boolean;
  loss: number;
  onAgain: (same: boolean) => void;
}) {
  const names = guards.map((guard) => guardInfo[guard].name.toLowerCase()).join(' and ');
  return (
    <div className="day-result">
      <div>
        <h2>Two nights, {loss} credits lost</h2>
        <p>
          {guards.length ? `You had prepared: ${names}. ` : 'You had prepared nothing. '}
          {stopped ? 'That was enough this time. ' : ''}
          {luck(forecast, incident)} With your preparation a month like this costs <b>{Math.round(averageNight(forecast, guards))}</b> on average, without any <b>{Math.round(averageNight(forecast, []))}</b>.
        </p>
        <p>
          <b>New word: incident response.</b> Limit the damage, look at the evidence, change one thing, test it. {incidentQuestion}
        </p>
        <Simplified text={incidentSimplified} />
      </div>
      <div className="ending">
        <NextStop after="incident" />
        <div className="row">
          <button type="button" className="button light-blue" onClick={() => onAgain(false)}>
            Another call
          </button>
          <button type="button" className="button light-blue" onClick={() => onAgain(true)}>
            The same call again
          </button>
          <LinkButton to="#/city">Your city</LinkButton>
        </div>
      </div>
    </div>
  );
}
