/** Deduced from models, to check in with the team */
export type ParticipationStatus = 'in_progress' | 'paused' | 'finished';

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
}
