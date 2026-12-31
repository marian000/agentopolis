import type { Draft } from '../../game/cedar';
import { agentText, askInfo, fieldInfo, flagText, goodText, lateText, looksOf, openedText, slipNames, valueText } from '../../levels/cedar';
import { ASKS, FIELDS, hoursLeft, SLIPS, type Ask, type Face, type Firm, type Seen, type Step, type Visible, type Work } from '../../sim/cedar';
import { Panel } from '../northline/parts';

/** What every page of Cedar Basin gets: the save, what follows from it, what may be shown, and the way to act. */
export interface Desk {
  /** The truth is in here too. Only the ending may read it. */
  readonly firm: Firm;
  readonly work: Work;
  readonly now: Visible;
  readonly draft: Draft;
  readonly act: (step: Step) => boolean;
  readonly go: (at: Draft['at']) => void;
}

/** What stands on the approver's screen, and nothing more. `mine` are the fields that somebody put there. */
export function Paper({ face, mine }: { face: Face; mine: readonly string[] }) {
  return (
    <div className="cb-paper">
      <p><b>Agent:</b> <span>{agentText(face)}</span></p>
      <dl>
        <div><dt>Customer</dt><dd>{face.name}</dd></div>
        <div><dt>Bill goes to</dt><dd>{face.bill}</dd></div>
        {[...mine, ...FIELDS.filter((field) => !mine.includes(field))].map((one) => {
          const field = FIELDS.find((id) => id === one)!;
          return face[field] === undefined ? null : <div key={field} className={mine.includes(field) ? 'cb-mine' : 'cb-looked'}><dt>{fieldInfo[field].name}</dt><dd>{valueText(field, face)}</dd></div>;
        })}
      </dl>
      {face.stops.map(({ slip, fact }) => <p key={slip} className="cb-flag"><b>Stopped by the program.</b> <span>{flagText(slip, fact)}</span></p>)}
    </div>
  );
}

function Told({ ask, seen }: { ask: Ask; seen: Seen }) {
  if (ask === 'late') return <p>{lateText(seen.late!)}</p>;
  if (ask === 'more') return <p>They are counted with the first ones.</p>;
  if (ask === 'known') return <ul>{SLIPS.map((slip) => <li key={slip}><span><span>{slipNames[slip]}</span>:</span> <b>{seen.typed![slip] ? 'a program can read it' : 'no program can read it'}</b></li>)}</ul>;
  return (
    <>
      <p>{ask === 'reopen' ? openedText(seen) : goodText(seen)}</p>
      <ul>
        {ask === 'reopen' ? SLIPS.filter((slip) => seen.slips[slip]).map((slip) => <li key={slip}><span><span>{slipNames[slip]}</span>:</span> <b>{seen.slips[slip]}</b></li>)
          : looksOf(seen).map(([name, count]) => <li key={name}><span><span>{name}</span>:</span> <b>{count}</b></li>)}
      </ul>
    </>
  );
}

export function Finds({ desk: { work, now: { seen }, act } }: { desk: Desk }) {
  const left = hoursLeft(work);
  return (
    <Panel title="Find out first">
      <ul className="bb-facts">
        {ASKS.filter((ask) => ask !== 'more' || work.asked.includes('reopen')).map((ask) => (
          <li key={ask}>
            <b>{askInfo[ask].who}</b>
            <span>{askInfo[ask].asks}</span>
            {work.asked.includes(ask) ? <div className="hb-told cb-told"><Told ask={ask} seen={seen} /></div> : <button type="button" className="nl-button" disabled={left < 1} onClick={() => act({ kind: 'ask', ask })}>Do it, 1 hour</button>}
          </li>
        ))}
      </ul>
      {left < 1 && <p className="nl-soft">Your hours are used up.</p>}
    </Panel>
  );
}
