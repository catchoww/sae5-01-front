import { authRequest } from '../auth/session';
import type { Crew } from '../types/exports';

/** The crews of the signed-in player. */
export function fetchMyCrews(signal?: AbortSignal): Promise<Crew[]> {
  return authRequest<Crew[]>('/me/crews', { signal });
}

/** Throws an ApiError 422 with the violations when the name is empty, too long or taken. */
export function createCrew(name: string): Promise<Crew> {
  return authRequest<Crew>('/crews', { method: 'POST', body: { name } });
}

/** Throws an ApiError 404 for an unknown code, 409 when the player is already a member. */
export function joinCrew(code: string): Promise<Crew> {
  return authRequest<Crew>('/crews/join', { method: 'POST', body: { code } });
}

/** The crew stays, even empty, and so do the scores made with it. */
export async function leaveCrew(crewId: number): Promise<void> {
  await authRequest<null>(`/crews/${crewId}/members/me`, { method: 'DELETE' });
}
