import { smooth } from './plan';

/** The light of the day, by hour. Pure numbers, so it can be checked without a screen. */

type Rgb = readonly [number, number, number];
export interface Light {
  /** Towards the sun, or towards the moon at night. */
  readonly sun: readonly [x: number, y: number, z: number];
  readonly sunColor: Rgb;
  readonly sunPower: number;
  readonly sky: Rgb;
  readonly skyPower: number;
  readonly ground: Rgb;
  /** Behind everything, and what far water fades into. */
  readonly haze: Rgb;
  readonly water: Rgb;
  /** 0 by day, 1 when it is dark. */
  readonly night: number;
}

const hex = (color: string): Rgb => {
  const value = parseInt(color.slice(1), 16);
  return [(value >> 16) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255];
};

interface Key {
  readonly hour: number;
  readonly sun: string;
  readonly power: number;
  readonly sky: string;
  readonly skyPower: number;
  readonly ground: string;
  readonly haze: string;
  readonly water: string;
}
const NIGHT = { sun: '#a3b4ff', power: 1.25, sky: '#7484e0', skyPower: 1.75, ground: '#5a4a80', haze: '#232a63', water: '#22367f' } as const;
const keys: readonly Key[] = [
  { hour: 0, ...NIGHT },
  { hour: 4.6, ...NIGHT },
  { hour: 5.6, sun: '#ff9d6b', power: 0.35, sky: '#9a8fd0', skyPower: 1.2, ground: '#6a5a7a', haze: '#d9a4a8', water: '#5f78b8' },
  { hour: 7.2, sun: '#ffc68a', power: 2.6, sky: '#b9d4ff', skyPower: 1.35, ground: '#c0a48c', haze: '#f6d7bd', water: '#4a9fc4' },
  { hour: 9.5, sun: '#ffe9c4', power: 3.3, sky: '#c4e2ff', skyPower: 1.45, ground: '#c8b49a', haze: '#cfe8f5', water: '#3aa5cc' },
  { hour: 13, sun: '#fff6e4', power: 3.5, sky: '#c8e6ff', skyPower: 1.5, ground: '#cbb9a0', haze: '#bfe4f7', water: '#2f9fcf' },
  { hour: 16.8, sun: '#ffe0a8', power: 3.3, sky: '#c4dcff', skyPower: 1.35, ground: '#cbab8a', haze: '#dfe3ea', water: '#3a98c4' },
  { hour: 19, sun: '#ff9c57', power: 2.5, sky: '#a9a4e6', skyPower: 1.2, ground: '#a87a72', haze: '#f3b08f', water: '#5a7dbd' },
  { hour: 20.2, sun: '#ff7f66', power: 0.35, sky: '#a09cec', skyPower: 1.6, ground: '#8a6684', haze: '#9a6fa8', water: '#2f4c9e' },
  { hour: 21.8, ...NIGHT },
  { hour: 24, ...NIGHT },
];

const mix = (a: number, b: number, part: number) => a + (b - a) * part;
const blend = (a: string, b: string, part: number): Rgb => {
  const [from, to] = [hex(a), hex(b)];
  return [mix(from[0], to[0], part), mix(from[1], to[1], part), mix(from[2], to[2], part)];
};

const SUNRISE = 5.4;
const SUNSET = 20.4;

export function lightAt(hour: number): Light {
  const next = Math.max(1, keys.findIndex((key) => key.hour > hour));
  const [a, b] = [keys[next - 1]!, keys[next]!];
  const part = (hour - a.hour) / (b.hour - a.hour);
  const isDay = hour > SUNRISE && hour < SUNSET;
  // The sun goes from the east over the water to the west, and is never quite above the roofs, so walls keep their light.
  const turn = ((hour - SUNRISE) / (SUNSET - SUNRISE)) * Math.PI;
  const sun = isDay ? ([Math.cos(turn) * 0.95, 0.34 + Math.sin(turn) * 0.72, 0.42 + Math.sin(turn) * 0.28] as const) : ([-0.45, 0.8, 0.5] as const);
  // Between the sun and the moon there is a moment without either.
  const gap = Math.min(1, Math.min(Math.abs(hour - SUNRISE), Math.abs(hour - SUNSET)) / 0.5);
  return {
    sun,
    sunColor: blend(a.sun, b.sun, part),
    sunPower: mix(a.power, b.power, part) * gap,
    sky: blend(a.sky, b.sky, part),
    skyPower: mix(a.skyPower, b.skyPower, part),
    ground: blend(a.ground, b.ground, part),
    haze: blend(a.haze, b.haze, part),
    water: blend(a.water, b.water, part),
    night: Math.max(1 - smooth(5.2, 6.8, hour), smooth(18.2, 20.6, hour)),
  };
}
