import { describe, expect, it } from 'vitest';
import { BEFORE, DAY } from '../../sim/northline';
import { seenAt } from '../town/plan';
import { BELT, depot, DEPOT_PLACES, depotHour, DOCKS, HALL, WALKS } from './depot';
import { alongPath } from './pieces';
import { fitLook } from './site';

const inside = ({ x, z }: { x: number; z: number }, edge = 0) => x > HALL.west + edge && x < HALL.east - edge && z > HALL.north + edge && z < HALL.south - edge;
const times = Array.from({ length: 400 }, (_, i) => i * 0.7);
/** The two racks and the belt, where nobody can walk. */
const solid = [[-20, -5.6, -6, -4.6], [-20, -2.6, -6, -1.6], [BELT.west, BELT.z - 0.5, BELT.east, BELT.z + 0.5]] as const;

describe('Northline’s depot', () => {
  it('has every place inside its walls, and none in another', () => {
    for (const id of DEPOT_PLACES) {
      const { x, z, width, depth } = depot.places[id].block;
      for (const point of [{ x, z }, { x: x + width, z: z + depth }]) expect(inside(point), id).toBe(true);
      for (const other of DEPOT_PLACES) {
        if (other === id) continue;
        const block = depot.places[other].block;
        expect(x + width <= block.x || block.x + block.width <= x || z + depth <= block.z || block.z + block.depth <= z, `${id} ${other}`).toBe(true);
      }
    }
  });
  it('shows every place from its first look, and the chosen one in the middle part, on a wide and a narrow picture', () => {
    for (const aspect of [0.75, 1, 1.5, 1.7]) {
      for (const id of DEPOT_PLACES) {
        const { block, look } = depot.places[id];
        const middle = [block.x + block.width / 2, block.height / 2, block.z + block.depth / 2] as const;
        const [x, y] = seenAt(fitLook(depot.home, aspect), aspect, middle);
        expect(Math.max(Math.abs(x), Math.abs(y)), id).toBeLessThan(0.95);
        const [nearX, nearY] = seenAt(fitLook(look, aspect), aspect, middle);
        expect(Math.max(Math.abs(nearX), Math.abs(nearY)), id).toBeLessThan(0.7);
      }
    }
  });
  it('lets nobody walk through a rack, a wall or the belt', () => {
    for (const walk of WALKS) for (const time of times) {
      const at = alongPath(walk, time);
      expect(inside(at, 0.5) && at.x < HALL.offices).toBe(true);
      for (const [x0, z0, x1, z1] of solid) expect(at.x > x0 - 0.3 && at.x < x1 + 0.3 && at.z > z0 - 0.3 && at.z < z1 + 0.3).toBe(false);
    }
  });
  it('always has the same number of copies, and no truck in the building or in another truck', () => {
    for (const { at } of depot.copies) for (const time of times) for (const isMeeting of [true, false]) expect(at(time, isMeeting)).toHaveLength(at(0, false).length);
    const trucks = depot.copies[1]!;
    for (const time of times) {
      const spots = trucks.at(time, false);
      for (const [i, one] of spots.entries()) {
        expect(one.z - (one.angle === Math.PI / 2 ? 4.2 : 1.3)).toBeGreaterThan(HALL.south);
        for (const other of spots.slice(i + 1)) expect(Math.abs(one.x - other.x) > 2.7 || Math.abs(one.z - other.z) > 2.7).toBe(true);
      }
    }
    expect(DOCKS.every((x) => x > HALL.west && x < HALL.offices)).toBe(true);
  });
  it('plays its days in daylight', () => {
    for (let used = 0; used <= BEFORE; used++) {
      expect(depotHour(used, DAY)).toBeGreaterThanOrEqual(8);
      expect(depotHour(used, DAY)).toBeLessThan(17);
    }
  });
});
