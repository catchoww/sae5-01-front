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

/** Only what the result screen reads of `GET /api/treasure_hunts/{id}/leaderboard`. */
interface LeaderboardLines {
  lines: { kind: 'player' | 'crew'; rank: number; mine: boolean }[];
}

/**
 * The signed-in player's rank on a hunt, in the ranking shared with the crews,
 * or null when they have not finished it. Throws an ApiError 403 when they did
 * not join it.
 */
export async function fetchMyRank(huntId: number, signal?: AbortSignal): Promise<number | null> {
  const leaderboard = await authRequest<LeaderboardLines>(`/treasure_hunts/${huntId}/leaderboard`, {
    signal,
  });

  return leaderboard.lines.find((line) => line.kind === 'player' && line.mine)?.rank ?? null;
}
