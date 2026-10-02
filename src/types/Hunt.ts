/** STatus of the hunt
 * Deduced from models and MCD.
 */
export type status = 'draft' | 'published' | 'archived';

/**
 * Calculated values obtained through participation. not stored in database
 */
export interface HuntStats {
  riddlesCount: number;
  /** Total number of players  */
  players: number;
  /** number of finishers */
  finishers: number;
  /** Mest time to resolve */
  record: number | null;
}

/** This is `treasure_hunt`. */
export interface Hunt {
  id: number;
  teamId: number;
  creatorId: number;
  name: string;
  description: string;
  status: status;
  /** `null` while unpublished */
  publishedAt: string | null;
  stats: HuntStats;
}
