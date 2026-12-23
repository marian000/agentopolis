import type { AgentSetup } from '../sim/agent';
import type { Treatments } from '../sim/context';
import type { EvalConfig } from '../sim/evals';
import type { LibrarySetup } from '../sim/retrieval';

const text = (value: string) => JSON.stringify(value);
const list = (values: readonly string[]) => `[${values.map(text).join(', ')}]`;

export function contextAsCode(treatments: Treatments): string {
  const parts = Object.entries(treatments).flatMap(([id, treatment]) =>
    treatment === 'drop' ? [] : [treatment === 'keep' ? `    ${id},` : `    await summarize(${id}),`],
  );
  return [
    'async function answer(question) {',
    '  const context = [',
    '    systemPrompt,',
    ...parts,
    '    ...earlierQuestions,',
    '    question,',
    '  ];',
    '  return llm(trimOldest(context, 250));',
    '}',
  ].join('\n');
}

export function libraryAsCode({ documents, chunkSize, pieces, mayNotKnow }: LibrarySetup): string {
  const system = `Answer only from these pieces.${mayNotKnow ? ' If the answer is not there, say you don’t know.' : ''}`;
  return [
    `const docs = await read(${list(documents)});`,
    `const chunks = cut(docs, { by: ${text(chunkSize)} });`,
    'await db.save(chunks, await embed(chunks));',
    '',
    'async function answer(question) {',
    `  const found = await db.closest(await embed(question), ${pieces});`,
    '  return llm({',
    `    system: ${text(system)},`,
    '    prompt: [...found, question],',
    '  });',
    '}',
  ].join('\n');
}

export function agentAsCode({ tools, approval, strictSchema, maxSteps, backupModel }: AgentSetup): string {
  const toolLines = tools.map((tool) => {
    const options = [
      ...(approval.includes(tool) ? ['needsApproval: true'] : []),
      ...(tool === 'create_booking' ? [strictSchema ? 'date: exactDateAndHour' : 'date: anyText'] : []),
    ];
    return `  ${tool}: tool({ ${options.length > 0 ? `${options.join(', ')} ` : ''}}),`;
  });
  const limit = maxSteps === null ? 'true' : `step < ${maxSteps}`;
  return [
    'const tools = {',
    ...toolLines,
    '};',
    '',
    `for (let step = 0; ${limit}; step++) {`,
    `  const reply = await ${backupModel ? 'withBackup(' : ''}llm({ messages, tools })${backupModel ? ')' : ''};`,
    '  if (!reply.toolCall) return reply.text;',
    '  messages.push(await run(reply.toolCall));',
    '}',
    ...(maxSteps === null ? [] : ['return askAPerson();']),
  ].join('\n');
}

export function evalsAsCode({ rules, guardrail }: EvalConfig, ruleTexts: Readonly<Record<string, string>>, tests: readonly string[]): string {
  return [
    'const system = [',
    ...rules.map((rule) => `  ${text(ruleTexts[rule] ?? rule)},`),
    '].join("\\n");',
    '',
    `for (const test of await load(${list(tests)})) {`,
    ...(guardrail === 'off'
      ? ['  const reply = await llm({ system, prompt: test.question });']
      : [
          `  const reply = looksLikeAttack(test.question, ${text(guardrail)})`,
          '    ? "I can’t do that."',
          '    : await llm({ system, prompt: test.question });',
        ]),
    '  report(test, judge(reply, test.expected));',
    '}',
  ].join('\n');
}
