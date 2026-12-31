import { choose, isTooMuch, startStep, withRay } from '../../game/bluebird';
import { bedNames, chanceText, clock, MOVED, nameOf, promiseLong, rayText, TRIPS, WORSE } from '../../levels/bluebird';
import { NIGHTS, PROMISES, RAY } from '../../sim/bluebird';
import { Panel, Picks } from '../northline/parts';
import type { Desk } from './parts';

/** Who goes to Ray, and what the player expects. After this the truth decides. */
export function MonthPage({ desk: { seen, draft, act, go } }: { desk: Desk }) {
  const step = startStep(draft);
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <Panel title="What holds at every minute">
          <ul className="bb-news">
            {PROMISES.filter((id) => seen.promises[id]).map((id) => <li key={id}><b>{promiseLong[id]}</b>{id === seen.contract ? <small>In the contract</small> : id === 'bed' && <small>{bedNames[seen.promises.bed]}</small>}</li>)}
          </ul>
          <button type="button" className="nl-button" onClick={() => go('evening')}>Back to one evening</button>
        </Panel>
        <Panel title="What stays uncertain">
          <p>What nobody looked up may be different from the paper.</p>
          <p>{chanceText}</p>
        </Panel>
      </div>
      <div className="nl-stack">
        <Panel title="Who goes to Ray?" big>
          <p>{rayText}</p>
          <ul className="bb-give">
            {seen.travelers.map(({ id, doomed, leaves }) => {
              const place = draft.ray.indexOf(id);
              const { close, moves } = seen.trips[id]!;
              return (
                <li key={id}>
                  <h3>{nameOf(id)}</h3>
                  <p>{doomed ? 'The old flight will be canceled.' : 'The old flight is on time.'} <span>On the way from {clock(leaves)}.</span></p>
                  <p>{close === 'never' ? 'The agent sees no way.' : `The agent needs until ${clock(moves.at(-1)!.to)}, if the paper is right.`}</p>
                  <button type="button" className="nl-button" aria-pressed={place >= 0} disabled={place < 0 && draft.ray.length >= RAY.most} onClick={() => choose({ ray: withRay(draft.ray, id) })}>{place < 0 ? 'Give to Ray' : place ? 'Ray, second' : 'Ray, first'}</button>
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel title="What will the month bring?" big>
          <p>Each of the six comes {NIGHTS} times this month, so there are {TRIPS} trips. Say what you expect before you see it.</p>
          <h3>Moved, with a seat, a bed and the right message</h3>
          <Picks label="Moved, with a seat, a bed and the right message" small options={MOVED.map((id) => ({ id, name: `about ${id}` }))} is={(id) => id === draft.moved} pick={(id) => choose({ moved: id })} />
          <h3>Left worse off than before</h3>
          <Picks label="Left worse off than before" small options={WORSE.map((id) => ({ id, name: `about ${id}` }))} is={(id) => id === draft.worse} pick={(id) => choose({ worse: id })} />
          {isTooMuch(draft) && <p className="nl-bad">Together that is more than {TRIPS} trips.</p>}
          {!seen.tried && <p>First stop the agent once with these promises, after at least one of its steps.</p>}
          <button type="button" className="nl-go" disabled={!step || !seen.tried} onClick={() => step && act(step)}>Start the month</button>
          <p className="nl-soft">After this there is no going back.</p>
        </Panel>
      </div>
    </div>
  );
}
