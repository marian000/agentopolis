import { describe, expect, it } from 'vitest';
import { seenAt } from '../town/plan';
import { bluebird } from './bluebird';
import { brightwater } from './brightwater';
import { cedar } from './cedar';
import { depot } from './depot';
import { fairview } from './fairview';
import { harbor } from './harbor';
import { keystone } from './keystone';
import { alongPath } from './pieces';
import { redwood } from './redwood';
import { dayHour, fitLook, type Site } from './site';
import { summit } from './summit';
import { westbridge } from './westbridge';

const sites: Readonly<Record<string, Site>> = { depot, bluebird, brightwater, cedar, fairview, harbor, keystone, redwood, summit, westbridge };
const times = Array.from({ length: 300 }, (_, i) => i * 0.7);

describe.each(Object.entries(sites))('the workplace of %s', (_, site) => {
  const places = Object.entries(site.places);
  it('has no place inside another', () => {
    for (const [id, { block: a }] of places) for (const [other, { block: b }] of places) {
      if (id !== other) expect(a.x + a.width <= b.x || b.x + b.width <= a.x || a.z + a.depth <= b.z || b.z + b.depth <= a.z, `${id} ${other}`).toBe(true);
    }
  });
  it('shows every place from its first look, and the chosen one in the middle part, on a wide and a narrow picture', () => {
    for (const aspect of [0.45, 0.75, 1, 1.5, 1.7]) for (const [id, { block, look }] of places) {
      const middle = [block.x + block.width / 2, block.height / 2, block.z + block.depth / 2] as const;
      const [x, y] = seenAt(fitLook(site.home, aspect), aspect, middle);
      expect(Math.max(Math.abs(x), Math.abs(y)), id).toBeLessThan(0.95);
      const [nearX, nearY] = seenAt(fitLook(look, aspect), aspect, middle);
      expect(Math.max(Math.abs(nearX), Math.abs(nearY)), id).toBeLessThan(0.7);
    }
  });
  it('lets nobody walk through a desk, a rack or a machine', () => {
    for (const walk of site.walks) for (const time of times) {
      const { x, z } = alongPath(walk, time);
      for (const [x0, z0, x1, z1] of site.solid) expect(x > x0 - 0.25 && x < x1 + 0.25 && z > z0 - 0.25 && z < z1 + 0.25, `${x} ${z}`).toBe(false);
    }
  });
  it('always has the same number of copies, and never two people in one place', () => {
    for (const { at } of site.copies) for (const time of times) for (const isMeeting of [true, false]) expect(at(time, isMeeting)).toHaveLength(at(0, false).length);
    const standing = site.copies[0]!.at(0, false).slice(0, -site.walks.length);
    for (const [i, a] of standing.entries()) {
      for (const b of standing.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(0.6);
      for (const walk of site.walks) for (const time of times) {
        const { x, z } = alongPath(walk, time);
        expect(Math.hypot(a.x - x, a.z - z), `${a.x} ${a.z}`).toBeGreaterThan(0.5);
      }
    }
  });
});
it('keeps the hours of a day between morning and late afternoon', () => {
  for (const share of [-1, 0, 0.5, 1, 2]) {
    expect(dayHour(share)).toBeGreaterThan(9);
    expect(dayHour(share)).toBeLessThan(17);
  }
});
