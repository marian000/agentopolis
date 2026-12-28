import { useState, type ReactNode } from 'react';
import { changedText, changeInfo, readingText, shopNames, versionText, whyText } from '../../levels/twice';
import { noraLook } from '../../levels/weeks';
import { costs, isSameReading, judge, linesAt, seasonOf, trial, type Goes, type Installed, type Job, type Plan, type SlipLine } from '../../sim/twice';
import type { Shop } from '../../sim/weeks';
import frank from '../art/frank.svg';
import { Portrait } from '../contracts/Portrait';
import { Slip } from './Slip';

export const Owner = ({ shop }: { shop: Shop }) => (shop === 'nora' ? <Portrait name="Nora" look={noraLook} /> : <img className="portrait" src={frank} alt="Frank" />);

type Mark = 'right' | 'wrong' | 'fixed' | 'broken' | 'still';
const markNames: Readonly<Record<Mark, string>> = { right: 'Right', wrong: 'Wrong', fixed: 'Fixed', broken: 'Breaks', still: 'Still wrong' };

function compare(shop: Shop, now: Installed, next: Installed | null, line: SlipLine) {
  const before = judge(shop, now, line);
  const after = next ? judge(shop, next, line) : before;
  const isChanged = !isSameReading(before.got, after.got);
  const mark: Mark = !isChanged ? (before.wrong ? 'wrong' : 'right') : !after.wrong ? 'fixed' : before.wrong ? 'still' : 'broken';
  return { line, before, after, isChanged, mark };
}

/** The slips of one shop, what its reader makes of them, and which version it gets. */
export function Lane({ shop, job, plan, children }: {
  shop: Shop;
  job: Job;
  /** What the player is planning. Null after the last week. */
  plan: Plan | null;
  children?: ReactNode;
}) {
  const [tried, setTried] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const week = Math.min(job.week, seasonOf(job.run).asked.length - 1);
  const rows = linesAt(job.run, shop, week).map((line) => compare(shop, job.has[shop], tried && plan ? trial(job, plan, shop) : null, line));
  const about = seasonOf(job.run).asked[week]!.id;
  const shown = rows.filter(({ line, isChanged, mark }) => all || isChanged || mark !== 'right' || (plan && line.about === about));
  const hidden = rows.length - shown.length;
  const chosen = shown.find(({ line }) => line.id === open);
  const [fixed, broken] = (['fixed', 'broken'] as const).map((mark) => rows.filter((row) => row.mark === mark).length);
  const name = shopNames[shop];
  return (
    <section className="card twice-lane" aria-label={shop === 'nora' ? 'Nora’s slips' : 'Frank’s slips'}>
      <div className="twice-who">
        <Owner shop={shop} />
        <div>
          <h2>{name}</h2>
          <p><b>{versionText(job, shop)}</b> <span>{shop === 'nora' || job.opening!.writes ? 'Writes in the stock' : 'Proposes, Frank says yes'}</span></p>
        </div>
        {plan && <button type="button" className={tried ? 'button pale' : 'button yellow'} data-tour="try" aria-pressed={tried} onClick={() => { setTried(!tried); setOpen(null); }}>{tried ? 'Stop the trial' : shop === 'nora' ? 'Try it on Nora’s slips' : 'Try it on Frank’s slips'}</button>}
      </div>
      <ul className="twice-lines">
        {shown.map(({ line, before, after, isChanged, mark }) => {
          const [from, to] = changedText(before.got, after.got, line);
          return (
            <li key={line.id}>
              <button type="button" className={mark} aria-expanded={open === line.id} onClick={() => setOpen(open === line.id ? null : line.id)}>
                <Slip line={line} />
                {isChanged ? <span><s>{from}</s> → <b>{to}</b></span> : <span>{readingText(before.got, line)}</span>}
                <em>{markNames[mark]}</em>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="twice-said" role="status">
        {chosen ? (
          <p>{changeInfo[chosen.line.about].means[shop]} <b>Right is {readingText(chosen.before.want, chosen.line)}.</b> {whyText(job, chosen.line.about, chosen.after.wrong)}</p>
        ) : tried ? (
          <p>
            <b>{fixed || broken ? `${fixed} fixed, ${broken} broken.` : 'Nothing changes here.'}</b> {fixed || broken ? 'Click a line to see why. Nothing is installed yet.' : 'Nothing is installed yet.'}
          </p>
        ) : null}
        {(hidden > 0 || all) && <button type="button" className="text-button" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Show fewer lines' : hidden === 1 ? '1 more line is right' : `${hidden} more lines are right`}</button>}
      </div>
      {children}
    </section>
  );
}

/** Which version a shop gets, with one reader for both. */
export function Goings({ shop, job, plan, fresh, isNew, onChange }: { shop: Shop; job: Job; plan: Plan; fresh: number; isNew: boolean; onChange: (goes: Goes) => void }) {
  const isBehind = job.at[shop] < job.version;
  const choice = (goes: Goes, text: string) => <button type="button" aria-pressed={plan.to[shop] === goes} onClick={() => onChange(goes)}>{text}</button>;
  return (
    <div className="chips" role="group" aria-label={shop === 'nora' ? 'What Nora gets' : 'What Frank gets'}>
      {choice('keep', `Stay on v${job.at[shop]}`)}
      {(isNew || isBehind) && choice('new', `Install v${job.version + (isNew ? 1 : 0)}`)}
      {isBehind && fresh > 0 && choice('repair', `Only the repair, +${costs.repairOnly * fresh} h`)}
    </div>
  );
}
