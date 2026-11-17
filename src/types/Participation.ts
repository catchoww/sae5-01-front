/** Deduced from models, to check in with the team */
export type ParticipationStatus =
  'registered' | 'in_progress' | 'paused' | 'finished' | 'abandoned';

/** Participation of a user to a Treasure Hunt. */
export interface Participation {
  id: number;
  huntId: number;
  playerId: number;
  status: ParticipationStatus;
  startedAt: string;
  /** 'null' while hunt unifinished */
  finishedAt: string | null;
  totalTimeSeconds: number | null;
  /** The crew the hunt is played with, `null` alone. Each member plays on their own. */
  crew: { id: number; name: string } | null;
}
