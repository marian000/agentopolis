import { useState } from 'react';
import { libraryIdeas } from '../../game/help';
import { libraryAsCode } from '../../game/setup-as-code';
import { earnCuriosity, forgetHints, passLevel, updateGame, useGame } from '../../game/store';
import { level4 } from '../../levels/level-4';
import {
  askLibrary,
  averageTokens,
  embed,
  type ChunkSize,
  type LibraryAnswer,
  type LibrarySetup,
} from '../../sim/retrieval';
import { Help, HintsUsed } from '../help/Help';
import { CodeBox, LevelHead, LinkButton, Meter, Options, switchItem, Toggle, Verdict } from '../parts';

const { documents, questions, goal, maxPieces, meanings } = level4;
const cuts: readonly (readonly [ChunkSize, string])[] = [
  ['document', 'Not at all'],
  ['section', 'By section'],
  ['sentence', 'By sentence'],
];
const pieceCounts = Array.from({ length: maxPieces }, (_, i) => [i + 1, String(i + 1)] as const);

const explain = ({ problem, correct, source }: LibraryAnswer): string => {
  switch (problem) {
    case 'outdated':
      return `It read “${source}”. That price is no longer true.`;
    case 'made-up':
      return 'The answer was not in the pieces it got, so the model made one up.';
    case 'not-found':
      return 'The answer exists, but not in the pieces the model got.';
    case null:
      return correct && source ? `Source: ${source}.` : 'No document has this. Saying so is the right answer.';
  }
};

export function LibraryLevel() {
  const setup = useGame((game) => game.library);
  const [answers, setAnswers] = useState<readonly LibraryAnswer[] | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [seen, setSeen] = useState<readonly string[]>([]);

  const correct = answers?.filter((answer) => answer.correct).length ?? 0;
  const tokens = answers ? averageTokens(answers) : 0;
  const allRight = correct === goal.correct;
  const passed = answers !== null && allRight && tokens <= goal.averageTokens;
  const open = answers?.find((answer) => answer.question.id === openId);

  function change(part: Partial<LibrarySetup>) {
    if (passed) forgetHints('library');
    updateGame({ library: { ...setup, ...part } });
    setAnswers(null);
    setOpenId(null);
  }

  function ask() {
    const next = askLibrary(level4, setup);
    setAnswers(next);
    setOpenId(null);
    setSeen([]);
    if (next.every((answer) => answer.correct) && averageTokens(next) <= goal.averageTokens) passLevel(4);
  }

  function look(id: string) {
    setOpenId(id);
    const now = switchItem(seen, id, true);
    setSeen(now);
    if (now.length === questions.length) earnCuriosity(4);
  }

  return (
    <div className="screen on-sand">
      <LevelHead
        level={4}
        title="The RAG library"
        quote="It told someone an oil change is $45. Where did it get that? Here is my folder with everything. It’s a bit messy."
        questions={[
          ['Is everything in the folder still true?', 'Mostly. I changed the prices this year. I never throw the old papers away.'],
          ['What if the answer isn’t in there?', 'Then it should say so and ask me. Better no answer than a wrong price.'],
        ]}
      />
      <div className="lead-row">
        <p className="lead">
          <b>RAG</b> means: look it up before you answer. Your code finds the pieces closest to the question, and the model
          reads only those. Set up the library, then test it with {questions.length} real questions.
        </p>
        <Help inPage tour="library" puzzle="library" picked={libraryIdeas(setup)} signals={{ documents: setup.documents, answers }} />
      </div>

      <div className="columns three">
        <section className="card" data-tour="folder">
          <h2>1. The folder</h2>
          <p>What may the AI read?</p>
          <div className="folder">
            {documents.map(({ id, name, year, sections }) => (
              <Toggle
                key={id}
                checked={setup.documents.includes(id)}
                onChange={(on) =>
                  change({ documents: documents.map((d) => d.id).filter((d) => (d === id ? on : setup.documents.includes(d))) })
                }
              >
                <b>{name}</b>
                <small>
                  Saved in {year}. {sections.map((section) => section.heading).join(', ')}
                </small>
              </Toggle>
            ))}
          </div>
        </section>

        <section className="card" data-tour="search">
          <h2>2. The search</h2>
          <Options label="How do you cut the documents?" value={setup.chunkSize} options={cuts} onChange={(chunkSize) => change({ chunkSize })} />
          <CutExample size={setup.chunkSize} />
          <Options label="How many pieces does the model get?" value={setup.pieces} options={pieceCounts} onChange={(pieces) => change({ pieces })} />
          <Toggle checked={setup.mayNotKnow} onChange={(mayNotKnow) => change({ mayNotKnow })}>
            <b>May say “I don’t know”</b>
            <small>One line in the system prompt</small>
          </Toggle>
          <button type="button" className="button yellow bottom" data-tour="run" disabled={setup.documents.length === 0} onClick={ask}>
            Ask the {questions.length} questions
          </button>
        </section>

        <section className="card" data-tour="result">
          <h2>3. The test</h2>
          <Meter
            label="Right answers"
            value={answers ? `${correct} of ${goal.correct}` : '–'}
            fill={correct / goal.correct}
            goal={1}
            good={allRight}
            goalText={`Goal: all ${goal.correct}`}
          />
          <Meter
            label="Tokens per question"
            value={answers ? tokens.toFixed(0) : '–'}
            fill={tokens / (goal.averageTokens * 2)}
            goal={0.5}
            good={tokens <= goal.averageTokens}
            goalText={`Limit: ${goal.averageTokens} tokens of documents, on average`}
          />
          <p className={passed ? 'hint good' : 'hint'} role="status">
            {!answers
              ? 'Choose what goes in, then ask.'
              : passed
                ? 'Every answer is right, and you know where each one came from.'
                : allRight
                  ? 'So close! The answers are right, but the model reads too much for each question, and Frank pays for it.'
                  : `${correct === goal.correct - 1 ? 'So close! ' : ''}Press a red question below to see what the model got to read.`}
          </p>
          {passed && <HintsUsed puzzles={['library']} />}
          {passed && <LinkButton to="#/report/4">See the report</LinkButton>}
        </section>
      </div>

      {answers && (
        <section className="columns wide" aria-label="Answers">
          <ol className="results">
            {answers.map((answer) => (
              <li key={answer.question.id}>
                <button
                  type="button"
                  className={answer.correct ? 'good' : 'bad'}
                  aria-pressed={openId === answer.question.id}
                  onClick={() => look(answer.question.id)}
                >
                  <span>{answer.question.text}</span>
                  <b>“{answer.reply}”</b>
                  <span>
                    <Verdict good={answer.correct}>{answer.correct ? 'Right.' : 'Wrong.'}</Verdict>
                    {seen.includes(answer.question.id) && ' Checked'}
                  </span>
                </button>
              </li>
            ))}
          </ol>
          {open ? <Search answer={open} /> : (
            <div className="card">
              <h2>What did the model read?</h2>
              <p>Press a question. You will see how the search compared it with your pieces.</p>
            </div>
          )}
        </section>
      )}

      <CodeBox title="Your library as code" code={libraryAsCode(setup)} />
      <small>
        This is a toy embedding with {Object.keys(meanings).length} numbers that have names. Real ones have hundreds of
        numbers or more, and nobody names them. The documents are made up.
      </small>
    </div>
  );
}

function CutExample({ size }: { size: ChunkSize }) {
  const pieces: Readonly<Record<ChunkSize, readonly string[]>> = {
    document: ['Oil change. New oil and a new filter. It costs $80. Winter tires. We change four tires…'],
    section: ['Oil change. New oil and a new filter. It costs $80.', 'Winter tires. We change four tires…'],
    sentence: ['New oil and a new filter.', 'It costs $80.', 'We change four tires…'],
  };
  return (
    <div className="pieces" aria-label="Example of the pieces">
      {pieces[size].map((piece) => (
        <span key={piece}>{piece}</span>
      ))}
    </div>
  );
}

const names = Object.keys(meanings);
function Numbers({ text }: { text: string }) {
  return (
    <span className="numbers">
      {embed(text, meanings).map((value, i) => (
        <span key={names[i]} className={value > 0 ? 'on' : ''}>
          {names[i]} {value}
        </span>
      ))}
    </span>
  );
}

function Search({ answer }: { answer: LibraryAnswer }) {
  const { question, found, tokens } = answer;
  return (
    <div className="card" aria-live="polite">
      <h2>“{question.text}”</h2>
      <p>{explain(answer)}</p>
      <div>
        <h3>The question as numbers</h3>
        <Numbers text={question.text} />
      </div>
      <h3>
        {found.length === 0
          ? 'No piece was close enough'
          : `The model read ${found.length} ${found.length === 1 ? 'piece' : 'pieces'}, ${tokens} tokens`}
      </h3>
      <ol className="found">
        {found.map(({ chunk, score }) => (
          <li key={chunk.id}>
            <div>
              <b>{chunk.source}</b>
              <b>{Math.round(score * 100)}% alike</b>
            </div>
            <div className="meter-bar" aria-hidden="true">
              <div className="plain" style={{ width: `${score * 100}%` }} />
            </div>
            <p>{chunk.text}</p>
            <Numbers text={chunk.text} />
          </li>
        ))}
      </ol>
    </div>
  );
}
