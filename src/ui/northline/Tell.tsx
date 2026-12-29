import { choose, HOURS, planIn, tellStep } from '../../game/northline';
import { findingText, formInfo, modelInfo, ruleNames } from '../../levels/northline';
import { bill, breaks, FORMS, MODELS, northlineOf, PROJECT, RULE_WORK, RULES, usesModel } from '../../sim/northline';
import { Expect, HOURS_LABEL, Panel, Picks, Ruth, type Desk } from './parts';

export function TellPage({ desk }: { desk: Desk }) {
  const { save: { run, draft }, work, seen, act } = desk;
  const { form, model, planRule, show } = draft;
  const plan = planIn(draft);
  const step = tellStep(draft);
  // The estimate of the engineers. Waiting is not in it, because only Alan can tell how long that takes.
  const cost = plan && bill(northlineOf(run), plan, { free: work.free, review: false, broken: false });
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <Ruth work={{ ...work, show }} seen={seen} metric={draft.metric} plan={plan} />
        <section className="nl-panel" aria-label="Your last hours"><p>You can still open requests, ask people and run tests until the six hours are gone.</p></section>
      </div>
      <div className="nl-stack">
        <Panel title="What do you tell Ellen tomorrow morning?" big>
          <Picks label="What to build" wide options={FORMS.map((id) => ({ id, name: formInfo[id][0], note: formInfo[id][1] }))} is={(id) => id === form} pick={(id) => choose({ form: id })} />
          {form && usesModel(form) && (
            <>
              <h3>Which model</h3>
              <Picks label="Which model" wide options={MODELS.map((id) => ({ id, name: modelInfo[id].name, note: modelInfo[id].where }))} is={(id) => id === model} pick={(id) => choose({ model: id })} />
            </>
          )}
          {form && form !== 'stop' && (
            <>
              <h3>The system may say “delivered” when</h3>
              <Picks label="What counts as delivered" wide options={RULES.map((id) => ({ id, name: ruleNames[id], note: id === 'api' ? 'No extra work' : `${RULE_WORK} h of extra work` }))} is={(id) => id === planRule} pick={(id) => choose({ planRule: id })} />
            </>
          )}
          {cost && plan?.form !== 'stop' && <p>Your engineers estimate {cost.build} h of work, waiting not included. They have {cost.room} h. {cost.room > PROJECT && <span>Their head start is in it.</span>}</p>}
          {plan && work.promise && breaks(work.promise, plan) && <p className="nl-soft">This is not what you promised Ellen.</p>}
        </Panel>
        <Panel title="Which two pieces of evidence do you show?">
          <Picks label="Evidence to show" wide options={work.found.map((id) => ({ id, name: findingText(id, seen) }))} is={(id) => show.includes(id)} pick={(id) => choose({ show: show.includes(id) ? show.filter((one) => one !== id) : [...show, id].slice(-2) })} />
        </Panel>
        <Panel title="What you expect">
          {form === 'stop' && <p>That stopping is right, and that nothing would have paid off within the ten weeks.</p>}
          <Expect draft={draft} values={form === 'stop' ? null : HOURS} unit="h" label={HOURS_LABEL} />
          {!step && <p className="nl-soft">Choose what to build, two pieces of evidence and what you expect.</p>}
          <button type="button" className="nl-go" disabled={!step} onClick={() => step && act(step)}>Tell Ellen</button>
        </Panel>
      </div>
    </div>
  );
}
