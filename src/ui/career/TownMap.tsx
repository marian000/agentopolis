import { lazy, Suspense, useState } from 'react';
import { choose } from '../../game/career';
import { noOffer, type Desk } from './parts';

const Town = lazy(() => import('./Town'));

/** The town, loaded only when it is needed. Without 3D graphics the lists hold everything, so nothing is lost. */
export function TownMap({ desk, onLetter }: { desk: Desk; onLetter?: (id: number) => void }) {
  const [hasFailed, setFailed] = useState(false);
  if (hasFailed) return null;
  return (
    <Suspense fallback={<div className="ca-town"><div className="ca-canvas" /></div>}>
      <Town desk={desk} onLetter={onLetter ?? ((id) => { choose({ ...noOffer, firm: id }); window.scrollTo(0, 0); })} onFail={() => setFailed(true)} />
    </Suspense>
  );
}
