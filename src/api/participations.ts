import { authRequest } from '../auth/session';
import type { MyParticipation } from '../types/exports';

/** The participations of the signed-in player, last started first. */
export function fetchMyParticipations(signal?: AbortSignal): Promise<MyParticipation[]> {
  return authRequest<MyParticipation[]>('/me/participations', { signal });
}
