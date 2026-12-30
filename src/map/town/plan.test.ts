import { describe, expect, it } from 'vitest';
import { BLOCK, blockOfFirm, buildingOf, carAt, cellOf, firstLook, hourOf, lotOf, officeFloors, PITCH, placeTags, ringOf, ringsFor, seenAt } from './plan';

const blocks = Array.from({ length: 400 }, (_, i) => cellOf(i));

describe('the plan of the town', () => {
  it('gives every month a block of its own, ring after ring around the office', () => {
    expect(new Set(blocks.map(({ column, row }) => `${column} ${row}`)).size).toBe(blocks.length);
    blocks.forEach((cell, i) => { if (i) expect(ringOf(cell) - ringOf(blocks[i - 1]!)).toBeGreaterThanOrEqual(0); });
  });
  it('gives every firm an address for good, and no two the same', () => {
    const ids = Array.from({ length: 120 }, (_, month) => [0, 1, 2, 3].map((place) => month * 10 + place)).flat();
    expect(new Set(ids.map((id) => JSON.stringify(lotOf(id)))).size).toBe(ids.length);
    expect(ids.every((id) => blockOfFirm(id) > 0)).toBe(true);
  });
  it('keeps every building on its own lot, and the same one every time', () => {
    for (let block = 1; block < 120; block++) for (let place = 0; place < 4; place++) for (const isHall of [null, true, false]) {
      const cell = cellOf(block);
      const { parts, height } = buildingOf(cell, place, isHall);
      expect(buildingOf(cell, place, isHall).parts).toEqual(parts);
      const lot = lotOf((block - 1) * 10 + place);
      for (const part of parts) {
        expect(part.x).toBeGreaterThanOrEqual(lot.x);
        expect(part.x + part.width).toBeLessThanOrEqual(lot.x + lot.width + 0.001);
        expect(part.z).toBeGreaterThanOrEqual(lot.z);
        // The door of a hall stands a little before its wall.
        expect(part.z + part.depth).toBeLessThanOrEqual(lot.z + lot.depth + 1.1);
        expect(part.y + part.height).toBeLessThanOrEqual(height + 0.001);
      }
    }
  });
  it('shows every firm in the first look, on a desk and on a phone', () => {
    for (const month of [0, 3, 11, 35, 119]) for (const aspect of [2.4, 1.6, 0.95]) {
      const look = firstLook(month, aspect);
      for (let m = 0; m <= month; m++) for (let place = 0; place < 4; place++) {
        const { x, z, width, depth } = lotOf(m * 10 + place);
        const [right, up] = seenAt(look, aspect, [x + width / 2, 12, z + depth / 2]);
        expect(Math.max(Math.abs(right), Math.abs(up)), `${month} ${aspect} ${m}`).toBeLessThan(1);
      }
    }
  });
  it('is never smaller than the firms in it', () => {
    for (let month = 0; month < 200; month++) expect(ringsFor(month)).toBeGreaterThan(ringOf(cellOf(month + 1)) + 2);
  });
  it('lets the office grow with the systems, up to a limit', () => {
    expect(officeFloors(30)).toBeGreaterThan(officeFloors(3));
    expect(officeFloors(500)).toBe(officeFloors(60));
  });
  it('makes it later as the hours go, and never night', () => {
    expect(hourOf(0, 160)).toBeLessThan(hourOf(80, 80));
    expect(hourOf(80, 80)).toBeLessThan(hourOf(160, 0));
    expect(hourOf(200, 0)).toBeLessThan(19);
  });
  it('keeps every car on a street', () => {
    for (let car = 0; car < 34; car++) for (let time = 0; time < 200; time += 7) {
      const { x, z } = carAt(car, 4, time);
      const inside = (value: number, pitch: number, size: number) => Math.abs(value - Math.round(value / pitch) * pitch) < size / 2 + 1;
      expect(inside(x, PITCH.x, BLOCK.width) && inside(z, PITCH.z, BLOCK.depth)).toBe(false);
    }
  });
});

describe('the names over the roofs', () => {
  it('never cover each other, and the first ones win', () => {
    const tags = Array.from({ length: 40 }, (_, i) => ({ id: String(i), x: 60 + ((i * 97) % 700), y: 80 + ((i * 53) % 300), width: 130, height: 44 }));
    const placed = Object.values(placeTags(tags, 860, 400));
    expect(placed.length).toBeGreaterThan(12);
    placed.forEach(([x, y], i) => placed.slice(i + 1).forEach(([a, b]) => expect(Math.abs(x - a) >= 130 || Math.abs(y - b) >= 44).toBe(true)));
    expect(placeTags(tags, 860, 400)['0']).toBeDefined();
  });
});
