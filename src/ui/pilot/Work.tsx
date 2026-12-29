import { changeInfo } from '../../levels/pilot';
import { Panel } from '../northline/parts';
import { Known, Ruth, type Desk } from './parts';

/** Seven things that can change in how Northline works. None of them can be taken back. */
export function WorkPage({ desk }: { desk: Desk }) {
  const { seen, act } = desk;
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <Ruth desk={desk} page="work" />
        <Known desk={desk} />
      </div>
      <Panel title="How Northline works" big>
        <p>You can change one thing or several, or leave it as it is. What you do stays, and some of it costs somebody time every week.</p>
        <ul className="nl-cards">
          {seen.changes.map(({ what, done, hours, upkeep }) => (
            <li key={what} className={`nl-card ${done ? 'nl-done' : ''}`}>
              <h3>{changeInfo[what][0]}</h3>
              <p>{changeInfo[what][1]}</p>
              {upkeep > 0 && <p className="nl-soft">Upkeep: {upkeep} minutes every week</p>}
              {done ? <strong className="nl-good">Done</strong> : <button type="button" className="nl-button" onClick={() => act({ do: 'change', what })}>Do it, {hours} h</button>}
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
