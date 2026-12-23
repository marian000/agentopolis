import { creditsAfter, moneyFor, snowMoney, total } from '../../game/week';
import { playSnow, restartWeek, useGame } from '../../game/store';
import { weekRow } from '../../levels/frank-stories';
import { DAYS, money, simplified, snowWeek } from '../../levels/frank-week';
import frank from '../art/frank.svg';
import { FrankHead, Money } from '../frank/DayFrame';
import { LinkButton } from '../parts';

export function WeekScreen() {
  const { plan, snow, best } = useGame((game) => game.frank);
  const week = creditsAfter(plan, DAYS);
  const after = week + snowMoney(plan);
  const season = snow ? 'snow' : 'week';
  const quote = !snow
    ? 'One car per slot, and I can read the bill. What happens when it snows?'
    : after >= week
      ? 'Snow everywhere, and the phone stayed quiet. How did you do that?'
      : after >= money.start
        ? 'We got through the snow. It was not cheap.'
        : 'That was a long week. Everything came at once.';

  return (
    <div className={snow ? 'day week-screen snowing' : 'day week-screen'}>
      <FrankHead title={snow ? 'The snow week' : 'Your week at Frank’s'} here="week" />
      <div className="week">
        <div className="week-top">
          <img src={frank} alt="Frank" />
          <p>“{quote}”</p>
          <div className="week-total" role="status">
            <span>{snow ? 'After the snow' : 'After the first week'}</span>
            <strong>{(snow ? after : week).toLocaleString('en-US').replace('-', '−')}</strong>
            <span>{snow ? `You had ${week} before it.` : `You started with ${money.start}.`}</span>
          </div>
        </div>

        <section className="card yellow week-next">
          <div>
            <h2>{snow ? 'Do you have a better idea?' : 'Next week: snow'}</h2>
            <p>
              {snow
                ? 'The plan that earns most in a quiet week is not the plan that survives the snow. Can you find both?'
                : `Everybody wants winter tires. Twice as many people cancel, about ${snowWeek.lostReplies} answers get lost, and Frank adds 20 new services. Your three decisions stay as they are. Will they hold?`}
            </p>
          </div>
          {snow ? (
            <button
              type="button"
              className="button dark"
              onClick={() => {
                restartWeek();
                window.location.hash = '#/frank/1';
              }}
            >
              Play the week again
            </button>
          ) : (
            <button type="button" className="button dark" onClick={playSnow}>
              Let it snow
            </button>
          )}
        </section>

        <ol className="week-days">
          {DAYS.map((day) => {
            const { decided, happened, think } = weekRow(plan, day, season);
            const lines = moneyFor(plan, day, season);
            return (
              <li key={day}>
                <b className="number">{day}</b>
                <div>
                  <h2>You decided</h2>
                  <p>{decided}.</p>
                </div>
                <div>
                  <h2>The city answered</h2>
                  <p>{happened}</p>
                </div>
                <div>
                  <h2>Think about it</h2>
                  <p>{think}</p>
                  <a href={`#/frank/${day}`}>Change day {day}</a>
                </div>
                <div className="week-money">
                  <h2>
                    Credits <span>{total(lines) > 0 ? '+' : total(lines) < 0 ? '−' : ''}{Math.abs(total(lines))}</span>
                  </h2>
                  <Money lines={lines} />
                </div>
              </li>
            );
          })}
        </ol>

        <div className="week-bottom">
          <section className="card">
            <h2>Your records</h2>
            <dl className="records">
              <div>
                <dt>Best first week</dt>
                <dd>{best.week ?? week}</dd>
              </div>
              <div>
                <dt>Best after the snow</dt>
                <dd>{best.snow ?? '–'}</dd>
              </div>
            </dl>
            <div className="row">
              <LinkButton to="#/codex">Open the Codex</LinkButton>
            </div>
          </section>
          <section className="card">
            <h2>What we simplified</h2>
            <ul className="plain-list">
              {simplified.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
