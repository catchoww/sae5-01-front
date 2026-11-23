import { describe, expect, it } from 'vitest';
import { initials } from './Initials';

describe('initials', () => {
  it('takes the first letter of each name, in upper case', () => {
    expect(initials('Ethan', 'Serville')).toBe('ES');
    expect(initials('inès', 'muller')).toBe('IM');
  });

  it('keeps the accents', () => {
    expect(initials('élodie', 'de la Fontaine')).toBe('ÉD');
  });

  it('ignores the spaces around the names', () => {
    expect(initials('  Noé ', ' Martin')).toBe('NM');
  });

  it('keeps the one letter it has when a name is empty', () => {
    expect(initials('Léa', '')).toBe('L');
    expect(initials('', '')).toBe('');
  });
});
