import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/space-grotesk';
import { useEffect, useMemo, useRef, useState } from 'react';
import { choose, doStep, firmIn, pageOf, useCedar, useUnsaved, workOf, type Draft, type Page } from '../../game/cedar';
import { refusalText } from '../../levels/cedar';
import { HOURS, hoursLeft, visible, type Step } from '../../sim/cedar';
import { DeskPage, LetterPage } from '../cedar/Build';
import { EndPage } from '../cedar/End';
import type { Desk } from '../cedar/parts';
import { ChairPage, PastPage, StartPage } from '../cedar/Start';
import '../northline/northline.css';

const lines: Readonly<Record<Page, string>> = {
  start: 'A person approves everything', chair: 'In Eric’s chair', past: 'What you let through', desk: 'What would he have to see?', again: 'At your own screen', letter: 'Before the week begins', end: 'One week later',
};
const order = Object.keys(lines) as Page[];

/** Cedar Basin Electric: a person approves everything, and the screen does not show what is wrong. */
export default function CedarScreen() {
  const { run, steps, draft } = useCedar();
  const { unsaved } = useUnsaved();
  const [note, setNote] = useState('');
  const { firm, work, now } = useMemo(() => {
    const one = firmIn({ run }), done = workOf({ run, steps });
    return { firm: one, work: done, now: visible(one, done) };
  }, [run, steps]);
  const page = pageOf(firm, work, draft), last = useRef(page), left = hoursLeft(work);
  useEffect(() => {
    if (last.current !== page) window.scrollTo(0, 0);
    last.current = page;
  }, [page]);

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
    <div className="nl">
      <header>
        <h1 lang="en">Cedar Basin Electric</h1>
        <p><b>{lines[page]}</b></p>
        {page === 'desk' && <p className="nl-left">{left} of {HOURS} hours left</p>}
      </header>
      <div className="nl-time" aria-hidden="true"><i style={{ width: `${(100 * order.indexOf(page)) / (order.length - 1)}%` }} /></div>
      <div role="status" className="nl-says">{unsaved && <p className="nl-note">Your browser keeps nothing. This work is lost when you close the tab.</p>}{note && <p className="nl-note">{note}</p>}</div>
      {page === 'start' && <StartPage />}
      {(page === 'chair' || page === 'again') && <ChairPage desk={desk} />}
      {page === 'past' && <PastPage desk={desk} />}
      {page === 'desk' && <DeskPage desk={desk} />}
      {page === 'letter' && <LetterPage desk={desk} />}
      {page === 'end' && <EndPage desk={desk} />}
    </div>
  );
}
