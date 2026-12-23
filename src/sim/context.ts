export type Treatment = 'keep' | 'summarize' | 'drop';

/** Something from the past that may go into the window. */
export interface ContextBlock {
  readonly id: string;
  readonly label: string;
  /** What is inside, in a few words. */
  readonly text: string;
  readonly summary: string;
  readonly tokens: number;
  readonly summaryTokens: number;
  /** What the model knows if it reads the whole block, or only its summary. */
  readonly facts: readonly string[];
  readonly summaryFacts: readonly string[];
  /** Documents your code adds again every time. They never fall out. */
  readonly pinned?: boolean;
}

export interface ContextQuestion {
  readonly text: string;
  readonly right: string;
  /** Checked in order. The first missing fact decides the wrong reply. */
  readonly needs: readonly { readonly fact: string; readonly reply: string; readonly why: string }[];
}

export interface WindowSizes {
  readonly window: number;
  readonly systemPrompt: number;
  readonly question: number;
  readonly replyRoom: number;
}

export interface ContextPart {
  readonly id: string;
  readonly label: string;
  readonly tokens: number;
  readonly facts: readonly string[];
  readonly pinned: boolean;
}

export interface FilledWindow {
  readonly parts: readonly ContextPart[];
  readonly fallen: readonly ContextPart[];
  readonly used: number;
}

export type Treatments = Readonly<Record<string, Treatment>>;

/** Fills the window for one question. When it is too full, the oldest parts fall out first. */
export function fillWindow(
  blocks: readonly ContextBlock[],
  treatments: Treatments,
  earlierQuestions: number,
  sizes: WindowSizes,
): FilledWindow {
  const past = blocks.flatMap((block): ContextPart[] => {
    const { id, pinned = false } = block;
    switch (treatments[id] ?? 'keep') {
      case 'keep':
        return [{ id, label: block.label, tokens: block.tokens, facts: block.facts, pinned }];
      case 'summarize':
        return [{ id, label: block.summary, tokens: block.summaryTokens, facts: block.summaryFacts, pinned }];
      case 'drop':
        return [];
    }
  });
  const turns = Array.from({ length: earlierQuestions }, (_, i): ContextPart => ({
    id: `turn-${i + 1}`,
    label: `Question ${i + 1} and its answer`,
    tokens: sizes.question + sizes.replyRoom,
    facts: [],
    pinned: false,
  }));

  let parts = [...past, ...turns];
  const fallen: ContextPart[] = [];
  const always = sizes.systemPrompt + sizes.question + sizes.replyRoom;
  const used = () => always + parts.reduce((sum, part) => sum + part.tokens, 0);
  while (used() > sizes.window) {
    const oldest = parts.find((part) => !part.pinned);
    if (!oldest) break;
    fallen.push(oldest);
    parts = parts.filter((part) => part !== oldest);
  }
  return { parts, fallen, used: used() };
}

export interface ContextTurn extends FilledWindow {
  readonly correct: boolean;
  readonly reply: string;
  readonly why: string;
}

/** Asks all the questions in one conversation, so the window gets fuller every time. */
export function playConversation(
  blocks: readonly ContextBlock[],
  treatments: Treatments,
  questions: readonly ContextQuestion[],
  sizes: WindowSizes,
): ContextTurn[] {
  return questions.map((question, i) => {
    const filled = fillWindow(blocks, treatments, i, sizes);
    const known = new Set(filled.parts.flatMap((part) => part.facts));
    const missing = question.needs.find(({ fact }) => !known.has(fact));
    return missing
      ? { ...filled, correct: false, reply: missing.reply, why: missing.why }
      : { ...filled, correct: true, reply: question.right, why: 'Everything it needed was in the window.' };
  });
}

export const totalTokens = (turns: readonly ContextTurn[]) => turns.reduce((sum, turn) => sum + turn.used, 0);
