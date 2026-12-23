import { useGame, type PlayableLevel } from '../../game/store';
import { isPassed, nextLevel } from '../../game/progress';
import type { Route } from '../route';
import { LinkButton } from '../parts';

function Locked({ title, text, to, action }: { title: string; text: string; to: Route; action: string }) {
  return (
    <div className="screen on-blue locked">
      <h1>{title}</h1>
      <p>{text}</p>
      <div className="row">
        <LinkButton to={to} tone="yellow">{action}</LinkButton>
        <LinkButton to="#/city" tone="light">Your city</LinkButton>
      </div>
    </div>
  );
}

export function ClosedLevel({ level }: { level: PlayableLevel }) {
  const game = useGame();
  const next = nextLevel(game) ?? 1;
  return isPassed(game, next) ? (
    <Locked
      title={`Level ${level} is still closed`}
      text={`You passed level ${next}. Add the link to your real mission in its report.`}
      to={`#/report/${next}`}
      action={`Go to the level ${next} report`}
    />
  ) : (
    <Locked
      title={`Level ${level} is still closed`}
      text={`Pass level ${next}, then add the link to your real mission in its report.`}
      to={`#/level/${next}`}
      action={`Go to level ${next}`}
    />
  );
}

export const NoReport = ({ level }: { level: PlayableLevel }) => (
  <Locked title="No report yet" text={`Pass level ${level} first.`} to={`#/level/${level}`} action={`Go to level ${level}`} />
);

export const NothingToTrace = () => (
  <Locked
    title="Nothing to trace yet"
    text="Run the simulation in level 2 first. Then you can follow any truck, step by step."
    to="#/level/2"
    action="Go to level 2"
  />
);
