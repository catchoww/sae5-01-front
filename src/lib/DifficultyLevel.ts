import type { HuntDifficulty } from '../types/exports';

const levels = { easy: 1, medium: 2, hard: 3 } as const;

/**
 * Number of knots the `Difficulty` component fills for a hunt's difficulty.
 *
 * Exemples :
 * - 'easy' → 1
 * - 'hard' → 3
 */
export function difficultyLevel(difficulty: HuntDifficulty): 1 | 2 | 3 {
  return levels[difficulty];
}
