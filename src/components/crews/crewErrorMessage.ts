import { ApiError } from '../../api/client';

/** Message for an error the crew forms have no field-level answer for. */
export function crewErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return 'Le serveur a rencontré un problème. Réessaie dans un instant.';
  }
  return 'Impossible de joindre le serveur. Vérifie ta connexion et réessaie.';
}
