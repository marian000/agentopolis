import { describe, expect, it } from 'vitest';
import { BUGS, bugRules, countDay, debugCredits, isRepaired, MAX_CHANGES, OUTCOMES, repair, runMessage, type BugId } from '../sim/debug';
import { bugInfo, everyRepair, messageStory, nextBug } from './debug';

const key = (fixes: readonly string[]) => [...fixes].sort().join('+');
/** The repairs that work, the best one first. */
const cures: Readonly<Record<BugId, readonly string[]>> = {
  pages: ['every+full'],
  date: ['open+schema'],
  quiet: ['call+five', 'call', 'call+maybe'],
};
/** Repairs that make the reported problem look better and leave the cause. */
const covers: Readonly<Record<BugId, readonly string[]>> = { pages: ['none', 'full'], date: ['prompt', 'pass'], quiet: ['write', 'maybe'] };
const reported: Readonly<Record<BugId, string>> = { pages: 'wednesday', date: 'milo', quiet: 'morning' };

describe.each(BUGS)('the bug %s', (bug) => {
  const all = everyRepair(bug);

  it('tries every repair once', () => {
    expect(new Set(all.map(key)).size).toBe(all.length);
    // Two repairs for two lines and one for the third.
    expect(all).toHaveLength(1 + 5 + 2 * 2 + 2 + 2);
    for (const fixes of all) {
      expect(fixes.length).toBeLessThanOrEqual(MAX_CHANGES);
      expect(new Set(fixes.map((fix) => bugRules[bug].fixes[fix])).size).toBe(fixes.length);
    }
  });

  it('is repaired only by finding the cause', () => {
    const good = all.filter((fixes) => isRepaired(bug, fixes)).sort((a, b) => debugCredits(bug, b, 0) - debugCredits(bug, a, 0));
    expect(good.map(key).sort()).toEqual([...cures[bug]].sort());
    expect(key(good[0]!)).toBe(cures[bug][0]);
    const top = debugCredits(bug, good[0]!, 0);
    for (const fixes of all) if (key(fixes) !== cures[bug][0]) expect(debugCredits(bug, fixes, 0)).toBeLessThan(top);
  });

  it('stays broken when only the symptom goes away', () => {
    for (const fix of covers[bug]) {
      expect(isRepaired(bug, [fix])).toBe(false);
      expect(countDay(bug, [fix]).silent).toBeGreaterThan(0);
      expect(runMessage(bug, [fix], reported[bug]).outcome).toBe('silent');
    }
  });

  it('has a day with every old message and something new', () => {
    const { messages, fixes } = bugRules[bug];
    const info = bugInfo[bug];
    expect(Object.keys(info.messages)).toEqual(Object.keys(messages));
    expect(Object.keys(info.fixes)).toEqual(Object.keys(fixes));
    expect(Object.values(messages).reduce((sum, many) => sum + many, 0)).toBe(8);
    expect(Object.values(info.messages).some(({ isNew }) => isNew)).toBe(true);
    expect(info.messages[reported[bug]]!.isNew).toBeUndefined();
    for (const line of Object.values(fixes)) expect(info.program[line - 1]).toBeDefined();
  });

  it('has words for every end, and uses all of them', () => {
    const says = new Set(all.flatMap((fixes) => Object.keys(bugRules[bug].messages).map((message) => runMessage(bug, fixes, message).says)));
    expect([...says].sort()).toEqual(['booked', ...Object.keys(bugInfo[bug].says)].sort());
    for (const fixes of all) for (const message of Object.keys(bugRules[bug].messages)) expect(messageStory(bug, fixes, message).text).toBeTruthy();
  });

  it('never judges a rehearsal', () => {
    for (const fixes of all) for (const message of Object.keys(bugRules[bug].messages)) {
      const { tone } = messageStory(bug, fixes, message);
      expect(tone).toBe(runMessage(bug, fixes, message).outcome === 'crash' ? 'bad' : 'plain');
    }
  });

  it('starts broken, in the way the evidence says', () => {
    const count = countDay(bug, []);
    expect(count.crash + count.silent).toBeGreaterThan(0);
    expect(OUTCOMES.reduce((sum, outcome) => sum + count[outcome], 0)).toBe(8);
  });
});

describe('the lesson', () => {
  it('makes a hidden problem more expensive than a loud one', () => {
    expect(debugCredits('pages', ['none'], 0)).toBeLessThan(debugCredits('pages', [], 0));
  });

  it('writes an error down only when the program does', () => {
    expect(runMessage('quiet', [], 'morning').logged).toBe(false);
    expect(runMessage('quiet', ['write'], 'morning')).toMatchObject({ outcome: 'silent', logged: true });
    expect(runMessage('quiet', ['write', 'five'], 'morning')).toMatchObject({ outcome: 'right', logged: false });
    expect(messageStory('quiet', ['write'], 'morning').text).not.toBe(messageStory('quiet', [], 'morning').text);
    for (const bug of BUGS) for (const fixes of everyRepair(bug)) for (const message of Object.keys(bugRules[bug].messages)) {
      const { outcome, logged } = runMessage(bug, fixes, message);
      if (outcome === 'crash') expect(logged).toBe(true);
      if (outcome === 'stuck') expect(logged).toBe(false);
    }
  });

  it('stops at another line than the one that is wrong', () => {
    expect(runMessage('pages', [], 'wednesday')).toMatchObject({ outcome: 'crash', line: 5 });
    expect(runMessage('pages', ['every'], 'wednesday').outcome).toBe('right');
  });

  it('works for the reported message and not for the next one', () => {
    expect(runMessage('pages', ['second'], 'wednesday').outcome).toBe('right');
    expect(runMessage('pages', ['second'], 'holiday').outcome).toBe('crash');
    expect(runMessage('date', ['real'], 'milo').outcome).toBe('later');
    expect(runMessage('date', ['real'], 'sunday').outcome).toBe('silent');
    expect(runMessage('quiet', ['five'], 'morning').outcome).toBe('right');
    expect(runMessage('quiet', ['five'], 'down').outcome).toBe('silent');
  });

  it('uses real weekdays', () => {
    const day = (text: string) => new Date(`${text}T12:00:00Z`).getUTCDay();
    expect(['2027-02-09', '2027-02-10', '2027-02-14', '2027-03-02'].map(day)).toEqual([2, 3, 0, 2]);
  });

  it('swaps, takes back and refuses a third change', () => {
    expect(repair('pages', ['none'], 'full')).toEqual(['full']);
    expect(repair('pages', ['none'], 'none')).toEqual([]);
    expect(repair('pages', ['every', 'full'], 'retry')).toEqual(['every', 'full']);
    expect(BUGS.map(nextBug)).toEqual(['date', 'quiet', 'pages']);
  });
});
