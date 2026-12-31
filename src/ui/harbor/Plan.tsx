import { choose, fill, leaveOut, plan, press, runStep, type Fill } from '../../game/harbor';
import { count, peopleNames, teamNames, tiltNames } from '../../levels/harbor';
import { compared, isAway, isReady, RANGE, SEATS, WEEKS, type Rota, type Seen } from '../../sim/harbor';
import { optionsOf, Panel, Picks } from '../northline/parts';
import { Table } from '../summit/parts';
import { Facts, type Desk } from './parts';

const fills: Readonly<Record<Fill, string>> = { all: 'Everybody', none: 'Nobody', lots: 'Draw lots', other: 'The other half' };
const weeks = Array.from({ length: WEEKS }, (_, week) => week);
const percent = (part: number) => `${Math.round(100 * part)}%`;

function Fills({ label, pick }: { label: string; pick: (how: Fill) => void }) {
  return <div className="hb-fast" role="group" aria-label={label}>{(Object.keys(fills) as Fill[]).map((how) => <button key={how} type="button" onClick={() => pick(how)}>{fills[how]}</button>)}</div>;
}

function Team({ seen, rota, team }: { seen: Seen; rota: Rota; team: number }) {
  const name = teamNames[team]!;
  return (
    <section className="hb-team" aria-label={name}>
      <h3>{name}</h3>
      {weeks.map((week) => {
        const counts = rota.counts[team]![week]!, row = rota.has[team]![week]!;
        return (
          <div key={week} className={`hb-week ${counts ? '' : 'hb-out'}`} role="group" aria-label={`${name}, week ${week + 1}`}>
            <span>Week {week + 1}</span>
            <div className="hb-people">
              {Array.from({ length: SEATS }, (_, seat) => {
                const who = peopleNames[team]![seat]!, away = isAway(seen, team, seat, week);
                return (
                  <button key={seat} type="button" aria-pressed={row[seat]} disabled={away} onClick={() => plan(press(rota, team, week, seat))}>
                    <b>{who}</b>{away ? <small>away</small> : seen.fresh[team]![seat] && <small>new</small>}
                  </button>
                );
              })}
            </div>
            <Fills label={`${name}, week ${week + 1}: fill`} pick={(how) => plan(fill(seen, rota, team, week, how))} />
            <button type="button" className="hb-count" aria-pressed={counts} onClick={() => plan(leaveOut(rota, team, week))}>{counts ? 'Compared' : 'Left out'}</button>
          </div>
        );
      })}
    </section>
  );
}

/** What stands on the two sides, counted. Whether that is good or bad is for the player to say. */
function Sides({ seen, rota }: { seen: Seen; rota: Rota }) {
  const parts = compared(seen, rota, 'parts'), claims = compared(seen, rota, 'claims');
  const both = ([a, b]: readonly [number, number], how: (n: number) => string = count) => [how(a), how(b)] as const;
  return (
    <>
      <div className="hb-sides"><Table
        label="The two sides"
        head={['', 'With it', 'Without it']}
        rows={[
          ['Replies about spare parts', ...both(parts.replies)], ['Replies about complaints', ...both(claims.replies)], ['People', ...both(claims.people)], ['Of them new', ...both(claims.fresh)],
          ...teamNames.map((name, team) => [`Replies from ${name}`, ...both(claims.team[team]!, percent)] as const), ['Replies from the second week', ...both(claims.second, percent)],
        ]}
      /></div>
      <ul className="hb-lines">
        <li>People without it who sit in a team with somebody who has it: <b>{claims.beside}</b></li>
        <li>People who are compared in their first week without it: <b>{claims.first}</b></li>
      </ul>
    </>
  );
}

export function PlanPage({ desk }: { desk: Desk }) {
  const { seen, draft, act } = desk, { rota, tilt } = draft, ready = isReady(seen, rota), step = runStep(draft);
  return (
    <div className="nl-page hb-desk">
      <div className="nl-stack">
        <Facts desk={desk}><p className="nl-soft">Two questions now, one more after the two weeks. An hour that you do not use now is gone.</p></Facts>
      </div>
      <div className="nl-stack">
        <Panel title="Who keeps the assistant, who works without it?" big>
          <p>Press a name to take the assistant away for that week, and again to give it back. The work gets done everywhere. You choose what of it is compared.</p>
          <section className="nl-zone hb-allteams" aria-label="All teams at once">
            <h3>All teams at once</h3>
            {weeks.map((week) => <div key={week} className="hb-row"><span>Week {week + 1}</span><Fills label={`All teams, week ${week + 1}`} pick={(how) => plan(fill(seen, rota, null, week, how))} /></div>)}
          </section>
          {teamNames.map((name, team) => <Team key={name} seen={seen} rota={rota} team={team} />)}
          <p className="hb-key"><i className="hb-with" /> <span>with the assistant</span> <i /> <span>without it</span></p>
          <p className="nl-soft">Lots pick half of a team, and always the same half. Somebody new takes {RANGE.fresh[0]} to {RANGE.fresh[1]} minutes longer for a reply, with or without the assistant.</p>
        </Panel>
        <Panel title="What you would compare">
          {ready ? <Sides seen={seen} rota={rota} /> : <p>Nothing yet. Somebody has to work without it, and somebody with it.</p>}
          {ready && (
            <>
              <h3>If the assistant did nothing at all, what would this plan show?</h3>
              <Picks label="What it would show" options={optionsOf(tiltNames)} is={(id) => id === tilt} pick={(id) => choose({ tilt: id })} />
            </>
          )}
          <div className="nl-row">
            <button type="button" className="nl-go" disabled={!ready || !step} onClick={() => step && act(step)}>Run the two weeks</button>
            {ready && !step && <p className="nl-soft">Say first what you expect.</p>}
          </div>
        </Panel>
      </div>
    </div>
  );
}
