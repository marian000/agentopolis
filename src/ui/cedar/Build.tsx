import { choose, compare, press, sendStep } from '../../game/cedar';
import { checkNames, fieldInfo, promiseNames, settleText, slipNames } from '../../levels/cedar';
import { estimateOf, factsAt, faceOf, FIELDS, hoursLeft, refusalOf, secondsFor, SLIPS, TEN, USUAL, WEEK, type Field, type Seen } from '../../sim/cedar';
import { optionsOf, Panel, Picks } from '../northline/parts';
import { Finds, Paper, type Desk } from './parts';

const papersOf = ({ typed }: Seen) => (typed ? { typed } : USUAL);
const ROOM = 1.6;

/** What a week at this screen would take, as far as anybody knows. */
function Load({ desk: { now: { seen }, draft: { plan } } }: { desk: Desk }) {
  const { minutes } = seen, papers = papersOf(seen), { reading, settling } = estimateOf(seen, plan), all = reading + (settling ?? 0);
  const wide = (part: number, from = 0) => `${Math.max(0, Math.min(100 - from, (100 * part) / (minutes * ROOM)))}%`, odd = SLIPS.filter((slip) => factsAt(papers, plan, slip).some(Boolean)), blind = seen.typed ? plan.checks.filter((slip) => !seen.typed![slip]) : [];
  return (
    <Panel title="Eric’s next week">
      <div className="cb-load" aria-hidden="true"><i style={{ width: wide(reading) }} /><i className="cb-more" style={{ width: wide(settling ?? 0, Math.min(100, (100 * reading) / (minutes * ROOM))) }} /><u style={{ left: `${100 / ROOM}%` }} /></div>
      <ul className="hb-lines">
        <li>Eric has <b>{minutes} minutes</b> a week for this.</li>
        <li>{plan.all ? <>To read {WEEK} proposals takes him <b>{reading} minutes</b>.</> : 'He reads only what the program stops.'}</li>
        <li className={settling !== null && all > minutes ? 'cb-warn' : ''}>{settling === null ? 'How many look wrong and are right, you do not know yet. They take minutes too.' : <>With everything that only looks wrong it comes to about <b>{all} minutes</b>.</>} {settling !== null && all > minutes && <b>At this rate he will not get through.</b>}</li>
        {blind.map((slip) => <li key={slip} className="cb-warn"><span><span>{checkNames[slip]}</span>:</span> <b>no program can read that paper here, so this stops nothing.</b></li>)}
      </ul>
      {odd.length > 0 && (
        <>
          <h3>When something does not fit, he needs</h3>
          <ul className="hb-lines">{odd.map((slip) => <li key={slip}><span><span>{slipNames[slip]}</span>?</span> <b>{settleText(factsAt(papers, plan, slip))}</b></li>)}</ul>
        </>
      )}
      <p className="nl-soft">The wrong ones take minutes too. They are not in this.</p>
      <p className="nl-soft">{seen.typed ? 'This is an estimate. Forty old proposals are not a week.' : 'This is an estimate. It takes forms for readable by a program, and notes and letters not. Nobody has tried that here.'}</p>
    </Panel>
  );
}

export function DeskPage({ desk }: { desk: Desk }) {
  const { firm, work, now: { seen, followed, twins }, draft: { plan }, act, go } = desk, papers = papersOf(seen), at = twins![0], free = seen.places - plan.on.length, again = work.sits > 0;
  const refusal = refusalOf(firm, work, { kind: 'sit', plan });
  const paper = (field: Field) => (field !== 'note' && field !== 'letter' ? '' : seen.typed ? (seen.typed[field] ? 'typed' : 'by hand') : 'typed or by hand, not known yet');
  return (
    <div className="nl-page hb-desk">
      <div className="nl-stack"><Finds desk={desk} /></div>
      <div className="nl-stack">
        <Panel title="What should Eric see?" big>
          <p>Press a paper to put it on his screen, and again to take it away. Free places: <b>{free} of {seen.places}</b>.</p>
          <div className="cb-build">
            <div>
              <h3>In the papers</h3>
              <div className="cb-fields">
                {FIELDS.map((field) => (
                  <button key={field} type="button" aria-pressed={plan.on.includes(field)} disabled={!plan.on.includes(field) && free < 1} onClick={() => choose({ plan: press(plan, field, seen.places) })}>
                    <b>{fieldInfo[field].name}</b><small><span>{fieldInfo[field].from}</span>{paper(field) && <>, <span>{paper(field)}</span></>}, <span>{secondsFor(papers, field)} seconds</span></small>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3>On Eric’s screen: proposal {at + 1} of this morning</h3>
              <Paper face={faceOf(papers, plan, followed![at]!.case)} mine={plan.on} />
              {Array.from({ length: free }, (_, i) => <p key={i} className="cb-free">free place</p>)}
              {!seen.typed && plan.checks.length > 0 && <p className="nl-soft">Whether a program can read these papers here, nobody has tried yet. This only shows how it could look.</p>}
            </div>
          </div>
        </Panel>
        <Panel title="What should a program compare?">
          <p>It stops a proposal where this is not true, and says so. Eric still has to settle it.</p>
          <div className="cb-fields">{SLIPS.map((slip) => <button key={slip} type="button" aria-pressed={plan.checks.includes(slip)} onClick={() => choose({ plan: compare(plan, slip) })}><b>{checkNames[slip]}</b></button>)}</div>
          <h3>Who goes to Eric?</h3>
          <Picks label="Who goes to Eric?" options={optionsOf({ all: 'Every proposal', some: 'Only what the program stops' })} is={(id) => (id === 'all') === plan.all} pick={(id) => { if (id === 'all' || plan.checks.length) choose({ plan: { ...plan, all: id === 'all' } }); }} />
          {!plan.checks.length && <p className="nl-soft">Without a comparison the program stops nothing.</p>}
        </Panel>
        <Load desk={desk} />
        <Panel title="Try it yourself">
          <p>{again ? 'Another round at another screen takes an hour. Ten proposals, some from this morning and some new.' : 'Ten proposals, some from this morning and some new. The first round takes no hour, every other one takes one.'}</p>
          <div className="nl-row">
            <button type="button" className="nl-go" disabled={refusal !== null} onClick={() => act({ kind: 'sit', plan })}>{again ? 'Sit down again, 1 hour' : 'Sit down at this screen'}</button>
            {again && <button type="button" className="nl-button" onClick={() => go('seat')}>Keep the last screen</button>}
          </div>
          {hoursLeft(work) < 1 && <p className="nl-soft">{again ? 'You have no hour left to try another screen. What you change here now is only a sketch.' : 'You have no hour left, so this will be your only screen.'}</p>}
        </Panel>
      </div>
    </div>
  );
}

export function LetterPage({ desk: { work, now: { of }, draft, act, go } }: { desk: Desk }) {
  const step = sendStep(draft), plan = work.plan!;
  return (
    <div className="nl-demo nl-stack">
      {of < TEN && <p className="nl-note">{of ? `Of those ten, ${of} came to you. The rest went out.` : 'Of those ten, none came to you. They all went out.'}</p>}
      <Panel title="What do you tell Janet?" big>
        <p>She wants to know what this screen stops in any week, not only in the next one. So think of one more mistake of each kind, at the end of a full week.</p>
        <section className="nl-zone" aria-label="Your screen">
          <h3>Your screen</h3>
          <ul className="hb-lines">
            <li><b>Eric sees:</b> {plan.on.length ? plan.on.map((field) => <span key={field} className="cb-tag">{fieldInfo[field].name}</span>) : <span>nothing more than before</span>}</li>
            <li><b>The program compares:</b> {plan.checks.length ? plan.checks.map((slip) => <span key={slip} className="cb-tag">{checkNames[slip]}</span>) : <span>nothing</span>}</li>
            <li><b>Eric gets:</b> <span>{plan.all ? 'every proposal' : 'only what the program stops'}</span></li>
          </ul>
        </section>
        <div className="cb-promises">
          {SLIPS.map((slip) => (
            <div key={slip}>
              <h3>{slipNames[slip]}</h3>
              <Picks label={slipNames[slip]} options={optionsOf(promiseNames)} is={(id) => draft.say[slip] === id} pick={(id) => choose({ say: { ...draft.say, [slip]: id } })} />
            </div>
          ))}
        </div>
        <div className="nl-row">
          <button type="button" className="nl-go" disabled={!step} onClick={() => step && act(step)}>Send it, and run the week</button>
          <button type="button" className="nl-button" onClick={() => go('desk')}>Back to the desk</button>
          {!step && <p className="nl-soft">Janet needs an answer for each kind.</p>}
        </div>
      </Panel>
    </div>
  );
}
