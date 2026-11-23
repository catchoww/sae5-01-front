import { describe, expect, it } from 'vitest';
import {
  PASSWORD_MIN_LENGTH,
  compactErrors,
  emailError,
  passwordLengthError,
  requiredError,
} from './validation';

describe('requiredError', () => {
  it('gives the message for an empty or blank value', () => {
    expect(requiredError('', 'Indique ton prénom.')).toBe('Indique ton prénom.');
    expect(requiredError('   ', 'Indique ton prénom.')).toBe('Indique ton prénom.');
  });

  it('accepts any other value', () => {
    expect(requiredError('Noé', 'Indique ton prénom.')).toBeUndefined();
  });
});

describe('emailError', () => {
  it('asks for the address when it is empty', () => {
    expect(emailError('')).toBe('Indique ton adresse universitaire.');
    expect(emailError('  ')).toBe('Indique ton adresse universitaire.');
  });

  it('refuses what does not look like an address', () => {
    for (const value of ['prenom.nom', 'prenom@univ', '@univ-reims.fr', 'pre nom@univ-reims.fr']) {
      expect(emailError(value)).toBe('Cette adresse ne ressemble pas à une adresse mail.');
    }
  });

  it('accepts an address, even with spaces around it', () => {
    expect(emailError('prenom.nom@etudiant.univ-reims.fr')).toBeUndefined();
    expect(emailError('  élodie@univ-reims.fr ')).toBeUndefined();
  });
});

describe('passwordLengthError', () => {
  it('asks for a password when it is empty', () => {
    expect(passwordLengthError('')).toBe('Choisis un mot de passe.');
  });

  it('refuses a password under the minimum length', () => {
    expect(passwordLengthError('a'.repeat(PASSWORD_MIN_LENGTH - 1))).toBe(
      `Ton mot de passe doit faire au moins ${PASSWORD_MIN_LENGTH} caractères.`,
    );
  });

  it('accepts a password from the minimum length, spaces included', () => {
    expect(passwordLengthError('a'.repeat(PASSWORD_MIN_LENGTH))).toBeUndefined();
    expect(passwordLengthError(' '.repeat(PASSWORD_MIN_LENGTH))).toBeUndefined();
  });
});

describe('compactErrors', () => {
  it('keeps only the fields in error', () => {
    expect(
      compactErrors({ email: 'Indique ton adresse universitaire.', password: undefined }),
    ).toEqual({ email: 'Indique ton adresse universitaire.' });
  });

  it('gives an empty object for a valid form', () => {
    expect(compactErrors({ email: undefined, password: undefined })).toEqual({});
  });
});
