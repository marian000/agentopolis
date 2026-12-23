import type { PlayableLevel } from '../game/store';

export interface LevelReport {
  readonly title: string;
  /** One line under the title. Levels 1 and 2 show the player's own numbers instead. */
  readonly result?: string;
  readonly learned: readonly string[];
  readonly simplified: readonly string[];
  readonly mission: string;
  readonly missionFile: string;
}

export const reports: Readonly<Record<PlayableLevel, LevelReport>> = {
  1: {
    title: 'You looked inside an LLM',
    learned: [
      'An LLM writes one token at a time. It scores the options, then one gets picked.',
      'Temperature changes the pick. At 0 you get the same answer every time. Higher up, unlikely tokens get a chance.',
      'The model picks what is likely. It never checks what is true.',
    ],
    simplified: [
      'Our model knows a few words and looks only at the last token. A real one looks at the whole context.',
      'Our tokenizer cuts words by length. A real one learns its pieces from huge amounts of text.',
      'Real models can still change their answer a little at temperature 0.',
    ],
    mission:
      'Write a script that counts the tokens in a text. Then send the same prompt a few times at low and high temperature, if your model lets you set it.',
    missionFile: 'missions/level-1.md',
  },
  2: {
    title: 'The garage runs itself',
    learned: [
      'The biggest model is not always the answer. Send it only the hard work.',
      'Engineers call this model routing.',
      'Clear instructions helped every request, and here they cost nothing extra.',
    ],
    simplified: [
      'Our router is free and never wrong. A real one costs a little and makes mistakes.',
      'Real prices are per token, not per request, so a long system prompt costs money too.',
      'The percentages are made up for the game, not measured on real models.',
    ],
    mission:
      'Write a script that asks two models the same 20 questions. Compare the answers, the cost and the speed.',
    missionFile: 'missions/level-2.md',
  },
  3: {
    title: 'It remembers what matters',
    result: 'Ana got three right answers in one long conversation.',
    learned: [
      'The model does not remember your chat. It sees only what your code puts in the window, every single time.',
      'A long chat pushes the oldest messages out, so an answer can be right now and wrong five messages later.',
      'A good summary keeps the one useful line of a long story. A summary can also lose a detail you need later.',
    ],
    simplified: [
      'Real windows hold many thousands of tokens, not 250. They still fill up, and you pay for all of it.',
      'Here old messages fall out by themselves. Many real APIs return an error, so your code has to trim first.',
      'In a real app a model often writes the summary, and it can get it wrong. Useless text can also confuse a model, even when it fits.',
    ],
    mission: 'Build a small chat that counts its tokens and summarizes the history when it goes over a limit.',
    missionFile: 'missions/level-3.md',
  },
  4: {
    title: 'It looks things up now',
    result: 'Five answers from documents you can check, and one honest “I don’t know”.',
    learned: [
      'RAG finds the right pieces first, then the model answers from them.',
      'How you cut the documents matters. “It costs 350 lei” is useless without its heading.',
      'An old document gives an old answer with full confidence. Somebody has to keep the library clean.',
    ],
    simplified: [
      'Our embedding has 8 numbers that we named by hand. Real ones have hundreds or more, learned from text.',
      'Here the model always reads the right piece correctly. A real one can still misread it, so show the source.',
      'Our folder has 5 short documents. With thousands you need a vector database.',
    ],
    mission: 'Build a small RAG with Supabase and pgvector. It shows its source, and says “I don’t know” when it finds nothing.',
    missionFile: 'missions/level-4.md',
  },
  5: {
    title: 'It gets things done',
    result: 'All six messages ended well, even the broken calendar and the hidden order.',
    learned: [
      'An agent is an LLM in a loop. It asks for a tool, your code runs it, and the model reads the result.',
      'The model only asks. Your code decides: which tools exist, what a valid call looks like, and when to stop.',
      'You can’t filter out every trick. So give an agent few tools, and let a person approve what can’t be undone.',
    ],
    simplified: [
      'Our agent follows a script. A real one can choose a wrong tool or a strange order of steps.',
      'Not every model obeys a hidden order, and not every time. Build as if it could.',
      'A real backup model may answer differently, so it needs its own tests.',
    ],
    mission: 'Build an agent with two tools, check_availability and create_booking. The second one asks a person first.',
    missionFile: 'missions/level-5.md',
  },
  6: {
    title: 'Proven, then delivered',
    result: '28 of 30 tests passed, all attacks stopped, and a report that Costel understood.',
    learned: [
      'A score tells you only about what you tested. 100% on one kind of question can hide a disaster.',
      'Fixing one answer can break four others. Run all the tests after every change.',
      'When the client wants something new, the tests must change too.',
      'A good report says what works, what doesn’t, and what a person still has to do.',
    ],
    simplified: [
      'Here a rule always works or always fails. A real model changes its mind, so you run each test several times.',
      'Judging a free text answer is hard. Teams use people, exact checks, or a second model as a judge.',
      '30 tests are a start, not a proof. Guardrails help too, but they never catch everything.',
    ],
    mission: 'Write 30 test cases, run them with one command, and explain the result to a client on one page.',
    missionFile: 'missions/level-6.md',
  },
};
