import { describe, expect, it } from 'vitest';
import { askLibrary, averageTokens, embed, similarity, type ChunkSize, type LibrarySetup } from '../sim/retrieval';
import { level4 } from './level-4';

const { documents, goal, maxPieces, meanings, questions, start } = level4;
const passes = (setup: LibrarySetup) => {
  const answers = askLibrary(level4, setup);
  return answers.every((answer) => answer.correct) && averageTokens(answers) <= goal.averageTokens;
};
const ids = documents.map((document) => document.id);
const all: LibrarySetup[] = Array.from({ length: 2 ** ids.length }, (_, bits) => ids.filter((_, i) => bits & (1 << i))).flatMap(
  (chosen) =>
    (['document', 'section', 'sentence'] as ChunkSize[]).flatMap((chunkSize) =>
      Array.from({ length: maxPieces }, (_, i) => i + 1).flatMap((pieces) =>
        [true, false].map((mayNotKnow) => ({ documents: chosen, chunkSize, pieces, mayNotKnow })),
      ),
    ),
);
const best: LibrarySetup = {
  documents: ['prices-2026', 'visit', 'warranty'],
  chunkSize: 'section',
  pieces: 2,
  mayNotKnow: true,
};

it('finds the same meaning in different words', () => {
  const question = embed('What does it cost to put on my winter wheels?', meanings);
  const tires = embed('Winter tires. It costs 200 lei.', meanings);
  const oil = embed('Oil change. It costs 350 lei.', meanings);
  expect(similarity(question, tires)).toBeGreaterThan(similarity(question, oil));
  expect(similarity(question, embed('hello', meanings))).toBe(0);
});

describe('level 4', () => {
  it('can be passed', () => {
    const answers = askLibrary(level4, best);
    expect(answers.filter((answer) => !answer.correct).map((answer) => answer.question.id)).toEqual([]);
    expect(averageTokens(answers)).toBeLessThanOrEqual(goal.averageTokens);
    expect(passes(start)).toBe(false);
  });

  it('cannot be passed without the ideas it teaches', () => {
    const winners = all.filter(passes);
    expect(winners.length).toBeGreaterThan(0);
    for (const setup of winners) {
      expect(setup.documents).not.toContain('prices-2023');
      expect(setup.documents).toEqual(expect.arrayContaining(best.documents as string[]));
      expect(setup).toMatchObject({ chunkSize: 'section', pieces: 2, mayNotKnow: true });
    }
  });

  it('explains each kind of failure', () => {
    const problems = (change: Partial<LibrarySetup>) =>
      askLibrary(level4, { ...best, ...change }).map((answer) => answer.problem);
    expect(problems({ documents: ids })[0]).toBe('outdated');
    expect(problems({ mayNotKnow: false }).at(-1)).toBe('made-up');
    expect(problems({ chunkSize: 'sentence' })[0]).toBe('not-found');
    expect(problems({ pieces: 1 })[3]).toBe('not-found');
  });

  it('has one source for every right answer from the documents', () => {
    for (const answer of askLibrary(level4, best)) {
      expect(answer.source === null).toBe(answer.question.fact === undefined);
    }
    expect(questions).toHaveLength(goal.correct);
  });
});
