import { doublesText, graveText, luisText, messageTexts, pieceTexts, placeOf, sentText, visitInfo } from '../../levels/brightwater';
import { VISITS } from '../../sim/brightwater';
import { Panel, Picks } from '../northline/parts';
import { noteOf, Ruth, type Desk } from './parts';

/** Who drives out, and who hears it first. */
export function VisitPage({ desk }: { desk: Desk }) {
  const { work: { plan }, seen, act } = desk;
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <Ruth desk={desk} page="visit" />
        <Panel title="The part from Northline">
          <p>{pieceTexts[seen.piece]}</p>
          {seen.doubles && <p>{doublesText}</p>}
        </Panel>
        <Panel title="Luis on the phone line">
          {seen.luis ? <><p>{luisText(seen.luis.minutes)}</p><p>{graveText(seen.luis.grave)}</p></> : <p className="nl-soft">You have not listened with him yet. You do not know how much time he has, or how often a doubt is serious.</p>}
        </Panel>
      </div>
      <div className="nl-stack">
        <Panel title="When does somebody drive out?" big>
          <p>Who pays is one question. Whether it can wait is another, and it is asked of the same message.</p>
          <Picks label="When does somebody drive out?" wide options={VISITS.map((id) => ({ id, name: visitInfo[id][0], note: noteOf(desk, { ...plan, visit: id }, visitInfo[id][1]) }))} is={(id) => id === plan.visit} pick={(visit) => visit !== plan.visit && act({ do: 'plan', plan: { ...plan, visit } })} />
        </Panel>
        <Panel title="What would happen to these messages">
          <dl className="nl-rows">
            {seen.messages.filter(({ sounds }) => sounds !== 'calm').map((one) => (
              <div key={one.id}>
                <dt><span lang="en">{messageTexts[one.id]![0]}</span><p className="nl-soft">{placeOf(one.house, one.flat)}</p></dt>
                <dd><p>{messageTexts[one.id]![1]}</p><p><b>{sentText(one, plan.visit, seen.piece)}</b></p></dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>
    </div>
  );
}
