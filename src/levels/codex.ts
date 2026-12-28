import type { PlayableLevel } from '../game/store';
import type { ContractId } from './contracts/contract';
import type { Day } from './frank-week';

export type LiveJob = 'incident' | 'deal' | 'firm' | 'debug' | 'morning' | 'weeks' | 'yesterday' | 'holiday' | 'part' | 'twice' | 'phones' | 'change' | 'doors' | 'rollout';

export interface CodexTerm {
  readonly term: string;
  /** Collected when this level is passed. */
  readonly level?: PlayableLevel;
  /** Or when this day at Frank's is over. */
  readonly day?: Day;
  /** Or when this contract is done. */
  readonly contract?: ContractId;
  /** Or when this step-by-step job was finished once. */
  readonly live?: LiveJob;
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
  { term: 'Context engineering', level: 3, explanation: 'Choosing what goes into the window: what to keep whole, what to summarize, what to leave out.' },
  { term: 'Embedding', level: 4, explanation: 'A list of numbers that stands for meaning. Similar texts get similar numbers.' },
  { term: 'Chunk', level: 4, explanation: 'One piece of a document. Too big wastes tokens, too small loses the meaning.' },
  { term: 'Vector database', level: 4, explanation: 'A place that stores embeddings and quickly finds the closest ones.' },
  { term: 'RAG', level: 4, explanation: 'Retrieval-augmented generation. Find the right documents first, then answer from them.' },
  { term: 'Tool call', level: 5, explanation: 'The model asks your code to run a function, like checking a calendar.' },
  { term: 'Schema', level: 5, explanation: 'The exact shape a tool call must have. Your code sends back anything that does not fit.' },
  { term: 'Agent', level: 5, explanation: 'An LLM in a loop with tools. It works until the goal is reached or a limit stops it.' },
  { term: 'MCP', level: 5, explanation: 'Model Context Protocol. A shared standard for plugging tools and data into AI apps.' },
  { term: 'Human in the loop', level: 5, explanation: 'A person approves risky steps before they happen.' },
  { term: 'Prompt injection', level: 5, explanation: 'Orders hidden in a text the model reads. No filter stops them all, so limit what the agent can do.' },
  { term: 'Evals', level: 6, explanation: 'Tests for AI. Many example cases with a score, run after every change.' },
  { term: 'Regression', level: 6, explanation: 'Something that used to work and broke after a change.' },
  { term: 'Guardrail', level: 6, explanation: 'A check on what goes in or comes out. It helps, but it never catches everything.' },
  { term: 'Tracing', level: 6, explanation: 'A log of every step a request took, so you can see where it went wrong.' },
  { term: 'Acceptance criteria', day: 1, explanation: 'Rules that say when the work is done, or when something may start. Write them down before you see the results. Each one can be checked with a yes or a no.' },
  { term: 'Coding agent', day: 1, explanation: 'An agent that writes and changes code. You tell it what you want, then check what it did.' },
  { term: 'Diff', day: 2, explanation: 'Only the lines that changed. Minus means taken out, plus means put in.' },
  { term: 'Retry', day: 2, explanation: 'Trying again after a failure. Dangerous when the first try worked and only the answer got lost.' },
  { term: 'Idempotency', day: 2, explanation: 'Doing the same thing twice changes nothing more. One number per booking makes a retry safe.' },
  { term: 'Cache', day: 3, explanation: 'A place that keeps an answer and gives it again. Cheap and fast, until the answer gets old.' },
  { term: 'Batch', day: 3, explanation: 'Many requests handed in together and answered later, for a lower price.' },
  { term: 'Recall', contract: 'search', explanation: 'How often the right page is among the ones the search brings back. If it is missing, no model can use it.' },
  { term: 'Hybrid search', contract: 'search', explanation: 'Searching by meaning and by exact words together. One finds “my chain jumps”, the other finds “BX-204”.' },
  { term: 'Reranker', contract: 'search', explanation: 'A small model that reads the pages a search found and puts the best ones first.' },
  { term: 'Least privilege', contract: 'privacy', explanation: 'Give a program or a person only the access the job needs, and nothing more.' },
  { term: 'Audit log', contract: 'privacy', explanation: 'A list of who opened what, and when. It proves what happened, without copying the private text.' },
  { term: 'LLM judge', contract: 'judge', explanation: 'A model that grades the answers of another model. Fast and cheap, but check it against grades from people.' },
  { term: 'Error analysis', contract: 'judge', explanation: 'Reading real mistakes one by one and sorting them into kinds, so you know what to fix first.' },
  { term: 'Backoff', contract: 'capacity', explanation: 'Waiting a little longer before each new try, so a busy service can catch up.' },
  { term: 'Fallback', contract: 'capacity', explanation: 'What the program does when the first way fails: another model, a waiting room or a person.' },
  { term: 'Gradual release', contract: 'capacity', explanation: 'Giving a new version to a few people first. If it breaks, only they notice, and you go back.' },
  { term: 'Workflow', contract: 'planning', explanation: 'Fixed steps written in code, with a model used inside some of them. Easier to test than an agent.' },
  { term: 'Fine-tuning', contract: 'planning', explanation: 'Training a model a bit more on your own examples. Good for a style or a format, bad for facts that change.' },
  { term: 'Incident response', live: 'incident', explanation: 'What you do when a running system fails: limit the damage, look at the evidence, change one thing, test it, tell people.' },
  { term: 'Scope', live: 'deal', explanation: 'What is in your project, and what is not. Write it down before you start, or it grows every week.' },
  { term: 'Margin', live: 'firm', explanation: 'What is left of a client’s money after the costs of that client. All margins together pay the team.' },
  { term: 'Root cause', live: 'debug', explanation: 'The place where a problem starts. The program often stops somewhere else, a few lines later.' },
  { term: 'Validation', live: 'debug', explanation: 'Checking an answer before you use it: first the form, then whether it can be true.' },
  { term: 'Silent failure', live: 'debug', explanation: 'Something goes wrong and nobody gets told. The log looks fine and the answers are wrong.' },
  { term: 'Timeout', live: 'debug', explanation: 'How long a program waits for an answer before it gives up. Too short loses good answers, too long makes everybody wait.' },
  { term: 'Baseline', live: 'morning', explanation: 'What you counted before you changed anything. Without it, nobody can prove that you helped.' },
  { term: 'Structured output', live: 'morning', explanation: 'An answer in a fixed form, such as one name from a list, so that ordinary code can use it.' },
  { term: 'Normalization', live: 'weeks', explanation: 'Writing the same thing in one way before you compare it, such as every code without spaces and in capitals.' },
  { term: 'Scope creep', live: 'weeks', explanation: 'Small extra wishes that nobody pays for. Each one looks tiny, and each one has to be looked after.' },
  { term: 'Opportunity cost', live: 'weeks', explanation: 'What the same hour could have brought somewhere else. A client that pays can still be too expensive.' },
  { term: 'Adoption', live: 'yesterday', explanation: 'How much people really use what you built. A good system that nobody opens helps nobody.' },
  { term: 'Shadow mode', live: 'yesterday', explanation: 'The new system answers next to the old way of working, and nobody acts on its answers yet. Then you compare.' },
  { term: 'Handover', live: 'holiday', explanation: 'Giving your work to somebody else so that it goes on without you: what to do, what to watch, and what they may decide.' },
  { term: 'Approval gate', live: 'holiday', explanation: 'A place in the program where nothing goes on without a yes from a person. In the code it holds. In a prompt it is only a request.' },
  { term: 'Automation bias', live: 'holiday', explanation: 'Trusting a machine because it is usually right. After many good answers people stop reading them.' },
  { term: 'Kill switch', live: 'holiday', explanation: 'A quick way to switch a system off. It only helps if somebody knows that they may use it, and what happens then.' },
  { term: 'Trade-off', live: 'part', explanation: 'Getting more of one thing and less of another. Fewer mistakes can mean more questions, so first decide what matters.' },
  { term: 'Test set', live: 'part', explanation: 'Examples that you replay after every change. Keep some that nobody has seen while building, or you only learn that it knows the old ones.' },
  { term: 'Data drift', live: 'part', explanation: 'The program stays the same, but what goes into it changes: new pages, new words, new customers. Old tests stay green and say nothing about it.' },
  { term: 'Version', live: 'twice', explanation: 'A program as it was at one moment, with a number. A newer one brings every change since then, also the one that you did not want here.' },
  { term: 'Backport', live: 'twice', explanation: 'Taking one repair to an older version, without the rest of the new one. Useful, but it has to be done and tested on its own.' },
  { term: 'Configuration', live: 'twice', explanation: 'Settings that let the same code behave differently for each client. Every setting adds one more case that you have to test.' },
  { term: 'Bottleneck', live: 'phones', explanation: 'The slowest step, where everything has to wait. Making another step faster changes nothing for the person in line.' },
  { term: 'Prompt caching', live: 'phones', explanation: 'The model remembers the beginning of a prompt that stays the same, so it does not have to read it again. Reading gets faster and cheaper, writing does not.' },
  { term: 'Workaround', live: 'phones', explanation: 'A quick way around a problem that does not remove it. It buys time today, and somebody has to remember that the real repair is still to come.' },
  { term: 'Code review', live: 'change', explanation: 'Somebody other than the author reads a change before it goes live. It shows what the code does, but not how a model will behave.' },
  { term: 'Integration test', live: 'change', explanation: 'A test of several parts working together. Each of them can be right alone and still break something with the others.' },
  { term: 'Sample size', live: 'change', explanation: 'How many examples a result stands on. When two models differ on only a few of them, the better score can be luck.' },
  { term: 'Data minimization', live: 'doors', explanation: 'Collecting, keeping and passing on only what the work needs. The less there is, the less can get out.' },
  { term: 'Access control', live: 'doors', explanation: 'Rules in the code that say who may see or change what. Two people can open the same file and see different parts of it.' },
  { term: 'Data retention', live: 'doors', explanation: 'How long data is kept, and where. Deleting one file does not delete the copies in backups, logs and other companies.' },
  { term: 'Maintenance', live: 'rollout', explanation: 'The work that comes back after something is built: questions, repairs, changes from outside. It never ends, and it grows with every client.' },
  { term: 'Runbook', live: 'rollout', explanation: 'Written steps for work that comes back, so that somebody else can do it. A good one also says when to stop and ask for help.' },
  { term: 'Capacity planning', live: 'rollout', explanation: 'Comparing the work that will come with the hours you have, before you say yes. The busiest week decides, not the average one.' },
];
