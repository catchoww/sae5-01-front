import { describe, expect, it } from 'vitest';
import { ApiError } from '../api/client';
import { signInErrorMessage } from './signInError';

describe('signInErrorMessage', () => {
  it('says the address or the password is wrong on a 401', () => {
    expect(signInErrorMessage(new ApiError(401, { code: 401 }))).toBe(
      'Adresse ou mot de passe incorrect.',
    );
  });

  it("shows the API's sentence once the attempts are used up", () => {
    const body = {
      code: 429,
      message: 'Trop de tentatives de connexion : réessaie dans 1 minute.',
    };
    expect(signInErrorMessage(new ApiError(429, body))).toBe(
      'Trop de tentatives de connexion : réessaie dans 1 minute.',
    );
  });

  it('still says to wait when a 429 comes without a sentence', () => {
    expect(signInErrorMessage(new ApiError(429, null))).toBe(
      'Trop de tentatives de connexion : réessaie dans une minute.',
    );
  });

  it('blames the server or the connection otherwise', () => {
    expect(signInErrorMessage(new ApiError(500, null))).toBe(
      'Le serveur a rencontré un problème. Réessaie dans un instant.',
    );
    expect(signInErrorMessage(new TypeError('Failed to fetch'))).toBe(
      'Impossible de joindre le serveur. Vérifie ta connexion et réessaie.',
    );
  });
});
