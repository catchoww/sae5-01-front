/**
 * The leaderboard of a hunt, as GET /api/treasure_hunts/{id}/leaderboard
 * returns it. Only the fields the screens use are listed.
 */
export interface HuntLeaderboard {
  id: number;
  /** The top of the ranking, then the player's own lines when they rank further down. */
  lines: HuntLeaderboardLine[];
}

export interface HuntLeaderboardLine {
  /** A crew member is ranked twice: under their name, and with their crew. */
  kind: 'player' | 'crew';
  rank: number;
  totalTimeSeconds: number | null;
  /** Whether the line is the signed-in player's. */
  mine: boolean;
}
