import { useEffect, useMemo, useRef, useState } from 'react';
import { answerIdeas } from '../../game/help';
import { isPassed } from '../../game/progress';
import { updateGame, useGame } from '../../game/store';
import { level1 } from '../../levels/level-1';
import { generate, pickToken, scoreNextTokens } from '../../sim/language-model';
import { createRandom } from '../../sim/random';
import { tokenId, tokenize } from '../../sim/tokenizer';
import largeModel from '../art/large-model.svg';
import { Help } from '../help/Help';
import { LinkButton, ScreenHead } from '../parts';
import { newSeed, prefersReducedMotion } from '../browser';

const { model, goal, maxTokens } = level1;
const promptTokens = tokenize(level1.prompt);
const EXAMPLE_TEXT = 'Unbelievable suspension!';
const PICK_MILLISECONDS = 550;
const TRIES = 5;

interface Written {
  readonly token: string;
  readonly temperature: number;
}

function describeTemperature(temperature: number): string {
  if (temperature <= 0) return 'Always takes the top score. Same text, same answer.';
  if (temperature <= 0.8) return 'Mostly takes high scores. Good for facts and prices.';
  if (temperature < goal.hot) return 'Takes more chances. Good for ideas.';
  return 'Odd tokens get a real chance. Funny, but risky for a garage.';
}

export function LlmLevel() {
  const game = useGame();
  const [random] = useState(() => createRandom(newSeed()));
  const [written, setWritten] = useState<readonly Written[]>([]);
  const [temperature, setTemperature] = useState(0.7);
  const [picking, setPicking] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const answer = written.map((w) => w.token);
  const isDone = answer.at(-1) === model.endToken || answer.length >= maxTokens;
  const scores = isDone ? [] : scoreNextTokens(model, [...promptTokens, ...answer], temperature);
  const passed = isPassed(game, 1);

  function write(token: string) {
    const next = [...written, { token, temperature }];
    setWritten(next);
    setPicking(null);
    if (token !== model.endToken && next.length < maxTokens) return;
    const text = next.map((w) => w.token).join('').trim();
    if (next.every((w) => w.temperature <= goal.cold)) updateGame({ coldAnswer: text });
    if (next.every((w) => w.temperature >= goal.hot)) updateGame({ hotAnswer: text });
  }

  function predict() {
    const token = pickToken(scores, random);
    if (prefersReducedMotion()) return write(token);
    setPicking(token);
    timer.current = setTimeout(() => write(token), PICK_MILLISECONDS);
  }

  return (
    <div className="screen on-lilac">
      <ScreenHead title="Inside the LLM" note="Level 1">
        <LinkButton to="#/city" tone="light">Your city</LinkButton>
        {passed && <LinkButton to="#/report/1">See the report</LinkButton>}
      </ScreenHead>
      <div className="lead-row">
        <p className="lead">
          A large language model does one thing: it guesses the next <b>token</b>, a small piece of text. Then it adds that
          token and guesses again.
        </p>
        <Help inPage tour="llm" puzzle="llm" picked={answerIdeas(written.map((one) => one.temperature), goal)} signals={{ written: written.length }} />
      </div>

      <ul className="goals" data-tour="goals" aria-label="Goals">
        <li className={game.coldAnswer ? 'done' : ''}>
          <b>{game.coldAnswer ? 'Done:' : 'Goal 1:'}</b> write a whole answer at temperature {goal.cold}
        </li>
        <li className={game.hotAnswer ? 'done' : ''}>
          <b>{game.hotAnswer ? 'Done:' : 'Goal 2:'}</b> write a whole answer at temperature {goal.hot} or more
        </li>
      </ul>

      <section className="belt" data-tour="text" aria-label="The text so far">
        <div>
          <ol>
            {promptTokens.map((token, i) => (
              <TokenChip key={i} token={token} />
            ))}
            {answer.map((token, i) => (
              <TokenChip key={`w${i}`} token={token} written />
            ))}
          </ol>
          <hr />
          <p>Blue: the prompt. Yellow: tokens the model wrote. The model only sees the numbers.</p>
        </div>
        <img src={largeModel} alt="" />
      </section>

      <div className="columns">
        <section className="card" data-tour="scores">
          <h2>Every next token gets a score</h2>
          {isDone ? (
            <p className="big-note" role="status">
              The answer is finished. It sounds sure of itself, but the model never checked if it is true. That is how{' '}
              <b>hallucinations</b> happen.
            </p>
          ) : (
            <>
              <ul className="scores">
                {scores.map(({ token, probability }) => (
                  <li key={token} className={picking === token ? 'picked' : ''}>
                    <span lang="en">{token.trim()}</span>
                    <div aria-hidden="true">
                      <i style={{ width: `${probability * 100}%` }} />
                    </div>
                    <span>{Math.round(probability * 100)}%</span>
                  </li>
                ))}
              </ul>
              <small className="bottom">The scores say what is likely, not what is true.</small>
            </>
          )}
        </section>

        <section className="card">
          <h2>One token gets picked</h2>
          <div className="stack" data-tour="temperature">
            <label htmlFor="temperature">Temperature: {temperature.toFixed(1)}</label>
            <input
              id="temperature"
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={temperature}
              disabled={picking !== null}
              onChange={(event) => setTemperature(Number(event.target.value))}
            />
            <p>{describeTemperature(temperature)}</p>
          </div>
          <div className="stack bottom" data-tour="predict">
            {!isDone && (
              <button type="button" className="button yellow" disabled={picking !== null} onClick={predict}>
                Predict next token
              </button>
            )}
            <button
              type="button"
              className={isDone ? 'button yellow' : 'button pale'}
              disabled={picking !== null || written.length === 0}
              onClick={() => setWritten([])}
            >
              {isDone ? 'Write another answer' : 'Start over'}
            </button>
          </div>
        </section>

        <TokenCutter />
      </div>

      {passed && <Comparison />}

      <small>
        This is a toy model with a few words. A real LLM scores tens of thousands of tokens or more at every step, using
        patterns learned from huge amounts of text.
      </small>
    </div>
  );
}

function TokenChip({ token, written = false }: { token: string; written?: boolean }) {
  return (
    <li className={written ? 'written' : ''}>
      <span lang="en">{token}</span>
      <small>{tokenId(token)}</small>
    </li>
  );
}

function TokenCutter() {
  const [text, setText] = useState(EXAMPLE_TEXT);
  const tokens = tokenize(text);
  return (
    <section className="card">
      <h2>Cut your own text</h2>
      <label htmlFor="own-text">Type anything</label>
      <input
        id="own-text"
        type="text"
        maxLength={60}
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          if (event.target.value.trim()) updateGame({ cutOwnText: true });
        }}
      />
      <div className="cut">
        {tokens.map((token, i) => (
          <span key={i} lang="en">{token}</span>
        ))}
      </div>
      <p>
        <b>
          {tokens.length} {tokens.length === 1 ? 'token' : 'tokens'}.
        </b>{' '}
        You pay for every token you send and every token you get back.
      </p>
    </section>
  );
}

/** The point of the level: the same prompt, several times, cold and hot. */
function Comparison() {
  const [seed, setSeed] = useState(newSeed);
  const tries = useMemo(
    () =>
      [goal.cold, goal.hot].map((temperature) => ({
        temperature,
        answers: Array.from({ length: TRIES }, (_, i) =>
          generate(model, promptTokens, { temperature, seed: seed + i, maxTokens }).join('').trim(),
        ),
      })),
    [seed],
  );
  return (
    <section className="card">
      <h2>Same prompt, {TRIES} tries each</h2>
      <p lang="en">“{level1.prompt} …”</p>
      <div className="columns">
        {tries.map(({ temperature, answers }) => (
          <div key={temperature} className="tries">
            <b>Temperature {temperature}</b>
            <ol>
              {answers.map((text, i) => (
                <li key={i} lang="en">{text}</li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <div className="row">
        <button type="button" className="button pale" onClick={() => setSeed(newSeed())}>
          Try again
        </button>
        <LinkButton to="#/report/1">See the report</LinkButton>
      </div>
    </section>
  );
}
