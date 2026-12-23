export interface CodexTerm {
  readonly term: string;
  /** Collected when this level is passed. */
  readonly level: number;
  readonly explanation: string;
}

/** The same text as `DOCS/design/ai-codex.md`. */
export const codex: readonly CodexTerm[] = [
  { term: 'LLM', level: 1, explanation: 'Large language model. A program that learned from huge amounts of text how to guess the next token.' },
  { term: 'Token', level: 1, explanation: 'A small piece of text: a word, part of a word or a symbol. Models read, write and charge in tokens.' },
  { term: 'Prompt', level: 1, explanation: 'Everything you send to the model: instructions, documents and your question.' },
  { term: 'Temperature', level: 1, explanation: 'How much chance goes into the pick. Low is predictable, high is surprising.' },
  { term: 'Hallucination', level: 1, explanation: 'An answer that sounds right but is made up.' },
  { term: 'Inference', level: 2, explanation: 'Running a trained model to get an answer. This is the part you pay for.' },
  { term: 'System prompt', level: 2, explanation: 'Standing instructions your app sends with every request.' },
  { term: 'Router', level: 2, explanation: 'Code or a small model that decides which model gets a request.' },
  { term: 'Context window', level: 3, explanation: 'The most tokens a model can handle at once: your text and its reply together.' },
  { term: 'Embedding', level: 4, explanation: 'A list of numbers that stands for meaning. Similar texts get similar numbers.' },
  { term: 'RAG', level: 4, explanation: 'Retrieval-augmented generation. Find the right documents first, then answer from them.' },
  { term: 'Tool call', level: 5, explanation: 'The model asks your code to run a function, like checking a calendar.' },
  { term: 'Agent', level: 5, explanation: 'An LLM in a loop with tools. It works until the goal is reached or a limit stops it.' },
  { term: 'MCP', level: 5, explanation: 'Model Context Protocol. A shared standard for plugging tools and data into AI apps.' },
  { term: 'Human in the loop', level: 5, explanation: 'A person approves risky steps before they happen.' },
  { term: 'Evals', level: 6, explanation: 'Tests for AI. Many example cases with a score, run after every change.' },
  { term: 'Guardrail', level: 6, explanation: 'A check on what goes in or comes out. It helps, but it never catches everything.' },
  { term: 'Tracing', level: 6, explanation: 'A log of every step a request took, so you can see where it went wrong.' },
];
