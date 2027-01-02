import { useMemo, useState } from 'react';
import { choose, doStep, firmIn, pageOf, useCedar, useUnsaved, workOf, type Draft, type Page } from '../../game/cedar';
import { refusalText } from '../../levels/cedar';
import { HOURS, hoursLeft, visible, type Step } from '../../sim/cedar';
import { DeskPage, LetterPage } from '../cedar/Build';
import { EndPage } from '../cedar/End';
import type { Desk } from '../cedar/parts';
import { ChairPage, PastPage, StartPage } from '../cedar/Start';
import { cedar, type CedarPlace } from '../../map/site/cedar';
import { dayHour } from '../../map/site/site';
import { Shell, UNSAVED } from '../game/Shell';

const lines: Readonly<Record<Page, string>> = {
  start: 'A person approves everything', chair: 'In Eric’s chair', past: 'What you let through', desk: 'What would he have to see?', again: 'At your own screen', letter: 'Before the week begins', end: 'One week later',
};
const order = Object.keys(lines) as Page[];

const places: Readonly<Record<Page, CedarPlace | null>> = { start: null, chair: 'screen', past: 'archive', desk: 'workshop', again: 'screen', letter: 'janet', end: null };
const tags = { screen: { name: 'Eric’s screen' }, archive: { name: 'Old approvals' }, workshop: { name: 'The new screen' }, janet: { name: 'Janet', isPerson: true } } as const;

/** Cedar Basin Electric: a person approves everything, and the screen does not show what is wrong. */
export default function CedarScreen() {
  const { run, steps, draft } = useCedar();
  const { unsaved } = useUnsaved();
  const [note, setNote] = useState('');
  const { firm, work, now } = useMemo(() => {
    const one = firmIn({ run }), done = workOf({ run, steps });
    return { firm: one, work: done, now: visible(one, done) };
  }, [run, steps]);
  const page = pageOf(firm, work, draft), left = hoursLeft(work);

  function act(step: Step): boolean {
    const refusal = doStep(step);
    setNote(refusal ? refusalText(refusal) : '');
    return !refusal;
  }
  function go(at: Draft['at']) {
    setNote('');
    choose({ at });
  }
  const desk: Desk = { firm, work, now, draft, act, go };
  return (
    <Shell
      title="Cedar Basin Electric" line={lines[page]}
      left={page === 'desk' && <>{left} of {HOURS} hours left</>} clock={page === 'desk' ? { left, unit: 'h' } : undefined} progress={order.indexOf(page) / (order.length - 1)}
      site={cedar} tags={tags} place={places[page]} hour={dayHour(order.indexOf(page) / (order.length - 1))} lookName="The control room"
      isWide={page === 'desk' || page === 'past'} says={[unsaved ? UNSAVED : '', note]} view={page}
    >
      {page === 'start' && <StartPage />}
      {(page === 'chair' || page === 'again') && <ChairPage desk={desk} />}
      {page === 'past' && <PastPage desk={desk} />}
      {page === 'desk' && <DeskPage desk={desk} />}
      {page === 'letter' && <LetterPage desk={desk} />}
      {page === 'end' && <EndPage desk={desk} />}
    </Shell>
  );
}
