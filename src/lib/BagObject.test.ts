import { describe, expect, it } from 'vitest';
import { bagObject } from './BagObject';

describe('bagObject', () => {
  it('gives one object per halte, in order', () => {
    expect([1, 2, 3, 4, 5, 6, 7].map(bagObject)).toEqual([
      'key',
      'compass',
      'vial',
      'medal',
      'feather',
      'lantern',
      'anchor',
    ]);
  });

  it('starts again from the key after the seventh halte', () => {
    expect(bagObject(8)).toBe('key');
    expect(bagObject(14)).toBe('anchor');
    expect(bagObject(15)).toBe('key');
  });

  it('refuses zero, negative and decimal numbers', () => {
    expect(() => bagObject(0)).toThrow('positive integer');
    expect(() => bagObject(-1)).toThrow('positive integer');
    expect(() => bagObject(2.5)).toThrow('positive integer');
  });
});
