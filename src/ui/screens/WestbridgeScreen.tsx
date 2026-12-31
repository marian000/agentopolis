import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import '@fontsource-variable/space-grotesk';
import { useState } from 'react';
import { clientIn, doStep, useUnsaved, useWestbridge, workOf } from '../../game/westbridge';
import { phrasesOf, refusalText, type Page, type Seen } from '../../levels/westbridge';
import { HOURS, visible, wouldSend, type Step, type Version } from '../../sim/westbridge';
import '../northline/northline.css';
import { AnswersPage } from '../westbridge/Answers';
import { EndPage } from '../westbridge/End';
import { FreshPage } from '../westbridge/Fresh';
import type { Desk, Pressed } from '../westbridge/parts';
import { StartPage } from '../westbridge/Start';

const pageNames: Readonly<Record<Page, string>> = { answers: 'The answers', fresh: 'Forty new cases' };
const pages = Object.keys(pageNames) as Page[];
/** The first answer that a player sees: something broken, a new piece and a day, and two people who do not agree. */
const firstOf = ({ cases }: Seen) => (cases.find((one) => one.answers.A.length > 1 && wouldSend('harriet', one.answers.A, one) !== wouldSend('vince', one.answers.A, one)) ?? cases[0]!).id;

/** Westbridge Furniture: three versions with a score, and nobody who can say what the score means. */
export default function WestbridgeScreen() {
  const save = useWestbridge();
  const { unsaved } = useUnsaved();
  const client = clientIn(save);
  const work = workOf(save);
  const seen = visible(client, work);
  const [page, setPage] = useState<Page>(work.fresh ? 'fresh' : 'answers');
  const [version, setVersion] = useState<Version>('A');
  const [id, setId] = useState(() => firstOf(seen));
  const [words, setWords] = useState<Pressed | null>(null);
  const [note, setNote] = useState('');
  const working = !work.end && (save.draft.begun || save.steps.length > 0);
  const one = seen.cases[id]!;

  function go(next: Page) {
    setPage(next);
    setNote('');
    window.scrollTo(0, 0);
  }
  function act(step: Step): boolean {
    const refusal = doStep(step);
    setNote(refusal ? refusalText(refusal, step.do) : '');
    if (refusal) return false;
    if (step.do === 'start') go('answers');
    return true;
  }
  /** The words stay pressed when the next answer says something about them too, the same or the opposite. */
  function look(next: { readonly version?: Version; readonly id?: number }) {
    const [to, at] = [next.version ?? version, next.id ?? id];
    setVersion(to);
    setId(at);
    const found = words && phrasesOf(seen.cases[at]!, seen.cases[at]!.answers[to]).find((phrase) => phrase.words === words.words);
    setWords(found ? { words: found.words, side: found.side } : null);
  }
  const desk: Desk = { client, work, seen, draft: save.draft, act, go, version, read: (to) => look({ version: to }), one, show: (at) => look({ id: at }), words, press: setWords };
  return (
    <div className="nl">
      <header>
        <h1 lang="en">Westbridge Furniture</h1>
        <p><b>{work.end ? 'A week later' : 'What counts as right?'}</b></p>
        {working && (
          <nav aria-label="Pages of your work">
            {pages.map((to) => <button key={to} type="button" aria-pressed={to === page} onClick={() => go(to)}>{pageNames[to]}</button>)}
          </nav>
        )}
        {working && <p className="nl-left">{seen.hours} of {HOURS} hours left</p>}
      </header>
      <div className="nl-time" aria-hidden="true"><i style={{ width: `${(100 * (HOURS - seen.hours)) / HOURS}%` }} /></div>
      <div role="status" className="nl-says">{unsaved && <p className="nl-note">Your browser keeps nothing. This work is lost when you close the tab.</p>}{note && <p className="nl-note">{note}</p>}</div>
      {!working && !work.end && <StartPage begin={() => { setVersion('A'); setId(firstOf(seen)); setWords(null); go('answers'); }} />}
      {working && page === 'answers' && <AnswersPage desk={desk} />}
      {working && page === 'fresh' && <FreshPage desk={desk} />}
      {work.end && <EndPage desk={desk} />}
    </div>
  );
}
