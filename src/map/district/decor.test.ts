import { describe, expect, it } from 'vitest';
import { SHOPS } from '../../sim/district-city';
import { lightAt } from '../quarter/light';
import { boatAt, boats, bikes, lightHour, walkerAt, WALKERS } from './decor';
import { bushes, lampposts, trees } from './ground';
import { boardSpot } from './life';
import { ISLAND, LOTS, lots, ROAD } from './plan';

const times = Array.from({ length: 900 }, (_, i) => i * 0.37);
const roadAway = (x: number, z: number) => Math.abs(Math.max(ROAD.west - x, x - ROAD.east, ROAD.north - z, z - ROAD.south));

describe('the decor of the 3D street', () => {
  it('lets people walk on the island, off the road and through nothing', () => {
    const posts = [...lampposts.map(([x, z]) => ({ x, z })), ...trees, ...bushes, ...bikes];
    for (const time of times) for (let i = 0; i < WALKERS; i++) {
      const { x, z } = walkerAt(i, time);
      expect(x > ISLAND.west && x < ISLAND.east && z > ISLAND.north && z < ISLAND.south).toBe(true);
      expect(roadAway(x, z)).toBeGreaterThan(ROAD.half + 0.4);
      expect(LOTS.find((id) => { const p = lots[id]; return x > p.x - 0.3 && x < p.x + p.width + 0.3 && z > p.z - 0.3 && z < p.z + p.depth + 0.3; })).toBeUndefined();
      for (const post of posts) expect(Math.hypot(post.x - x, post.z - z)).toBeGreaterThan(0.5);
      for (const shop of SHOPS) {
        const [bx, , bz] = boardSpot(shop);
        expect(Math.abs(bx - x) > 1.2 || Math.abs(bz - z) > 0.4).toBe(true);
      }
    }
  });

  it('keeps boats on the water', () => {
    for (const time of times) for (let i = 0; i < boats.length; i++) {
      const { x, z } = boatAt(i, time);
      expect(Math.max(ISLAND.west - x, x - ISLAND.east, ISLAND.north - z, z - ISLAND.south)).toBeGreaterThan(2);
    }
  });

  it('moves without jumps', () => {
    for (const time of times) {
      for (let i = 0; i < WALKERS; i++) {
        const [a, b] = [walkerAt(i, time), walkerAt(i, time + 0.05)];
        expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeLessThan(0.1);
      }
    }
  });

  it('gives the day a light that always goes on and never gets dark', () => {
    let last = 0;
    for (let hour = 9; hour <= 15; hour += 0.1) {
      expect(lightHour(hour)).toBeGreaterThan(last);
      last = lightHour(hour);
      expect(lightAt(last).night).toBe(0);
      expect(lightAt(last).sunPower).toBeGreaterThan(2.4);
    }
  });
});
