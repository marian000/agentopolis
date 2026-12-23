import { MODELS, type ModelKind, type RequestKind } from './quality';

export type BuildingKind = 'requests' | 'client' | 'system-prompt' | 'router' | ModelKind;

export interface Building {
  readonly id: string;
  readonly kind: BuildingKind;
}

/** One-way road between two buildings, by id. */
export interface Road {
  readonly from: string;
  readonly to: string;
}

export interface CityMap {
  readonly buildings: readonly Building[];
  readonly roads: readonly Road[];
}

export type BuildingLimits = Readonly<Record<BuildingKind, number>>;

export type MapProblem =
  | { readonly type: 'needs-one'; readonly kind: 'requests' | 'client' }
  | { readonly type: 'duplicate-id'; readonly id: string }
  | { readonly type: 'unknown-building'; readonly road: Road }
  | { readonly type: 'duplicate-road'; readonly road: Road }
  | { readonly type: 'loop' }
  | { readonly type: 'router-needs-two-models'; readonly id: string }
  | { readonly type: 'too-many'; readonly kind: BuildingKind; readonly limit: number };

export function isModel(kind: BuildingKind): kind is ModelKind {
  return Object.hasOwn(MODELS, kind);
}

/** Lists what stops a map from running. Dead ends are allowed: requests get lost there. */
export function checkMap(map: CityMap, limits?: BuildingLimits): MapProblem[] {
  const problems: MapProblem[] = [];
  const count = (kind: BuildingKind) => map.buildings.filter((b) => b.kind === kind).length;

  for (const kind of ['requests', 'client'] as const) {
    if (count(kind) !== 1) problems.push({ type: 'needs-one', kind });
  }

  const ids = new Set<string>();
  for (const { id } of map.buildings) {
    if (ids.has(id)) problems.push({ type: 'duplicate-id', id });
    ids.add(id);
  }

  const roads = new Set<string>();
  for (const road of map.roads) {
    if (!ids.has(road.from) || !ids.has(road.to)) problems.push({ type: 'unknown-building', road });
    const key = JSON.stringify([road.from, road.to]);
    if (roads.has(key)) problems.push({ type: 'duplicate-road', road });
    roads.add(key);
  }

  if (hasLoop(map)) problems.push({ type: 'loop' });

  // With one model a router sorts nothing, and works as a detour that skews a random split.
  const models = new Set(map.buildings.filter((b) => isModel(b.kind)).map((b) => b.id));
  for (const { id, kind } of map.buildings) {
    if (kind !== 'router') continue;
    const choices = new Set(map.roads.filter((r) => r.from === id && models.has(r.to)).map((r) => r.to));
    if (choices.size < 2) problems.push({ type: 'router-needs-two-models', id });
  }

  if (limits) {
    for (const [kind, limit] of Object.entries(limits) as [BuildingKind, number][]) {
      if (count(kind) > limit) problems.push({ type: 'too-many', kind, limit });
    }
  }
  return problems;
}

/** Removes buildings nobody leads to, again and again. Whatever is left is in or behind a loop. */
function hasLoop({ roads }: CityMap): boolean {
  let left = roads;
  for (;;) {
    const targets = new Set(left.map((road) => road.to));
    const next = left.filter((road) => targets.has(road.from));
    if (next.length === left.length) return left.length > 0;
    left = next;
  }
}

/** A checked map, with quick lookups. */
export interface CityPlan {
  readonly start: Building;
  /** Where a request may go next. With more than one stop, it takes any of them at random. */
  nextStops(from: Building, request: RequestKind): readonly Building[];
}

export function planCity(map: CityMap): CityPlan {
  const problems = checkMap(map);
  if (problems.length > 0) throw new Error(`This map cannot run: ${JSON.stringify(problems)}`);

  const byId = new Map(map.buildings.map((building) => [building.id, building]));
  const stops = new Map<string, Building[]>(map.buildings.map(({ id }) => [id, []]));
  for (const { from, to } of map.roads) stops.get(from)!.push(byId.get(to)!);

  return {
    start: map.buildings.find((building) => building.kind === 'requests')!,
    nextStops(from, request) {
      const all = stops.get(from.id)!;
      return from.kind === 'router' ? route(all, request) : all;
    },
  };
}

/**
 * Easy requests go to the cheapest model, hard ones to the most capable.
 * The router only knows models it has a direct road to; `checkMap` makes sure there are two.
 */
function route(stops: readonly Building[], request: RequestKind): readonly Building[] {
  const models = stops.flatMap((stop) =>
    isModel(stop.kind) ? [{ stop, ...MODELS[stop.kind] }] : [],
  );
  const best = models.reduce((a, b) =>
    (request === 'easy' ? b.cost < a.cost : b.ability > a.ability) ? b : a,
  );
  return [best.stop];
}
