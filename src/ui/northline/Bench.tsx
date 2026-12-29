import { choose, guessIn, SHARES, solvedPrice } from '../../game/northline';
import { answerText, benchTerms, heldText, kindNames, messages, modelInfo, priceText, ruleNames } from '../../levels/northline';
import { CANDIDATES, costs, facts, KINDS, rangeOf, requestOf, requests, type Candidate } from '../../sim/northline';
import { Expect, optionsOf, Panel, Picks, Ruth, Terms, type Desk } from './parts';

function TestSet({ desk: { save: { draft }, work, seen } }: { desk: Desk }) {
  const { set } = draft;
  const all = requests.map(({ id }) => id);
  const ids = (kind: string) => requests.filter((one) => one.kind === kind).map(({ id }) => id);
  const same = (list: readonly string[]) => list.length === set.length && list.every((id) => set.includes(id));
  const presets = { all, tracking: ids('tracking'), change: ids('change'), exception: ids('exception'), none: [] as string[] };
  return (
    <section className="nl-panel" aria-label="Your test set">
      <h2 className="nl-big">{set.length} requests in the set</h2>
      <Picks
        label="Ready sets" small is={(id) => same(presets[id])} pick={(id) => choose({ set: presets[id] })}
        options={[{ id: 'all', name: 'All 24' }, { id: 'tracking', name: 'Only tracking' }, { id: 'change', name: 'Only changes' }, { id: 'exception', name: 'Only exceptions' }, { id: 'none', name: 'None' }] as const}
      />
      {KINDS.map((kind) => {
        const mine = set.length ? Math.round((100 * set.filter((id) => requestOf(id)?.kind === kind).length) / set.length) : 0;
        const week = (seen.week?.[kind] ?? 0) / 10;
        return (
          <div key={kind} className="nl-column nl-mix">
            <p className="nl-soft"><b>{kindNames[kind]}</b>: {mine}% of your set, {week}% of a week</p>
            <div className="nl-bar" aria-hidden="true"><i style={{ width: `${mine}%` }} /><u style={{ left: `${week}%` }} /></div>
          </div>
        );
      })}
      <p className="nl-soft">You have checked {Object.keys(work.marks).length} of the 24 old replies. The test takes the rest as right.</p>
      {KINDS.map((kind) => (
        <div key={kind} className="nl-column">
          <h3>{kindNames[kind]}</h3>
          <Picks label={kindNames[kind]} small options={ids(kind).map((id) => ({ id, name: id }))} is={(id) => set.includes(id)} pick={(id) => choose({ set: set.includes(id) ? set.filter((one) => one !== id) : [...set, id] })} />
        </div>
      ))}
    </section>
  );
}

function Card({ desk: { seen, save: { draft } }, model, run }: { desk: Desk; model: Candidate; run: () => void }) {
  const mine = seen.runs.filter((one) => one.model === model);
  const last = mine.at(-1);
  const { usual, p95, ranking, leaves } = facts[model];
  const scored = last ? last.right + last.wrong : 0;
  const [low, high] = last ? rangeOf(last.right, scored) : [0, 0];
  const price = last && solvedPrice(model, last);
  const personal = last ? last.set.filter((id) => requestOf(id)?.personal).length : 0;
  return (
    <article className="nl-card" aria-label={modelInfo[model].name}>
      <h3 className="nl-mid" lang="en">{modelInfo[model].name}</h3>
      <ul className="nl-soft">
        <li>{modelInfo[model].where}</li>
        <li>{priceText(model)}</li>
        <li>Usually {usual} s, p95 {p95} s</li>
        <li>{ranking === null ? 'Not in the public ranking' : `Public ranking: ${ranking} points`}</li>
      </ul>
      {last && (
        <>
          <p className="nl-score">{last.right} of {scored} right</p>
          {scored > 0 && (
            <>
              <div className="nl-bar nl-thick" aria-hidden="true"><i style={{ width: `${(100 * last.right) / scored}%` }} /><em style={{ left: `${low}%`, width: `${high - low}%` }} /></div>
              <p className="nl-soft">With so few cases it could be {low}% to {high}%.</p>
            </>
          )}
          <ul className="nl-soft">
            {last.person > 0 && <li>{last.person} passed to a person</li>}
            {mine.length > 1 && <li>Earlier runs: {mine.slice(0, -1).map((one) => `${one.right}/${one.right + one.wrong}`).join(', ')}</li>}
            <li>One solved request, when a person does the rest: <b>{price ? `$${price.toFixed(2)}` : 'none solved'}</b></li>
            <li className={leaves && personal ? 'nl-bad' : ''}>{leaves && personal ? `${personal} messages with private details left the network` : 'No private details left the approved network'}</li>
            <li>“Delivered” means: <span>{ruleNames[last.rule]}</span></li>
          </ul>
        </>
      )}
      <button type="button" className="nl-button" disabled={!draft.set.length} onClick={run}>{last ? <>Run it again, {costs.run} h</> : <>Run it, {costs.run} h</>}</button>
    </article>
  );
}

/** Where the last two candidates disagree. That says more than two numbers next to each other. */
function Disagree({ desk: { seen, open } }: { desk: Desk }) {
  const last = [...seen.runs].reverse().filter((one, i, all) => all.findIndex(({ model }) => model === one.model) === i).slice(0, 2);
  const [a, b] = last;
  if (!a || !b) return null;
  const split = a.each.flatMap((x) => {
    const y = b.each.find(({ id }) => id === x.id);
    return y && x.right !== null && y.right !== null && x.right !== y.right ? [{ id: x.id, both: [[a, x], [b, y]] as const }] : [];
  });
  if (!split.length) return <section className="nl-panel"><p>The last two candidates score the same wherever both gave an answer.</p></section>;
  return (
    <section className="nl-panel" aria-label="Where they disagree">
      <h2 className="nl-mid">{modelInfo[a.model].name} and {modelInfo[b.model].name} disagree on {split.length} of them</h2>
      {split.map(({ id, both }) => (
        <div key={id} className="nl-zone">
          <p><b lang="en">NL-{id}</b> <span>“{messages[id]![1]}”</span></p>
          {both.map(([run, { answer, right, delivered }]) => (
            <p key={run.model}>
              <b lang="en">{modelInfo[run.model].name}</b> <strong className={right ? 'nl-good' : 'nl-bad'}>{right ? 'counted as right' : 'counted as wrong'}</strong> <span>{answerText(requestOf(id)!, answer, run.rule, delivered)}</span>
            </p>
          ))}
          <button type="button" className="nl-button" onClick={() => open(id)}>Open this request</button>
        </div>
      ))}
    </section>
  );
}

export function BenchPage({ desk, plan, say }: { desk: Desk; plan: Parameters<typeof Ruth>[0]['plan']; say: (text: string) => void }) {
  const { save: { draft }, work, seen, act } = desk;
  const first = !work.runs.length;
  function run(model: Candidate) {
    const guess = guessIn(draft);
    if (first && !guess) return say('First say what you expect. It takes ten seconds, and you will want it later.');
    act({ do: 'run', model, rule: draft.rule, set: draft.set, ...(first && guess ? { guess } : {}) });
  }
  return (
    <div className="nl-page nl-bench">
      <div className="nl-stack">
        <Ruth work={work} seen={seen} metric={draft.metric} plan={plan} />
        <TestSet desk={desk} />
      </div>
      <div className="nl-stack">
        {work.found.includes('contra') && (
          <Panel title="The system may say “delivered” when">
            <Picks label="What counts as delivered" options={optionsOf(ruleNames)} is={(id) => id === draft.rule} pick={(rule) => choose({ rule })} />
          </Panel>
        )}
        {first && (
          <Panel title="Before the first run: how much will your first candidate get right?">
            <Expect draft={draft} values={SHARES} unit="%" label="Share of right answers" />
          </Panel>
        )}
        <Panel title="Four candidates, the same requests" big>
          <div className="nl-cards">{CANDIDATES.map((model) => <Card key={model} desk={desk} model={model} run={() => run(model)} />)}</div>
          {!first && <p className="nl-soft">Blue is what you measured. Orange shows where the true share could be.</p>}
          {!draft.set.length && <p className="nl-soft">Choose the requests of your test first.</p>}
          <Terms terms={benchTerms} />
        </Panel>
        <Disagree desk={desk} />
        <Panel title="Fifty unseen requests">
          <p>From an ordinary week. Denise checks each answer herself. You can do this once, with one candidate and the meaning of “delivered” that you have chosen.</p>
          {seen.held ? (
            <p role="status">
              <b>{heldText(seen.held)}.</b> {seen.held.misled > 0 && <span>Denise wrote “no” next to {seen.held.misled} replies that say “delivered”.</span>}
            </p>
          ) : work.evidence.includes('denise') ? (
            <Picks label="Candidate for the unseen requests" options={CANDIDATES.map((model) => ({ id: model, name: modelInfo[model].name, note: `${costs.held} h` }))} is={() => false} pick={(model) => act({ do: 'held', model, rule: draft.rule })} />
          ) : (
            <p className="nl-soft">This needs Denise, and she has no time booked with you yet.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}
