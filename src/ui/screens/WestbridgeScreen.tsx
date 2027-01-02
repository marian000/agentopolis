import { useState } from 'react';
import { clientIn, doStep, useUnsaved, useWestbridge, workOf } from '../../game/westbridge';
import { phrasesOf, refusalText, type Page, type Seen } from '../../levels/westbridge';
import { HOURS, visible, wouldSend, type Step, type Version } from '../../sim/westbridge';
import { AnswersPage } from '../westbridge/Answers';
import { EndPage } from '../westbridge/End';
import { FreshPage } from '../westbridge/Fresh';
import type { Desk, Pressed } from '../westbridge/parts';
import { StartPage } from '../westbridge/Start';
import { westbridge } from '../../map/site/westbridge';
import { dayHour } from '../../map/site/site';
import { Shell, UNSAVED, type PageButton } from '../game/Shell';

const pages: readonly PageButton<Page>[] = [
  { id: 'answers', name: 'The answers', icon: 'mail' },
  { id: 'fresh', name: 'Forty new cases', icon: 'open' },
];
/** The first answer that a player sees: something broken, a new piece and a day, and two people who do not agree. */
const firstOf = ({ cases }: Seen) => (cases.find((one) => one.answers.A.length > 1 && wouldSend('harriet', one.answers.A, one) !== wouldSend('vince', one.answers.A, one)) ?? cases[0]!).id;
const tags = { care: { name: 'Customer care' }, cases: { name: 'The new cases' }, owen: { name: 'Owen', isPerson: true } } as const;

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
  const used = (HOURS - seen.hours) / HOURS;
  return (
    <Shell
      title="Westbridge Furniture" line={work.end ? 'A week later' : 'What counts as right?'}
      left={working && <>{seen.hours} of {HOURS} hours left</>} clock={working ? { left: seen.hours, unit: 'h' } : undefined} progress={work.end ? 1 : used}
      site={westbridge} tags={tags} place={working ? (page === 'fresh' ? 'cases' : 'care') : null} hour={dayHour(used)} lookName="The store" onPlace={working ? (at) => go(at === 'cases' ? 'fresh' : 'answers') : undefined}
      pages={working ? pages : []} page={page} go={go} isWide={working} says={[unsaved ? UNSAVED : '', note]} view={`${working} ${!!work.end} ${page}`}
    >
      {!working && !work.end && <StartPage begin={() => { setVersion('A'); setId(firstOf(seen)); setWords(null); go('answers'); }} />}
      {working && page === 'answers' && <AnswersPage desk={desk} />}
      {working && page === 'fresh' && <FreshPage desk={desk} />}
      {work.end && <EndPage desk={desk} />}
    </Shell>
  );
}
