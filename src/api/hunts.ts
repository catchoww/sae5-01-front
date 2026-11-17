import { authRequest } from '../auth/session';
import type { HuntLeaderboard, PublishedHunt } from '../types/exports';

/** The published hunts the player can join, with their stats. */
export function fetchHunts(signal?: AbortSignal): Promise<PublishedHunt[]> {
  return authRequest<PublishedHunt[]>('/treasure_hunts', { signal });
}

/** Throws an ApiError 404 for a draft, an archived hunt or a hunt of the player's own team. */
export function fetchHunt(id: number, signal?: AbortSignal): Promise<PublishedHunt> {
  return authRequest<PublishedHunt>(`/treasure_hunts/${id}`, { signal });
}

/** Throws an ApiError 404 for an unknown hunt, 403 when the player never joined it. */
export function fetchLeaderboard(id: number, signal?: AbortSignal): Promise<HuntLeaderboard> {
  return authRequest<HuntLeaderboard>(`/treasure_hunts/${id}/leaderboard`, { signal });
}

/**
 * Joins the hunt alone, or with one of the player's crews. Without a crew the
 * body stays an empty object: the API reads `crewId` from it. Throws an
 * ApiError 409 when the player already joined it, 403 for a hunt of their own
 * team or a crew they are not in.
 */
export async function joinHunt(id: number, crewId: number | null = null): Promise<void> {
  await authRequest<unknown>(`/treasure_hunts/${id}/participations`, {
    method: 'POST',
    body: crewId === null ? {} : { crewId },
  });
}
