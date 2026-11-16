import { authRequest } from '../auth/session';
import type { PublishedHunt } from '../types/exports';

/** Throws an ApiError 404 for a draft, an archived hunt or a hunt of the player's own team. */
export function fetchHunt(id: number, signal?: AbortSignal): Promise<PublishedHunt> {
  return authRequest<PublishedHunt>(`/treasure_hunts/${id}`, { signal });
}

/**
 * Joins the hunt alone. Throws an ApiError 409 when the player already
 * joined it, 403 for a hunt of their own team.
 */
export async function joinHunt(id: number): Promise<void> {
  // An empty body: the API reads the crew from it, none means alone.
  await authRequest<unknown>(`/treasure_hunts/${id}/participations`, {
    method: 'POST',
    body: {},
  });
}
