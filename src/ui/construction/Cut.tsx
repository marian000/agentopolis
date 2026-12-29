import { choose } from '../../game/construction';
import { constructionTerms, cutInfo } from '../../levels/construction';
import { formInfo, modelInfo, ruleNames } from '../../levels/northline';
import { waitFor } from '../../sim/construction';
import { Panel, Picks, Terms } from '../northline/parts';
import { Ruth, type Desk } from './parts';

/** Which part of the recommendation is built first. */
export function CutPage({ desk }: { desk: Desk }) {
  const { save: { draft, study }, brief, seen, act } = desk;
  const { plan, cuts } = seen;
  const chosen = cuts.find(({ cut }) => cut === draft.cut);
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <Ruth desk={desk} />
        <Panel title={plan.example ? 'The plan that you take over' : 'What you recommended'}>
          {plan.example && (
            <p className="nl-example">
              <b>An example.</b> {study.length ? <span>Your own ten days left nothing that can be built in this time, so you take over the plan of another engineer.</span> : <span>You take over the plan of another engineer. To build your own, finish the ten days at Northline first.</span>}
            </p>
          )}
          <p><b>{formInfo[plan.form][0]}</b></p>
          <p>{formInfo[plan.form][1]}</p>
          {plan.model && <p>Model: <span lang="en">{modelInfo[plan.model].name}</span></p>}
          <p>The system may say “delivered” when: <span>{ruleNames[plan.rule]}</span></p>
          <a className="nl-button" href="#/northline">The ten days at Northline</a>
        </Panel>
        <section className="nl-panel" aria-label="Words"><Terms terms={constructionTerms} /></section>
      </div>
      <div className="nl-stack">
        <Panel title="Week 3. What do your agents build first?" big>
          <p>You have {plan.room} hours until the pilot. What is left after building is for questions, changes and proof.</p>
          <Picks label="What to build first" wide options={cuts.map(({ cut, hours, left }) => ({ id: cut, name: cutInfo[cut][0], note: left < 0 ? `Does not fit: ${-left} h too many` : `${hours} h to build, ${left} h left after it` }))} is={(cut) => cut === draft.cut} pick={(cut) => choose({ cut })} />
          {chosen && <p>{cutInfo[chosen.cut][1]}</p>}
          {chosen && waitFor(brief, chosen.cut) > 0 && <p className="nl-soft">Alan needs {waitFor(brief, chosen.cut)} hours of your time for approvals. They are already taken off.</p>}
        </Panel>
        <Panel title="Mark, who runs operations, has a question">
          <p className="nl-quote">“Your drafts already have the new day and the dock. Why does Denise have to type them again?”</p>
          <p>He wants the program to write into the old dispatch program by itself. The contract says that a person sends every draft. You can look into it while you build, and still say no at the end.</p>
        </Panel>
        <section className="nl-panel" aria-label="Start">
          <button type="button" className="nl-go" disabled={!chosen || chosen.left < 0} onClick={() => chosen && act({ do: 'cut', cut: chosen.cut })}>Start building</button>
        </section>
      </div>
    </div>
  );
}
