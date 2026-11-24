import { describe, expect, it } from 'vitest';
import { difficultyLevel } from './DifficultyLevel';

describe('difficultyLevel', () => {
  it('fills one knot per level of difficulty', () => {
    expect(difficultyLevel('easy')).toBe(1);
    expect(difficultyLevel('medium')).toBe(2);
    expect(difficultyLevel('hard')).toBe(3);
  });
});
