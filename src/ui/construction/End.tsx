import { another, comparedOf } from '../../game/construction';
import { follows, stateOf as stateOfPilot, takeOver, usePilot } from '../../game/pilot';
import { harmsOf, ireneSays, lessonsOf, markSays, proofText, scopeInfo } from '../../levels/construction';
import { hoursText } from '../../levels/northline';
import { Panel } from '../northline/parts';
import type { Desk } from './parts';

const tenth = (hours: number) => Math.round(hours * 10) / 10;
const whole = (count: number) => (count < 1 ? 'Less than one' : `About ${Math.round(count)}`);

/** An ordinary week of the pilot. */
export function EndPage({ desk: { save, brief, site, seen } }: { desk: Desk }) {
  const pilot = usePilot();
  const { end } = seen;
  const guess = comparedOf(brief, site);
  if (!end || !guess || !site.scope) return null;
  const { booked, handed, asked, stopped, wrong } = end;
  const missed = wrong.day + wrong.place + wrong.half + wrong.stranger + wrong.detail;
  const bar = ([['build', booked, 'booked right'], ['free', handed + asked, 'to Denise, or back to the customer'], ['more', stopped, 'stopped by Denise'], ['wait', missed, 'booked wrong']] as const).filter(([, count]) => count >= 0.05);
  const all = bar.reduce((sum, [, count]) => sum + count, 0);
  const harms = harmsOf(end, site);
  /** What replies and drafts lost on the way, apart from the bookings. */
  const rest = tenth(end.expected + (site.scope === 'promised' ? 0 : end.extra) - end.net);
  return (
    <div className="nl-page nl-end">
      <section className="nl-result" aria-label="The result">
        <p className="nl-huge">{hoursText(end.net)}</p>
        <p>{end.net < 0 ? 'of staff time a week, so it costs more than it saves' : 'of staff time saved in an ordinary week of the pilot'}</p>
        <p>The part that you built was expected to save {tenth(end.expected)} h.</p>
        {site.scope !== 'promised' && <p>{end.extra < 0 ? <>The bookings took {tenth(-end.extra)} h of it away.</> : <>The bookings brought {tenth(end.extra)} h of it.</>}</p>}
        {rest > 0 && <p>Mistakes and extra work with replies and drafts took {rest} h.</p>}
        <p><b>Mark</b> <span>{markSays(end, site, brief)}</span></p>
        <p><b>Irene</b> <span>{ireneSays(end, site)}</span></p>
      </section>
      <div className="nl-stack">
        {bar.length > 0 && (
          <Panel title={`Where ${Math.round(all)} delivery changes a week went`}>
            <div className="nl-hours" aria-hidden="true">{bar.map(([id, count]) => <i key={id} className={`nl-${id}`} style={{ width: `${(100 * count) / all}%` }} />)}</div>
            <ul className="nl-key">{bar.map(([id, count, what]) => <li key={id}><i className={`nl-${id}`} aria-hidden="true" /><b>{Math.round((100 * count) / all)}%</b> <span>{what}</span></li>)}</ul>
          </Panel>
        )}
        <Panel title="What went wrong in a week" big>
          {harms.length === 0 && <p>Nothing that a customer noticed.</p>}
          <ul className="nl-harms">
            {harms.map(({ id, count, name, text }) => (
              <li key={id} className="nl-zone">
                <b>{name}</b> <strong className="nl-bad">{whole(count)}</strong>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="What happened" big>{lessonsOf(end, site, brief).map((text) => <p key={text}>{text}</p>)}</Panel>
        <Panel title="What you decided, and what you expected">
          <p><b>{scopeInfo[site.scope][0]}</b></p>
          <p>You showed Irene:</p>
          <ul className="nl-findings">{site.show.map((one) => <li key={one}>{proofText(one, seen)[0]}</li>)}</ul>
          <p>{guess.value ? <>You expected {guess.value} h and were {guess.sure}% sure.</> : <>You expected nothing, or a loss, and were {guess.sure}% sure.</>} <strong className={guess.close ? 'nl-good' : 'nl-bad'}>{guess.close ? 'About right' : 'Far off'}</strong></p>
          <p className="nl-soft">Hours left for the pilot: {end.hours}</p>
        </Panel>
        <Panel title="The pilot goes on">
          <p>This was a week with you in the building. In the pilot, you find out what people do around the program, and who does it when you are gone.</p>
          {stateOfPilot(pilot) === 'open' && !follows(pilot, save) && <p className="nl-soft">This replaces the pilot that you have begun.</p>}
          <a className="nl-go" href="#/pilot" onClick={() => takeOver(save)}>Go to the pilot</a>
        </Panel>
        <section className="nl-panel" aria-label="What next">
          <div className="nl-row">
            <button type="button" className="nl-button" onClick={() => another(false)}>Another construction</button>
            <button type="button" className="nl-button" onClick={() => another(true)}>Build this one again</button>
            <a className="nl-button" href="#/northline">The ten days at Northline</a>
          </div>
          {save.study.length > 0 && <p className="nl-soft">Another one starts from an example, not from your own ten days.</p>}
          <p className="nl-soft">In another one, the old dispatch program can have other habits. All firms, models and numbers are invented. A real old system has more habits than four, and nobody who remembers all of them.</p>
        </section>
      </div>
    </div>
  );
}
