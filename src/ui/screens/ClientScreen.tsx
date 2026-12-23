import { useState } from 'react';
import { CLIENT_QUESTIONS, nextLevel } from '../../game/progress';
import { updateGame, useGame } from '../../game/store';
import { level2 } from '../../levels/level-2';
import frank from '../art/frank.svg';
import garage from '../art/garage.svg';
import { LanguageSwitch, LinkButton } from '../parts';

const { requests, goal } = level2;
const questions = [
  {
    id: 'messages',
    question: 'What messages do you get?',
    answer: `“About ${requests.easy + requests.hard} a day. ${requests.easy} are simple, like opening hours and prices. ${requests.hard} are hard, with strange noises and shaking.”`,
  },
  {
    id: 'goal',
    question: 'When are you happy?',
    answer: `“When at least ${goal.minAccuracy * 100} out of 100 people get a correct answer.”`,
  },
  {
    id: 'budget',
    question: 'How much can you spend?',
    answer: `“${goal.maxCost} credits at most. I can’t afford more.”`,
  },
];

export function ClientScreen() {
  const facts = useGame((game) => game.facts);
  const next = useGame(nextLevel);
  const [open, setOpen] = useState<string | null>(null);

  function ask(id: string) {
    setOpen(open === id ? null : id);
    if (!facts.includes(id)) updateGame({ facts: [...facts, id] });
  }

  return (
    <div className="screen on-yellow client">
      <img src={garage} alt="A garage with two cars in front" />
      <section className="card">
        <div className="client-intro">
          <img src={frank} alt="" />
          <div>
            <h1>Frank needs your help</h1>
            <p>Car repair garage, your first client</p>
          </div>
        </div>
        <p className="quote">
          “People message me all day and I have no time left to fix cars. Build me an AI that answers them. And what is
          an AI, anyway?”
        </p>
        <h2 className="small">Ask before you build</h2>
        <div className="questions">
          {questions.map(({ id, question, answer }) => (
            <div key={id}>
              <button
                type="button"
                className={facts.includes(id) ? 'asked' : ''}
                aria-expanded={open === id}
                onClick={() => ask(id)}
              >
                {question}
              </button>
              {open === id && <p>{answer}</p>}
            </div>
          ))}
        </div>
        <div className="row">
          {next && <LinkButton to={`#/level/${next}`}>Start level {next}</LinkButton>}
          <span>
            Facts found: <b>{facts.length} of {CLIENT_QUESTIONS}</b>
          </span>
          <a href="#/city">Your city</a>
          <LanguageSwitch />
        </div>
      </section>
    </div>
  );
}
