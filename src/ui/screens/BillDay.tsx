import { useState } from 'react';
import { billOf, hoursLeft } from '../../game/week';
import { planDay, useGame, watchRehearsal } from '../../game/store';
import { dayStory, questionStory, type Story } from '../../levels/frank-stories';
import { dayInfo, goal, questionInfo, TESTS_PER_DAY, toolInfo } from '../../levels/frank-week';
import { billScene, parkedTrucks, questionScene } from '../../map/district';
import type { QuestionId, ToolId } from '../../sim/bill';
import { DayFrame, DayResult, Hours, PlanCard, Playing, useDay, useScene } from '../frank/DayFrame';
import { DistrictMap } from '../frank/DistrictMap';
import type { Name } from '../frank/Stage';
import { switchItem } from '../parts';

const about: Readonly<Record<string, Story>> = {
  cache: { tone: 'plain', title: 'The cache', text: 'Keeps every answer it has seen. The same question again gets the same answer, without a model.' },
  router: { tone: 'plain', title: 'The router', text: 'Sends price questions to the small model, with today’s price list. The rest goes to the large one.' },
  'small-model': { tone: 'plain', title: 'The small model', text: '1 credit for an answer. Fine for reading a price from a list.' },
  'large-model': { tone: 'plain', title: 'The large model', text: '10 credits for an answer. Good at questions nobody asked before.' },
  garage: { tone: 'plain', title: 'The garage', text: 'Frank pays up to 300 credits a day for answers. What you save is yours.' },
};

const toolIds = Object.keys(toolInfo) as ToolId[];
const questionIds = Object.keys(questionInfo) as QuestionId[];

export function BillDay() {
  const { plan, seen, tests } = useGame((game) => game.frank);
  const { phase, start, finish, again } = useDay(3);
  const { scene, play, skip, clear } = useScene();
  const [question, setQuestion] = useState<QuestionId | null>(null);
  const [answered, setAnswered] = useState(false);
  const [name, setName] = useState<string | null>(null);

  const { tools } = plan;
  const left = hoursLeft(plan, 3);
  const testsLeft = TESTS_PER_DAY - tests[3];
  const bill = billOf(plan, 'week');
  const keyFor = (id: QuestionId) => `${id}:${[...tools].sort().join(',')}`;

  const names: readonly Name[] = [
    ...(tools.includes('cache') ? [{ id: 'cache', text: 'Cache', at: [3.05, 1.6, 44] } as const] : []),
    ...(tools.includes('router') ? [{ id: 'router', text: 'Router', at: [4.95, 1.65, 70] } as const] : []),
    { id: 'small-model', text: 'Small model', at: [6.65, 1.65, 56] },
    { id: 'large-model', text: 'Large model', at: [8.75, 1.45, 140] },
    { id: 'garage', text: 'Garage', at: [6.9, 4.85, 50] },
  ];

  function pick(tool: ToolId) {
    planDay(3, { tools: switchItem(tools, tool, !tools.includes(tool)) });
    setQuestion(null);
    setName(null);
    clear();
  }

  function follow(id: QuestionId) {
    watchRehearsal(3, keyFor(id));
    setName(null);
    setQuestion(id);
    setAnswered(false);
    play(questionScene(tools, id), () => setAnswered(true));
  }

  function runDay() {
    setQuestion(null);
    setName(null);
    start();
    play(billScene(tools), finish);
  }

  const over = phase === 'result';
  const story: Story = name
    ? about[name]!
    : over
      ? dayStory(plan, 3)
      : phase === 'playing'
        ? { tone: 'plain', title: 'The radio ad is on', text: '100 people ask today. One truck stands for five of them.' }
        : question
          ? answered
            ? questionStory(tools, question)
            : { tone: 'plain', title: `“${questionInfo[question].name}”`, text: `${questionInfo[question].note}. Where does it go, and what does it cost?` }
          : tools.length
            ? { tone: 'plain', title: 'New on the map', text: 'Follow a question to see where it goes now.' }
            : { tone: 'costly', title: 'Follow one yellow truck', text: 'Everything drives to the large model, also the easy questions.' };

  return (
    <DayFrame
      day={3}
      phase={phase}
      story={story}
      forecast={
        <>
          <h2>{over ? 'Today’s bill' : 'Yesterday’s bill'}</h2>
          <p className={(over ? bill.cost : 1000) > goal.maxCost ? 'bill over' : 'bill'}>{(over ? bill.cost : 1000).toLocaleString('en-US')}</p>
          <p>
            Limit {goal.maxCost}. Right answers: <b>{over ? bill.right : 99} of 100</b>, you need {goal.minRight}.
          </p>
        </>
      }
      map={
        <DistrictMap
          label="Frank’s district: the small model, the large model and two free places on the road for tools"
          city="models"
          tools={tools}
          names={names}
          chosen={name}
          onName={(id) => setName(id === name ? null : id)}
          parked={phase === 'plan' ? parkedTrucks(tools) : undefined}
          scene={scene}
        />
      }
    >
      {phase === 'plan' && (
        <>
          <div className="tray-main">
            <div className="tray-title">
              <h2>Toolbox</h2>
              <Hours left={left} all={dayInfo[3].hours} />
            </div>
            <div className="plan-cards tools">
              {toolIds.map((id) => {
                const on = tools.includes(id);
                return <PlanCard key={id} {...toolInfo[id]} on={on} disabled={!on && toolInfo[id].hours > left} onClick={() => pick(id)} />;
              })}
            </div>
            <p>
              Every day 100 questions: 80 ask for one of the same four prices, 20 are hard. One price changes at noon, and 10 people ask for it later. Next week Frank adds 20 winter services.
            </p>
          </div>
          <div className="tray-side">
            <div className="tray-title">
              <h2>Follow a question</h2>
              <span>
                Tests left: <b>{testsLeft}</b>
              </span>
            </div>
            <div className="rehearse">
              {questionIds.map((id) => {
                const old = seen.includes(keyFor(id));
                return (
                  <button key={id} type="button" aria-pressed={question === id} disabled={!old && testsLeft < 1} onClick={() => follow(id)}>
                    <b>{questionInfo[id].name}</b>
                    <small>{old ? 'Seen, watch again for free' : questionInfo[id].note}</small>
                  </button>
                );
              })}
            </div>
            <button type="button" className="button yellow" onClick={runDay}>
              Run the day
            </button>
          </div>
        </>
      )}
      {phase === 'playing' && <Playing text="Yellow trucks ask for a price. Red trucks carry a hard question." onSkip={skip} />}
      {phase === 'result' && <DayResult day={3} onAgain={() => { clear(); again(); }} />}
    </DayFrame>
  );
}
