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
