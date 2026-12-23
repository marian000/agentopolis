import { isModel, type CityMap } from '../sim/city';

/** Writes the player's city as the TypeScript an engineer would write. Expects a map without loops. */
export function cityAsCode(map: CityMap): string {
  const kindOf = (id: string) => map.buildings.find((b) => b.id === id)?.kind;
  const stopsAfter = (id: string) => map.roads.filter((r) => r.from === id).map((r) => r.to);
  const indent = (lines: string[]) => lines.map((line) => `  ${line}`);

  interface Known {
    readonly system: boolean;
    readonly reply: boolean;
  }

  function continueFrom(id: string, known: Known): string[] {
    const stops = stopsAfter(id);
    if (kindOf(id) === 'router') {
      const large = stops.find((stop) => kindOf(stop) === 'large-model');
      const small = stops.find((stop) => kindOf(stop) === 'small-model');
      if (large && small) {
        return [
          'if (isHard(request)) {',
          ...indent(visit(large, known)),
          '} else {',
          ...indent(visit(small, known)),
          '}',
        ];
      }
    }
    if (stops.length === 0) return ['// Dead end: no road from here'];
    if (stops.length === 1) return visit(stops[0]!, known);
    return [
      `switch (randomInt(${stops.length})) {`,
      ...stops.flatMap((stop, index) =>
        indent([`case ${index}: {`, ...indent(visit(stop, known)), '}']),
      ),
      '}',
    ];
  }

  function visit(id: string, known: Known): string[] {
    const kind = kindOf(id);
    if (kind === undefined) return [];
    if (kind === 'client') return [known.reply ? 'return reply;' : 'return null; // no answer'];
    if (kind === 'system-prompt') {
      return [
        'const system = "Answer briefly. Say so if you are not sure.";',
        ...continueFrom(id, { ...known, system: true }),
      ];
    }
    if (isModel(kind)) {
      return [
        `${known.reply ? '' : 'let '}reply = await llm({`,
        `  model: "${kind === 'small-model' ? 'small' : 'large'}",`,
        ...(known.system ? ['  system,'] : []),
        '  prompt: request,',
        '});',
        ...continueFrom(id, { ...known, reply: true }),
      ];
    }
    return continueFrom(id, known);
  }

  const start = map.buildings.find((b) => b.kind === 'requests');
  const body =
    start && stopsAfter(start.id).length > 0
      ? visit(start.id, { system: false, reply: false })
      : ['// No roads yet'];
  return ['async function answer(request) {', ...indent(body), '}'].join('\n');
}
