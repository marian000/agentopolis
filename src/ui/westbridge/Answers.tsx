import { useState } from 'react';
import { dollars, factsOf, kindNames, messageText, phrasesOf, topicOfKind } from '../../levels/westbridge';
import { COUNT, KINDS, wouldSend } from '../../sim/westbridge';
import { Panel, Picks } from '../northline/parts';
import { Ranking, type Desk } from './parts';
import { WordsPanel } from './Words';

const FILTERS = ['all', 'apart', 'same'] as const;
const filterNames = { all: `All ${COUNT}`, apart: 'They disagree', same: 'They agree' } as const;

/** One answer, two people who read it, and the words that everything hangs on. */
export function AnswersPage({ desk }: { desk: Desk }) {
  const { seen, version, one, show, words, press, go } = desk;
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');
  const sends = (who: 'harriet' | 'vince', of = one) => wouldSend(who, of.answers[version], of);
  const apart = (of: typeof one) => sends('harriet', of) !== sends('vince', of);
  const phrases = phrasesOf(one, one.answers[version]);
  /** What an answer says about the words that were pressed. */
  const about = (of: typeof one) => phrasesOf(of, of.answers[version]).find((phrase) => phrase.words === words?.words)?.side;
  return (
    <div className="nl-page wb-desk">
      <Ranking desk={desk} />
      <div className="nl-stack wb-side">
        <Panel title={`What version ${version} answered`}>
          <Picks label="Which cases" small options={FILTERS.map((id) => ({ id, name: filterNames[id] }))} is={(id) => id === filter} pick={setFilter} />
          <div className="sm-squares wb-squares" role="group" aria-label="The forty old cases">
            {seen.cases.filter((of) => filter === 'all' || apart(of) === (filter === 'apart')).map((of) => {
              const wrong = seen.now[version][of.id] === false;
              const side = about(of);
              const mark = !side ? '' : side === words!.side ? 'wb-lit' : 'wb-other';
              return (
                <button
                  key={of.id} type="button" aria-pressed={of.id === one.id} className={`${wrong ? 'sm-bad' : ''} ${mark}`} onClick={() => show(of.id)}
                  aria-label={`${wrong ? `Case ${of.id + 1}, wrong` : `Case ${of.id + 1}, right`}${mark === 'wb-lit' ? ', says the same' : mark ? ', says the opposite' : ''}`}
                ><span>{of.id + 1}</span></button>
              );
            })}
          </div>
          <p className="nl-soft">Red counts as wrong.</p>
          {words && <p className="nl-soft">A line below a number: this answer says the same as the words you pressed. A dotted line: it says the opposite.</p>}
        </Panel>
        <Panel title="What comes in">
          <ul className="wb-kinds">
            {KINDS.map((kind) => (
              <li key={kind}>
                <button type="button" aria-pressed={one.kind === kind} onClick={() => { press(null); show(seen.cases.find((of) => of.kind === kind && of.answers[version][0]!.topic !== 'slip')!.id); }}>
                  <b>{kindNames[kind]}</b><span>{seen.mix[kind]} of {COUNT}</span>
                  <small>A wrong promise costs {dollars(seen.harm[topicOfKind(kind)])}</small>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
      <div className="nl-stack">
        <Panel title={`${one.id + 1}. ${kindNames[one.kind]}`} big>
          <div className="wb-case">
            <div>
              <h3>The customer</h3>
              <p>{messageText(one)}</p>
              <ul className="sm-papers">{factsOf(one).map((fact) => <li key={fact}>{fact}</li>)}</ul>
            </div>
            <div>
              <h3>Version {version}</h3>
              <div className="wb-phrases" role="group" aria-label="The words of the answer">
                {phrases.map((phrase) => <button key={phrase.words} type="button" aria-pressed={phrase.words === words?.words} onClick={() => press(phrase.words === words?.words ? null : phrase)}>{phrase.text}</button>)}
              </div>
            </div>
          </div>
          <div className="wb-graders">
            {([['harriet', 'Harriet'], ['vince', 'Vince']] as const).map(([who, name]) => <p key={who} className={sends(who) ? '' : 'wb-no'}><b>{name}</b> <span>{sends(who) ? '“I would send this.”' : '“I would not send this.”'}</span></p>)}
          </div>
        </Panel>
        <WordsPanel desk={desk} />
        <Panel title="Written enough?">
          <p>Your rules decide what counts as right. Where you write none, the old replies go on deciding.</p>
          <div className="nl-row"><button type="button" className="nl-go" onClick={() => go('fresh')}>Go to forty new cases</button></div>
        </Panel>
      </div>
    </div>
  );
}
