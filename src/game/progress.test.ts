import { beforeEach, describe, expect, it } from 'vitest';
import { isDayOpen, isLiveDone, isOpen, isProjectLink, isWeekOver, nextLevel, starsFor } from './progress';
import { lossOf, partOf } from './live';
import {
  acceptCounter, ask, backToCode, callAgain, chooseRepair, closeDay, closeMonth, decide, LEVELS, meetAgain, migrateGame, newGame, openBug, openClinic, planDay, planFirm, playLater, playSnow, prepare, propose, reopenDay, restartFirm,
  restartWeek, useGame, walkAway, watchRehearsal, type Progress,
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

it('opens level 2 when level 1 is passed, with or without a mission link', () => {
  const link = { ...newGame.missions, 1: 'https://github.com/a/b' };
  const passed = { ...newGame, coldAnswer: 'a', hotAnswer: 'b' };
  expect(isOpen(newGame, 1)).toBe(true);
  expect(isOpen({ ...newGame, missions: link }, 2)).toBe(false);
  expect(isOpen(passed, 2)).toBe(true);
  expect(isOpen(passed, 3)).toBe(false);
});

it('gives stars for learning, not for replaying', () => {
  expect(starsFor(newGame, 2).filter((star) => star.earned)).toHaveLength(0);
  expect(starsFor({ ...newGame, facts: ['a', 'b', 'c'], passed: [2] }, 2).map((s) => s.earned)).toEqual([true, true, false]);
});

it('opens the levels one by one', () => {
  let game: Progress = newGame;
  for (const level of LEVELS) {
    expect(nextLevel(game)).toBe(level);
    expect(LEVELS.filter((one) => isOpen(game, one))).toEqual(LEVELS.filter((one) => one <= level));
    game = { ...game, coldAnswer: 'a', hotAnswer: 'b', passed: [...game.passed, level] };
  }
  expect(nextLevel(game)).toBeNull();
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
  expect(migrateGame(newGame, 7)).toBe(newGame);
});

it('opens every level for a visitor and never asks for a mission', () => {
  const visit: Progress = { ...newGame, visiting: true };
  expect(LEVELS.every((level) => isOpen(visit, level))).toBe(true);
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
