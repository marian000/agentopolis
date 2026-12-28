import type { PlayableLevel } from '../game/store';

/**
 * The one road through the game: the story of the player's firm, with a lesson wherever the next episode needs one.
 * Only data, so the 3D city can use the same road later.
 */
export type EpisodeId = 'morning' | 'weeks' | 'yesterday' | 'holiday' | 'part' | 'twice' | 'phones' | 'change' | 'doors' | 'rollout';
export type LessonId = 'llm' | 'router' | 'evals' | 'agents' | 'context' | 'library';
export type StopId = EpisodeId | LessonId;

interface Words {
  readonly title: string;
  /** Why this comes now. */
  readonly why: string;
  /** What the big button says: the deed, never “Go on”. */
  readonly action: string;
  /** What somebody who has finished it knows, in one sentence. */
  readonly learned: string;
}
export type Stop = Words & ({ readonly id: EpisodeId } | { readonly id: LessonId; readonly level: PlayableLevel });

export const road: readonly Stop[] = [
  {
    id: 'morning',
    title: 'A morning at Frank’s',
    why: 'You want to live from AI, and you have $0. Frank’s garage never gets its work done, and nobody knows why. Go and look.',
    action: 'Walk in',
    learned: 'First watch and count, then build. Without the numbers from before, nobody can prove that you helped.',
  },
  {
    id: 'llm', level: 1,
    title: 'Inside the LLM',
    why: 'You have seen a model at work, and it can be wrong. Before you sell one, look inside: how does it choose its words?',
    action: 'Look inside',
    learned: 'An LLM picks what is likely, one token at a time. It never checks what is true.',
  },
  {
    id: 'router', level: 2,
    title: 'Model router',
    why: 'Now Frank wants an AI that answers every message. But who pays for the big model?',
    action: 'Ask Frank',
    learned: 'The biggest model is not always the answer. Send it only the hard work.',
  },
  {
    id: 'weeks',
    title: 'Your first four weeks',
    why: 'That morning was a trial. Now you open your own firm: two shops, 30 hours a week, and a bank that starts at $0.',
    action: 'Open your firm',
    learned: 'Every client costs hours too. Ask what the same hour could have brought somewhere else.',
  },
  {
    id: 'evals', level: 6,
    title: 'Evals lab',
    why: 'People use what you built. How do you know that it still works after the next small change?',
    action: 'Open the lab',
    learned: 'Fixing one answer can break four others. Run all the tests after every change.',
  },
  {
    id: 'yesterday',
    title: 'It worked yesterday',
    why: 'Monday of week 5. The test is green, you changed nothing, and a client is on the phone.',
    action: 'Answer the phone',
    learned: 'A green test shows only what it looks at. Watch if people still use what you built.',
  },
  {
    id: 'agents', level: 5,
    title: 'Tools and agents',
    why: 'You cannot do everything yourself. What may a system do alone, and what needs a yes from a person?',
    action: 'Give it tools',
    learned: 'The model only asks for a tool. Your code decides what may happen, and a person approves what cannot be undone.',
  },
  {
    id: 'holiday',
    title: 'The holiday',
    why: 'Week 7. Five days at a lake without signal. Does your firm work without you?',
    action: 'Pack your bags',
    learned: 'A handover needs more than a list: who looks, who may stop it, and what happens then.',
  },
  {
    id: 'context', level: 3,
    title: 'Context window',
    why: 'Chapter 2. Soon you open a whole system and repair it. Start with one question: what does the model get to see?',
    action: 'Open the window',
    learned: 'The model sees only what your code puts in the window, every single time.',
  },
  {
    id: 'library', level: 4,
    title: 'RAG library',
    why: 'A catalog does not fit in the window. So how does a system find the right page?',
    action: 'Open the library',
    learned: 'Search finds the right pieces first, then the model answers from them. Old pages give old answers.',
  },
  {
    id: 'part',
    title: 'The wrong part',
    why: 'Nora got a brake pad that does not fit, and your system sent it. Now you know every piece of it. Find out which one failed.',
    action: 'Look at the part',
    learned: 'Every change makes something better and can break something else. Replay the same requests, and open the ones that changed.',
  },
  {
    id: 'twice',
    title: 'Build it twice?',
    why: 'At Nora’s, a small reader takes the numbers from every delivery slip. Now Frank wants it too. One reader for both, or one for each?',
    action: 'Open the box',
    learned: 'Before you change something, ask who else uses it. A new version brings everything, also what you held back.',
  },
  {
    id: 'phones',
    title: 'Both phones ring',
    why: 'Friday, one o’clock. The hotel, Frank and Nora all call at once, and you have four hours. Who has to wait?',
    action: 'Pick up the phone',
    learned: 'The loudest call is not always the one that loses most. First find out who loses what in the next hour, then decide who waits.',
  },
  {
    id: 'change',
    title: 'Someone else’s change',
    why: 'Sam’s agents have written five changes, and every test is green. One release tonight, with your name under it. What would convince you?',
    action: 'Read the changes',
    learned: 'A change can be right alone and wrong with others. Try the whole release, with the messages that will really come.',
  },
  {
    id: 'doors',
    title: 'Behind closed doors',
    why: 'Hannah’s clinic wants help with its mails, its lab letters and its claims, and every file in it is private. Can you take this client?',
    action: 'Follow a message',
    learned: 'Somebody may be allowed to read a file and still learn too much from it. Ask what each reader needs, and who has a copy.',
  },
  {
    id: 'rollout',
    title: 'One quarter',
    why: 'A parcel company wants Nora’s reader in six shops, and maybe in many more. You still have 30 hours a week. What will you have to do again for every shop?',
    action: 'Read the letter',
    learned: 'Making it work for one shop is only the start. Keeping it working for twelve takes hours every week, so count them before you sign.',
  },
];
