import type { RefObject } from 'react';
import type { QuarterView } from '../../map/quarter/quarter-view';

/** The buttons that move the camera, for people without a mouse wheel. */
export const Camera = ({ view, onHome }: { view: RefObject<QuarterView | null>; onHome: () => void }) => (
  <div className="quarter-camera" role="group" aria-label="Camera">
    <button type="button" aria-label="Zoom in" onClick={() => view.current?.zoom(0.8)}>+</button>
    <button type="button" aria-label="Zoom out" onClick={() => view.current?.zoom(1.25)}>−</button>
    <button type="button" aria-label="Turn left" onClick={() => view.current?.rotate(-0.26)}>↺</button>
    <button type="button" aria-label="Turn right" onClick={() => view.current?.rotate(0.26)}>↻</button>
    <button type="button" aria-label="See everything" onClick={onHome}>⌂</button>
  </div>
);
