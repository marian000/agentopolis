/** A fresh seed for each run. The simulation itself never makes up its own randomness. */
export const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]!;

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A phone or a tablet: fingers, not a mouse. */
export const isTouchScreen = (): boolean => window.matchMedia('(pointer: coarse)').matches;
