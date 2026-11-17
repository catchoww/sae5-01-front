import { authRequest } from '../auth/session';
import type { MyParticipation } from '../types/exports';

/** The participations of the signed-in player, last started first. */
export function fetchMyParticipations(signal?: AbortSignal): Promise<MyParticipation[]> {
  return authRequest<MyParticipation[]>('/me/participations', { signal });
}

/**
 * Abandons a participation, for good: none of its times count. Throws an
 * ApiError 409 when it is already finished or abandoned.
 */
export async function abandonParticipation(id: number): Promise<void> {
  await authRequest<unknown>(`/participations/${id}/abandon`, { method: 'POST' });
}
