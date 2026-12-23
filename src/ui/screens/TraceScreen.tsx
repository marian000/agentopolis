import { useMemo, useState } from 'react';
import type { SavedRun } from '../../game/store';
import { level2 } from '../../levels/level-2';
import { answerQuality, DIFFICULTY, MODELS, type ModelKind } from '../../sim/quality';
import { createRequests, simulate, type CustomerRequest, type SimulationEvent } from '../../sim/simulation';
import { tokenize } from '../../sim/tokenizer';
import truckEasy from '../art/truck-easy.svg';
import truckHard from '../art/truck-hard.svg';
import { credits } from '../format';
import { LinkButton, ScreenHead } from '../parts';

type Filter = 'all' | 'wrong' | 'hard';
const filters: readonly { id: Filter; label: string }[] = [
  { id: 'wrong', label: 'Not solved' },
  { id: 'hard', label: 'Hard' },
  { id: 'all', label: 'All' },
];
const modelName: Readonly<Record<ModelKind, string>> = {
  'small-model': 'small model',
  'large-model': 'large model',
};

function messageOf({ id, kind }: CustomerRequest) {
  const messages = level2.messages[kind];
  return messages[id % messages.length]!;
}

export function TraceScreen({ run }: { run: SavedRun }) {
  const trips = useMemo(() => {
    const requests = createRequests(level2.requests, run.seed);
    const events = Map.groupBy(simulate(run.design, requests, run.seed), (event) => event.requestId);
    return requests.map((request) => {
      const steps = events.get(request.id) ?? [];
      const solved = steps.some((step) => step.type === 'delivered' && step.correct);
      return { request, steps, solved };
    });
  }, [run]);

  const matching = (filter: Filter) =>
    trips.filter(({ request, solved }) =>
      filter === 'wrong' ? !solved : filter === 'hard' ? request.kind === 'hard' : true,
    );
  const [filter, setFilter] = useState<Filter>(() => (matching('wrong').length > 0 ? 'wrong' : 'all'));
  const [position, setPosition] = useState(0);
  const shown = matching(filter);
  const trip = shown[Math.min(position, shown.length - 1)];

  return (
    <div className="screen on-sky">
      <ScreenHead title="Trace one request" note="From your last run, step by step">
        <LinkButton to="#/level/2">Back to the city</LinkButton>
      </ScreenHead>
      <div className="row">
        <div className="choice" role="group" aria-label="Which requests to show">
          {filters.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={filter === id}
              disabled={matching(id).length === 0}
              onClick={() => {
                setFilter(id);
                setPosition(0);
              }}
            >
              {label} ({matching(id).length})
            </button>
          ))}
        </div>
        <button type="button" className="button light" disabled={position === 0} onClick={() => setPosition(position - 1)}>
          Previous
        </button>
        <button
          type="button"
          className="button light"
          disabled={position >= shown.length - 1}
          onClick={() => setPosition(position + 1)}
        >
          Next
        </button>
      </div>
      {trip && <Trip key={trip.request.id} run={run} {...trip} />}
    </div>
  );
}

function Trip({ run, request, steps }: { run: SavedRun; request: CustomerRequest; steps: readonly SimulationEvent[] }) {
  const { design } = run;
  const message = messageOf(request);
  const tokens = tokenize(message.question);
  const kindOf = (id: string) => design.buildings.find((b) => b.id === id)!.kind;
  const roadsFrom = (id: string) => design.roads.filter((road) => road.from === id).length;

  const lines: { title: string; text: string }[] = [
    { title: 'Tokenizer', text: `Cuts the message into ${tokens.length} tokens and turns them into numbers.` },
  ];
  let hasPrompt = false;
  let promptBeforeModel = false;
  let used: ModelKind | undefined;

  steps.forEach((step, i) => {
    const kind = kindOf(step.buildingId);
    if (step.type === 'answered') {
      used = kind as ModelKind;
      promptBeforeModel = hasPrompt;
      lines.push({
        title: used === 'small-model' ? 'Small model' : 'Large model',
        text: `Writes an answer with a ${Math.round(step.quality * 100)}% chance of being right. Costs ${credits(step.cost)}.`,
      });
    } else if (step.type === 'delivered') {
      lines.push({
        title: 'Reply',
        text: step.correct ? `“${message.right}” Correct.` : `“${message.wrong}” Wrong this time.`,
      });
    } else if (step.type === 'lost') {
      lines.push({
        title: 'Lost',
        text:
          step.reason === 'dead-end'
            ? 'There was no road from here, so the customer never got a reply.'
            : 'The truck reached the garage without an answer.',
      });
    } else if (kind === 'system-prompt') {
      hasPrompt = true;
      lines.push({ title: 'System prompt', text: 'Adds the instructions: “Answer briefly. Say so if you are not sure.”' });
    } else if (kind === 'router') {
      const next = steps.slice(i + 1).find((later) => later.type === 'arrived');
      const model = next && kindOf(next.buildingId) === 'large-model' ? 'large model' : 'small model';
      lines.push({ title: 'Router', text: `Marks it as ${request.kind}. Sends it to the ${model}.` });
    }
    if (step.type === 'arrived' && kind !== 'router' && roadsFrom(step.buildingId) > 1) {
      lines.push({ title: 'Fork in the road', text: 'No router here, so the way was picked at random.' });
    }
  });

  return (
    <div className="trace">
      <div>
        <div className="message">
          <img src={request.kind === 'hard' ? truckHard : truckEasy} alt={`A truck with ${request.kind === 'hard' ? 'a hard' : 'an easy'} request`} />
          <p>“{message.question}”</p>
        </div>
        <ol className="steps">
          {lines.map(({ title, text }, i) => (
            <li key={i}>
              <b>{title}</b>
              <span>{text}</span>
            </li>
          ))}
        </ol>
      </div>
      <WhatIf request={request} used={used} hasPrompt={used ? promptBeforeModel : hasPrompt} />
    </div>
  );
}

function WhatIf({ request, used, hasPrompt }: { request: CustomerRequest; used: ModelKind | undefined; hasPrompt: boolean }) {
  const [model, setModel] = useState<ModelKind>(used ?? 'small-model');
  const { ability, cost } = MODELS[model];
  const quality = answerQuality({
    ability,
    difficulty: DIFFICULTY[request.kind],
    clearPrompt: hasPrompt ? 1 : 0,
  });
  const right = Math.round(quality * 100);

  return (
    <section className="card">
      <h2>What if another model got it?</h2>
      <div className="choice" role="group" aria-label="Model">
        {(Object.keys(MODELS) as ModelKind[]).map((kind) => (
          <button key={kind} type="button" aria-pressed={model === kind} onClick={() => setModel(kind)}>
            {kind === 'small-model' ? 'Small model' : 'Large model'}
            {kind === used && ' (used)'}
          </button>
        ))}
      </div>
      <p className="out-of">
        <strong>{right}</strong> out of 100 requests like this get a correct answer from the {modelName[model]}
      </p>
      <div className="dots" aria-hidden="true">
        {Array.from({ length: 100 }, (_, i) => (
          <i key={i} className={i < right ? 'right' : ''} />
        ))}
      </div>
      <p>
        The model picks tokens by chance, so the same question can go right once and wrong the next time. That is why
        engineers test many requests, never just one. These tests are called <b>evals</b>.
      </p>
      <p className="tip bottom">
        Cost of this request: <b>{credits(cost)}</b>
      </p>
    </section>
  );
}
