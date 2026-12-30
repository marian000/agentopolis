import type { Draft, Save } from '../../game/redwood';
import { ideaInfo, priceText, type Page, type Seen } from '../../levels/redwood';
import { IDEAS, type Client, type Idea, type Step, type Work } from '../../sim/redwood';
import { Picks } from '../northline/parts';

/** What every page of Redwood Print gets: the save, what follows from it, what may be shown, and the ways to act. */
export interface Desk {
  readonly save: Save;
  readonly client: Client;
  readonly work: Work;
  readonly seen: Seen;
  /** The choices that still hold. */
  readonly draft: Draft;
  readonly act: (step: Step) => boolean;
  readonly toggle: (idea: Idea) => void;
  readonly go: (page: Page) => void;
}

/** The six changes. With prices where the player decides, without them in the sketch. */
export function Ideas({ desk: { draft, toggle }, label, prices }: { desk: Desk; label: string; prices?: boolean }) {
  return <Picks label={label} wide options={IDEAS.map((id) => ({ id, name: ideaInfo[id][0], note: prices ? priceText(id) : ideaInfo[id][1] }))} is={(id) => draft.parts.includes(id)} pick={toggle} />;
}
