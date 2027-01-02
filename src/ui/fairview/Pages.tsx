import { useState } from 'react';
import { choose, keep, sayStep, type Draft } from '../../game/fairview';
import { askText, backNames, causeNames, differText, fairviewTerms, frontNames, letterNames, placeNames, scannerText, timeNames, traitNames, tripsText, valueText } from '../../levels/fairview';
import { ASKS, CRATES, crateOf, DAYS, differ, KEEP, SCANNERS, TIMES, TRAITS, type Cause, type Letter, type Place, type Trait, type Want } from '../../sim/fairview';
import { optionsOf, Panel, Picks, Terms } from '../northline/parts';
import { Deeds, Notes, type Desk } from './Papers';

export function StartPage() {
  return (
    <div className="nl-page nl-promise">
      <div className="nl-stack">
        <section className="nl-result" aria-label="What they say">
          <p><b>Lorraine Beck</b>, <span>director</span></p>
          <p className="rw-asks">“The register is done, with 97% confidence on average. The paper archive goes into deep storage on Friday. After that nobody gets a crate back in under a year.”</p>
        </section>
        <section className="nl-panel" aria-label="Words"><Terms terms={fairviewTerms} /></section>
      </div>
      <div className="nl-stack">
        <Panel title="97% sure, on average" big>
          <p>Fairview Title looks up who may cross your land. A program has read 40,000 old deeds and noted for each one whether it gives a neighbor a right of way.</p>
          <p><b>Naomi Clark</b>, <span>title examiner</span></p>
          <p className="nl-quote">“I came across two deeds by chance. I know both lots, and both have a right of way. The register says they have none.”</p>
        </Panel>
        <Panel title="What you do">
          <p><b>Walt Jennings</b>, <span>archivist</span></p>
          <p className="nl-quote">“Describe a deed to me and I will find you one. Until Friday I can go down {ASKS} times. Each crate holds what one scanner did in half a day, {CRATES} crates in all. I have room to keep {KEEP} of them, whole. You tell me which.”</p>
          <button type="button" className="nl-go" onClick={() => choose({ begun: true })}>Look at Naomi’s two deeds</button>
        </Panel>
      </div>
    </div>
  );
}

export function TwoPage({ desk, open }: { desk: Desk; open: number }) {
  const [place, setPlace] = useState<Place | null>(null);
  return (
    <div className="nl-demo nl-stack">
      <Panel title="Two deeds, each in three places" big><Deeds desk={desk} open={open} /></Panel>
      <Panel title="Where did the clause get lost?">
        <Picks label="Where did the clause get lost?" options={optionsOf(placeNames)} is={(id) => id === place} pick={setPlace} />
        <div className="nl-row">
          <button type="button" className="nl-go" disabled={!place} onClick={() => desk.act({ kind: 'place', place: place! })}>Write that down and go on</button>
          <p className="nl-soft">You can change your mind later.</p>
        </div>
      </Panel>
    </div>
  );
}

const choices: Readonly<Record<Trait, readonly (readonly [string, Partial<Want>])[]>> = {
  back: optionsOf(backNames).map(({ id, name }) => [name, { back: id }]), scanner: SCANNERS.map((scanner) => [scannerText(scanner), { scanner }]),
  time: TIMES.map((time) => [timeNames[time], { time }]), front: optionsOf(frontNames).map(({ id, name }) => [name, { front: id }]),
};
/** The next request begins as a copy of the deed on the table. What changes is up to the player. */
function Request({ like, no, trips, act }: { like: Want; no: number; trips: number; act: Desk['act'] }) {
  const [want, setWant] = useState(like);
  const [open, setOpen] = useState<Trait | null>(null);
  return (
    <>
      <p>Compare it with deed {no}. What stays as it is, and what changes?</p>
      <div className="fv-traits">
        {TRAITS.map((trait) => (
          <div key={trait} className={want[trait] === like[trait] ? '' : 'fv-changed'}>
            <span>{traitNames[trait]}</span>
            <b>{valueText(want, trait)}</b>
            <button type="button" className="nl-button" aria-expanded={open === trait} aria-label={`Change: ${traitNames[trait]}`} onClick={() => setOpen(open === trait ? null : trait)}>{open === trait ? 'Close' : 'Change'}</button>
            {open === trait && (
              <div className="nl-row" role="group" aria-label={traitNames[trait]}>
                {choices[trait].map(([name, change]) => <button key={name} type="button" className="nl-button" aria-pressed={change[trait] === want[trait]} onClick={() => { setWant({ ...want, ...change }); setOpen(null); }}>{name}</button>)}
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="nl-quote">{askText(want)}</p>
      <p className="nl-soft">{differText(differ(want, like), no)}</p>
      <div className="nl-row">
        <button type="button" className="nl-go" onClick={() => act({ kind: 'ask', want })}>Send Walt down</button>
        <p className="nl-soft">{tripsText(trips)}</p>
      </div>
    </>
  );
}
export function AskPage({ desk, open }: { desk: Desk; open: number }) {
  const { town, work, now: { deeds, trips }, act } = desk, deed = deeds[open]!, { scanner, time, back, front } = [...town.found, ...work.asked][open]!;
  return (
    <div className="nl-demo nl-stack">
      <Panel title={work.asked.length ? 'The deeds on the table' : 'Which deed do you want to see next?'} big><Deeds desk={desk} open={open} /></Panel>
      <div className="fv-two">
        <Panel title="Ask Walt for another">
          {trips ? <Request key={`${open} ${deeds.length}`} like={{ scanner, time, back, front }} no={deed.no} trips={trips} act={act} /> : <p>Walt has been down {ASKS} times. There is no time for another.</p>}
        </Panel>
        <Panel title="Your notes">
          <Notes deeds={deeds} />
          <button type="button" className={trips ? 'nl-button' : 'nl-go'} disabled={!work.asked.length} onClick={() => choose({ at: 'say' })}>Say what happened</button>
          {!work.asked.length && <p className="nl-soft">Two deeds from one scanner fit more than one story.</p>}
        </Panel>
      </div>
    </div>
  );
}

/** 24 crates: what was compared stands on them, and nothing else. */
function Crates({ desk: { now: { deeds } }, kept }: { desk: Desk; kept: readonly number[] }) {
  return (
    <div className="fv-crates">
      <span>{traitNames.scanner}</span>
      {SCANNERS.map((scanner) => <b key={scanner}>{scanner + 1}</b>)}
      {TIMES.flatMap((time) => [<span key={time}>{timeNames[time]}</span>, ...SCANNERS.map((scanner) => {
        const crate = crateOf({ scanner, time }), is = kept.includes(crate);
        const here = deeds.filter((deed) => crateOf(deed) === crate && deed.back !== null && deed.back !== 'nothing' && deed.images !== null), missing = here.filter(({ images }) => images === 1).length;
        const note = !here.length ? '' : missing === here.length ? 'back missing' : missing ? 'one missing, one there' : 'back there';
        return (
          <button key={`${scanner} ${time}`} type="button" aria-pressed={is} disabled={!is && kept.length >= KEEP} onClick={() => choose({ kept: keep(kept, crate) })}>
            <span className="visually-hidden"><span>{scannerText(scanner)}</span>, <span>{timeNames[time]}</span> </span>
            {is && <span>stays</span>}
            {note && <small>{note}</small>}
          </button>
        );
      })])}
    </div>
  );
}
export function SayPage({ desk, draft }: { desk: Desk; draft: Draft }) {
  const { cause, kept, letter } = draft, { now: { deeds, trips }, act } = desk, step = sayStep(draft), free = KEEP - kept.length;
  return (
    <div className="nl-demo nl-stack">
      <Panel title="What happened to the backs?" big>
        <Picks<Cause> label="What happened to the backs?" options={optionsOf(causeNames)} is={(id) => id === cause} pick={(id) => choose({ cause: id })} />
        <p className="nl-soft">The scanning company sends its settings on Monday. The crates leave on Friday.</p>
      </Panel>
      <div className="fv-two">
        <Panel title="Which crates stay?">
          <p>There is room for {KEEP}. Whatever stays is scanned again by hand, both sides. That takes Walt {DAYS} days for each crate.</p>
          <p role="status"><b>{free === 1 ? '1 place is free.' : `${free} places are free.`}</b></p>
          <Crates desk={desk} kept={kept} />
        </Panel>
        <div className="nl-stack">
          <Panel title="Your notes">
            <Notes deeds={deeds} />
            {trips > 0 && <button type="button" className="nl-button" onClick={() => choose({ at: 'ask' })}>Ask Walt again</button>}
          </Panel>
          <Panel title="What do you write to Lorraine?">
            <Picks<Letter> label="What do you write to Lorraine?" options={optionsOf(letterNames)} is={(id) => id === letter} pick={(id) => choose({ letter: id })} wide />
            <button type="button" className="nl-go" disabled={!step} onClick={() => act(step!)}>Send it. The truck may leave</button>
            {!step && <p className="nl-soft">Say what happened, and choose a letter.</p>}
          </Panel>
        </div>
      </div>
    </div>
  );
}
