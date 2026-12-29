import { give } from '../../game/district';
import { jobText, programText, timeText, whenText } from '../../levels/district';

import { deskOf, ODD, ODD_STEPS, SAM_STEPS, type City } from '../../sim/district';

const isCount = (kind: string) => ['check', 'search', 'sample'].includes(kind);

/** What you do now, what comes after it, and what other hands do. */
export function Desk({ city }: { city: City }) {
  const jobs = deskOf(city);
  const hasSam = city.assets.includes('sam');
  let before = 0;
  const rows = jobs.map((job) => {
    before += job.left;
    // One request takes one step. Sam may help, so this is only said when you are alone.
    return { ...job, tight: !hasSam && job.due !== undefined && city.t + before > job.due };
  });
  return (
    <section className="card dst-desk" aria-label="Your desk" data-tour="desk">
      <div className="dst-desk-head">
        <h2 className="small">Your desk</h2>
        <span>One job at a time, from the top.</span>
      </div>
      {rows.length > 0 ? (
        <ol>
          {rows.map((job, i) => (
            <li key={job.id} className={i === 0 ? 'now' : undefined}>
              <p>
                <b>{jobText(city, job)}</b>
                <span>{isCount(job.kind) ? `${job.left} to open, ${timeText(job.left)}` : `${timeText(job.left)} of work left`}</span>
                {job.due !== undefined && <span className={job.tight ? 'bad' : undefined}>{job.tight ? `The first is due ${whenText(city.t, job.due)}. There is not enough time for all` : `The first is due ${whenText(city.t, job.due)}`}</span>}
              </p>
              {jobs.length > 1 && (i > 0 || city.first === job.id) && (
                <button type="button" className="button pale" aria-pressed={city.first === job.id} onClick={() => give({ do: 'first', job: city.first === job.id ? null : job.id })}>
                  {city.first === job.id ? 'Usual order' : 'Do this first'}
                </button>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <p>{city.now.odd < ODD * ODD_STEPS ? 'Nothing waits. You do ordinary work for $10 an hour.' : 'Nothing waits, and there is no more ordinary work this week.'}</p>
      )}
      {city.agents.map(({ what, program, shop, left }) => (
        <p key={`${what} ${program}`} className="dst-agents">
          <b>Your agents</b> <span>{what === 'build' ? jobText(city, { id: '', kind: 'build', left, ...(shop ? { shop } : {}) }) : `Repair: ${programText(city, city.programs.find(({ id }) => id === program)!)}`}</span> <span>{timeText(left)} left</span>
        </p>
      ))}
      {hasSam && <p className="dst-agents"><b>Sam</b> <span>Has opened {city.now.samToday} of {SAM_STEPS} today, from the same pile.</span></p>}
      <label className="dst-trials">
        <input type="checkbox" checked={city.trials} onChange={(event) => give({ do: 'trials', trials: event.currentTarget.checked })} />
        <span>Try a repaired version on old examples before a shop gets it</span>
      </label>
    </section>
  );
}
