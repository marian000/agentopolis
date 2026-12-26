import { contracts } from './contracts';
import type { ContractId, PortraitInfo } from './contracts/contract';
import { debugPerson, debugPlace } from './debug';
import { directors } from './deal';
import { firmPortrait } from './firm';
import { incidentPlace } from './incident';
import type { EpisodeId } from './road';

/** Other clients beside the road. Each opens after the episode that prepares the player for it. Their money stays out of the player's firm. */
export type JobId = 'frank' | 'deal' | 'firm' | 'incident' | 'debug' | ContractId;

export interface Job {
  readonly id: JobId;
  /** The episode it opens after. */
  readonly after: EpisodeId;
  readonly client: string;
  readonly title: string;
  readonly person: string;
  /** Frank has his own drawing. */
  readonly look: PortraitInfo | null;
  /** What somebody who has finished it knows, in one sentence. */
  readonly learned: string;
}

const contract = (id: ContractId, after: EpisodeId, learned: string): Job => {
  const { client, title, person, portrait } = contracts[id];
  return { id, after, client, title, person, look: portrait, learned };
};

/** In the order in which they open. */
export const practice: readonly Job[] = [
  {
    id: 'frank', after: 'weeks', client: 'A week at Frank’s', title: 'Three days, one plan, then it snows', person: 'Frank', look: null,
    learned: 'A plan that works on a quiet day still has to survive the busy one.',
  },
  {
    id: 'deal', after: 'weeks', client: 'Sky Travel', title: 'What do you promise?', person: directors.board.name, look: directors.board.portrait,
    learned: 'Write down what is in the promise and what is not, before anybody signs.',
  },
  contract('capacity', 'yesterday', 'Before you change something for everybody, know how you would take it back.'),
  {
    id: 'incident', after: 'yesterday', client: 'Harbor Hotel', title: 'The phone rings: a crisis, quarter by quarter', person: 'Grace', look: incidentPlace.portrait,
    learned: 'In a crisis, limit the damage first. Then look for the cause.',
  },
  {
    id: 'debug', after: 'yesterday', client: 'Willow Vet', title: 'Find the line: three broken programs', person: debugPerson, look: debugPlace.portrait,
    learned: 'The line that stops is often not the line that is wrong. Walk back to where the wrong value began.',
  },
  contract('privacy', 'holiday', 'What the model never receives, nobody can talk out of it.'),
  contract('planning', 'holiday', 'Ask first if the job needs an agent at all.'),
  {
    id: 'firm', after: 'holiday', client: 'Your firm', title: 'Three months, three clients, one bank', person: 'Sofia', look: firmPortrait,
    learned: 'A client is worth what is left after the costs, not the price on the contract.',
  },
  contract('search', 'part', 'Measure what the search found before you blame the model.'),
  contract('judge', 'part', 'A model that grades answers needs a test too.'),
];
