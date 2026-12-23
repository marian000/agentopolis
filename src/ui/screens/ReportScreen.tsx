import { isFinished, starsFor } from '../../game/progress';
import { LEVELS, updateGame, useGame, type PlayableLevel } from '../../game/store';
import { codex } from '../../levels/codex';
import { level2 } from '../../levels/level-2';
import { reports } from '../../levels/reports';
import type { BuildingKind, CityMap } from '../../sim/city';
import { expectedScore, meetsGoal } from '../../sim/simulation';
import { credits, percent } from '../format';
import { LinkButton, Star } from '../parts';

/** Set when the game is built for publishing. */
const repoUrl: string | undefined = import.meta.env.VITE_REPO_URL;

export function ReportScreen({ level }: { level: PlayableLevel }) {
  const game = useGame();
  const report = reports[level];
  const stars = starsFor(game, level);
  const terms = codex.filter((term) => term.level === level).map((term) => term.term);
  const link = game.missions[level];
  const next = LEVELS.find((one) => one > level);

  return (
    <div className="screen on-green">
      <header className="report-head">
        <ul className="stars">
          {stars.map(({ label, earned }) => (
            <li key={label}>
              <Star earned={earned} />
              <span>
                {label}
                <span className="visually-hidden">{earned ? ': earned' : ': not yet'}</span>
              </span>
            </li>
          ))}
        </ul>
        <div>
          <h1>{report.title}</h1>
          <p>{report.result ?? (level === 1 ? <AnswersLine /> : <ScoreLine />)}</p>
        </div>
      </header>

      {level === 2 && <Comparison />}

      <div className="columns">
        <section className="card mint">
          <h2 className="small">What you learned</h2>
          {report.learned.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <p>New in your Codex: {terms.join(', ')}.</p>
        </section>
        <section className="card mint">
          <h2 className="small">What we simplified</h2>
          {report.simplified.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </section>
        <section className="card yellow">
          <h2 className="small">Real mission</h2>
          <p>{report.mission}</p>
          <p>
            <small>
              Full brief, in Romanian:{' '}
              {repoUrl ? (
                <a href={`${repoUrl}/blob/main/${report.missionFile}`}>{report.missionFile}</a>
              ) : (
                <code>{report.missionFile}</code>
              )}
            </small>
          </p>
          {!game.visiting && (
            <>
              <label htmlFor="mission-link">Link to your project</label>
              <input
                id="mission-link"
                type="url"
                placeholder="https://github.com/…"
                value={link}
                onChange={(event) => updateGame({ missions: { ...game.missions, [level]: event.target.value } })}
              />
            </>
          )}
          {!isFinished(game, level) ? (
            <p>
              {link.trim()
                ? 'That is not a full link yet. It should look like https://github.com/you/project.'
                : next
                  ? `Level ${next} opens when you add your link.`
                  : 'Add your link to finish the last level.'}
            </p>
          ) : (
            <LinkButton to={next ? `#/level/${next}` : '#/city'}>
              {next ? `Open level ${next}` : 'See your finished city'}
            </LinkButton>
          )}
        </section>
      </div>

      <nav className="row">
        <LinkButton to={`#/level/${level}`} tone="light">Play again</LinkButton>
        <LinkButton to="#/city" tone="light">Your city</LinkButton>
        <LinkButton to="#/codex" tone="light">Open the Codex</LinkButton>
      </nav>
    </div>
  );
}

function AnswersLine() {
  const { coldAnswer, hotAnswer } = useGame();
  return (
    <>
      At temperature 0 it wrote “{coldAnswer}” When hot, it wrote “{hotAnswer}”
    </>
  );
}

function route(prefix: BuildingKind[], ...models: BuildingKind[]): CityMap {
  const kinds: BuildingKind[] = ['requests', ...prefix, ...models, 'client'];
  const chain = ['requests', ...prefix];
  return {
    buildings: kinds.map((kind) => ({ id: kind, kind })),
    roads: [
      ...chain.slice(1).map((to, i) => ({ from: chain[i]!, to })),
      ...models.flatMap((model) => [
        { from: chain.at(-1)!, to: model },
        { from: model, to: 'client' },
      ]),
    ],
  };
}

const solutions = [
  { name: 'Small model only', map: route(['system-prompt'], 'small-model') },
  { name: 'Large model only', map: route(['system-prompt'], 'large-model') },
  { name: 'Router with both', map: route(['system-prompt', 'router'], 'small-model', 'large-model') },
].map(({ name, map }) => {
  const score = expectedScore(map, level2.requests);
  const passes = meetsGoal(score, level2.goal);
  const verdict = passes ? 'Passed.' : score.cost > level2.goal.maxCost ? 'Too expensive.' : 'Too many mistakes.';
  return { name, score, passes, verdict };
});

function ScoreLine() {
  const { score } = solutions.find((solution) => solution.passes)!;
  return (
    <>
      {percent(score.accuracy)} correct answers on average, for {credits(score.cost)}. You have{' '}
      {level2.goal.maxCost - score.cost} left.
    </>
  );
}

function Comparison() {
  return (
    <section className="card">
      <h2>Why the router won</h2>
      {solutions.map(({ name, score, passes, verdict }) => (
        <div key={name} className="solution">
          <div>
            <b>{name}</b>
            <span>
              {percent(score.accuracy)} correct, {credits(score.cost)}. {verdict}
            </span>
          </div>
          <div className="meter-bar" aria-hidden="true">
            <div className={passes ? 'won' : 'plain'} style={{ width: percent(score.accuracy) }} />
            <i style={{ left: percent(level2.goal.minAccuracy) }} />
          </div>
        </div>
      ))}
      <small>The black line is the {level2.goal.minAccuracy * 100}% goal. All three use the system prompt.</small>
    </section>
  );
}
