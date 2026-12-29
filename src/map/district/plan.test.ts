import { describe, expect, it } from 'vitest';
import dictionary from '../../i18n/ro';
import { placeName, shopTexts } from '../../levels/district';
import { arc, eyeOf, firstLook, ISLAND, LOTS, lots, nameSpot, placeNames, projected, ROAD } from './plan';

/** The map on a computer at 1280×720, on a tablet, on a phone on its side and on two upright. */
const SIZES = [[828, 460], [616, 460], [788, 340], [351, 400], [366, 400]] as const;

describe('the 3D street', () => {
  it('has houses that stand apart, on the island and off the road', () => {
    for (const a of LOTS) {
      const p = lots[a];
      expect(p.x).toBeGreaterThan(ROAD.west + ROAD.half);
      expect(p.x + p.width).toBeLessThan(ROAD.east - ROAD.half);
      expect(p.z).toBeGreaterThan(ISLAND.north);
      for (const b of LOTS) if (a < b) {
        const q = lots[b];
        expect(p.x + p.width <= q.x || q.x + q.width <= p.x || p.z + p.depth <= q.z || q.z + q.depth <= p.z).toBe(true);
      }
    }
    expect(lots.nora2.x - lots.nora.x - lots.nora.width).toBeLessThan(2);
  });

  it('shows every door from the first camera', () => {
    for (const [width, height] of SIZES) {
      const look = firstLook(width, height);
      const eye = eyeOf(look);
      for (const id of LOTS) {
        const { x, z, width: w, depth } = lots[id];
        for (let i = 1; i < 10; i++) for (const y of [0.5, 1.5, 2.8]) {
          const door = [x + (w * i) / 10, y, z + depth + 0.05] as const;
          const [a, b] = projected(look, width, height, door);
          expect(a > 0 && a < width && b > 0 && b < height).toBe(true);
          for (let part = 0; part < 0.4; part += 0.002) {
            const [px, py, pz] = [0, 1, 2].map((n) => door[n]! + (eye[n]! - door[n]!) * part) as [number, number, number];
            const hidden = LOTS.find((other) => { const o = lots[other]; return px > o.x && px < o.x + o.width && pz > o.z && pz < o.z + o.depth && py < o.height; });
            expect(hidden && `${hidden} hides ${id}`).toBeUndefined();
          }
        }
      }
    }
  });

  it('keeps the short names apart and in the picture, in both languages', () => {
    for (const [width, height] of SIZES) for (const isRomanian of [false, true]) {
      const look = firstLook(width, height);
      const names = LOTS.map((id) => {
        const text = isRomanian ? dictionary[placeName[id]] ?? placeName[id] : placeName[id];
        const [x, y] = projected(look, width, height, nameSpot(id));
        // The widest second line is a time with a word in front. Suppliers and the flat have none.
        const second = id in shopTexts ? (width < 560 || height < 400 ? 78 : 94) : 44;
        return { id, x, y, width: Math.max(text.length * 8 + 16, second), height: 44 };
      });
      const places = placeNames(names, width, height);
      for (const a of names) {
        const [ax, ay] = places[a.id]!;
        expect(ax >= 0 && ax + a.width <= width && ay >= 0 && ay + a.height <= height).toBe(true);
        // In the front row a name stands below its door, never on it.
        if (lots[a.id].row === 'front') expect(ay, `${a.id} at ${width}`).toBeGreaterThanOrEqual(Math.floor(a.y));
        for (const b of names) if (a.id < b.id) {
          const [bx, by] = places[b.id]!;
          expect(ax + a.width <= bx || bx + b.width <= ax || ay + a.height <= by || by + b.height <= ay, `${a.id} and ${b.id} at ${width}`).toBe(true);
        }
      }
    }
  });

  it('draws a line from roof to roof that goes over the houses', () => {
    const line = arc('miller', 'rosa');
    expect(line[0]![0]).toBeCloseTo(lots.miller.x + lots.miller.width / 2);
    expect(line.at(-1)![2]).toBeCloseTo(lots.rosa.z + lots.rosa.depth / 2);
    expect(Math.max(...line.map(([, y]) => y))).toBeGreaterThan(lots.rosa.height + 5);
  });
});
