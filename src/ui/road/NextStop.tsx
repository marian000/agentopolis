import { doorOf, enter, nextStop } from '../../game/road';
import { clientsOf, newJobs } from '../../game/practice';
import { useGame } from '../../game/store';
import { practice, type JobId } from '../../levels/practice';
import { road, type EpisodeId, type Stop } from '../../levels/road';

/** The one big button. It names the deed and takes the firm along. */
export function StopButton({ stop, tone = 'yellow', onLeave }: { stop: Stop; tone?: 'yellow' | 'light'; onLeave?: () => void }) {
  const to = useGame((game) => doorOf(game, stop));
  return <a className={`button ${tone}`} href={to} onClick={() => { onLeave?.(); enter(stop); }}>{stop.action}</a>;
}

/** The same end for every stop: what it taught, what comes next and why. After practice the road only waits, so the reason stays in the city. */
export function NextStop({ after, tone, onLeave }: { after?: EpisodeId | JobId; tone?: 'yellow' | 'light'; onLeave?: () => void }) {
  const game = useGame();
  const next = nextStop(game);
  const job = practice.find(({ id }) => id === after);
  const learned = (job ?? road.find(({ id }) => id === after))?.learned;
  const waiting = newJobs(game);
  const opened = clientsOf(waiting.filter((job) => job.after === after));
  return (
    <section className="next-stop" aria-label="Your road">
      {learned && <p><b>What you take with you:</b> {learned}</p>}
      {opened.length > 0 && <p><b>New in Practice:</b> {opened.join(', ')}.</p>}
      <div>
        {next ? (
          <>
            <p><b>Next: {next.title}</b> {!job && <span>{next.why}</span>}</p>
            <StopButton stop={next} tone={tone} onLeave={onLeave} />
          </>
        ) : (
          <>
            <p><b>You have reached the end of the road.</b> <span>{waiting.length ? 'For now. The other clients in the city still have work for you.' : 'For now. You have worked for everybody in the city.'}</span></p>
            <a className="button yellow" href="#/city" onClick={onLeave}>Back to your city</a>
          </>
        )}
      </div>
    </section>
  );
}
