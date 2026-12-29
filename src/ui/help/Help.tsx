import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { create } from 'zustand';
import { noHints } from '../../game/help';
import { askHint, finishTour, useGame } from '../../game/store';
import { hints, ideas, HINTS_PER_PUZZLE, tours, type HintId, type TourId } from '../../levels/help';
import { placeCard, type Box } from './place';

/** What the player has just done, for the steps that wait for it. A step is over when its value changes to something. */
export type Signals = Readonly<Record<string, unknown>>;

/** The place in the strip where the help of the screen appears, so it is always in the same corner. */
const useSlot = create<{ slot: HTMLElement | null }>(() => ({ slot: null }));
const setSlot = (slot: HTMLElement | null) => useSlot.setState({ slot });
export const HelpSlot = () => <div className="help" ref={setSlot} />;

/** The buttons for help on a screen: the tour of its controls, and hints for the puzzle that is open. They stand in the strip. */
export function Help({ tour, puzzle, picked, nameOf = (idea) => ideas[puzzle]![idea]!, active = true, mayStart = true, onReading, signals }: {
  /** Only on the screen whose parts the tour shows. */
  tour?: TourId;
  puzzle: HintId;
  picked: readonly string[];
  /** The name of an idea, for the hint that rules it out. */
  nameOf?: (idea: string) => string;
  /** Can the player change something now? */
  active?: boolean;
  /** False for somebody who has played here before the tour was made. */
  mayStart?: boolean;
  /** Tells a screen with a clock that the player is reading. */
  onReading?: (isReading: boolean) => void;
  signals: Signals;
}) {
  const isNew = useGame(({ toured }) => tour !== undefined && !toured.includes(tour));
  const work = useGame((game) => game.hints[puzzle]) ?? noHints;
  const [step, setStep] = useState<number | null>(isNew && active && mayStart ? 0 : null);
  const [shown, setShown] = useState<HintId | null>(null);
  const tourButton = useRef<HTMLButtonElement>(null);
  const hintButton = useRef<HTMLButtonElement>(null);
  const panel = useId();
  const slot = useSlot((state) => state.slot);
  const isOpen = shown === puzzle;

  // Starting the run in the middle of a tour ends it.
  useEffect(() => {
    if (active || step === null) return;
    setStep(null);
    if (tour) finishTour(tour);
  }, [active, step, tour]);

  const isReading = active && (step !== null || isOpen);
  useEffect(() => {
    onReading?.(isReading);
    return () => onReading?.(false);
  }, [isReading, onReading]);

  if (!active || !slot) return null;

  function endTour() {
    setStep(null);
    if (tour) finishTour(tour);
    tourButton.current?.focus();
  }

  function toggleHints() {
    if (step !== null) {
      setStep(null);
      if (tour) finishTour(tour);
    }
    setShown(isOpen ? null : puzzle);
    if (!isOpen && work.open === 0) askHint(puzzle, picked);
  }

  function closeHints() {
    setShown(null);
    hintButton.current?.focus();
  }

  const { look, ask, not } = hints[puzzle];
  return createPortal(
    <>
      {tour && (
        <button ref={tourButton} type="button" className="show-around" onClick={() => { setShown(null); setStep(0); }}>
          <span>Show me around</span>
        </button>
      )}
      <button ref={hintButton} type="button" aria-expanded={isOpen} aria-controls={panel} onClick={toggleHints}>
        {work.open ? 'Your hints' : 'Give me a hint'}
      </button>
      {isOpen && (
        <section id={panel} className="hints" aria-label="Hints" onKeyDown={(event) => event.key === 'Escape' && closeHints()}>
          <div aria-live="polite">
            <ol>
              {work.open > 0 && <li>{look}</li>}
              {work.open > 1 && <li>{ask}</li>}
              {work.not !== null && (
                <li>
                  <b>Not the best idea: {nameOf(work.not)}.</b> {not[work.not]}
                </li>
              )}
            </ol>
          </div>
          <div className="row">
            {work.open < HINTS_PER_PUZZLE ? (
              <button type="button" className="button yellow" onClick={() => askHint(puzzle, picked)}>
                One more hint
              </button>
            ) : (
              <span>That was the last hint. Now try things out.</span>
            )}
            <button type="button" className="button light-blue" onClick={closeHints}>
              Close
            </button>
          </div>
        </section>
      )}
      {tour && step !== null && <Tour id={tour} step={step} signals={signals} isFirst={step === 0} onStep={setStep} onEnd={endTour} />}
    </>,
    slot,
  );
}

const partOf = (at: string) => document.querySelector(`[data-tour="${at}"]`);

/** Where a part of the screen is now. It can move at any time: the window, the page and the other parts all change. */
function useBox(at: string): Box | null {
  const [box, setBox] = useState<Box | null>(null);
  useLayoutEffect(() => {
    let frame = 0;
    let last = '';
    const look = () => {
      const found = partOf(at)?.getBoundingClientRect();
      const now = found ? [found.left, found.top, found.width, found.height].join() : '';
      if (now !== last) setBox(found ? { left: found.left, top: found.top, width: found.width, height: found.height } : null);
      last = now;
      frame = requestAnimationFrame(look);
    };
    look();
    return () => cancelAnimationFrame(frame);
  }, [at]);
  return box;
}

const RING = 6;

/** One step: a ring around the real control, which stays usable, and a card next to it. */
function Tour({ id, step, signals, isFirst, onStep, onEnd }: {
  id: TourId;
  step: number;
  signals: Signals;
  isFirst: boolean;
  onStep: (step: number) => void;
  onEnd: () => void;
}) {
  const steps = tours[id];
  const { at, side, title, text, until, mayBeGone } = steps[step]!;
  const box = useBox(at);
  const card = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 340, height: 200 });
  const isLast = step === steps.length - 1;

  const signal = until === undefined ? null : (signals[until] ?? null);
  const before = useRef({ step, signal });
  useEffect(() => {
    const isNews = before.current.step === step && before.current.signal !== signal;
    before.current = { step, signal };
    if (isNews && signal) onStep(step + 1);
  }, [signal, step, onStep]);

  // A part that this screen does not have now is left out, unless it is the last one.
  useLayoutEffect(() => {
    if (mayBeGone && !isLast && !partOf(at)) onStep(step + 1);
  }, [at, mayBeGone, isLast, step, onStep]);

  useLayoutEffect(() => {
    const { offsetWidth: width, offsetHeight: height } = card.current ?? { offsetWidth: 340, offsetHeight: 200 };
    if (width !== size.width || height !== size.height) setSize({ width, height });
  });

  useEffect(() => {
    const part = partOf(at);
    const place = part?.getBoundingClientRect();
    if (place && (place.top < 0 || place.bottom > window.innerHeight)) part!.scrollIntoView({ block: place.height > window.innerHeight ? 'start' : 'center' });
    if (isFirst) card.current?.focus();
  }, [at, isFirst]);

  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === 'Escape' && onEnd();
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  });

  const spot = box && placeCard(box, size, { width: document.documentElement.clientWidth, height: window.innerHeight }, side);
  return createPortal(
    <>
      {box && <div className="tour-ring" aria-hidden="true" style={{ left: box.left - RING, top: box.top - RING, width: box.width + 2 * RING, height: box.height + 2 * RING }} />}
      <div ref={card} className="tour-card" role="region" aria-label="How this screen works" tabIndex={-1} style={spot ?? { left: 12, bottom: 12 }}>
        <div aria-live="polite">
          <small>
            Step {step + 1} of {steps.length}
          </small>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>
        <div className="row">
          <button type="button" className="button yellow" onClick={() => (isLast ? onEnd() : onStep(step + 1))}>
            {isLast ? 'Let me play' : 'Next'}
          </button>
          {!isLast && (
            <button type="button" className="button light-blue" onClick={onEnd}>
              Skip the tour
            </button>
          )}
        </div>
      </div>
    </>,
    document.body,
  );
}

/** Shown with a result. It is not a punishment: the next try can go without. */
export function useHintsUsed(...puzzles: readonly HintId[]) {
  return useGame(({ hints: work }) => puzzles.reduce((sum, puzzle) => sum + (work[puzzle]?.open ?? 0), 0));
}

export function HintsUsed({ puzzles }: { puzzles: readonly HintId[] }) {
  const used = useHintsUsed(...puzzles);
  return used > 0 && <p>Hints used: {used}</p>;
}
