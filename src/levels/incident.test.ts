import { describe, expect, it } from 'vitest';
import {
  averageLoss, averageNight, callIt, CAUSES, causes, drawCause, firstMoves, GUARDS, guardHoursLeft, HOTEL_MOVES, playQuarter, QUARTERS, startIncident, TEAM_MOVES, testPasses,
  type Guard, type Incident, type Move,
} from '../sim/incident';
import { callsIn, forecasts, nights, quarterStory, runOf, traces } from './incident';

const all = { ...nights, ...forecasts };
const best = (id: keyof typeof all) => firstMoves(all[id])[0]!.move;
const play = (cause: Incident['cause'], guests: number, ...moves: Move[]) => moves.reduce((now, move) => playQuarter(now, guests, move), startIncident(cause));

describe('the clues decide how to start', () => {
  it('has another best first decision for another situation', () => {
    expect(best('yesterday')).toEqual({ team: 'look', hotel: 'desk' });
    expect(best('tuesday')).toEqual({ team: 'look', hotel: 'stop' });
    expect(best('fresh')).toEqual({ team: 'rollback', hotel: 'open' });
    expect(best('status')).toEqual({ team: 'backup', hotel: 'desk' });
  });

  it('never makes looking first the answer to everything, and never a mistake of its own', () => {
    const looks = Object.values(all).map((night) => Math.min(...HOTEL_MOVES.map((hotel) => averageLoss(night, { team: 'look', hotel }))) / firstMoves(night)[0]!.cost);
    expect(looks.filter((ratio) => ratio > 1.1).length).toBeGreaterThanOrEqual(3);
    expect(Math.max(...looks)).toBeLessThan(1.5);
  });

  it('always beats doing nothing', () => {
    for (const night of Object.values(all)) {
      const nothing = CAUSES.reduce((sum, cause) => sum + night.odds[cause] * callIt(startIncident(cause), night.guests).loss, 0);
      expect(firstMoves(night)[0]!.cost).toBeLessThan(nothing / 2);
    }
  });

  it('draws the causes as often as it says', () => {
    for (const night of Object.values(all)) {
      const drawn = Array.from({ length: 4000 }, (_, seed) => drawCause(night, seed));
      for (const cause of CAUSES) expect(drawn.filter((one) => one === cause).length / 4000).toBeCloseTo(night.odds[cause], 1);
      expect(CAUSES.reduce((sum, cause) => sum + night.odds[cause], 0)).toBeCloseTo(1);
    }
  });

  it('starts with calls that are not all the same', () => {
    const runs = [0, 1, 2, 3].map(runOf);
    expect(new Set(runs.map(({ first }) => first)).size).toBe(3);
    expect(new Set(runs.map(({ night }) => night)).size).toBe(4);
    expect(runOf(2)).toEqual(runOf(2));
  });
});

describe('the average the player is told', () => {
  /** Plays a night by hand: look first, then the right change, with the doors at the desk until it works. */
  it('is what a careful player pays', () => {
    const { odds, guests } = nights.yesterday;
    const paid = CAUSES.map((cause) => {
      const fix = { team: causes[cause].fix, hotel: 'desk' } as const;
      let now = playQuarter(startIncident(cause), guests, { team: 'look', hotel: 'desk' });
      if (cause === 'version') now = playQuarter(now, guests, { ...fix, hotel: 'open' });
      else now = playQuarter(playQuarter(now, guests, cause === 'model' ? fix : { ...fix, hotel: 'stop' }), guests, { team: null, hotel: 'open' });
      return odds[cause] * callIt(now, guests).loss;
    });
    expect(averageLoss(nights.yesterday, { team: 'look', hotel: 'desk' })).toBeCloseTo(paid.reduce((a, b) => a + b));
  });

  it('is never better than knowing the cause', () => {
    for (const night of Object.values(all)) for (const { cost } of firstMoves(night)) expect(cost).toBeGreaterThanOrEqual(averageNight(night, ['alarm']) - 1e-9);
  });
});

describe('what the player can see', () => {
  it('says nothing about the cause in the two bookings', () => {
    for (const cause of CAUSES) expect(JSON.stringify(traces(cause, 'Version 8'))).not.toMatch(/cause|bug|crash|because|wrong|error/i);
    expect(new Set(CAUSES.map((cause) => JSON.stringify(traces(cause, 'Version 8')))).size).toBe(3);
  });

  it('lets an easy test pass while the system is still broken', () => {
    expect(testPasses(startIncident('version'), 'easy')).toBe(true);
    expect(testPasses(startIncident('version'), 'failed')).toBe(false);
    expect(testPasses(startIncident('model'), 'easy')).toBe(false);
  });

  it('shows nothing while the doors are closed', () => {
    const closed = CAUSES.map((cause) => quarterStory(play(cause, 20, { team: 'look', hotel: 'stop' })));
    expect(new Set(closed.map(({ text }) => text)).size).toBe(1);
    expect(callsIn(play('model', 20, { team: 'look', hotel: 'stop' }).reports[0]!, 'model')).toBe(0);
  });

  it('counts whole guests', () => {
    for (const cause of CAUSES) for (const guests of [4, 20]) for (const hotel of HOTEL_MOVES) expect(Number.isInteger(callsIn(play(cause, guests, { team: 'look', hotel }).reports[0]!, cause))).toBe(true);
  });
});

describe('the rules of the hour', () => {
  it('needs two quarters for a repair, and the team does nothing else meanwhile', () => {
    const one = play('calendar', 20, { team: 'repair', hotel: 'open' });
    expect(one).toMatchObject({ busy: 'repair', works: false, changed: null });
    expect(playQuarter(one, 20, { team: 'rollback', hotel: 'open' })).toMatchObject({ busy: null, works: true, changed: 'repair' });
  });

  it('charges for a wrong change once, and for closed doors always', () => {
    const wrong = play('model', 20, { team: 'rollback', hotel: 'stop' });
    expect(wrong.reports[0]).toMatchObject({ loss: 120, undo: 40, works: false });
    expect(play('version', 20, { team: 'rollback', hotel: 'stop' }).loss).toBe(120);
    expect(play('version', 20, { team: 'rollback', hotel: 'open' }).loss).toBe(0);
  });

  it('loses the rest of the hour when it is called too early', () => {
    const early = callIt(play('model', 20, { team: 'rollback', hotel: 'stop' }), 20);
    expect(early).toMatchObject({ over: true, called: true, works: false, loss: 160 + 3 * 200 });
    expect(callIt(early, 20)).toBe(early);
  });

  it('charges for a change nobody needed, and does not end in the middle of a repair', () => {
    const extra = play('version', 20, { team: 'rollback', hotel: 'open' }, { team: 'backup', hotel: 'open' });
    expect(callIt(extra, 20)).toBe(extra);
    expect(playQuarter(extra, 20, { team: null, hotel: 'open' })).toMatchObject({ works: true, loss: 40 });
  });

  it('shows the version that was running at that time', () => {
    expect(traces('model', 'Version 8', nights.fresh.earlier)[1]).toMatchObject({ time: '11:35', version: 'Version 7' });
  });

  it('ends after an hour whatever the player does', () => {
    for (const cause of CAUSES) for (const team of TEAM_MOVES) for (const hotel of HOTEL_MOVES) {
      const end = play(cause, 20, ...Array.from({ length: 6 }, () => ({ team, hotel })));
      expect(end.over).toBe(true);
      expect(end.reports).toHaveLength(QUARTERS);
      expect(quarterStory(end).text).not.toMatch(/NaN|undefined/);
    }
  });
});

describe('two hours of preparation', () => {
  const sets: Guard[][] = [[]];
  for (const guard of GUARDS) for (const set of [...sets]) if (guardHoursLeft([...set, guard]) >= 0) sets.push([...set, guard]);
  const ranked = (id: keyof typeof forecasts) => [...sets].sort((a, b) => averageNight(forecasts[id], a) - averageNight(forecasts[id], b)).map((set) => set.join('+'));

  it('fits the forecast: another month, another preparation', () => {
    expect(ranked('busy')[0]).toBe('switch');
    expect(ranked('moving')[0]).toBe('alarm+nightly');
    expect(ranked('moving').indexOf('switch')).toBeGreaterThan(4);
  });

  it('always helps', () => {
    for (const night of Object.values(forecasts)) for (const set of sets.slice(1)) expect(averageNight(night, set)).toBeLessThan(averageNight(night, []));
  });
});
