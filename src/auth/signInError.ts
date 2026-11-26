import { ApiError } from '../api/client';

/** The sentence the API sends with its 429, when it has one. */
function apiMessage(body: unknown): string | null {
  if (typeof body === 'object' && body !== null && 'message' in body) {
    const { message } = body;
    return typeof message === 'string' && message !== '' ? message : null;
  }
  return null;
}

/**
 * What the sign-in form says when POST /api/login fails. After too many
 * attempts the API answers 429 with its own sentence, which gives the delay:
 * it is shown as is, since a wrong password would no longer be the reason.
 */
export function signInErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 401) {
    return 'Adresse ou mot de passe incorrect.';
  }
  if (error instanceof ApiError && error.status === 429) {
    return apiMessage(error.body) ?? 'Trop de tentatives de connexion : réessaie dans une minute.';
  }
  if (error instanceof ApiError) {
    return 'Le serveur a rencontré un problème. Réessaie dans un instant.';
  }
  return 'Impossible de joindre le serveur. Vérifie ta connexion et réessaie.';
}
