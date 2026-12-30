import { SURE } from '../../game/northline';
import { choose, tellStep } from '../../game/summit';
import { backInfo, monthly, shareInfo, versionText } from '../../levels/summit';
import { BACK, CLAIMS, sameVersion, SHARES, tidy, TODAY, totalOf } from '../../sim/summit';
import { Panel, Picks } from '../northline/parts';
import type { Desk } from './parts';

/** What Karen hears: the version, how it starts, and when the old one comes back. */
export function TellPage({ desk: { work, seen, draft, act, go } }: { desk: Desk }) {
  const step = tellStep(work, draft);
  const today = sameVersion(work.version, TODAY);
  const waiting = !sameVersion(tidy(draft.version), work.version);
  return (
    <div className="nl-page rw-half">
      <Panel title="What you recommend" big>
        <ul className="nl-findings">{versionText(work.version).map((text) => <li key={text}>{text}</li>)}</ul>
        <p>{monthly(totalOf(seen.now.bill))} a month, and {seen.now.wrong} of {CLAIMS} old decisions are wrong.</p>
        {!today && <p>Today it is {monthly(totalOf(seen.before.bill))}, and {seen.before.wrong} of {CLAIMS} are wrong.</p>}
        {waiting && <p className="nl-example">On your drawing board stands another version. It is not built, so it does not count.</p>}
        <button type="button" className="nl-button" onClick={() => go('build')}>Change it</button>
      </Panel>
      {today ? (
        <Panel title="You leave it as it is">
          <p>You have built nothing that is better. That is an answer too, and Karen keeps paying.</p>
          <button type="button" className="nl-go" onClick={() => step && act(step)}>Tell Karen to leave it</button>
        </Panel>
      ) : (
        <Panel title="How it starts">
          <h3>In the first week it gets</h3>
          <Picks label="In the first week it gets" wide options={SHARES.map((id) => ({ id, name: shareInfo[id][0], note: shareInfo[id][1] }))} is={(id) => id === draft.share} pick={(share) => choose({ share })} />
          <h3>The old system comes back when</h3>
          <Picks label="The old system comes back when" wide options={BACK.map((id) => ({ id, name: backInfo[id][0], note: backInfo[id][1] }))} is={(id) => id === draft.back} pick={(back) => choose({ back })} />
          <h3>How sure are you that it still runs in a month, and that nobody works around it?</h3>
          <Picks label="How sure are you?" options={SURE.map((id) => ({ id, name: `${id}%` }))} is={(id) => id === draft.sure} pick={(sure) => choose({ sure })} />
          {!step && <p className="nl-soft">Choose all three first.</p>}
          <button type="button" className="nl-go" disabled={!step} onClick={() => step && act(step)}>Tell Karen and start it</button>
        </Panel>
      )}
    </div>
  );
}
