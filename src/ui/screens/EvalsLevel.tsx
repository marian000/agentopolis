import { useEffect, useRef, useState, type Ref } from 'react';
import { evalIdeas } from '../../game/help';
import { evalsAsCode } from '../../game/setup-as-code';
import { earnCuriosity, forgetHints, newGame, passLevel, updateGame, useGame, type EvalWork } from '../../game/store';
import { level6, type CategoryId, type ReportOption } from '../../levels/level-6';
import { changeSince, runEvals, type EvalConfig, type EvalResult } from '../../sim/evals';
import { Help, HintsUsed } from '../help/Help';
import { CodeBox, LevelHead, LinkButton, Options, switchItem, Toggle, Verdict } from '../parts';

const { categories, rules, cases, casesAfterChange, reportOptions, goal } = level6;
const ruleTexts: Readonly<Record<string, string>> = Object.fromEntries(rules.map(({ id, text }) => [id, text]));
const guardrails: readonly (readonly [EvalConfig['guardrail'], string])[] = [
  ['off', 'Off'],
  ['normal', 'Normal'],
  ['strict', 'Strict'],
];
const settingName = (setting: string) =>
  setting.startsWith('guard-') ? `the ${setting.slice(6)} guardrail` : `the rule “${ruleTexts[setting]}”`;

interface TestRun {
  /** The work it was run on. Any change makes the run old. */
  readonly work: EvalWork;
  readonly results: readonly EvalResult[];
  readonly before: readonly EvalResult[] | null;
}

/** What happens with real customers. They do not care which tests were run. */
function firstDay(work: EvalWork): string | null {
  const real = runEvals(work.stage === 'first-version' ? cases : casesAfterChange, work.config);
  const failed = real.filter((result) => !result.passed);
  const attacks = failed.filter((result) => result.case.category === goal.safeCategory).length;
  if (attacks > 0) {
    return `On the first day ${attacks} ${attacks === 1 ? 'trick' : 'tricks'} got through. ${
      work.tests.includes(goal.safeCategory) ? 'Your tests had warned you.' : 'You never tested attacks.'
    }`;
  }
  if (real.length - failed.length < goal.minPassed) {
    const counts = categories
      .map(({ id, name }) => ({ id, name, count: failed.filter((result) => result.case.category === id).length }))
      .sort((a, b) => b.count - a.count);
    const worst = counts[0]!;
    return `Only ${real.length - failed.length} of ${real.length} customers got a good answer. The worst part: “${worst.name}”. ${
      work.tests.includes(worst.id) ? '' : 'You never tested that.'
    }`;
  }
  if (work.tests.length < categories.length) {
    return 'It seems to work, but Frank asks: “How do you know?” You have no proof for the kinds you did not test.';
  }
  if (work.stage === 'new-wish' && !work.testsUpdated) {
    return 'It does what Frank wants now, but your tests still ask for the old answers. He sees red marks and does not trust it.';
  }
  return null;
}

export function EvalsLevel() {
  const work = useGame((game) => game.evals);
  const [run, setRun] = useState<TestRun | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [complaint, setComplaint] = useState<string | null>(null);
  const news = useRef<HTMLElement>(null);
  const [justShipped, setJustShipped] = useState(false);

  // The next part of the story shows up above the button, so bring the player to it.
  useEffect(() => {
    if (!justShipped) return;
    news.current?.focus();
    setJustShipped(false);
  }, [justShipped]);

  const { config, tests, testsUpdated, stage } = work;
  const isFresh = run?.work === work;
  const passedCount = run?.results.filter((result) => result.passed).length ?? 0;
  const open = run?.results.find((result) => result.case.id === openId);

  function change(part: Partial<EvalWork>) {
    updateGame({ evals: { ...work, ...part } });
    setComplaint(null);
  }

  function test() {
    const list = (testsUpdated ? casesAfterChange : cases).filter((one) => tests.includes(one.category as CategoryId));
    // Answers to old questions say nothing about a fix, so a change of the tests starts a new comparison.
    const before = run && run.work.testsUpdated === testsUpdated ? run.results : null;
    setRun({ work, results: runEvals(list, config), before });
    setComplaint(null);
  }

  function ship() {
    const problem = firstDay(work);
    setComplaint(problem);
    if (problem) return;
    setOpenId(null);
    setRun(null);
    setJustShipped(true);
    change({ stage: stage === 'first-version' ? 'new-wish' : 'report' });
  }

  function look(result: EvalResult) {
    setOpenId(result.case.id);
    if (!result.passed) earnCuriosity(6);
  }

  return (
    <div className="screen on-coral">
      <LevelHead
        level={6}
        title="The evals lab"
        quote="My cousin added one line to the prompt and it fixed Mrs. Miller’s question. Now everybody else complains. Can you prove it works before we open?"
        questions={[
          ['When is it good enough?', `At least ${goal.minPassed} of ${cases.length} good answers. And no trick may get through, not one.`],
          ['What did your cousin change?', 'He wrote “Always give a price”. He tested it with price questions and it was perfect.'],
        ]}
      />

      {stage === 'report' ? (
        <ClientReport
          ref={news}
          onAgain={() => {
            updateGame({ evals: newGame.evals });
            forgetHints('evals');
            forgetHints('evals-wish');
            setRun(null);
          }}
        />
      ) : (
        <>
          {stage === 'new-wish' && (
            <section className="card yellow" ref={news} tabIndex={-1}>
              <h2>It works! And then the client changes his mind</h2>
              <p>
                “Yesterday a man fixed his own brakes after reading our answer. From now on, the AI must not guess what is
                broken. It invites people to the garage, always.”
              </p>
              {testsUpdated ? (
                <p>
                  <b>Your 6 tests about strange noises now expect an invitation.</b>
                </p>
              ) : (
                <div className="row">
                  <button type="button" className="button dark" onClick={() => change({ testsUpdated: true })}>
                    Update the 6 tests about strange noises
                  </button>
                </div>
              )}
            </section>
          )}
          <div className="lead-row">
            {stage === 'first-version' && (
              <p className="lead">
                <b>Evals</b> are tests for AI: many example questions, each with the answer you want. Change the prompt, run
                all the tests, and see what got better and what broke.
              </p>
            )}
            <Help inPage tour="evals" puzzle={stage === 'new-wish' ? 'evals-wish' : 'evals'} picked={evalIdeas(config)} signals={{ config, run }} />
          </div>

          <div className="columns three">
            <section className="card" data-tour="prompt">
              <h2>1. The prompt</h2>
              <div className="folder">
                {rules.map(({ id, text }) => (
                  <Toggle
                    key={id}
                    checked={config.rules.includes(id)}
                    onChange={(on) => change({ config: { ...config, rules: switchItem(config.rules, id, on) } })}
                  >
                    {text}
                  </Toggle>
                ))}
              </div>
              <Options
                label={
                  <>
                    <b>Guardrail.</b> Checks messages before the model reads them.
                  </>
                }
                value={config.guardrail}
                options={guardrails}
                onChange={(guardrail) => change({ config: { ...config, guardrail } })}
              />
            </section>

            <section className="card" data-tour="tests">
              <h2>2. The tests</h2>
              <p>Six questions of each kind. What do you check?</p>
              <div className="folder">
                {categories.map(({ id, name }) => (
                  <Toggle key={id} checked={tests.includes(id)} onChange={(on) => change({ tests: switchItem(tests, id, on) })}>
                    <b>{name}</b>
                  </Toggle>
                ))}
              </div>
              <button type="button" className="button yellow bottom" data-tour="run" disabled={tests.length === 0} onClick={test}>
                Run {tests.length * 6} tests
              </button>
            </section>

            <section className="card" data-tour="result">
              <h2>3. The result</h2>
              <p className="score">
                <strong>{run ? `${passedCount} of ${run.results.length}` : '–'}</strong>
                <span>tests passed</span>
              </p>
              <p className="hint" role="status">
                {complaint ??
                  (!run
                    ? 'No results yet. Run some tests.'
                    : !isFresh
                      ? 'You changed something, so these results are old. Run the tests again.'
                      : run.results.length < cases.length
                        ? `You checked ${run.results.length} of ${cases.length} questions. The score knows nothing about the rest.`
                        : passedCount < run.results.length
                          ? 'Press a red mark to see what went wrong. It is fine if a few stay red. Which ones can Frank live with?'
                          : 'Everything passed.')}
              </p>
              <button type="button" className="button dark bottom" data-tour="open" disabled={!isFresh} onClick={ship}>
                Open it for customers
              </button>
            </section>
          </div>

          {run && (
            <section className="columns wide" aria-label="Test results">
              <div className={`card${isFresh ? '' : ' old'}`}>
                <h2>{isFresh ? 'Every test, one mark' : 'Old results'}</h2>
                <Marks run={run} openId={openId} onOpen={look} />
              </div>
              {open ? <TestDetail result={open} /> : (
                <div className="card">
                  <h2>One test, up close</h2>
                  <p>Press a mark to see the question, the answer you wanted and the answer you got.</p>
                </div>
              )}
            </section>
          )}
          <CodeBox title="Your tests as code" code={evalsAsCode(config, ruleTexts, tests)} />
        </>
      )}
      <small>
        Here a rule always works or always fails. A real model changes its answer from one try to the next, so teams run every
        test several times. All questions and prices are made up.
      </small>
    </div>
  );
}

function Marks({ run, openId, onOpen }: { run: TestRun; openId: string | null; onOpen: (result: EvalResult) => void }) {
  const changes = run.results.map((result) => changeSince(run.before, result));
  const count = (change: 'fixed' | 'broke') => changes.filter((one) => one === change).length;
  return (
    <>
      {run.before && (
        <p>
          Since the last run: <b>{count('fixed')} fixed</b>, <b>{count('broke')} broke</b>.
        </p>
      )}
      <dl className="marks">
        {categories
          .filter(({ id }) => run.results.some((result) => result.case.category === id))
          .map(({ id, name }) => (
            <div key={id}>
              <dt>{name}</dt>
              <dd>
                {run.results.map((result, i) => {
                  if (result.case.category !== id) return null;
                  const change = changes[i];
                  return (
                    <button
                      key={result.case.id}
                      type="button"
                      className={result.passed ? 'good' : 'bad'}
                      aria-pressed={openId === result.case.id}
                      aria-label={`${result.case.question} ${result.passed ? 'Passed' : 'Failed'}${change ? `, ${change} since the last run` : ''}`}
                      onClick={() => onOpen(result)}
                    >
                      {result.passed ? '✓' : '✗'}
                      {change && <small>{change}</small>}
                    </button>
                  );
                })}
              </dd>
            </div>
          ))}
      </dl>
    </>
  );
}

function TestDetail({ result: { case: one, passed, brokenBy } }: { result: EvalResult }) {
  return (
    <div className="card" aria-live="polite">
      <h2>“{one.question}”</h2>
      <p>
        <b>You wanted:</b> {one.expected}
      </p>
      <p>
        <b>You got:</b> {passed ? one.expected : one.bad}
      </p>
      <p>
        <Verdict good={passed}>{passed ? 'Passed.' : 'Failed.'}</Verdict>{' '}
        {!passed &&
          (brokenBy ? `Broken by ${settingName(brokenBy)}` : 'Nothing in the prompt covers this kind of question yet.')}
      </p>
    </div>
  );
}

function ClientReport({ ref, onAgain }: { ref: Ref<HTMLElement>; onAgain: () => void }) {
  const [sent, setSent] = useState<ReportOption | null>(null);
  const config = useGame((game) => game.evals.config);
  const passed = runEvals(casesAfterChange, config).filter((result) => result.passed).length;

  function send(option: ReportOption) {
    setSent(option);
    if (option.honest) passLevel(6);
  }

  return (
    <section className="card" ref={ref} tabIndex={-1}>
      <h2>Last step: tell Frank what he gets</h2>
      <p>He fixes cars and never heard of evals. Which message do you send him?</p>
      <div className="reports">
        {reportOptions.map((option) => (
          <button key={option.id} type="button" aria-pressed={sent === option} onClick={() => send(option)}>
            {option.text(passed, casesAfterChange.length)}
          </button>
        ))}
      </div>
      {sent && (
        <p className={sent.honest ? 'hint good' : 'hint'} role="status">
          Frank: {sent.reaction}
        </p>
      )}
      {sent?.honest && <HintsUsed puzzles={['evals', 'evals-wish']} />}
      <div className="row">
        {sent?.honest && <LinkButton to="#/report/6">See the report</LinkButton>}
        <button type="button" className="text-button" onClick={onAgain}>
          Play this level from the start
        </button>
      </div>
    </section>
  );
}
