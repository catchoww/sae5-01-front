import { describe, expect, it } from 'vitest';
import { PASSWORD_SCORE_LABELS, passwordStrength } from './passwordStrength';
import { PASSWORD_MIN_LENGTH } from './validation';

describe('passwordStrength', () => {
  it('gives 0 to an empty password', () => {
    expect(passwordStrength('')).toBe(0);
  });

  it('stays at 1 under the minimum length, whatever the characters', () => {
    expect(passwordStrength('a')).toBe(1);
    expect(passwordStrength('Ab1!Ab1!Ab1')).toBe(1);
    expect('Ab1!Ab1!Ab1').toHaveLength(PASSWORD_MIN_LENGTH - 1);
  });

  it('gives 2 from the minimum length with one or two kinds of characters', () => {
    expect(passwordStrength('aaaaaaaaaaaa')).toBe(2);
    expect(passwordStrength('aaaaaaAAAAAA')).toBe(2);
    expect(passwordStrength('a'.repeat(40))).toBe(2);
  });

  it('gives 3 with three kinds of characters', () => {
    expect(passwordStrength('aaaaAAAA1111')).toBe(3);
    expect(passwordStrength('aaaaAAAA!!!!')).toBe(3);
  });

  it('gives 4 with three kinds of characters and 16 of them', () => {
    expect(passwordStrength('aaaaaAAAAA111111')).toBe(4);
    expect(passwordStrength('aaaaaAAAAA11111')).toBe(3);
  });

  it('counts accents and spaces as symbols', () => {
    expect(passwordStrength('éééééAAAAA11')).toBe(3);
    expect(passwordStrength('mot de passe Long')).toBe(4);
  });

  it('has a label for each score', () => {
    expect(PASSWORD_SCORE_LABELS[passwordStrength('')]).toBe('aucun');
    expect(PASSWORD_SCORE_LABELS[passwordStrength('aaaaaAAAAA111111')]).toBe('excellent');
  });
});
