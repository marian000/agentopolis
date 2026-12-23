import type { PlayableLevel } from '../game/store';

export interface LevelInfo {
  readonly id: PlayableLevel;
  readonly name: string;
  readonly problem: string;
}

export const levelInfo: readonly LevelInfo[] = [
  { id: 1, name: 'Inside the LLM', problem: 'What is an AI, anyway?' },
  { id: 2, name: 'Model router', problem: 'Quality against cost' },
  { id: 3, name: 'Context window', problem: 'The AI forgets' },
  { id: 4, name: 'RAG library', problem: 'The AI makes up prices' },
  { id: 5, name: 'Tools and agents', problem: 'The AI books a repair' },
  { id: 6, name: 'Evals lab', problem: 'Prove that it works' },
];
