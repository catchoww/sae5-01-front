import type { Player } from './Player';

/**
 * Ranking entity for a hunt
 * Calculated attribute derived from API
 */
export interface LeaderboardEntry {
  /** spot in rankings*/
  rank: number;
  huntId: number;
  participationId: number;
  player: Player;
  totalTimeSeconds: number;
}
