import { beforeEach, describe, expect, it } from 'vitest';
import { bestPlan, clinicOf, seasonOf, START } from '../sim/doors';
import { NOTHING_LATER } from '../sim/rollout';
import { isDayOpen, isLiveDone, isProjectLink, isWeekOver, starsFor } from './progress';
import { lossOf, partOf } from './live';
import { exampleMoves } from './yesterday';
import {
  acceptCounter, anotherMorning, answerPhone, ask, askHint, backToCode, callAgain, chooseBuild, chooseRepair, closeDay, closeMonth, decide, decideCall, decideChange, decideDoors, decideRollout, nextRollout, setRollout, decideHoliday, decidePart, decidePhones, decideTwice, decideWeek, goLive, meetAgain, migrateGame, newGame, newWeeks, nextCall, nextChange, nextDoors, nextHoliday, nextPart, nextPhones, nextTwice, setDoors, noteSurprise, openBug, openClinic, openPaper, packBags, planDay, planFirm, playLater, playSnow, prepare, propose, reopenDay, restartFirm,
  restartWeek, shakeHands, sortCase, sortQuestion, tellFrank, tryAgain, useGame, walkAway, watchedPerson, watchRehearsal, type Progress,
} from './store';

it.each([
  ['https://github.com/someone/token-counter', true],
  [' https://gitlab.com/a/b ', true],
  ['http://github.com/a/b', false],
  ['https://github.com', false],
  ['https://github', false],
  ['github.com/a/b', false],
  ['javascript:alert(1)', false],
  ['', false],
])('knows a project link: %j', (text, valid) => {
  expect(isProjectLink(text)).toBe(valid);
});

it('gives stars for learning, not for replaying', () => {
  expect(starsFor(newGame, 2).filter((star) => star.earned)).toHaveLength(0);
  expect(starsFor({ ...newGame, facts: ['a', 'b', 'c'], passed: [2] }, 2).map((s) => s.earned)).toEqual([true, true, false]);
});

it('keeps a save from the version with two levels', () => {
  const { passed, curious, context, library, agent, evals, frank, contracts: _, incident: _i, deal: _d, firm: _f, debug: _b, ...old } = newGame;
  const saved = { ...old, coldAnswer: 'x', passedLevel2: true, missions: { 1: 'https://github.com/a/b', 2: '' } };
  const game = migrateGame(saved, 1);
  expect(game).toMatchObject({ coldAnswer: 'x', passed: [2], context, missions: { 1: 'https://github.com/a/b', 6: '' } });
  expect(game).not.toHaveProperty('passedLevel2');
  expect(game.frank).toEqual(frank);
  expect(migrateGame({ ...old, passed: [2, 3] }, 2)).toMatchObject({ passed: [2, 3], frank });
  const { contracts, ...beforeContracts } = newGame;
  expect(migrateGame(beforeContracts, 3)).toEqual({ ...newGame, contracts });
  const { incident, deal, firm, debug, ...beforeLive } = newGame;
  expect(migrateGame({ ...beforeLive, passed: [2] }, 4)).toEqual({ ...newGame, passed: [2], toured: ['router'] });
  expect(migrateGame({ ...old, passed: [2, 3] }, 2)).toMatchObject({ incident, deal, firm, debug });
  const { debug: _new, ...beforeDebug } = newGame;
  expect(migrateGame({ ...beforeDebug, passed: [2] }, 5)).toEqual({ ...newGame, passed: [2], toured: ['router'] });
  const { toured, hints, ...beforeHelp } = newGame;
  expect(migrateGame(beforeHelp, 6)).toEqual(newGame);
  expect(migrateGame({ ...beforeHelp, passed: [2], debug: { ...debug, best: { ...debug.best, date: 260 } } }, 6)).toMatchObject({ toured: ['router', 'debug'], hints: {} });
  const { morning, ...beforeMorning } = newGame;
  expect(migrateGame({ ...beforeMorning, toured: ['debug'] }, 7)).toEqual({ ...newGame, morning, toured: ['debug'] });
  const { weeks, ...beforeWeeks } = newGame;
  expect(migrateGame({ ...beforeWeeks, toured: ['morning'] }, 8)).toEqual({ ...newGame, weeks, toured: ['morning'] });
  const { yesterday, ...beforeYesterday } = newGame;
  expect(migrateGame({ ...beforeYesterday, toured: ['weeks'] }, 9)).toEqual({ ...newGame, yesterday, toured: ['weeks'] });
  const { holiday, ...beforeHoliday } = newGame;
  expect(migrateGame({ ...beforeHoliday, toured: ['yesterday'] }, 10)).toEqual({ ...newGame, holiday, toured: ['yesterday'] });
  const { part, ...beforePart } = newGame;
  expect(migrateGame({ ...beforePart, toured: ['holiday'] }, 11)).toEqual({ ...newGame, part, toured: ['holiday'] });
  const { later, ...beforeRoad } = newGame;
  expect(migrateGame({ ...beforeRoad, toured: ['part'] }, 12)).toEqual({ ...newGame, later, toured: ['part'] });
  const { twice, ...beforeTwice } = newGame;
  expect(migrateGame({ ...beforeTwice, toured: ['part'] }, 13)).toEqual({ ...newGame, twice, toured: ['part'] });
  const { phones, ...beforePhones } = newGame;
  expect(migrateGame({ ...beforePhones, toured: ['twice'] }, 14)).toEqual({ ...newGame, phones, toured: ['twice'] });
  const { rollout, ...beforeRollout } = newGame;
  const { doors, ...beforeDoors } = newGame;
  const { change, ...beforeChange } = beforeDoors;
  expect(migrateGame({ ...beforeChange, toured: ['phones'] }, 15)).toEqual({ ...newGame, change, toured: ['phones'] });
  expect(migrateGame({ ...beforeDoors, toured: ['change'] }, 16)).toEqual({ ...newGame, doors, toured: ['change'] });
  expect(migrateGame({ ...beforeRollout, toured: ['doors'] }, 17)).toEqual({ ...newGame, rollout, toured: ['doors'] });
  expect(migrateGame(newGame, 18)).toBe(newGame);
});

it('never asks a visitor for a mission', () => {
  const visit: Progress = { ...newGame, visiting: true };
  expect(starsFor(visit, 2)).toHaveLength(2);
  expect(newGame.visiting).toBe(false);
});

it('plays the days at Frank’s in order, and keeps the records', () => {
  const frank = () => useGame.getState().frank;
  useGame.setState(newGame);
  closeDay(1);
  expect(frank().closed).toEqual([]);
  planDay(1, { rules: ['own', 'ask', 'fleet'] });
  closeDay(1);
  expect(isDayOpen(useGame.getState(), 2)).toBe(true);
  expect(isDayOpen(useGame.getState(), 3)).toBe(false);
  planDay(2, { fix: 'look', test: 'old' });
  closeDay(2);
  planDay(3, { tools: ['cache', 'fresh'] });
  closeDay(3);
  expect(isWeekOver(useGame.getState())).toBe(true);
  expect(frank().best).toEqual({ week: 800, snow: null });
  playSnow();
  expect(frank().best).toEqual({ week: 800, snow: 300 });

  planDay(1, { rules: ['number', 'frank'] });
  expect(frank()).toMatchObject({ closed: [2, 3], snow: false });
  restartWeek();
  expect(frank()).toMatchObject({ closed: [], best: { week: 800, snow: 300 } });
});

it('charges a rehearsal only the first time', () => {
  useGame.setState(newGame);
  for (const key of ['emily:', 'mark:', 'mark:', 'mark:own']) watchRehearsal(1, key);
  expect(useGame.getState().frank.tests[1]).toBe(2);
  reopenDay(1);
  expect(useGame.getState().frank).toMatchObject({ tests: { 1: 0 }, seen: ['emily:', 'mark:', 'mark:own'] });
});

it('plays the crisis from its decisions', () => {
  useGame.setState(newGame);
  const work = () => useGame.getState().incident;
  prepare(['alarm']);
  expect(work().guards).toBeNull();
  decide({ team: 'look', hotel: 'desk' });
  decide({ team: 'repair', hotel: 'stop' });
  decide({ team: null, hotel: 'open' });
  expect(partOf(work())).toBe('first');
  decide('over');
  expect(partOf(work())).toBe('between');
  expect(lossOf(work())).toBe(130 + 120);
  decide({ team: 'look', hotel: 'open' });
  expect(work().first).toHaveLength(4);
  prepare(['switch']);
  expect(partOf(work())).toBe('done');
  expect(work().finished).toBe(1);
  callAgain(true);
  expect(work()).toMatchObject({ run: 0, first: [], finished: 1 });
  callAgain(false);
  expect(work().run).toBe(1);
});

it('meets the directors one after the other and keeps the best deal', () => {
  useGame.setState(newGame);
  const deal = () => useGame.getState().deal;
  for (const question of ['wrong', 'count', 'why'] as const) ask(question);
  expect(deal().asked).toEqual(['wrong', 'count']);
  propose({ kinds: ['changes'], promise: 98, when: 'friday', demo: false, count: true });
  expect(deal().agreed).toBeNull();
  propose({ kinds: ['changes', 'bags'], promise: 95, when: 'friday', demo: false, count: true });
  expect(deal().best).toEqual({ storm: 320, board: null });
  walkAway();
  expect(deal().walked).toBe(false);
  meetAgain(false);
  expect(deal()).toMatchObject({ run: 1, asked: [], offers: [], agreed: null, best: { storm: 320 } });
  acceptCounter();
  expect(deal().agreed).toBeNull();
  propose({ kinds: ['changes'], promise: 98, when: 'friday', demo: false, count: false });
  acceptCounter();
  expect(deal()).toMatchObject({ agreed: { kinds: ['changes', 'refunds'] }, best: { board: 360 - 250 - 80 } });
});

it('ends a month only when the team can be paid', () => {
  useGame.setState(newGame);
  const firm = () => useGame.getState().firm;
  closeMonth(1);
  expect(firm().closed).toBe(0);
  planFirm({ signed: ['hotel', 'books'], improved: { hotel: 1 }, tested: { hotel: 1, books: 1 }, job: true, moves: {} });
  closeMonth(2);
  expect(firm().closed).toBe(0);
  closeMonth(1);
  closeMonth(2);
  closeMonth(3);
  expect(firm().closed).toBe(2);
  planFirm({ ...firm().plan, moves: { hotel: 'repair', books: 'repair' } });
  playLater();
  closeMonth(3);
  playLater();
  expect(firm()).toMatchObject({ closed: 4, best: { now: 320, later: 1040 } });
  restartFirm();
  expect(firm()).toMatchObject({ closed: 0, plan: { signed: [] }, best: { later: 1040 } });
});

describe('the broken programs', () => {
  const work = () => useGame.getState().debug;
  beforeEach(() => useGame.setState({ debug: newGame.debug }));

  it('keeps a bad day on the bill until the program is repaired', () => {
    chooseRepair('full');
    openClinic();
    chooseRepair('every');
    expect(work()).toMatchObject({ fixes: ['full'], live: true, badDays: { pages: 0 }, best: { pages: null } });
    backToCode();
    expect(work()).toMatchObject({ fixes: ['full'], live: false, badDays: { pages: 1 } });
    // Looking at another program does not pay the bill.
    openBug('quiet');
    openClinic();
    openBug('pages');
    expect(work()).toMatchObject({ bug: 'pages', fixes: [], live: false, badDays: { pages: 1, quiet: 1 } });
    chooseRepair('full');
    chooseRepair('every');
    openClinic();
    expect(work().best.pages).toBe(220);
    expect(isLiveDone(useGame.getState(), 'debug')).toBe(true);
    openBug('pages');
    expect(work()).toMatchObject({ fixes: [], badDays: { pages: 0, quiet: 1 }, best: { pages: 220 } });
  });
});

describe('a morning at Frank’s', () => {
  const work = () => useGame.getState().morning;
  beforeEach(() => useGame.setState({ morning: newGame.morning, hints: { morning: { open: 2, not: null } } }));
  const sell = (claim: 'fit' | 'ready', pledge: 'most' | 'some') => {
    noteSurprise(claim === 'fit' ? 'clutch' : 'coupe');
    tellFrank({ claim, proof: ['sheet'], pledge });
    shakeHands();
  };

  it('builds only after the handshake, and keeps the promise', () => {
    chooseBuild({ reader: 'list' });
    goLive();
    expect(work()).toMatchObject({ build: { reader: null }, live: false });
    shakeHands();
    expect(work().signed).toBe(false);
    for (const _ of [1, 2]) watchedPerson('dana');
    sortQuestion('oil', 'car');
    sortQuestion('oil', 'fit');
    expect(work()).toMatchObject({ watched: ['dana'], piles: { oil: 'fit' } });
    sell('fit', 'most');
    tellFrank({ pledge: 'some' });
    expect(work()).toMatchObject({ signed: true, pledge: 'most' });
    goLive();
    expect(work().live).toBe(false);
  });

  it('charges a bad morning, and lets the player make a smaller promise', () => {
    sell('fit', 'most');
    chooseBuild({ reader: 'list', safety: 'gus' });
    goLive();
    expect(work()).toMatchObject({ live: true, solved: [], best: { money: null } });
    chooseBuild({ safety: 'model' });
    expect(work().build.safety).toBe('gus');
    tryAgain(true);
    expect(work()).toMatchObject({ live: false, signed: false, pledge: null, bad: 1, build: { reader: 'list' } });
    tellFrank({ pledge: 'some' });
    shakeHands();
    goLive();
    // 100 now, 50 of the second 100, and ten weeks of 25.
    expect(work()).toMatchObject({ solved: ['fit'], best: { money: 400, hourly: 19 } });
    expect(isLiveDone(useGame.getState(), 'morning')).toBe(true);
    tryAgain(false);
    expect(work()).toMatchObject({ live: true, bad: 1 });
  });

  it('keeps the records and brings another problem', () => {
    sell('fit', 'most');
    anotherMorning(true);
    expect(useGame.getState().hints.morning?.open).toBe(2);
    sell('fit', 'most');
    chooseBuild({ reader: 'model', unsure: 'ask', safety: 'gus' });
    goLive();
    anotherMorning(false);
    expect(useGame.getState().hints.morning?.open).toBe(0);
    expect(work()).toMatchObject({ run: 1, signed: false, live: false, solved: ['fit'], best: { money: 700 } });
    sell('fit', 'most');
    expect(work().signed).toBe(false);
    sell('ready', 'most');
    expect(work().signed).toBe(true);
  });
});

describe('the first four weeks', () => {
  const work = () => useGame.getState().weeks;
  beforeEach(() => useGame.setState({ weeks: newGame.weeks, hints: { weeks: { open: 2, not: null } } }));

  it('saves only decisions that are possible, and writes down the records once', () => {
    decideWeek({ do: 'meet', shop: 'nora' });
    expect(work().moves).toEqual([]);
    decideWeek({ do: 'visit', shop: 'nora' });
    sortCase('codes-1', 'stock');
    sortCase('codes-1', 'codes');
    expect(work()).toMatchObject({ moves: [{ do: 'visit', shop: 'nora' }], piles: { 'codes-1': 'codes' }, finished: 0 });
    for (const _ of [1, 2, 3, 4, 5]) decideWeek({ do: 'end' });
    expect(work().moves).toHaveLength(5);
    expect(work()).toMatchObject({ finished: 1, best: { now: 116 * 7 } });
    expect(isLiveDone(useGame.getState(), 'weeks')).toBe(true);
  });

  it('starts again with the same problems or with other ones', () => {
    decideWeek({ do: 'visit', shop: 'nora' });
    newWeeks(true);
    expect(work()).toEqual(newGame.weeks);
    expect(useGame.getState().hints.weeks?.open).toBe(2);
    newWeeks(false);
    expect(work()).toEqual({ ...newGame.weeks, run: 1 });
    expect(useGame.getState().hints.weeks?.open).toBe(0);
  });
});

it('takes the four weeks of the player into the call, and keeps what was found', () => {
  useGame.setState(newGame);
  const state = () => useGame.getState().yesterday;
  answerPhone();
  expect(state().firm).toBeNull();
  for (const move of exampleMoves) decideWeek(move);
  answerPhone();
  expect(state().firm).toEqual({ run: 0, moves: exampleMoves });

  decideCall({ do: 'start' });
  expect(state().steps).toEqual([]);
  decideCall({ do: 'take', fix: 'move' });
  // The same phone call goes on, also when the player comes back from the end of the four weeks.
  answerPhone();
  expect(state().steps).toHaveLength(1);
  decideCall({ do: 'pilot', rule: { quick: 8, wrong: 0, checking: 20 } });
  decideCall({ do: 'start' });
  expect(state()).toMatchObject({ finished: 1, solved: ['screen'] });
  decideCall({ do: 'off' });
  expect(state().finished).toBe(1);
  expect(isLiveDone(useGame.getState(), 'yesterday')).toBe(true);

  nextCall(true);
  expect(state()).toMatchObject({ run: 0, steps: [], solved: ['screen'] });
  nextCall(false);
  decideCall({ do: 'off' });
  expect(state()).toMatchObject({ run: 1, finished: 2, solved: ['screen'] });
  expect(state().firm).toEqual({ run: 0, moves: exampleMoves });

  // Four other weeks are another firm, so another call.
  newWeeks(false);
  answerPhone();
  expect(state().firm).toEqual({ run: 0, moves: exampleMoves });
});

it('takes the firm on holiday as it stands after the call', () => {
  useGame.setState(newGame);
  const state = () => useGame.getState().holiday;
  for (const move of exampleMoves) decideWeek(move);
  answerPhone();
  decideCall({ do: 'send', fix: 'move', line: 0 });
  decideCall({ do: 'take', fix: 'move' });
  packBags();
  expect(state().from).toMatchObject({ run: 0, firm: { run: 0, moves: exampleMoves } });
  decideHoliday({ do: 'hand', sort: 'clear', to: 'sam' });
  expect(state().steps).toEqual([]);
  decideHoliday({ do: 'hire' });
  // The same bags stay packed.
  packBags();
  expect(state().steps).toHaveLength(1);
  decideHoliday({ do: 'hand', sort: 'unclear', to: 'review' });
  for (const deal of ['lock', 'check', 'stop', 'shop', 'record'] as const) decideHoliday({ do: 'agree', deal });
  decideHoliday({ do: 'hand', sort: 'money', to: 'review' });
  decideHoliday({ do: 'leave' });
  expect(isLiveDone(useGame.getState(), 'holiday')).toBe(false);
  decideHoliday({ do: 'back', first: 'check' });
  expect(state()).toMatchObject({ finished: 1, solved: ['prices'] });
  decideHoliday({ do: 'back', first: 'on' });
  expect(state().finished).toBe(1);
  expect(isLiveDone(useGame.getState(), 'holiday')).toBe(true);

  nextHoliday(true);
  expect(state()).toMatchObject({ run: 0, steps: [], solved: ['prices'] });
  nextHoliday(false);
  decideHoliday({ do: 'close' });
  expect(state()).toMatchObject({ run: 1, finished: 2, solved: ['prices'] });
});

it('plays the wrong part, and keeps which promise was kept', () => {
  useGame.setState(newGame);
  const state = () => useGame.getState().part;
  decidePart({ do: 'open' });
  expect(state().steps).toEqual([]);
  decidePart({ do: 'build', version: { search: 'both', pages: 1, rerank: true, large: false, check: true, split: false } });
  decidePart({ do: 'launch', promise: 'safe' });
  expect(isLiveDone(useGame.getState(), 'part')).toBe(false);
  decidePart({ do: 'open' });
  expect(state()).toMatchObject({ run: 0, finished: 1, kept: ['safe'] });
  expect(isLiveDone(useGame.getState(), 'part')).toBe(true);
  nextPart(true);
  expect(state()).toMatchObject({ run: 0, steps: [], finished: 1 });
  nextPart(false);
  decidePart({ do: 'launch', promise: 'quiet' });
  decidePart({ do: 'open' });
  expect(state()).toMatchObject({ run: 1, finished: 2, kept: ['safe'] });
});

it('plays the reader for two shops, and keeps the best result', () => {
  useGame.setState(newGame);
  const state = () => useGame.getState().twice;
  const wait = { do: 'week', plan: { shapes: {}, to: { nora: 'keep', frank: 'keep' }, split: false } } as const;
  decideTwice(wait);
  expect(state().steps).toEqual([]);
  const open = { do: 'open', opening: { split: true, slips: false, password: false, writes: false } } as const;
  decideTwice(open);
  for (const _week of [1, 2, 3]) decideTwice(wait);
  expect(isLiveDone(useGame.getState(), 'twice')).toBe(false);
  decideTwice(wait);
  const { best } = state();
  expect(best).toBeLessThan(150);
  expect(state()).toMatchObject({ run: 0, finished: 1 });
  expect(isLiveDone(useGame.getState(), 'twice')).toBe(true);
  nextTwice(true);
  expect(state()).toMatchObject({ run: 0, steps: [], best });
  decideTwice({ ...open, opening: { ...open.opening, slips: true } });
  for (const _week of [1, 2, 3, 4]) decideTwice(wait);
  expect(state()).toMatchObject({ finished: 2, best });
  nextTwice(false);
  expect(state()).toMatchObject({ run: 1, steps: [] });
});

it('plays the Friday with two phones, and counts the papers before the first decision', () => {
  useGame.setState(newGame);
  const state = () => useGame.getState().phones;
  openPaper('nora');
  openPaper('nora');
  openPaper('hotel');
  decidePhones({ do: 'work', slot: 'order' });
  openPaper('frank');
  expect(state()).toMatchObject({ before: 2, opened: ['nora', 'hotel', 'frank'] });
  // The same job twice, and Monday before Friday is over, are not possible.
  decidePhones({ do: 'work', slot: 'order' });
  decidePhones({ do: 'monday', jobs: [] });
  expect(state().steps).toHaveLength(1);
  while (state().steps.length < 8) decidePhones({ do: 'work', slot: 'watch' });
  expect(state()).toMatchObject({ finished: 0, best: null });
  decidePhones({ do: 'monday', jobs: [] });
  expect(state()).toMatchObject({ finished: 1, best: 100 });
  expect(isLiveDone(useGame.getState(), 'phones')).toBe(true);
  askHint('phones', []);
  nextPhones(true);
  expect(useGame.getState().hints.phones?.open).toBe(1);
  expect(state()).toMatchObject({ run: 0, steps: [], opened: [], before: null, best: 100 });
  nextPhones(false);
  expect(useGame.getState().hints.phones?.open).toBe(0);
  expect(state().run).toBe(1);
});

it('plays the evening with five changes, and keeps the best one', () => {
  useGame.setState(newGame);
  const state = () => useGame.getState().change;
  decideChange({ do: 'read', change: 'prepare' });
  // What was read stays read, and there is no fourth half hour.
  decideChange({ do: 'read', change: 'prepare' });
  expect(state().steps).toHaveLength(1);
  decideChange({ do: 'test', kind: 'move' });
  decideChange({ do: 'replay', release: ['prepare', 'send'] });
  decideChange({ do: 'retry' });
  expect(state().steps).toHaveLength(3);
  expect(state()).toMatchObject({ finished: 0, best: null });
  decideChange({ do: 'sign', release: ['send', 'memory'] });
  const { best } = state();
  expect(best).toBeGreaterThan(0);
  expect(state().finished).toBe(1);
  expect(isLiveDone(useGame.getState(), 'change')).toBe(true);
  askHint('change', []);
  nextChange(true);
  expect(useGame.getState().hints.change?.open).toBe(1);
  expect(state()).toMatchObject({ run: 0, steps: [], best });
  decideChange({ do: 'sign', release: ['prepare', 'send'] });
  expect(state()).toMatchObject({ finished: 2, best });
  nextChange(false);
  expect(useGame.getState().hints.change?.open).toBe(0);
  expect(state()).toMatchObject({ run: 1, steps: [] });
});

it('plays the clinic with closed doors, and keeps the best week', () => {
  useGame.setState(newGame);
  const state = () => useGame.getState().doors;
  decideDoors({ do: 'look', kind: 'trip', plan: START });
  // The same message with the same doors shows nothing new.
  decideDoors({ do: 'look', kind: 'trip', plan: START });
  expect(state().steps).toHaveLength(1);
  decideDoors({ do: 'sign', plan: { ...START, jobs: [] } });
  expect(state()).toMatchObject({ finished: 0, best: null });
  const { plan, money } = bestPlan(clinicOf(seasonOf(0)))!;
  decideDoors({ do: 'sign', plan });
  expect(state()).toMatchObject({ finished: 1, best: money });
  expect(isLiveDone(useGame.getState(), 'doors')).toBe(true);
  // A signature cannot be taken back.
  decideDoors({ do: 'refuse' });
  expect(state().finished).toBe(1);
  askHint('doors', []);
  // The doors are kept, also when no message has shown the change, and the same clinic starts with them.
  setDoors(plan);
  nextDoors(true);
  expect(state()).toMatchObject({ run: 0, steps: [], plan, best: money });
  expect(useGame.getState().hints.doors?.open).toBe(1);
  decideDoors({ do: 'sign', plan: START });
  expect(state()).toMatchObject({ finished: 2, best: money });
  nextDoors(false);
  expect(state()).toMatchObject({ run: 1, steps: [], plan: START });
  expect(useGame.getState().hints.doors?.open).toBe(0);
  decideDoors({ do: 'refuse' });
  expect(state()).toMatchObject({ finished: 3, best: money });
});

it('plays one quarter in two plans and a signature, and keeps the best one', () => {
  useGame.setState(newGame);
  const state = () => useGame.getState().rollout;
  const draft = { ...NOTHING_LATER, take: ['right'] } as const;
  decideRollout({ do: 'try' });
  setRollout(draft);
  // The slip was not opened yet, so nothing is decided and nothing is lost.
  decideRollout({ do: 'early', plan: { setting: false, tests: false, take: ['right'] } });
  expect(state()).toMatchObject({ steps: [{ do: 'try' }], draft });
  decideRollout({ do: 'open', kind: 'right' });
  decideRollout({ do: 'early', plan: { setting: false, tests: false, take: ['right'] } });
  // Week 8 starts with an empty plan.
  expect(state().draft).toEqual(NOTHING_LATER);
  decideRollout({ do: 'late', plan: NOTHING_LATER });
  expect(state()).toMatchObject({ finished: 0, best: null });
  decideRollout({ do: 'sign', signed: { offer: 'none', size: 0 } });
  const best = state().best!;
  expect(state().finished).toBe(1);
  expect(Number.isInteger(best)).toBe(true);
  // A signature cannot be taken back.
  decideRollout({ do: 'sign', signed: { offer: 'client', size: 6 } });
  expect(state().finished).toBe(1);
  expect(isLiveDone(useGame.getState(), 'rollout')).toBe(true);
  askHint('rollout', []);
  nextRollout(true);
  expect(state()).toMatchObject({ run: 0, steps: [], draft: NOTHING_LATER, best });
  expect(useGame.getState().hints.rollout?.open).toBe(1);
  nextRollout(false);
  expect(state().run).toBe(1);
  expect(useGame.getState().hints.rollout?.open).toBe(0);
});
