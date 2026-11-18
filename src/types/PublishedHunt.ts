import type { HuntStats } from './Hunt';
import type { PlayerParticipationStatus } from './MyParticipation';

/**
 * A hunt as GET /api/treasure_hunts/{id} returns it to a player who can join
 * it. Only the fields the screens use are listed.
 */
export interface PublishedHunt {
  id: number;
  name: string;
  description: string;
  stats: HuntStats;
  /** The player's participation in this hunt, `null` if they have not joined it. */
  participationStatus?: PlayerParticipationStatus | null;
}
