import { another, comparedOf } from '../../game/brightwater';
import { hoursText } from '../../levels/northline';
import { joanEnds, karenSays, lessonsOf, lostIn, messageTexts, payerNames, saysText, shownText, verdictNames } from '../../levels/brightwater';
import type { Verdict } from '../../sim/brightwater';
import { Panel } from '../northline/parts';
import { tenth, type Desk } from './parts';
import { Decided } from './Tell';

const verdicts: readonly Verdict[] = ['right', 'luck', 'wrong', 'left'];

/** Four weeks later. */
export function EndPage({ desk }: { desk: Desk }) {
  const { save, client, work, seen: { end } } = desk;
  const guess = comparedOf(client, work);
  if (!end || !guess) return null;
  const lost = lostIn(end);
  const most = Math.max(1, ...lost.map(({ hours }) => hours));
  return (
    <div className="nl-page nl-end">
      <section className="nl-result" aria-label="The result">
        <p className="nl-huge">{hoursText(end.net)}</p>
        <p>{end.net < 0 ? 'of staff time a week, so Brightwater worked less before you came' : 'of staff time really saved in a week'}</p>
        {end.support > 0 && <p>And {tenth(end.support)} h a week at Northline, counted apart.</p>}
        <p><b>Karen</b> <span>{karenSays(end.net)}</span></p>
        <p><b>Joan</b> <span>{joanEnds(end, work)}</span></p>
      </section>
      <div className="nl-stack">
        <Panel title="450 messages in a week" big>
          <ul className="nl-week">{verdicts.map((one) => <li key={one}><b>{Math.round(end.week.verdicts[one])}</b> <span>{verdictNames[one]}</span></li>)}</ul>
        </Panel>
        {lost.length > 0 && (
          <Panel title="Where hours were lost again">
            <ul className="nl-paid">{lost.map(({ id, name, hours }) => <li key={id}><span>{name}</span><i aria-hidden="true" style={{ width: `${(100 * hours) / most}%` }} /><b>{tenth(hours)} h</b></li>)}</ul>
          </Panel>
        )}
        <Panel title="What happened" big>
          <p>{shownText(end.shown)}</p>
          {lessonsOf(end, work, client).map((text) => <p key={text}>{text}</p>)}
        </Panel>
        <Panel title="Three messages that you had not seen">
          <ul className="nl-cards">
            {end.later.map(({ id, answer, truth, verdict }) => (
              <li key={id} className="nl-card">
                <h3 lang="en">{messageTexts[id]![0]}</h3>
                <p>{messageTexts[id]![1]}</p>
                <p>The program: <b>{saysText(answer)}</b></p>
                <p>Joan: <b>{truth.payer ? payerNames[truth.payer] : 'No paper decides it'}</b>{truth.paper && <span lang="en"> ({truth.paper})</span>}</p>
                <strong className={verdict === 'right' ? 'nl-good' : verdict === 'left' ? '' : 'nl-bad'}>{verdictNames[verdict]}</strong>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="What you decided, and what you expected">
          <Decided desk={desk} />
          <p>{guess.value < 0 ? <>You expected a loss and were {guess.sure}% sure.</> : guess.value ? <>You expected {guess.value} h and were {guess.sure}% sure.</> : <>You expected about nothing and were {guess.sure}% sure.</>} <strong className={guess.close ? 'nl-good' : 'nl-bad'}>{guess.close ? 'About right' : 'Far off'}</strong></p>
          <p className="nl-soft">Hours that you did not use: {end.hours}</p>
        </Panel>
        <Panel title="A question from an interview">
          <p className="nl-quote">“Show me an answer that your system refused to give, and tell me why that is good.”</p>
          <p className="nl-soft">Say it aloud, with one message from these four weeks.</p>
        </Panel>
        <Panel title="The next client">
          <p>Paula runs a print shop and wants an AI that writes quotes. Nobody there can say how a quote gets made, and you have one hour.</p>
          <a className="nl-go" href="#/redwood">Go to Redwood Print</a>
        </Panel>
        <section className="nl-panel" aria-label="What next">
          <div className="nl-row">
            <button type="button" className="nl-go" onClick={() => another(false)}>Another Brightwater</button>
            <button type="button" className="nl-button" onClick={() => another(true)}>Do this one again</button>
            <a className="nl-button" href="#/pilot">The pilot</a>
          </div>
          {save.pilot.length > 0 && <p className="nl-soft">Another one starts from an example, not from your own work at Northline.</p>}
          <p className="nl-soft">In another one, the folder looks the same and other things are true. All firms, people, papers and numbers are invented. Who pays for what is a rule of this game, not housing law.</p>
        </section>
      </div>
    </div>
  );
}
