import { dollars, endedText, isTopic, itemNames, kindNames, markName, outcomeNames, owenText, phrasesOf, plainText, ruleName, topicInfo, wordsText } from '../../levels/westbridge';
import { COUNT, KIND_OF, OPEN, OWEN, RULES_FOR, type Topic } from '../../sim/westbridge';
import { Panel, Picks } from '../northline/parts';
import type { Desk } from './parts';

/** Old cases where people once had to say the same thing or the opposite. What can be seen is free, how it ended is not. */
function OldCases({ desk: { seen, act, work }, topic }: { desk: Desk; topic: Topic }) {
  return (
    <ul className="wb-old">
      {seen.cases.filter((one) => one.kind === KIND_OF[topic]).map((one) => (
        <li key={one.id}>
          <p><b>{one.id + 1}. {itemNames[one.item]}</b> <span>{dollars(one.price)}, {markName(topic, one)}</span></p>
          <p><small>We wrote back then</small> <span>{wordsText(topic, one.sent, one.id)}</span></p>
          {one.outcome ? <p className={`wb-${one.outcome}`} role="status"><b>{outcomeNames[one.outcome]}</b> <span>{endedText(topic, one, one.outcome)}</span></p>
            : <button type="button" className="nl-button" disabled={seen.hours < OPEN || work.fresh} aria-label={`How did case ${one.id + 1} end?`} onClick={() => act({ do: 'open', id: one.id })}><span>How did it end?</span><small>{OPEN * 60} min</small></button>}
        </li>
      ))}
    </ul>
  );
}

/** Some words: where else the version says them, how it ended when people did, and when they are right. */
export function WordsPanel({ desk }: { desk: Desk }) {
  const { seen, work, version, one, words, act } = desk;
  const pressed = words && phrasesOf(one, one.answers[version]).find((phrase) => phrase.words === words.words);
  if (!words || !pressed) return (
    <Panel title="Which words is it about?">
      <p>Press a part of the answer. You see where else version {version} says the same, and what old cases there are about it.</p>
    </Panel>
  );
  const same = seen.cases.filter((of) => phrasesOf(of, of.answers[version]).some((phrase) => phrase.words === pressed.words && phrase.side === pressed.side));
  if (!isTopic(pressed.words)) return (
    <Panel title={`“${pressed.text}”`} big>
      <p>Version {version} says this in {same.length} of {COUNT} answers.</p>
      <p>{plainText[pressed.words]}</p>
    </Panel>
  );
  const topic = pressed.words;
  const rule = work.standard[topic];
  const said = seen.owen[topic];
  const other = same.find((of) => wordsText(topic, pressed.side, of.id) !== pressed.text);
  const kinds = [...new Set(same.map(({ kind }) => kind))];
  return (
    <Panel title={`“${pressed.text}”`} big>
      <p>Version {version} says this in {same.length} of {COUNT} answers.</p>
      {other && <p>It has other words for it too: “{wordsText(topic, pressed.side, other.id)}”</p>}
      {kinds.length > 1 && <p>It says it to two kinds of request: {kinds.map((kind, i) => <span key={kind}>{i > 0 && ', '}<b>{kindNames[kind]}</b></span>)}</p>}
      <h3>{topicInfo[topic].asks}</h3>
      <p className="nl-soft"><span>{topicInfo[topic].costs}</span> <span>A wrong promise costs {dollars(seen.harm[topic])}</span></p>
      <Picks label={topicInfo[topic].asks} options={RULES_FOR.map((id) => ({ id, name: ruleName(topic, id) }))} is={(id) => id === rule} pick={(when) => act({ do: 'rule', topic, when: when === rule ? null : when })} />
      <p className="nl-soft">{work.fresh ? 'The new cases are graded, so the standard stays as it is.' : rule ? 'All three versions are graded again at once. Press the rule once more to take it back.' : 'No rule yet. What was sent back then counts as right.'}</p>
      <h3>How it ended when people wrote it</h3>
      <OldCases desk={desk} topic={topic} />
      <h3>Owen, finance</h3>
      {said ? <p className="nl-message" role="status">“{owenText(topic, said)}”</p> : (
        <>
          <p>He decides what nobody at Westbridge has decided yet, and nothing else.</p>
          <button type="button" className="nl-button" disabled={seen.hours < OWEN || work.fresh} onClick={() => act({ do: 'owen', topic })}><span>Ask Owen to decide this</span><small>{OWEN} h</small></button>
        </>
      )}
    </Panel>
  );
}
