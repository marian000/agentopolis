import { idleText, keyOf, messageTexts, ruleInfo, ruleTitles, saysText, topicNames } from '../../levels/brightwater';
import type { Rule } from '../../sim/brightwater';
import { Panel, Picks } from '../northline/parts';
import { Known, noteOf, Ruth, type Desk } from './parts';

const groups: readonly (readonly [string, readonly (keyof Rule)[]])[] = [
  ['Which papers may it find?', ['meaning', 'clause']],
  ['When does a paper apply?', ['home', 'date', 'signed', 'gone', 'hand']],
  ['And when it is not sure?', ['empty', 'answers']],
];
const valueOf = (key: string) => (key === 'on' ? true : key === 'off' ? false : key);

/** What the program checks before it believes a paper. Everything here can be taken back. */
export function RulePage({ desk, open }: { desk: Desk; open: (id: string) => void }) {
  const { client, work: { plan }, seen, act } = desk;
  const { rule } = plan;
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <Ruth desk={desk} page="rule" />
        <Panel title="The twelve messages, with this rule" className="nl-list">
          {rule.empty === 'register' && !seen.register && <p className="nl-soft">This takes the register for right. Nobody has compared it yet.</p>}
          <ul tabIndex={-1} className="nl-whole">
            {seen.messages.map((one) => (
              <li key={one.id}>
                <button type="button" onClick={() => open(one.id)}>
                  <b lang="en">{messageTexts[one.id]![0]}</b>
                  <span>{topicNames[one.topic]}</span>
                  <small><span>{saysText(one.answer)}</span>{one.answer.paper && <strong lang="en">{one.answer.paper}</strong>}</small>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
        <Known desk={desk} />
      </div>
      <Panel title="What makes a paper apply?" big>
        <p>The program finds papers and quotes them word for word. Here you decide what else it checks. You can change your mind, and the hours come back, except for the link to the register.</p>
        {groups.map(([title, parts]) => (
          <section key={title} className="nl-column nl-line" aria-label={title}>
            <h3 className="nl-mid">{title}</h3>
            {parts.map((part) => (
              <div key={part} className="nl-column">
                <h3>{ruleTitles[part]}</h3>
                <Picks
                  label={ruleTitles[part]}
                  options={Object.entries(ruleInfo[part] as Readonly<Record<string, readonly [string, string]>>)
                    // What the other supplier built stays.
                    .filter(([key]) => !(part === 'meaning' && key === 'off' && client.opening === 'no'))
                    .map(([id, [name, note]]) => ({ id, name, note: noteOf(desk, { ...plan, rule: { ...rule, [part]: valueOf(id) } }, note) }))}
                  is={(id) => id === keyOf(rule, part)}
                  pick={(id) => id !== keyOf(rule, part) && act({ do: 'plan', plan: { ...plan, rule: { ...rule, [part]: valueOf(id) } } })}
                />
                {idleText(rule, part) && <p className="nl-soft">{idleText(rule, part)}</p>}
              </div>
            ))}
          </section>
        ))}
      </Panel>
    </div>
  );
}
