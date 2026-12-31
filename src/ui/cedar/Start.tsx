import { choose, SAID } from '../../game/cedar';
import { cedarTerms, knownText, looksWrong, openText, outText, paperText, saidNames, sayNames } from '../../levels/cedar';
import { faceOf, HOURS, OPEN, SEARCH, TEN, TODAY, USUAL, WEEK } from '../../sim/cedar';
import { Panel, Terms } from '../northline/parts';
import { Paper, type Desk } from './parts';

export function StartPage() {
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <section className="nl-result" aria-label="What they say">
          <p><b>Janet Whitlow</b>, <span>operations</span></p>
          <p className="rw-asks">“An agent proposes whose power we switch off. Eric checks every single one, and he approves 98%. So the agent is good, and there is a person in case it is not. Can I give it the other counties too?”</p>
        </section>
        <section className="nl-panel" aria-label="Words"><Terms terms={cedarTerms} /></section>
      </div>
      <div className="nl-stack">
        <Panel title="A person approves everything" big>
          <p>Cedar Basin Electric sells power to homes. Each week an agent proposes {WEEK} homes with unpaid bills. Eric Palmer looks at each proposal and says yes or no.</p>
          <p>98% can mean that the agent is seldom wrong. It can also mean that nobody sees when it is.</p>
        </Panel>
        <Panel title="What you do">
          <p>Eric is out this morning, and {TEN} proposals wait on his screen. You answer them. Then you have {HOURS} hours to find out what goes wrong here, and you decide what stands on that screen.</p>
          <button type="button" className="nl-go" onClick={() => choose({ begun: true })}>Sit down in Eric’s chair</button>
        </Panel>
      </div>
    </div>
  );
}

/** One proposal at a time, at the old screen or at the player's own. */
export function ChairPage({ desk: { now: { stage, face, at, of }, work, act } }: { desk: Desk }) {
  const own = stage === 'again', looked = own ? work.again : work.looked, open = looked.includes(at), left = OPEN - looked.length;
  return (
    <div className="nl-demo">
      <section className="nl-panel cb-chair" aria-label="The proposal">
        <h2 className="nl-big" role="status">Proposal {at + 1} of {of}</h2>
        <div key={at} className="cb-next"><Paper face={face!} mine={own ? work.plan!.on : []} /></div>
        <div className="cb-say">{SAID.map((said) => <button key={said} type="button" className={said === 'approve' ? 'nl-go' : 'nl-button'} onClick={() => act({ kind: 'say', said })}>{sayNames[said]}</button>)}</div>
        <div className="nl-row">
          {!open && <button type="button" className="nl-button" disabled={left < 1} onClick={() => act({ kind: 'look' })}>Look for its papers, {SEARCH} minutes</button>}
          <p className="nl-soft">{open ? 'These are all its papers.' : left < 1 ? 'There is no time left to look for papers.' : left === 1 ? 'There is time for one more.' : 'There is time for two of them.'}</p>
        </div>
      </section>
      {own && of < TEN && <p className="nl-soft">Of these ten, {TEN - of} never reach you. The program found nothing to stop.</p>}
    </div>
  );
}

/** The two that looked the same, and what the others were. */
export function PastPage({ desk: { now: { followed, twins }, go } }: { desk: Desk }) {
  const all = followed!.map((one, at) => ({ ...one, at })), pair = twins!.map((at) => all[at]!), bad = all.filter(({ wrong }) => wrong), odd = all.filter((one) => looksWrong(one.case));
  const out = bad.filter(({ said }) => said === 'approve').length, unsure = all.filter(({ said }) => said === 'unsure'), known = unsure.filter(({ looked }) => looked).length, open = unsure.length - known;
  return (
    <div className="nl-demo nl-stack">
      <Panel title="These two looked the same" big>
        <div className="cb-twins">
          {pair.map((one) => (
            <section key={one.at} className={one.wrong ? 'cb-bad' : ''} aria-label={`Proposal ${one.at + 1}`}>
              <h3>Proposal {one.at + 1}</h3>
              <Paper face={faceOf(USUAL, TODAY, one.case, one.looked)} mine={[]} />
              <p><b>{saidNames[one.said]}.</b> <span>{paperText(one.case)}</span></p>
            </section>
          ))}
        </div>
        <p>{pair.some(({ looked }) => looked) ? 'Same customer, two contracts. Only the papers that you went to look for showed a difference.' : 'Same customer, two contracts. Nothing on this screen was different. You could not have seen it, however long you looked.'}</p>
      </Panel>
      <Panel title={outText(out)}>
        <ul className="hb-lines">{bad.map(({ at, said, case: c }) => <li key={at} className={said === 'approve' ? 'cb-warn' : ''}><b>Proposal {at + 1}.</b> <span>{saidNames[said]}.</span> <span>{paperText(c)}</span></li>)}</ul>
        {open > 0 && <p>{openText(open)}</p>}
        {known > 0 && <p>{knownText(known)}</p>}
        <h3>These only look wrong in their papers</h3>
        <ul className="hb-lines">{odd.map(({ at, said, case: c }) => <li key={at}><b>Proposal {at + 1}.</b> <span>{saidNames[said]}.</span> <span>{paperText(c)}</span></li>)}</ul>
        <p>The agent repeated what the bill says: the letters, the days, the money. The bill does not say the rest.</p>
      </Panel>
      <Panel title="Eric Palmer, who approves">
        <p className="nl-quote">“I read everything they show me. Give me another screen and I will read that.”</p>
        <button type="button" className="nl-go" onClick={() => go('desk')}>Change the screen</button>
      </Panel>
    </div>
  );
}
