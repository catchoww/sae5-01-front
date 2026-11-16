import type { HuntStats } from './Hunt';

/**
 * A hunt as GET /api/treasure_hunts/{id} returns it to a player who can join
 * it. Only the fields the screens use are listed.
 */
export interface PublishedHunt {
  id: number;
  name: string;
  description: string;
  stats: HuntStats;
}
