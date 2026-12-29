import { SURE } from '../../game/northline';
import { choose, EXPECTED, tellStep } from '../../game/pilot';
import { hoursText } from '../../levels/northline';
import { assumedText, changeInfo, scaleInfo, upkeepNames } from '../../levels/pilot';
import { SCALES } from '../../sim/pilot';
import { Panel, Picks } from '../northline/parts';
import { Ruth, type Desk } from './parts';

/** An ordinary week on paper, who looks after what, and a guess. */
export function TellPage({ desk }: { desk: Desk }) {
  const { save: { draft }, work, seen, act } = desk;
  const { scale, value, sure } = draft;
  const step = tellStep(draft);
  const assumed = scale ? seen.estimates.find((one) => one.scale === scale)!.assumed : [];
  const running = work.phase === 'day';
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <Ruth desk={desk} page="tell" />
        <Panel title="An ordinary week, on paper">
          <p>Staff time saved in a week, if everything that you have not looked at is fine:</p>
          <ul className="nl-week">{seen.estimates.map((one) => <li key={one.scale}><b>{hoursText(one.net)}</b> <span>{scaleInfo[one.scale][0]}</span></li>)}</ul>
          {!scale && <p className="nl-soft">Choose one to see what its number takes for granted.</p>}
          {scale === 'stop' && <p className="nl-soft">Without the program there is nothing to save and nothing to clean up.</p>}
          {assumed.length > 0 && <><h3>This number takes for granted</h3><ul className="nl-findings">{assumed.map((one) => <li key={one}>{assumedText[one]}</li>)}</ul></>}
          {scale && scale !== 'stop' && !assumed.length && <p>You have looked at everything that this number stands on. A busy week is still another matter.</p>}
        </Panel>
      </div>
      <div className="nl-stack">
        <Panel title="What do you recommend?" big>
          <Picks label="What you recommend" wide options={SCALES.map((id) => ({ id, name: scaleInfo[id][0], note: scaleInfo[id][1] }))} is={(id) => id === scale} pick={(id) => choose({ scale: id })} />
        </Panel>
        <Panel title="What stays when you are gone">
          {work.changes.length ? <ul className="nl-findings">{work.changes.map((one) => <li key={one}><span>{changeInfo[one][0]}</span>{upkeepNames[one] && <p className="nl-soft">{upkeepNames[one]}</p>}</li>)}</ul> : <p>You have changed nothing. Whoever helps today goes on helping, or stops.</p>}
        </Panel>
        <Panel title="What you expect">
          <div className="nl-expect">
            <div>
              <h3>Staff time really saved, on average, in the four weeks after you</h3>
              <Picks label="Staff time really saved" options={EXPECTED.map((id) => ({ id, name: id < 0 ? 'A loss' : id ? `${id} h` : 'About nothing' }))} is={(id) => id === value} pick={(id) => choose({ value: id })} />
            </div>
            <div>
              <h3>How sure are you?</h3>
              <Picks label="How sure are you?" options={SURE.map((id) => ({ id, name: `${id}%` }))} is={(id) => id === sure} pick={(id) => choose({ sure: id })} />
            </div>
          </div>
          {running ? <p className="nl-soft">The day without you is not over yet.</p> : !step && <p className="nl-soft">Choose what you recommend and what you expect.</p>}
          <button type="button" className="nl-go" disabled={!step || running} onClick={() => step && act(step)}>Tell Mark, and leave</button>
        </Panel>
      </div>
    </div>
  );
}
