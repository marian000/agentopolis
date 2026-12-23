import { useState } from 'react';
import { contextIdeas } from '../../game/help';
import { contextAsCode } from '../../game/setup-as-code';
import { earnCuriosity, forgetHints, passLevel, updateGame, useGame } from '../../game/store';
import { level3 } from '../../levels/level-3';
import { playConversation, totalTokens, type ContextBlock, type FilledWindow, type Treatment } from '../../sim/context';
import { Help, HintsUsed } from '../help/Help';
import { CodeBox, LevelHead, LinkButton, Options, Verdict } from '../parts';

const { blocks, questions, sizes, leanTokens } = level3;
const treatmentsFor = ({ tokens, summaryTokens }: ContextBlock): readonly (readonly [Treatment, string])[] => [
  ['keep', `Keep: ${tokens}`],
  ['summarize', `Summarize: ${summaryTokens}`],
  ['drop', 'Drop'],
];

export function ContextLevel() {
  const chosen = useGame((game) => game.context);
  const [asked, setAsked] = useState(0);
  const [viewed, setViewed] = useState(0);
  const turns = playConversation(blocks, chosen, questions, sizes);
  const isOver = asked === questions.length;
  const passed = isOver && turns.every((turn) => turn.correct);
  const total = totalTokens(turns);

  function treat(id: string, treatment: Treatment) {
    if (passed) forgetHints('context');
    updateGame({ context: { ...chosen, [id]: treatment } });
    setAsked(0);
    setViewed(0);
  }

  function askNext() {
    setViewed(asked);
    setAsked(asked + 1);
    if (asked + 1 < questions.length || !turns.every((turn) => turn.correct)) return;
    passLevel(3);
    if (total <= leanTokens) earnCuriosity(3);
  }

  return (
    <div className="screen on-orange">
      <LevelHead
        level={3}
        title="The context window"
        quote="Emily has been writing to us for two weeks. Today the AI asked which car she has. She told it in her first message!"
        questions={[
          ['What does Emily want today?', 'Three things. An oil change, an answer about some shaking, and winter tires for two cars.'],
          ['Why not send everything?', 'It doesn’t fit. And I pay for every token, again, with every question.'],
        ]}
      />
      <div className="lead-row">
        <p className="lead">
          The <b>context window</b> is everything the model can see at once, counted in tokens. If something is not in
          there, the model doesn’t know it. Get three right answers in a row.
        </p>
        <Help inPage tour="context" puzzle="context" picked={contextIdeas(chosen)} signals={{ chosen, asked }} />
      </div>

      <div className="columns three">
        <WindowView filled={turns[viewed]!} question={viewed + 1} />
        <section className="card" data-tour="blocks">
          <h2>What goes in?</h2>
          <p>The numbers are tokens.</p>
          {blocks.map((block) => (
            <Options
              key={block.id}
              label={
                <>
                  <b>{block.label}.</b> {block.text}
                </>
              }
              value={chosen[block.id] ?? 'keep'}
              options={treatmentsFor(block)}
              onChange={(treatment) => treat(block.id, treatment)}
            />
          ))}
        </section>

        <section className="card" data-tour="talk">
          <h2>The conversation</h2>
          <ol className="turns" aria-live="polite">
            {turns.slice(0, asked).map((turn, i) => (
              <li key={i}>
                <button type="button" aria-pressed={viewed === i} onClick={() => setViewed(i)}>
                  <span>Emily: “{questions[i]!.text}”</span>
                  <b>AI: “{turn.reply}”</b>
                  <span>
                    <Verdict good={turn.correct}>{turn.correct ? 'Right.' : 'Wrong.'}</Verdict> {turn.why}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          {!isOver ? (
            <button type="button" className="button yellow" onClick={askNext}>
              {asked === 0 ? 'Ask the first question' : 'Ask the next question'}
            </button>
          ) : passed ? (
            <>
              <p className="hint good" role="status">
                Three right answers for {total} tokens in total.{' '}
                {total <= leanTokens
                  ? 'Nothing useless in the window. That is as lean as it gets!'
                  : `There is still something in there you don’t need. Can you do it with ${leanTokens}?`}
              </p>
              <HintsUsed puzzles={['context']} />
              <LinkButton to="#/report/3">See the report</LinkButton>
            </>
          ) : (
            <p className="hint" role="status">
              Not yet. Press an answer to see its window, then change what goes in.
            </p>
          )}
        </section>
      </div>
      <CodeBox title="Your window as code" code={contextAsCode(chosen)} />
      <small>
        Here the oldest messages fall out when the window is full. Many real APIs return an error instead, so your code has
        to trim first. Real windows are also far bigger than {sizes.window} tokens. The numbers are made up for the game.
      </small>
    </div>
  );
}

function WindowView({ filled: { parts, fallen, used }, question }: { filled: FilledWindow; question: number }) {
  const rows = [
    { id: 'system', label: 'System prompt', tokens: sizes.systemPrompt },
    ...parts,
    { id: 'question', label: `Question ${question}`, tokens: sizes.question },
    { id: 'reply', label: 'Room for the reply', tokens: sizes.replyRoom },
  ];
  const free = sizes.window - used;
  return (
    <section className="window" data-tour="window" aria-label={`The window at question ${question}`}>
      <div className="row">
        <b>
          Question {question}: {used} of {sizes.window} tokens used
        </b>
      </div>
      <ol>
        {rows.map(({ id, label, tokens }) => (
          <li key={id} className={`part-${id.replace(/-\d$/, '')}`} style={{ flexGrow: tokens }}>
            <span title={label}>{label}</span>
            <b>{tokens}</b>
          </li>
        ))}
        {free > 0 && (
          <li className="part-free" style={{ flexGrow: free }}>
            <span>Free</span>
            <b>{free}</b>
          </li>
        )}
      </ol>
      <p className={fallen.length > 0 ? 'fallen' : ''}>
        {fallen.length > 0 ? (
          <>
            <b>Fell out:</b> {/* One by one: a label can hold a comma of its own. */}
            {fallen.map((part, at) => <span key={part.id}>{at > 0 && ', '}<span>{part.label}</span></span>)}
          </>
        ) : (
          'Everything you chose fits.'
        )}
      </p>
    </section>
  );
}
