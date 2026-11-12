import type { Participation, RiddleProgress } from '../types/exports';

export type ParticipationProgress = {
  /** Halte the player is on, counted from 1. */
  stepCurrent: number;
  /** Riddles solved, which is also the number of objects in the bag. */
  solved: number;
  /** Clock reading: from the start to the last halte unlocked. */
  elapsedSeconds: number;
};

/**
 * Where a player stands in a hunt, read from its riddle progress. The clock
 * stops at the last halte unlocked, which is the time the player sees on pause.
 */
export function participationProgress(
  participation: Participation,
  progress: RiddleProgress[],
): ParticipationProgress {
  const steps = progress.filter((step) => step.participationId === participation.id);
  const solved = steps.filter((step) => step.solvedAt !== null).length;
  const elapsedSeconds =
    steps.length === 0
      ? 0
      : (Math.max(...steps.map((step) => Date.parse(step.unlockedAt))) -
          Date.parse(participation.startedAt)) /
        1000;

  return { stepCurrent: solved + 1, solved, elapsedSeconds };
}
