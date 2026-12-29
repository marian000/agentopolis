import { choose } from '../../game/pilot';
import { changeInfo, dealtText, helpedText, scaleInfo, troubleTexts } from '../../levels/pilot';
import { costs, refusalOf, SCALES } from '../../sim/pilot';
import { Panel, Picks } from '../northline/parts';
import { Known, Ruth, type Desk } from './parts';

/** Northline works alone for a day. The player sits there and may step in, and that is written down. */
export function DayPage({ desk }: { desk: Desk }) {
  const { save: { draft }, pilot, work, seen, act } = desk;
  const scales = SCALES.filter((one) => one !== 'stop');
  const scale = draft.scale && draft.scale !== 'stop' ? draft.scale : 'keep';
  const day = seen.days.at(-1);
  const running = day && !day.over;
  const known = refusalOf(pilot, work, { do: 'day', scale }) === 'known';
  const now = running && day.now ? troubleTexts[day.now] : null;
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <Ruth desk={desk} page="day" />
        <Known desk={desk} />
      </div>
      <div className="nl-stack">
        {now && (
          <section className="nl-panel" aria-label="What is happening now">
            <h2 className="nl-big"><span lang="en">{now.at}</span> <span>{now.name}</span></h2>
            <p className="nl-message">{now.text}</p>
            <p>You sit in the corner. Everybody knows that they should try it without you.</p>
            <div className="nl-row">
              <button type="button" className="nl-go" onClick={() => act({ do: 'watch' })}>Keep out of it</button>
              <button type="button" className="nl-button" onClick={() => act({ do: 'help' })}>Step in</button>
            </div>
          </section>
        )}
        {!running && (
          <Panel title={day ? 'Another day without you' : 'A day without you'} big>
            <p>Northline works alone for a day, the way it works now. You watch. Three things will happen, and you may step in, but then nobody finds out what they would have done.</p>
            <h3>Who uses the program on that day</h3>
            <Picks label="Who uses the program on that day" wide options={scales.map((id) => ({ id, name: scaleInfo[id][0], note: scaleInfo[id][1] }))} is={(id) => id === scale} pick={(id) => choose({ scale: id })} />
            {known ? <p className="nl-soft">You have already watched a day like this one. Change something first.</p> : <button type="button" className="nl-go" onClick={() => act({ do: 'day', scale })}>Let them work alone, {costs.day} h</button>}
          </Panel>
        )}
        {[...seen.days].reverse().filter(({ past }) => past.length > 0).map(({ way, past, over }, i) => (
          <Panel key={seen.days.length - i} title={over ? `Day ${seen.days.length - i} without you` : 'So far today'}>
            <ul className="nl-findings">{[scaleInfo[way.scale][0], ...way.changes.map((one) => changeInfo[one][0])].map((text) => <li key={text}>{text}</li>)}</ul>
            <ol className="nl-past-day">
              {past.map(({ trouble, who, left }) => (
                <li key={trouble} className="nl-zone">
                  <h3><span lang="en">{troubleTexts[trouble].at}</span> <span>{troubleTexts[trouble].name}</span></h3>
                  <p>{(who === 'you' ? [helpedText] : dealtText(trouble, who, left, way.changes.includes('owner'))).map((text) => <span key={text}>{text} </span>)}</p>
                  <strong className={who === 'nobody' ? 'nl-bad' : who === 'you' ? '' : 'nl-good'}>{who === 'nobody' ? 'It got stuck' : who === 'you' ? 'You stepped in' : 'They managed'}</strong>
                </li>
              ))}
            </ol>
          </Panel>
        ))}
      </div>
    </div>
  );
}
