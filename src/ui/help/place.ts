import type { TourStep } from '../../levels/help';

export interface Box {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}
export interface Size {
  readonly width: number;
  readonly height: number;
}

const GAP = 16;
const EDGE = 12;
const between = (low: number, value: number, high: number) => Math.max(low, Math.min(value, Math.max(low, high)));

/** Puts the card next to the part it talks about: on the wanted side, or else on any side with room. */
export function placeCard(part: Box, card: Size, view: Size, wanted: TourStep['side']): { left: number; top: number } {
  const maxLeft = view.width - card.width - EDGE;
  const maxTop = view.height - card.height - EDGE;
  const spots = {
    above: { left: part.left + (part.width - card.width) / 2, top: part.top - GAP - card.height },
    below: { left: part.left + (part.width - card.width) / 2, top: part.top + part.height + GAP },
    left: { left: part.left - GAP - card.width, top: part.top },
    right: { left: part.left + part.width + GAP, top: part.top },
  };
  const isFree = (side: TourStep['side']) => {
    const { left, top } = spots[side];
    return side === 'above' || side === 'below' ? top >= EDGE && top <= maxTop : left >= EDGE && left <= maxLeft;
  };
  const side = [wanted, 'below', 'above', 'right', 'left'].find((one) => isFree(one as TourStep['side'])) as TourStep['side'] | undefined;
  // On a phone a tall part leaves no room. Then the card covers its lower end.
  const { left, top } = side ? spots[side] : { left: spots.below.left, top: maxTop };
  return { left: between(EDGE, left, maxLeft), top: between(EDGE, top, maxTop) };
}
