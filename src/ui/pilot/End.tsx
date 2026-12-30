import { follows, stateOf as stateOfBrightwater, takeOver, useBrightwater } from '../../game/brightwater';
import { another, comparedOf } from '../../game/pilot';
import { hoursText } from '../../levels/northline';
import { changeInfo, deniseSays, lessonsOf, markSays, paidIn, scaleInfo } from '../../levels/pilot';
import { Panel } from '../northline/parts';
import { tenth, type Desk } from './parts';

/** Four weeks without the player. */
export function EndPage({ desk: { save, pilot, work, seen } }: { desk: Desk }) {
  const next = useBrightwater();
  const { end } = seen;
  const guess = comparedOf(pilot, work);
  const { scale, changes } = work;
  if (!end || !guess || !scale) return null;
  const shown = end.weeks.reduce((sum, week) => sum + week.shown, 0) / end.weeks.length;
  const paid = paidIn(end);
  const most = Math.max(1, ...paid.map(({ hours }) => hours));
  const top = Math.max(1, ...end.weeks.map((week) => week.shown));
  return (
    <div className="nl-page nl-end">
      <section className="nl-result" aria-label="The result">
        <p className="nl-huge">{hoursText(end.net)}</p>
        <p>{scale === 'stop' ? 'saved, and nobody cleans up after a program' : end.net < 0 ? 'of staff time a week, so Northline worked less before the program came' : 'of staff time really saved in a week, without you there'}</p>
        {scale !== 'stop' && <p>The report says {tenth(shown)} h. It counts the same things as before.</p>}
        <p><b>Mark</b> <span>{markSays(end, scale)}</span></p>
        <p><b>Denise</b> <span>{deniseSays(end, scale)}</span></p>
      </section>
      <div className="nl-stack">
        {scale !== 'stop' && (
          <Panel title="Four weeks without you" big>
            <ol className="nl-four">
              {end.weeks.map((week, i) => (
                <li key={i}>
                  <b>{i === 3 ? 'The busy week' : <>Week {i + 1}</>}</b>
                  <div className="nl-bar nl-thick" aria-hidden="true"><i style={{ width: `${(100 * Math.max(0, week.net)) / top}%` }} /><u style={{ left: `${Math.min(99, (100 * week.shown) / top)}%` }} /></div>
                  <span>Really {tenth(week.net)} h, in the report {tenth(week.shown)} h</span>
                </li>
              ))}
            </ol>
            <p className="nl-soft">In the busy week, half as many requests again come in.</p>
          </Panel>
        )}
        {paid.length > 0 && (
          <Panel title="Who paid for the difference, in an average week">
            <ul className="nl-paid">{paid.map(({ id, name, hours }) => <li key={id}><span>{name}</span><i aria-hidden="true" style={{ width: `${(100 * hours) / most}%` }} /><b>{tenth(hours)} h</b></li>)}</ul>
          </Panel>
        )}
        <Panel title="What happened" big>{lessonsOf(end, work, pilot).map((text) => <p key={text}>{text}</p>)}</Panel>
        <Panel title="What you decided, and what you expected">
          <p><b>{scaleInfo[scale][0]}</b></p>
          {changes.length > 0 && <ul className="nl-findings">{changes.map((one) => <li key={one}>{changeInfo[one][0]}</li>)}</ul>}
          <p>{guess.value < 0 ? <>You expected a loss and were {guess.sure}% sure.</> : guess.value ? <>You expected {guess.value} h and were {guess.sure}% sure.</> : <>You expected about nothing and were {guess.sure}% sure.</>} <strong className={guess.close ? 'nl-good' : 'nl-bad'}>{guess.close ? 'About right' : 'Far off'}</strong></p>
          <p className="nl-soft">Hours that you did not use: {end.hours}</p>
        </Panel>
        <Panel title="A second client">
          <p>Karen is in charge of operations at a firm that looks after rented homes. Tenants wait two days for an answer that is in a folder. You take one part from Northline along.</p>
          {stateOfBrightwater(next) === 'open' && !follows(next, save) && <p className="nl-soft">This replaces the work at Brightwater that you have begun.</p>}
          <a className="nl-go" href="#/brightwater" onClick={() => takeOver(save)}>Go to Brightwater</a>
        </Panel>
        <section className="nl-panel" aria-label="What next">
          <div className="nl-row">
            <button type="button" className="nl-go" onClick={() => another(false)}>Another pilot</button>
            <button type="button" className="nl-button" onClick={() => another(true)}>Run this one again</button>
            <a className="nl-button" href="#/construction">The construction</a>
          </div>
          {save.build.length > 0 && <p className="nl-soft">Another one starts from an example, not from your own construction.</p>}
          <p className="nl-soft">In another one, other things happen often, and other people have the time. All firms, people and numbers are invented. That people give up on a program after too many mistakes is an assumption of this game.</p>
        </section>
      </div>
    </div>
  );
}
