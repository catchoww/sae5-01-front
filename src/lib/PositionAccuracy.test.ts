import { describe, expect, it } from 'vitest';
import { isPreciseEnough } from './PositionAccuracy';

describe('isPreciseEnough', () => {
  it('sends a position whose margin fits in the radius', () => {
    expect(isPreciseEnough(10, 50)).toBe(true);
    expect(isPreciseEnough(50, 50)).toBe(true);
  });

  it('waits when the margin is wider than the radius', () => {
    expect(isPreciseEnough(300, 50)).toBe(false);
    expect(isPreciseEnough(50.5, 50)).toBe(false);
  });
});
