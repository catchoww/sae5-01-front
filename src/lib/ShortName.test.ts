import { describe, expect, it } from 'vitest';
import { shortName } from './ShortName';

describe('shortName', () => {
  it('writes the first name and the initial of the last name', () => {
    expect(shortName('Ethan', 'Serville')).toBe('Ethan S.');
    expect(shortName('Noé', 'élan')).toBe('Noé É.');
  });

  it('ignores the spaces around the names', () => {
    expect(shortName('  Inès ', ' muller ')).toBe('Inès M.');
  });

  it('keeps the first name alone without a last name', () => {
    expect(shortName('Léa', '')).toBe('Léa');
    expect(shortName('Léa', '   ')).toBe('Léa');
  });
});
