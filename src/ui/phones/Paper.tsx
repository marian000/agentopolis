import { useState } from 'react';
import { pickedGuests, replayed, rowsOf, type PaperId, type Pick3 } from '../../game/phones';
import { againColumn, againRows, calls, changeName, clock, guestKind, guestMail, guestStory, noraOrder, paperInfo, paperText, pickName, priceFile } from '../../levels/phones';
import { HALF_HOUR, type Afternoon, type Phones } from '../../sim/phones';

/** The part of a price file that matters, as it is printed. */
const File = ({ lines, day }: { lines: readonly string[]; day: string }) => (
  <div className="phones-file"><small>{day}</small>{lines.map((line) => <code key={line} lang="en">{line}</code>)}</div>
);

/** One opened paper. It shows only what is known at this moment. */
export function Paper({ paper, phones, today, now }: { paper: PaperId; phones: Phones; today: Afternoon; now: number }) {
  const { facts } = phones;
  const isCached = (today.done.cache ?? Infinity) * HALF_HOUR <= now;
  const text = paperText(facts, paper, isCached);
  return (
    <>
      <h2>{paperInfo[paper].title}</h2>
      {(paper === 'hotel' || paper === 'frank' || paper === 'nora') && (
        <p className="phones-says">“{paper === 'hotel' ? calls.hotel : paper === 'frank' ? 'An oil filter for $12? I pay more than that myself!' : 'The supplier refused my order. The prices do not match, it says.'}”</p>
      )}
      {paper === 'hotel' && (
        <table className="phones-table">
          <thead><tr><th scope="col">Emails</th><th scope="col">came</th><th scope="col">written</th><th scope="col">sent</th><th scope="col">gave up</th></tr></thead>
          <tbody>
            {rowsOf(today.guests, now).slice(-4).map(({ from, to, came, written, sent, left }) => (
              <tr key={from}><th scope="row">{clock(from)} to {clock(to)}</th><td>{came}</td><td>{written}</td><td>{sent}</td><td>{left}</td></tr>
            ))}
          </tbody>
        </table>
      )}
      {paper === 'guest' && <OneGuest phones={phones} today={today} now={now} />}
      {paper === 'frank' && <><File day="Yesterday" lines={priceFile.yesterday} /><File day="Today" lines={priceFile.today} /></>}
      {paper === 'nora' && <ul className="phones-order">{noraOrder.map(([pieces, code, what]) => <li key={code}><span lang="en">{pieces} × {code}</span> <span>{what}</span></li>)}</ul>}
      {paper === 'letter' && <><p>From today our price file has a new order. From next Friday we also add the tax:</p><File day="Next Friday" lines={priceFile.next} /></>}
      {text.map((line) => <p key={line}>{line}</p>)}
    </>
  );
}

const CHANGES = ['cache', 'easy'] as const;

function OneGuest({ phones, today, now }: { phones: Phones; today: Afternoon; now: number }) {
  const [wanted, setWanted] = useState<Pick3>('waits');
  const [changes, setChanges] = useState<readonly (typeof CHANGES)[number][]>([]);
  const pool = pickedGuests(today.guests, now);
  const picked = pool[wanted] ? wanted : (['waits', 'sent', 'left'] as const).find((one) => pool[one]);
  const guest = picked && pool[picked];
  if (!guest) return <p>Nobody has written yet.</p>;
  const moments = guestStory(guest, now);
  const isOver = guest.sent !== undefined;
  const { real, then } = replayed(phones.facts, phones, changes, guest.number, now);
  const [is, would] = [againColumn(real, now), againColumn(then, now)];
  return (
    <>
      <div className="chips">
        {(['waits', 'sent', 'left'] as const).filter((one) => pool[one]).map((one) => <button key={one} type="button" aria-pressed={one === picked} onClick={() => setWanted(one)}>{pickName[one]}</button>)}
      </div>
      <p className="phones-says">“{guestMail(guest)}”</p>
      <p>{guestKind(guest)}</p>
      <ol className="phones-way">
        {moments.map(({ time, what }, i) => <li key={what} className={i < moments.length - 1 ? undefined : isOver ? 'sent' : 'waits-now'}><b>{time}</b> <span>{what}</span></li>)}
      </ol>
      <section className="phones-again" aria-label="Try it on paper">
        <h2>What if this had been running since 12:35?</h2>
        <div className="chips">
          {CHANGES.map((change) => (
            <button key={change} type="button" aria-pressed={changes.includes(change)} onClick={() => setChanges(changes.includes(change) ? changes.filter((one) => one !== change) : [...changes, change])}>{changeName[change]}</button>
          ))}
        </div>
        {changes.length > 0 && (
          <table className="phones-table">
            <thead><tr><th scope="col">Until {clock(now)}</th><th scope="col">As it is</th><th scope="col">Then</th></tr></thead>
            <tbody>
              {againRows.map((name, i) => <tr key={name} className={is[i] === would[i] ? undefined : 'changed'}><th scope="row">{name}</th><td>{is[i]}</td><td>{would[i]}</td></tr>)}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
