import type { HuntStats } from './Hunt';
import type { PlayerParticipationStatus } from './MyParticipation';

/** Difficulty a designer gives a hunt, drawn as one to three knots. */
export type HuntDifficulty = 'easy' | 'medium' | 'hard';

/** Key of the emblem illustration a designer picks for a hunt. */
export type HuntEmblem = 'anchor' | 'book' | 'compass' | 'crown' | 'lighthouse' | 'tower';

/**
 * A hunt as GET /api/treasure_hunts/{id} returns it to a player who can join
 * it. Only the fields the screens use are listed.
 */
export interface PublishedHunt {
  id: number;
  name: string;
  description: string;
  /** Where the hunt is played, free text. Empty for the hunts created before the back had it. */
  area: string;
  difficulty: HuntDifficulty;
  emblem: HuntEmblem;
  stats: HuntStats;
  /** The player's participation in this hunt, `null` if they have not joined it. */
  participationStatus?: PlayerParticipationStatus | null;
}
