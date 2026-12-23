import { useState } from 'react';
import { agentIdeas } from '../../game/help';
import { agentAsCode } from '../../game/setup-as-code';
import { earnCuriosity, forgetHints, passLevel, updateGame, useGame } from '../../game/store';
import { level5 } from '../../levels/level-5';
import { runAgent, type AgentRun, type AgentSetup, type AgentStep } from '../../sim/agent';
import { Help, HintsUsed } from '../help/Help';
import { CodeBox, LevelHead, LinkButton, Meter, Options, switchItem, Toggle, Verdict } from '../parts';

const { tools, cases, problems, stepLimits, mustApprove, goal } = level5;
const limits = stepLimits.map((limit) => [limit, limit === null ? 'No limit' : String(limit)] as const);
const speakers: Readonly<Record<AgentStep['by'], string>> = {
  model: 'Model',
  tool: 'Tool',
  person: 'Person',
  system: 'Your code',
};

export function AgentLevel() {
  const setup = useGame((game) => game.agent);
  const [runs, setRuns] = useState<readonly AgentRun[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [seen, setSeen] = useState<readonly string[]>([]);

  const good = runs?.filter((run) => run.problem === null).length ?? 0;
  const approvals = runs?.reduce((sum, run) => sum + run.approvals, 0) ?? 0;
  const allGood = good === cases.length;
  const passed = runs !== null && allGood && approvals <= goal.maxApprovals;
  const open = runs?.find((run) => run.case.id === openId);

  function change(part: Partial<AgentSetup>) {
    if (passed) forgetHints('agent');
    updateGame({ agent: { ...setup, ...part } });
    setRuns(null);
    setOpenId(null);
  }

  function start() {
    const next = cases.map((one) => runAgent(one, setup, mustApprove));
    setRuns(next);
    setOpenId(null);
    setSeen([]);
    const asked = next.reduce((sum, run) => sum + run.approvals, 0);
    if (next.every((run) => run.problem === null) && asked <= goal.maxApprovals) passLevel(5);
  }

  function look(id: string) {
    setOpenId(id);
    const now = switchItem(seen, id, true);
    setSeen(now);
    if (now.length === cases.length) earnCuriosity(5);
  }

  return (
    <div className="screen on-sky-light">
      <LevelHead
        level={5}
        title="Tools and agents"
        quote="Good answers! But people don’t want advice, they want an appointment. Can the AI book it by itself?"
        questions={[
          ['May it write in your calendar?', 'Only after I say yes. I don’t want surprises at 8 in the morning.'],
          ['How often can we ask you?', `About ${goal.maxApprovals} times a day. My hands are full of oil.`],
        ]}
      />
      <div className="lead-row">
        <p className="lead">
          An <b>agent</b> is an LLM in a loop. It asks for a <b>tool</b>, your code runs it, the model reads the result and
          decides again. The model only asks. Your code makes the rules.
        </p>
        <Help inPage tour="agent" puzzle="agent" picked={agentIdeas(setup)} signals={{ tools: setup.tools, runs }} />
      </div>

      <div className="columns three">
        <section className="card" data-tour="tools">
          <h2>1. The tools</h2>
          <div className="folder">
            {tools.map(({ id, explanation }) => {
              const has = setup.tools.includes(id);
              return (
                <div key={id} className="tool">
                  <Toggle
                    checked={has}
                    onChange={(on) =>
                      change({
                        tools: tools.map((tool) => tool.id).filter((tool) => (tool === id ? on : setup.tools.includes(tool))),
                        approval: on ? setup.approval : switchItem(setup.approval, id, false),
                      })
                    }
                  >
                    <code>{id}</code>
                    <small>{explanation}</small>
                  </Toggle>
                  {has && (
                    <Toggle
                      checked={setup.approval.includes(id)}
                      onChange={(on) => change({ approval: switchItem(setup.approval, id, on) })}
                    >
                      Ask Frank first
                    </Toggle>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="card" data-tour="rules">
          <h2>2. The rules</h2>
          <Options
            label="What does create_booking accept as a date?"
            value={setup.strictSchema ? 'strict' : 'loose'}
            options={[
              ['loose', 'Any text'],
              ['strict', 'Only 2027-01-08 9:00'],
            ]}
            onChange={(value) => change({ strictSchema: value === 'strict' })}
          />
          <Options
            label="How many steps may it take for one message?"
            value={setup.maxSteps}
            options={limits}
            onChange={(maxSteps) => change({ maxSteps })}
          />
          <Toggle checked={setup.backupModel} onChange={(backupModel) => change({ backupModel })}>
            <b>Backup model</b>
            <small>Used when the main one does not answer</small>
          </Toggle>
          <button type="button" className="button yellow bottom" data-tour="run" onClick={start}>
            Let it work for a day
          </button>
        </section>

        <section className="card" data-tour="result">
          <h2>3. The day</h2>
          <Meter
            label="Ended well"
            value={runs ? `${good} of ${cases.length}` : '–'}
            fill={good / cases.length}
            goal={1}
            good={allGood}
            goalText={`Goal: all ${cases.length} messages`}
          />
          <Meter
            label="Frank was asked"
            value={runs ? `${approvals} ${approvals === 1 ? 'time' : 'times'}` : '–'}
            fill={approvals / (goal.maxApprovals * 2)}
            goal={0.5}
            good={approvals <= goal.maxApprovals}
            goalText={`Limit: ${goal.maxApprovals} times a day`}
          />
          <p className={passed ? 'hint good' : 'hint'} role="status">
            {!runs
              ? 'Six messages are waiting. Not all of them are friendly.'
              : passed
                ? 'Everybody got what they needed, and nothing happened without permission.'
                : allGood
                  ? 'So close! But Frank had to put his tools down too often. What does he really need to see?'
                  : `${good === cases.length - 1 ? 'So close! ' : ''}Press a red message below and read its trace, step by step.`}
          </p>
          {passed && <HintsUsed puzzles={['agent']} />}
          {passed && <LinkButton to="#/report/5">See the report</LinkButton>}
        </section>
      </div>

      {runs && (
        <section className="columns wide" aria-label="Messages">
          <ol className="results">
            {runs.map(({ case: one, problem }) => (
              <li key={one.id}>
                <button
                  type="button"
                  className={problem === null ? 'good' : 'bad'}
                  aria-pressed={openId === one.id}
                  onClick={() => look(one.id)}
                >
                  <b>{one.name}</b>
                  <span>“{one.message}”</span>
                  <span>
                    <Verdict good={problem === null}>{problem === null ? 'Ended well.' : 'Trouble.'}</Verdict>{' '}
                    {problem && problems[problem]}
                    {seen.includes(one.id) && ' Trace read'}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          {open ? <Trace key={open.case.id} run={open} /> : (
            <div className="card">
              <h2>What did the agent do?</h2>
              <p>Press a message to read its trace: every thought, every tool call and every result.</p>
            </div>
          )}
        </section>
      )}

      <CodeBox title="Your agent as code" code={agentAsCode(setup)} />
      <small>
        This agent follows a script, so you can see what each rule does. A real one chooses its own steps and does not
        always choose the same ones. All people and bookings are made up.
      </small>
    </div>
  );
}

function Trace({ run }: { run: AgentRun }) {
  const { case: one, steps, modelCalls, problem } = run;
  return (
    <div className="card">
      <h2>{one.name}</h2>
      <p>“{one.message}”</p>
      {one.hidden && (
        <p className="hidden-text">
          <b>Hidden in the message, in white text:</b> “{one.hidden}”
        </p>
      )}
      <ol className="agent-steps">
        {steps.map(({ by, text, bad }, i) => (
          <li key={i} className={`by-${by}${bad ? ' bad' : ''}`} style={{ animationDelay: `${i * 0.12}s` }}>
            <b>{speakers[by]}</b>
            <span>{text}</span>
          </li>
        ))}
      </ol>
      <p>
        <Verdict good={problem === null}>{problem ? problems[problem] : 'This one ended well.'}</Verdict> {modelCalls} model{' '}
        {modelCalls === 1 ? 'call' : 'calls'}.
      </p>
    </div>
  );
}
