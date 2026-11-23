import { describe, expect, it } from 'vitest';
import { sealLetter } from './SealLetter';

describe('sealLetter', () => {
  it('takes the first letter of the last word', () => {
    expect(sealLetter('Le trésor du bâtiment M')).toBe('M');
    expect(sealLetter('Les secrets de la BU')).toBe('B');
    expect(sealLetter('La carte du vieux phare')).toBe('P');
  });

  it('writes it in upper case, accents included', () => {
    expect(sealLetter('la relève de la vigie')).toBe('V');
    expect(sealLetter('Sous les étoiles')).toBe('É');
  });

  it('ignores the spaces around and between the words', () => {
    expect(sealLetter('  Le coffre   de la soutenance  ')).toBe('S');
  });

  it('gives an empty letter for an empty name', () => {
    expect(sealLetter('')).toBe('');
    expect(sealLetter('   ')).toBe('');
  });
});
