/** Deduced from models and not in MCD to confirm with group. */
export type HuntStatus = 'draft' | 'published' | 'archived';

/**
 * Valeurs que l'API calculera par agrégation (sur les participations et
 * les énigmes), jamais stockées telles quelles en base.
 */
export interface HuntStats {
  riddlesCount: number;
  /** Nombre de joueur·ses inscrit·es sur la chasse. */
  players: number;
  /** Nombre de joueur·ses ayant terminé la chasse. */
  finishers: number;
  /** Meilleur temps total (secondes) parmi les participations terminées. */
  record: number | null;
}

/** This is `treasure_hunt`. */
export interface Hunt {
  id: number;
  teamId: number;
  creatorId: number;
  name: string;
  description: string;
  status: HuntStatus;
  /** `null` while unpublished */
  publishedAt: string | null;
  stats: HuntStats;
}
