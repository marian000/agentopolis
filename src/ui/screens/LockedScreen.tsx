import { useGame, type PlayableLevel } from '../../game/store';
import { nextDay } from '../../game/progress';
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

export function ClosedDay() {
  const next = nextDay(useGame()) ?? 1;
  return <Locked title="Not yet" text={`Day ${next} at Frank’s comes first.`} to={`#/frank/${next}`} action={`Go to day ${next}`} />;
}

export const NoReport = ({ level }: { level: PlayableLevel }) => (
  <Locked title="No report yet" text="Finish the lesson first." to={`#/level/${level}`} action="Open the lesson" />
);

export const NothingToTrace = () => (
  <Locked
    title="Nothing to trace yet"
    text="Run the simulation in the lesson about the model router first. Then you can follow any truck, step by step."
    to="#/level/2"
    action="Open the lesson"
  />
);
