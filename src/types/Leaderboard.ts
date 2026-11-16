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

/** A player as the leaderboard shows them: never their full last name. */
export interface RankedPlayer {
  id: number;
  firstName: string;
  lastNameInitial: string;
}

/** A finished participation in the leaderboard. A crew member also has their own line. */
export interface LeaderboardPlayerLine {
  kind: 'player';
  /** Shared with the crew lines, so two players' ranks may not follow each other. */
  rank: number;
  participationId: number;
  player: RankedPlayer;
  crew: { id: number; name: string } | null;
  /** `null` when the time of the participation was not computed. */
  totalTimeSeconds: number | null;
  /** The signed-in player's own line. */
  mine: boolean;
}

/** A crew, ranked by the average time of its members who finished. */
export interface LeaderboardCrewLine {
  kind: 'crew';
  rank: number;
  crewId: number;
  name: string;
  totalTimeSeconds: number | null;
  membersCounted: number;
  /** A member is still playing: the score may change. */
  provisional: boolean;
  mine: boolean;
}

/** `GET /api/treasure_hunts/{id}/leaderboard`: the top 10, then the player's own lines further down. */
export interface HuntLeaderboard {
  id: number;
  lines: (LeaderboardPlayerLine | LeaderboardCrewLine)[];
}
