import { expect, it } from 'vitest';
import { placeCard } from './place';

const card = { width: 340, height: 180 };
const laptop = { width: 1280, height: 720 };

it('goes to the wanted side when there is room', () => {
  expect(placeCard({ left: 24, top: 340, width: 726, height: 300 }, card, laptop, 'right')).toEqual({ left: 766, top: 340 });
  expect(placeCard({ left: 980, top: 90, width: 300, height: 150 }, card, laptop, 'left')).toEqual({ left: 624, top: 90 });
  expect(placeCard({ left: 0, top: 68, width: 1280, height: 350 }, card, laptop, 'below')).toEqual({ left: 470, top: 434 });
});

it('takes another side when the wanted one is full', () => {
  expect(placeCard({ left: 24, top: 600, width: 180, height: 50 }, card, laptop, 'below').top).toBe(404);
});

it('stays on the screen of a phone, whatever the part is', () => {
  const phone = { width: 375, height: 667 };
  for (const side of ['above', 'below', 'left', 'right'] as const) for (const top of [-400, 0, 300, 640]) for (const height of [40, 400, 1200]) {
    const at = placeCard({ left: 16, top, width: 343, height }, card, phone, side);
    expect(at.left).toBeGreaterThanOrEqual(12);
    expect(at.left + card.width).toBeLessThanOrEqual(375 - 12);
    expect(at.top).toBeGreaterThanOrEqual(12);
    expect(at.top + card.height).toBeLessThanOrEqual(667 - 12);
  }
});
