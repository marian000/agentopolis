import { buildingInfo } from '../levels/buildings';
import { checkMap, isModel, type BuildingKind, type BuildingLimits, type MapProblem } from '../sim/city';
import { expectedScore, meetsGoal, type Goal, type RequestMix, type Score } from '../sim/simulation';
import type { CityDesign, Refusal } from './city-design';

export interface Advice {
  /** Undefined while the map cannot run. */
  readonly score?: Score;
  readonly passes: boolean;
  readonly canRun: boolean;
  /** Says what the problem is, never what to build. */
  readonly hint: string;
}

const nameOf = (kind: BuildingKind) => buildingInfo[kind].name;

function explain(problem: MapProblem): string {
  switch (problem.type) {
    case 'router-needs-two-models':
      return 'A router needs roads to two models, so it has something to choose from.';
    case 'loop':
      return 'These roads go around in a circle, so trucks would never arrive.';
    case 'too-many':
      return `You can only have ${problem.limit} of this building: ${nameOf(problem.kind)}.`;
    default:
      return 'Something is wrong with this map. Clear it and start again.';
  }
}

export const refusalText: Readonly<Record<Refusal, string>> = {
  'tile-taken': 'That spot is taken. Try an empty one.',
  'no-free-path': 'There is no free way for the roads. Leave some room between buildings.',
  'road-into-requests': 'Requests only start there. No road can lead back.',
  'road-from-client': 'The trip ends at the garage. Roads can only lead to it.',
  'makes-loop': 'That road would send trucks around in a circle.',
};

/** Follows every road from the start. */
function explore(design: CityDesign) {
  const reached = new Set<string>();
  const answered = new Set<string>();
  const unanswered = new Set<string>();
  const kinds = new Map(design.buildings.map((b) => [b.id, b.kind]));
  const visit = (id: string, hasAnswer: boolean) => {
    const seen = hasAnswer ? answered : unanswered;
    if (seen.has(id)) return;
    seen.add(id);
    reached.add(id);
    const kind = kinds.get(id);
    if (kind === undefined || kind === 'client') return;
    for (const road of design.roads) {
      if (road.from === id) visit(road.to, hasAnswer || isModel(kind));
    }
  };
  for (const { id, kind } of design.buildings) if (kind === 'requests') visit(id, false);
  const deadEnd = design.buildings.find(
    ({ id, kind }) => kind !== 'client' && reached.has(id) && !design.roads.some((r) => r.from === id),
  );
  const client = design.buildings.find((b) => b.kind === 'client');
  return {
    reached,
    deadEnd,
    arrivesEmpty: client !== undefined && unanswered.has(client.id),
    unused: design.buildings.find(({ id }) => !reached.has(id)),
  };
}

export function advise(
  design: CityDesign,
  level: { requests: RequestMix; goal: Goal; limits: BuildingLimits },
): Advice {
  const blocked = (hint: string): Advice => ({ passes: false, canRun: false, hint });
  const models = design.buildings.filter((b) => isModel(b.kind));

  if (models.length === 0) return blocked('Requests have nowhere to go. Pick a model below and put it on the map.');
  if (!design.roads.some((r) => design.buildings.find((b) => b.id === r.from)?.kind === 'requests')) {
    return blocked('Trucks need a road. Click “Customer requests”, then the building they should visit first.');
  }
  const problem = checkMap(design, level.limits)[0];
  if (problem) return blocked(explain(problem));

  const score = expectedScore(design, level.requests);
  const passes = meetsGoal(score, level.goal);
  const say = (hint: string): Advice => ({ score, passes, canRun: true, hint });
  const { reached, deadEnd, arrivesEmpty, unused } = explore(design);
  const uses = (kind: BuildingKind) => design.buildings.some((b) => b.kind === kind && reached.has(b.id));

  if (deadEnd) return say(`Trucks get stuck at “${nameOf(deadEnd.kind)}”. Where should they go next?`);
  if (arrivesEmpty) return say('Some trucks reach the garage without an answer.');
  if (unused && unused.kind !== 'client') return say(`No truck passes through “${nameOf(unused.kind)}” yet.`);
  if (passes) return say('Looks good. Run the simulation to check.');
  if (uses('small-model') && uses('large-model') && !uses('router')) {
    return say('Easy and hard requests are mixed up at random. What could sort them?');
  }
  if (!uses('system-prompt')) return say('The model is guessing what you want from it. Give it clear instructions.');
  if (score.accuracy >= level.goal.minAccuracy) {
    return say('Great answers, but you overpay for simple questions.');
  }
  if (uses('router')) return say('Close! Check the order: some requests miss the instructions or the sorting.');
  return say('So close! The red requests are too hard for the small model.');
}
