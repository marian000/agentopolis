import { useState } from 'react';
import { choose } from '../../game/fairview';
import { backNames, clauseText, frontText, nameOf, signedText, whenText } from '../../levels/fairview';
import type { Back, Face, Step, Town, Visible, Work } from '../../sim/fairview';

/** What every page of Fairview gets: what may be shown, and the way to act. */
export interface Desk {
  /** The truth is in here too. Only the ending may read it. */
  readonly town: Town;
  readonly work: Work;
  readonly now: Visible;
  readonly act: (step: Step) => boolean;
}
const LAYERS = ['paper', 'scan', 'register'] as const;
const layerNames = { paper: 'Paper', scan: 'Scan', register: 'Register' } as const;

const Front = ({ deed }: { deed: Face }) => (
  <div className={`fv-sheet fv-${deed.front}`}>
    <b>DEED No. {deed.no}</b>
    <p>{frontText(deed)}</p>
    <p>{signedText(deed.year)}</p>
    <i className="fv-seal" aria-hidden="true" />
  </div>
);
const Reverse = ({ deed, back }: { deed: Face; back: Back }) => <div className={`fv-sheet fv-back fv-${back}`}>{back === 'nothing' ? <p>(empty)</p> : <p>{clauseText(deed.lot)}</p>}</div>;

/** One deed on paper, as images and in the register. Nothing here says whether the three agree. */
function Layers({ deed, at, hasTurned, act }: { deed: Face; at: number; hasTurned: boolean; act: Desk['act'] }) {
  const [layer, setLayer] = useState<(typeof LAYERS)[number]>('paper');
  const [isTurned, setTurned] = useState(false);
  function turn() {
    if (!hasTurned) act({ kind: 'look', deed: at, side: 'back' });
    setTurned(!isTurned);
  }
  return (
    <>
      <div className="fv-tabs fv-narrow" role="group" aria-label="What to look at">
        {LAYERS.map((id) => <button key={id} type="button" className="nl-button" aria-pressed={layer === id} onClick={() => setLayer(id)}>{layerNames[id]}</button>)}
      </div>
      <div className={`fv-layers fv-on-${layer}`}>
        <section className="fv-paper" aria-label="The paper">
          <h3>The paper</h3>
          {isTurned && deed.back !== null ? <Reverse deed={deed} back={deed.back} /> : <Front deed={deed} />}
          <button type="button" className="nl-button" onClick={turn}>{isTurned ? 'Turn it to the front' : 'Turn it over'}</button>
          <p className="nl-soft">Slip on the crate: <b>{whenText(deed)}</b></p>
        </section>
        <section className="fv-scan" aria-label="The scan">
          <h3>The scan</h3>
          {deed.images === null ? <button type="button" className="nl-button" onClick={() => act({ kind: 'look', deed: at, side: 'scan' })}>Open the file</button> : (
            <>
              <p>{deed.images === 1 ? '1 image in the file' : '2 images in the file'}</p>
              <div className="fv-images">
                <div><Front deed={deed} /><small>Image 1</small></div>
                {deed.images === 2 && <div><Reverse deed={deed} back={deed.back!} /><small>Image 2</small></div>}
              </div>
            </>
          )}
        </section>
        <section className="fv-register" aria-label="The register">
          <h3>The register</h3>
          <dl>
            <div><dt>Deed</dt><dd>{deed.no}</dd></div>
            <div><dt>Buyer</dt><dd>{nameOf(deed.people[1])}</dd></div>
            <div><dt>Right of way</dt><dd><b>{deed.clause ? 'yes, 12 feet, image 2' : 'none noted'}</b></dd></div>
            <div><dt>Confidence</dt><dd>{deed.confidence}%</dd></div>
          </dl>
        </section>
      </div>
    </>
  );
}

export function Deeds({ desk: { work, now: { deeds }, act }, open }: { desk: Desk; open: number }) {
  return (
    <>
      <div className="fv-tabs" role="group" aria-label="Which deed">
        {deeds.map(({ no }, at) => <button key={no} type="button" className="nl-button" aria-pressed={at === open} onClick={() => choose({ deed: at })}><span>Deed {no}</span><small>{at < 2 ? 'found by Naomi' : 'you asked for it'}</small></button>)}
      </div>
      <Layers key={open} deed={deeds[open]!} at={open} hasTurned={work.looked.back.includes(open)} act={act} />
    </>
  );
}

/** What was opened, and nothing about what it means. */
export const Notes = ({ deeds }: { deeds: readonly Face[] }) => (
  <ul className="fv-notes">
    {deeds.map((deed) => (
      <li key={deed.no}>
        <b>{deed.no}</b>
        <span>{whenText(deed)}</span>
        <span>{deed.back === null ? 'Back: not looked at' : <>Back: <b>{backNames[deed.back]}</b></>}</span>
        <span>{deed.images === null ? 'Scan: not opened' : deed.images === 1 ? 'Scan: 1 image' : 'Scan: 2 images'}</span>
      </li>
    ))}
  </ul>
);
