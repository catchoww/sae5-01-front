/** Status of a participation, as the API sends it. */
export type PlayerParticipationStatus =
  'registered' | 'in_progress' | 'paused' | 'finished' | 'abandoned';

/**
 * One of the signed-in player's participations, from `GET /api/me/participations`.
 * The API may leave out the empty fields, hence the optional ones.
 */
export interface MyParticipation {
  id: number;
  status: PlayerParticipationStatus;
  startedAt?: string | null;
  finishedAt?: string | null;
  totalTimeSeconds?: number | null;
  treasureHunt: { id: number; name: string; description: string };
  /** Order of the last riddle unlocked, 0 before the first start. */
  currentRiddleNumber: number;
  totalRiddles: number;
  /** Penalties of the whole participation, in seconds. */
  penalties: number;

  elapsedSeconds: number;
  crew?: { id: number; name: string } | null;
  crewScore?: { totalTimeSeconds?: number | null; provisional: boolean } | null;
}
