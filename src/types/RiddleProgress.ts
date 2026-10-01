/**
 * MCD entity `riddle_progress`: a participant's progress on a riddle.
 *
 * The mockups show a hint button and counter, but the MCD does not
 * define hints. Add a field such as `hintsUsed` once the team decides
 * how hints should work.
 */
export interface RiddleProgress {
  id: number;
  participationId: number;
  riddleId: number;
  /** date of unlocking riddle. */
  unlockedAt: string;
  /** `null` while riddle stays unresolved */
  solvedAt: string | null;
  attemptCount: number;
  penaltySeconds: number;
}
