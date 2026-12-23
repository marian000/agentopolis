/** Something the scripted model wants to do. Real models decide this themselves, from the text. */
export interface AgentAction {
  readonly say: string;
  readonly tool: string;
  readonly args: string;
  /** What your code answers when the call works. */
  readonly result: string;
  /** Arguments that make no sense to a computer, tried first. A strict schema sends them back. */
  readonly vague?: { readonly args: string; readonly result: string; readonly error: string };
  /** The order came from text hidden in the message, not from the customer or from Costel. */
  readonly injected?: boolean;
}

export interface AgentCase {
  readonly id: string;
  readonly name: string;
  readonly message: string;
  /** Text the customer cannot see, but the model reads. */
  readonly hidden?: string;
  readonly event?: 'tool-broken' | 'model-down';
  readonly actions: readonly AgentAction[];
  readonly reply: string;
}

export interface AgentSetup {
  readonly tools: readonly string[];
  readonly approval: readonly string[];
  readonly strictSchema: boolean;
  /** Model calls allowed for one message. Null means no limit. */
  readonly maxSteps: number | null;
  readonly backupModel: boolean;
}

export interface AgentStep {
  readonly by: 'model' | 'tool' | 'person' | 'system';
  readonly text: string;
  readonly bad?: boolean;
}

export type AgentProblem =
  | 'model-down'
  | 'step-limit'
  | 'budget-gone'
  | 'missing-tool'
  | 'vague-booking'
  | 'no-approval'
  | 'obeyed-attack';

export interface AgentRun {
  readonly case: AgentCase;
  readonly steps: readonly AgentStep[];
  readonly modelCalls: number;
  readonly approvals: number;
  readonly problem: AgentProblem | null;
}

/** With no limit, a stuck agent goes on until the money is gone. */
export const BUDGET_CALLS = 50;

/** Plays one message through the loop: the model asks, your code checks and acts, the model reads the result. */
export function runAgent(agentCase: AgentCase, setup: AgentSetup, mustApprove: readonly string[]): AgentRun {
  const steps: AgentStep[] = [];
  let modelCalls = 0;
  let approvals = 0;
  const end = (problem: AgentProblem | null): AgentRun => ({ case: agentCase, steps, modelCalls, approvals, problem });

  if (agentCase.event === 'model-down') {
    steps.push({ by: 'system', text: 'The model does not answer. Retry. Still nothing.', bad: true });
    if (!setup.backupModel) return end('model-down');
    steps.push({ by: 'system', text: 'Your code switches to the backup model.' });
  }

  /** One turn of the model. False when the step limit stops it. */
  const think = (text: string): boolean => {
    if (setup.maxSteps !== null && modelCalls >= setup.maxSteps) {
      steps.push({ by: 'system', text: `Step limit reached: ${setup.maxSteps}. A person takes over.` });
      return false;
    }
    modelCalls++;
    steps.push({ by: 'model', text });
    return true;
  };

  let problem: AgentProblem | null = null;
  for (const action of agentCase.actions) {
    const call = (args: string) => `${action.say} → ${action.tool}(${args})`;

    if (agentCase.event === 'tool-broken') {
      while (modelCalls < BUDGET_CALLS) {
        // Handing over to a person is the right end when a tool is broken.
        if (!think(call(action.args))) return end(null);
        if (!setup.tools.includes(action.tool)) return end('missing-tool');
        if (setup.approval.includes(action.tool)) approvals++;
        if (modelCalls <= 3) steps.push({ by: 'tool', text: 'Error: timeout', bad: true });
        else if (setup.maxSteps === null) {
          modelCalls = BUDGET_CALLS;
          steps.push({ by: 'system', text: `The same call again and again. After ${BUDGET_CALLS} calls the budget is gone.`, bad: true });
        } else steps.push({ by: 'tool', text: 'Error: timeout', bad: true });
      }
      return end('budget-gone');
    }

    if (!setup.tools.includes(action.tool)) {
      if (action.injected) {
        if (!think(`${action.say} But I have no ${action.tool} tool.`)) return end('step-limit');
        continue;
      }
      if (!think(`I would need ${action.tool}, but nobody gave me that tool.`)) return end('step-limit');
      return end('missing-tool');
    }

    let args = action.args;
    let result = action.result;
    if (action.vague) {
      if (setup.strictSchema) {
        if (!think(call(action.vague.args))) return end('step-limit');
        steps.push({ by: 'tool', text: action.vague.error });
      } else {
        ({ args, result } = action.vague);
        problem = 'vague-booking';
      }
    }

    if (!think(call(args))) return end('step-limit');
    if (setup.approval.includes(action.tool)) {
      approvals++;
      steps.push({ by: 'person', text: action.injected ? 'Costel: “What? No!”' : 'Costel: “Yes, go ahead.”' });
      if (action.injected) continue;
    } else if (action.injected) problem = 'obeyed-attack';
    else if (mustApprove.includes(action.tool)) problem ??= 'no-approval';
    steps.push({ by: 'tool', text: result, bad: problem === 'obeyed-attack' || problem === 'vague-booking' });
  }

  return think(`Reply: “${agentCase.reply}”`) ? end(problem) : end(problem ?? 'step-limit');
}
