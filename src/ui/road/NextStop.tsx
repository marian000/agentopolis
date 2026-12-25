import { doorOf, enter, nextStop } from '../../game/road';
import { useGame } from '../../game/store';
import { road, type EpisodeId, type Stop } from '../../levels/road';

/** The one big button. It names the deed and takes the firm along. */
export function StopButton({ stop, tone = 'yellow', onLeave }: { stop: Stop; tone?: 'yellow' | 'light'; onLeave?: () => void }) {
  const to = useGame((game) => doorOf(game, stop));
  return <a className={`button ${tone}`} href={to} onClick={() => { onLeave?.(); enter(stop); }}>{stop.action}</a>;
}

/** The same end for every stop: what it taught, what comes next and why. */
export function NextStop({ after, tone, onLeave }: { after?: EpisodeId; tone?: 'yellow' | 'light'; onLeave?: () => void }) {
  const next = useGame(nextStop);
  const learned = road.find(({ id }) => id === after)?.learned;
  return (
    <section className="next-stop" aria-label="Your road">
      {learned && <p><b>What you take with you:</b> {learned}</p>}
      <div>
        {next ? (
          <>
            <p><b>Next: {next.title}</b> <span>{next.why}</span></p>
            <StopButton stop={next} tone={tone} onLeave={onLeave} />
          </>
        ) : (
          <>
            <p><b>You have reached the end of the road.</b> <span>For now. The other clients in the city still have work for you.</span></p>
            <a className="button yellow" href="#/city" onClick={onLeave}>Back to your city</a>
          </>
        )}
      </div>
    </section>
  );
}
