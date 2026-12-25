import type { Stop } from '../levels/part';
import { place } from './district';

/** Nora's system as a line of machines. Where everything stands, as pure functions, like the other maps. */

export const LINE = { x: 400, y: -78, width: 860, height: 580 } as const;

export function percentOnLine(x: number, y: number, z = 0): { left: string; top: string } {
  const at = place(x, y, z);
  return { left: `${((at.x - LINE.x) / LINE.width) * 100}%`, top: `${((at.y - LINE.y) / LINE.height) * 100}%` };
}

/** Where a request stands on the belt while a stop works on it. */
const belt: Readonly<Record<Stop, number>> = { search: 2.6, rerank: 4.2, pages: 5.1, model: 5.95, check: 7.5, nora: 8.6 };
export const beltAt = (stop: Stop) => {
  const { x, y } = place(belt[stop], 1.56, 12);
  return { x, y };
};
