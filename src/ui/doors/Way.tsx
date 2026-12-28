import { Fragment, useRef, useState } from 'react';
import { nameOf, wayOf } from '../../game/doors';
import { askText, claimNote, doorLabels, doorNames, fromText, HANDWRITING, replyNote, sentenceText, wayTexts, who, type DoorId } from '../../levels/doors';
import { asksOf, BUILD, CHOICES, trace, written, type Pile, type Plan, type Season, type Sentence } from '../../sim/doors';

/** One message on its way through the clinic. Every door is where it stands on that way, and what is behind it changes at once. */
export function Way({ season, pile, plan, onPlan }: { season: Season; pile: Pile; plan: Plan; onPlan: (plan: Plan) => void }) {
  const { kind, animal } = pile;
  const { pet, by } = who[kind];
  const came = written(animal);
  const { file, claim, reply } = trace(plan, animal);
  // A question tells nothing. The first way shown is that of the last sentence that does, or of what the clinic wrote itself.
  const [marked, setMarked] = useState(() => nameOf(came.findLast(({ facts }) => facts.length > 0) ?? file[0]!));
  const [open, setOpen] = useState<DoorId | null>(null);
  const has = (job: Plan['jobs'][number]) => plan.jobs.includes(job);
  const cards = (list: readonly Sentence[]) => <Sentences list={list.map((one) => ({ name: nameOf(one), text: sentenceText(kind, one), isForm: 'form' in one && one.form === true }))} marked={marked} onMark={setMarked} />;
  const door = (id: DoorId) => <Door id={id} plan={plan} isOpen={open === id} onOpen={(isOpen) => setOpen(isOpen ? id : null)} onPlan={onPlan} />;
  const claimSays = claimNote(plan, season, animal.claim, kind);
  const replySays = replyNote(plan, reply, animal.mail !== undefined);
  const extra = [...asksOf(plan, animal, { file, ...(claim && { claim }), ...(reply && { reply }) }).map((ask) => askText(ask, kind)), ...(animal.letter === 'note' && season.inside && has('letters') ? [HANDWRITING] : [])];
  return (
    <>
      <div className="doors-way" data-tour="way">
        <section className="card" aria-label="Monday">
          <h2>Monday: it comes in</h2>
          <p>{fromText(kind)}</p>
          {cards(came)}
        </section>
        <i aria-hidden="true">→</i>
        <section className="card" aria-label="Tuesday">
          <h2>Tuesday: {pet}’s file</h2>
          {has('mail') ? door('mail') : <p>Hannah files the mails by hand.</p>}
          {has('letters') ? door('letter') : <p>Hannah files the letters by hand.</p>}
          {cards(file)}
        </section>
        <i aria-hidden="true">→</i>
        <div>
          <section className="card" aria-label="Thursday, the claim">
            <h2>Thursday: the claim for {pet}</h2>
            {has('claims') && door('claim')}
            {claim && cards(claim)}
            {claimSays && <p>{claimSays}</p>}
          </section>
          <section className="card" aria-label="Thursday, the reply">
            <h2>{animal.mail ? `Thursday: the reply to ${by}` : 'Thursday: the replies'}</h2>
            {has('mail') && door('reply')}
            {reply && reply.length > 0 && cards(reply)}
            {replySays && <p>{replySays}</p>}
          </section>
        </div>
      </div>
      {extra.length > 0 && <div className="doors-extra">{extra.map((text) => <p key={text}>{text}</p>)}</div>}
      <p className="doors-path" role="status" data-tour="path">
        {wayTexts(wayOf(plan, animal, marked), kind).map((text, i) => <Fragment key={text}>{i > 0 && <i aria-hidden="true">→</i>}<span>{text}</span></Fragment>)}
      </p>
    </>
  );
}

function Sentences({ list, marked, onMark }: { list: readonly { readonly name: string; readonly text: string; readonly isForm: boolean }[]; marked: string; onMark: (name: string) => void }) {
  return (
    <ul className="doors-sentences">
      {list.map(({ name, text, isForm }) => (
        <li key={name}><button type="button" className={isForm ? 'form' : undefined} aria-pressed={marked === name} onClick={() => onMark(name)}>{text}</button></li>
      ))}
    </ul>
  );
}

/** What passes here now. Pressing it shows the other ways. */
function Door({ id, plan, isOpen, onOpen, onPlan }: { id: DoorId; plan: Plan; isOpen: boolean; onOpen: (isOpen: boolean) => void; onPlan: (plan: Plan) => void }) {
  const button = useRef<HTMLButtonElement>(null);
  const names: Readonly<Record<string, string>> = doorNames[id];
  const costs: Readonly<Record<string, number>> = BUILD[id];
  const now: string = plan[id];
  return (
    <div className="doors-door" role="group" aria-label={doorLabels[id]}>
      <span>{doorLabels[id]}</span>
      <button ref={button} type="button" className="now" aria-expanded={isOpen} onClick={() => onOpen(!isOpen)}>
        <b>{names[now]}</b> <small>{costs[now] ? `${costs[now]} h` : ''}</small> <i aria-hidden="true">{isOpen ? '▴' : '▾'}</i>
      </button>
      {isOpen && (
        <div>
          {CHOICES[id].map((choice) => (
            <button
              key={choice} type="button" aria-pressed={choice === now}
              onClick={() => {
                onPlan({ ...plan, [id]: choice });
                onOpen(false);
                button.current?.focus();
              }}
            >
              <span>{names[choice]}</span> <small>{costs[choice]} h</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
