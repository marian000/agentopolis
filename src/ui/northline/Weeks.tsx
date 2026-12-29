import { useState } from 'react';
import { another, calibration, comparedOf, NEAR, type Compared } from '../../game/northline';
import { follows, stateOf as stateOfConstruction, takeOver, useConstruction } from '../../game/construction';
import { clientFile, costText, ellenSays, hoursText, leadInfo, lessonsOf, modelInfo, spentOf } from '../../levels/northline';
import { endOf, northlineOf } from '../../sim/northline';
import { Panel, type Desk } from './parts';

function Row({ one, model }: { one: Compared; model: string }) {
  const { at, guess, came, close, stopped } = one;
  const unit = (value: number) => (at === 'run' ? `${value}%` : hoursText(value));
  return (
    <li className="nl-zone">
      <b>{at === 'promise' ? 'On the first evening' : at === 'run' ? <>Before the first test, <span>{model}</span></> : 'When you recommended'}</b>
      <span>{stopped ? <>Stopping is right, {guess.sure}% sure</> : <>{unit(guess.value)}, {guess.sure}% sure</>}</span>
      <span>{stopped ? (close ? 'Nothing would have paid off' : 'Something would have paid off') : came === null ? 'Nothing to compare' : `It was ${unit(came)}`}</span>
      <strong className={close ? 'nl-good' : 'nl-bad'}>{close ? 'About right' : 'Far off'}</strong>
    </li>
  );
}

export function WeeksPage({ desk: { save, work } }: { desk: Desk }) {
  const [file, setFile] = useState<string | null>(null);
  const construction = useConstruction();
  const end = northlineOf(save.run);
  const outcome = endOf(end, work);
  if (!outcome || !work.plan || !work.leads) return null;
  const { plan, show, leads } = work;
  const built = plan.form !== 'stop';
  const spent = spentOf(outcome);
  const whole = Math.max(outcome.hours.room, outcome.hours.room - outcome.hours.left);
  const sure = calibration(save);
  function copy() {
    const text = clientFile(end);
    setFile(text);
    navigator.clipboard?.writeText(text).catch(() => undefined);
  }
  return (
    <div className="nl-page nl-end">
      <section className="nl-result" aria-label="The result">
        <p className="nl-huge">{hoursText(outcome.net)}</p>
        <p>{built ? 'of staff time saved every week, as an estimate for the finished system' : 'saved, and nothing built'}</p>
        {built && outcome.runs && <p>{costText(outcome)}</p>}
        <p><b>Ellen</b> <span>{ellenSays(outcome, plan, show, end)}</span></p>
      </section>
      <div className="nl-stack">
        {built && (
          <section className="nl-panel" aria-label="The hours of your engineers">
            <h2 className="nl-mid">Where the {outcome.hours.room} hours went</h2>
            <div className="nl-hours" aria-hidden="true">{spent.map(([id, hours]) => hours > 0 && <i key={id} className={`nl-${id}`} style={{ width: `${(100 * hours) / whole}%` }} />)}</div>
            <ul className="nl-key">{spent.map(([id, hours, what]) => <li key={id}><i className={`nl-${id}`} aria-hidden="true" /><b>{Math.abs(hours)} h</b> <span>{what}</span></li>)}</ul>
          </section>
        )}
        <Panel title={built ? 'Until then, somebody has to build it' : 'What building looks like'}>
          <p>{built ? 'The number counts on a program that does what you meant. In the construction, agents write it, and you decide what it may do and prove that it does it.' : 'You advised against building, so there is nothing of yours to build. You can take over the plan of another engineer.'}</p>
          {stateOfConstruction(construction) === 'open' && !follows(construction, save) && <p className="nl-soft">This replaces the construction that you have begun.</p>}
          <a className="nl-go" href="#/construction" onClick={() => takeOver(save)}>Go to the construction</a>
        </Panel>
        <Panel title="What happened" big>{lessonsOf(outcome, work, end).map((text) => <p key={text}>{text}</p>)}</Panel>
        <Panel title="What you expected, and what came" big>
          <ul className="nl-guesses">{comparedOf(save.run, work).map((one) => <Row key={one.at} one={one} model={work.runs[0] ? modelInfo[work.runs[0].model].name : ''} />)}</ul>
          <p className="nl-soft">About right means within {NEAR.hours} hours, or within {NEAR.points} points of a hundred.</p>
          <h3>All your clients so far</h3>
          <ul>{sure.map((one) => <li key={one.sure}>When you were {one.sure}% sure: about right {one.close} of {one.of} times</li>)}</ul>
          <p className="nl-soft">A few answers say little about you. After more clients they show whether your “90% sure” can be trusted. Only the first time through each client counts.</p>
        </Panel>
        <Panel title="The other two">
          <p>{leadInfo.payroll.after[leads.payroll]}</p>
          <p>{leadInfo.property.after[leads.property]}</p>
        </Panel>
        <Panel title="Build it for real">
          <p>Take Northline’s invented emails, tracking events and API notes with you. Build the system with your own agents and a real model, then compare it with what you got here.</p>
          <button type="button" className="nl-button" onClick={copy}>Copy the client file</button>
          {file && (
            <>
              <p className="nl-soft" role="status">Copied, in English. If your browser did not allow it, click the text below and copy it yourself.</p>
              <pre className="nl-file" tabIndex={0} aria-label="The client file">{file}</pre>
            </>
          )}
        </Panel>
        <section className="nl-panel" aria-label="What next">
          <div className="nl-row">
            <button type="button" className="nl-go" onClick={() => another(false)}>Another Northline</button>
            <button type="button" className="nl-button" onClick={() => another(true)}>Play this one again</button>
          </div>
          <p className="nl-soft">In another one the names are the same, but the reason, the week and the calendar can differ. All firms, models and numbers are invented. Real projects have more people, worse data and slower answers.</p>
        </section>
      </div>
    </div>
  );
}
