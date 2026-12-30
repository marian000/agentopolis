import type { Draft, Save } from '../../game/keystone';
import type { Page, Seen, SeenPayment } from '../../levels/keystone';
import { requestText } from '../../levels/keystone-as-code';
import type { Client, Step, Work } from '../../sim/keystone';

/** What every page of Keystone gets: the save, what follows from it, what may be shown, and the ways to act. */
export interface Desk {
  readonly save: Save;
  readonly client: Client;
  readonly work: Work;
  readonly seen: Seen;
  readonly draft: Draft;
  readonly act: (step: Step) => boolean;
  readonly go: (page: Page) => void;
  /** The payment that the player looks at. */
  readonly id: number;
  readonly show: (id: number) => void;
}

/** The request exactly as the agent sends it. It is code, so it stays as it is in every language. */
export function RequestCode({ firm, payment }: { firm: number; payment: SeenPayment }) {
  return <pre className="kw-call" lang="en" role="region" tabIndex={0} aria-label="The request that the agent sends">{requestText(firm, payment)}</pre>;
}
