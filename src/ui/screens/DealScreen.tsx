import { useState } from 'react';
import { directorOf, isDealOver, lastReply } from '../../game/live';
import { acceptCounter, ask, meetAgain, propose, useGame, walkAway } from '../../game/store';
import { dealPlaces, dealQuestion, dealSimplified, dealStory, directors, inHundred, kinds, offerText, overStory, questions, refusals, walkedStory } from '../../levels/deal';
import type { Story } from '../../levels/frank-stories';
import { dealScene } from '../../map/live';
import {
  canOffer, COUNT_HOURS, DEMO_HOURS, dealHoursLeft, dealMoney, expectedRight, firstOffer, hoursUntil, kindHours, KINDS, OTHER_CLIENT, QUESTIONS, QUESTIONS_ASKED, reply, ROUNDS, taken, type Offer,
} from '../../sim/deal';
import { JobMap } from '../contracts/JobMap';
import { Portrait } from '../contracts/Portrait';
import { Money, PlayFrame, Playing, useScene } from '../frank/DayFrame';
import { signed } from '../format';
import { Choice, LiveHead, Simplified } from '../live/LiveHead';
import { LinkButton, Options, switchItem } from '../parts';
import { NextStop } from '../road/NextStop';

const sentence = (text: string) => `${text[0]!.toUpperCase()}${text.slice(1)}.`;

export function DealScreen() {
  const deal = useGame((game) => game.deal);
  const { run, asked, offers, agreed, walked, best } = deal;
  const director = directorOf(run);
  const info = directors[director];
  const answer = lastReply(deal);
  const counter = answer && !answer.yes ? answer.counter : null;
  const { scene, play, skip, clear } = useScene();
  const [phase, setPhase] = useState<'meeting' | 'playing' | 'result'>(agreed ? 'result' : 'meeting');
  const [draft, setDraft] = useState<Offer>(offers.at(-1) ?? firstOffer);
  const [place, setPlace] = useState<string | null>(null);
  const [heard, setHeard] = useState<'question' | 'offer'>(offers.length ? 'offer' : 'question');
  const isLost = !agreed && !walked && isDealOver(deal) && !counter;
  const questionsLeft = QUESTIONS_ASKED - asked.length;
  const isEnd = walked || isLost || phase === 'result';

  function deliver(offer: Offer) {
    setPlace(null);
    setPhase('playing');
    play(dealScene(offer), () => setPhase('result'));
  }

  function put() {
    setPlace(null);
    setHeard('offer');
    propose(draft);
    if (reply(director, draft).yes) deliver(draft);
  }

  function again(same: boolean) {
    clear();
    setDraft(firstOffer);
    setPlace(null);
    setHeard('question');
    setPhase('meeting');
    meetAgain(same);
  }

  function story(): Story {
    const places = dealPlaces[director];
    if (place !== null) {
      const { name, about } = place === 'shop' ? places.shop : place === 'office' ? places.office! : places.buildings[Number(place)]!;
      return { tone: 'plain', title: name, text: about };
    }
    if (phase === 'playing') return { tone: 'good', title: `${info.name} says yes`, text: info.yes };
    if (agreed && phase === 'result') return dealStory(agreed);
    if (walked) return walkedStory;
    if (isLost) return overStory;
    if (heard === 'offer' && answer && !answer.yes) return { tone: 'costly', title: `${info.name} says no`, text: refusals[answer.reason] };
    const last = asked.at(-1);
    if (last) return { tone: 'plain', title: questions[last], text: info.answers[last] };
    return { tone: 'plain', title: `${info.name}, ${info.role.toLowerCase()}`, text: info.hint };
  }

  return (
    <PlayFrame
      head={
        <LiveHead title="Sky Travel: what do you promise?" here="#/deal">
          <span>
            Best here <b>{best[director] === null ? 'none' : signed(best[director])}</b>
          </span>
        </LiveHead>
      }
      face={<Portrait name={info.name} look={info.portrait} />}
      quote={info.quote}
      story={story()}
      phase={isEnd ? 'result' : phase}
      trayLabel={phase === 'playing' ? 'It is running' : isEnd ? 'How it went' : 'The meeting'}
      forecast={
        <>
          <h2>In 100 requests</h2>
          <p>70 flight changes, 20 refunds, 10 lost bags. Whatever you do not take goes to their phone team.</p>
          <h2>On the table</h2>
          <p>{sentence(agreed ? offerText(agreed) : offers.length ? offerText(offers.at(-1)!) : 'nothing yet')}</p>
        </>
      }
      map={<JobMap contract={dealPlaces[director]} picked={[]} chosen={place} onName={(name) => setPlace(name === place ? null : name)} scene={scene} />}
    >
      {phase === 'playing' ? (
        <Playing title="It is running" text="One truck stands for ten requests, and a cross is more than one wrong answer in it. What you left out goes to the phone team." onSkip={skip} />
      ) : isEnd ? (
        <div className="day-result">
          <div>
            <h2>{agreed ? 'What the promise was worth' : 'No deal'}</h2>
            <p>
              {agreed
                ? 'The other director asks for the same thing, for another reason. Would the same offer work there?'
                : walked ? `You use your week for somebody else: +${OTHER_CLIENT} credits.` : 'What did they need, behind what they asked for?'}
            </p>
            <p>
              <b>New word: scope.</b> What is in your project, and what is not. {dealQuestion}
            </p>
            <Simplified text={dealSimplified} />
          </div>
          {agreed && <Money lines={dealMoney(agreed)} />}
          <div className="ending">
            <NextStop after="deal" />
            <div className="row">
              <button type="button" className="button light-blue" onClick={() => again(false)}>
                Meet the other director
              </button>
              <button type="button" className="button light-blue" onClick={() => again(true)}>
                The same meeting again
              </button>
              <LinkButton to="#/city">Your city</LinkButton>
            </div>
          </div>
        </div>
      ) : (
        <>
          <Builder offer={draft} onChange={setDraft} />
          <div className="tray-side">
            <div className="tray-title">
              <h2 id="questions">{questionsLeft ? 'Ask first' : 'What you heard'}</h2>
              <span>
                Questions left: <b>{questionsLeft}</b>
              </span>
            </div>
            {questionsLeft > 0 ? (
              <div className="chips" role="group" aria-labelledby="questions">
                {QUESTIONS.map((question) => (
                  <button key={question} type="button" aria-pressed={asked.includes(question)} onClick={() => { setPlace(null); setHeard('question'); ask(question); }}>
                    {questions[question]}
                  </button>
                ))}
              </div>
            ) : (
              <ul className="heard">
                {asked.map((question) => (
                  <li key={question}>
                    <b>{questions[question]}</b> {info.answers[question]}
                  </li>
                ))}
              </ul>
            )}
            {counter && (
              <p className="counter">
                <b>{info.name} asks for this instead:</b> {offerText(counter)}. Your forecast: {expectedRight(counter)} of {taken(counter)} right, that is {inHundred(counter)} of 100.
              </p>
            )}
            <div className="row">
              {offers.length < ROUNDS && (
                <button type="button" className="button yellow" disabled={!canOffer(draft)} onClick={put}>
                  Offer this ({offers.length + 1} of {ROUNDS})
                </button>
              )}
              {counter && (
                <button type="button" className="button light-blue" onClick={() => { acceptCounter(); deliver(counter); }}>
                  Take theirs
                </button>
              )}
              <button type="button" className="button light-blue" onClick={walkAway}>
                Say no
              </button>
            </div>
          </div>
        </>
      )}
    </PlayFrame>
  );
}

function Builder({ offer, onChange }: { offer: Offer; onChange: (offer: Offer) => void }) {
  const left = dealHoursLeft(offer);
  const change = (part: Partial<Offer>) => onChange({ ...offer, ...part });
  const all = taken(offer);
  return (
    <div className="tray-main">
      <div className="tray-title">
        <h2>Your offer</h2>
        <span>
          Hours left: <b>{left < 0 ? `−${-left}` : left}</b> of {hoursUntil[offer.when]}
        </span>
      </div>
      <div className="plan-cards three" role="group" aria-label="What you take over">
        {KINDS.map((kind) => (
          <Choice key={kind} {...kinds[kind]} side={`${kindHours[kind]} h`} on={offer.kinds.includes(kind)} onClick={() => change({ kinds: KINDS.filter((one) => switchItem(offer.kinds, kind, !offer.kinds.includes(kind)).includes(one)) })} />
        ))}
      </div>
      <div className="offer-row">
        <Options label="You promise" value={offer.promise} options={[[98, '98 of 100'], [95, '95 of 100'], [null, 'No number']]} onChange={(promise) => change({ promise })} />
        <Options label="Ready" value={offer.when} options={[['friday', 'On Friday'], ['later', 'In two weeks']]} onChange={(when) => change({ when })} />
      </div>
      <div className="plan-cards few" role="group" aria-label="What else you offer">
        <Choice name="Show a refund on Friday" note="With a real old case" side={`${DEMO_HOURS} h`} on={offer.demo} onClick={() => change({ demo: !offer.demo })} />
        <Choice name="Agree what is right" note="Together, on 100 old requests" side={`${COUNT_HOURS} h`} on={offer.count} onClick={() => change({ count: !offer.count })} />
      </div>
      <p>
        {all === 0 ? 'You take nothing over yet.' : <>Your forecast: <b>{expectedRight(offer)} of {all}</b> right, that is <b>{inHundred(offer)}</b> of 100. {100 - all} of 100 stay with their team.</>}
        {left < 0 && <b> That does not fit into the hours.</b>}
      </p>
    </div>
  );
}
