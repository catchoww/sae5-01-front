import { authRequest } from '../auth/session';
import type { HuntLeaderboard } from '../types/exports';

/** Throws an ApiError 403 when the player did not join the hunt, 404 for an unknown hunt. */
export function fetchLeaderboard(huntId: number, signal?: AbortSignal): Promise<HuntLeaderboard> {
  return authRequest<HuntLeaderboard>(`/treasure_hunts/${huntId}/leaderboard`, { signal });
}
