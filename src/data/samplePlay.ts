import type { FreeTextRiddle, Participation, Riddle, RiddleProgress } from '../types/exports';
import { attempts, currentPlayer, finishResults, participations, riddleProgress } from './sample';

/**
 * Answers of the sample free-text riddles, to play without the API. The real
 * API checks the answers itself and never sends them to the player.
 */
const expectedAnswers: Record<number, string> = {
  101: '1907',
  104: '1748',
  107: 'savoir',
  201: '944',
};

function normalize(answer: string, riddle: FreeTextRiddle): string {
  let value = answer.trim().replace(/\s+/g, ' ');
  if (!riddle.caseSensitive) {
    value = value.toLocaleLowerCase('fr-FR');
  }
  if (!riddle.accentSensitive) {
    value = value.normalize('NFD').replace(/\p{Diacritic}/gu, '');
  }
  return value;
}

function nextId(items: { id: number }[]): number {
  return Math.max(0, ...items.map((item) => item.id)) + 1;
}

export type SampleHalte = {
  participation: Participation;
  progress: RiddleProgress;
};

function joinSampleHunt(huntId: number): Participation {
  const participation: Participation = {
    id: nextId(participations),
    huntId,
    playerId: currentPlayer.id,
    status: 'in_progress',
    startedAt: new Date().toISOString(),
    finishedAt: null,
    totalTimeSeconds: null,
  };
  participations.push(participation);
  return participation;
}

/**
 * Starts a halte in the sample data, as the « Démarrer » button will do
 * through the API: joins the hunt if needed, then unlocks the riddle where the
 * previous one was solved, so the pause between two haltes does not count.
 */
export function startSampleHalte(huntId: number, riddle: Riddle): SampleHalte {
  const participation =
    participations.find((candidate) => candidate.huntId === huntId) ?? joinSampleHunt(huntId);

  const steps = riddleProgress.filter((step) => step.participationId === participation.id);
  let progress = steps.find((step) => step.riddleId === riddle.id);
  if (!progress) {
    const lastSolved = steps
      .map((step) => step.solvedAt)
      .filter((solvedAt) => solvedAt !== null)
      .sort()
      .at(-1);
    progress = {
      id: nextId(riddleProgress),
      participationId: participation.id,
      riddleId: riddle.id,
      unlockedAt: lastSolved ?? participation.startedAt,
      solvedAt: null,
      attemptCount: 0,
      penaltySeconds: 0,
    };
    riddleProgress.push(progress);
  }
  participation.status = 'in_progress';

  return { participation, progress };
}

/**
 * Checks an answer against the sample and records the attempt. A wrong one
 * adds the riddle's penalty; a right one solves the halte, and the last one
 * finishes the hunt.
 */
export function submitSampleAnswer(
  { participation, progress }: SampleHalte,
  riddle: FreeTextRiddle,
  answer: string,
  spentSeconds: number,
  isLast: boolean,
): boolean {
  const expected = expectedAnswers[riddle.id];
  const correct =
    expected !== undefined && normalize(answer, riddle) === normalize(expected, riddle);

  attempts.push({
    id: nextId(attempts),
    riddleProgressId: progress.id,
    submittedAnswer: answer,
    correct,
    submittedAt: new Date().toISOString(),
  });
  progress.attemptCount += 1;

  if (!correct) {
    progress.penaltySeconds += riddle.penaltySeconds;
    return false;
  }

  progress.solvedAt = new Date(Date.parse(progress.unlockedAt) + spentSeconds * 1000).toISOString();
  if (isLast) {
    const penaltySeconds = riddleProgress
      .filter((step) => step.participationId === participation.id)
      .reduce((total, step) => total + step.penaltySeconds, 0);
    participation.status = 'finished';
    participation.finishedAt = progress.solvedAt;
    participation.totalTimeSeconds =
      (Date.parse(progress.solvedAt) - Date.parse(participation.startedAt)) / 1000 + penaltySeconds;
    finishResults[participation.id] = { penaltySeconds };
  }
  return true;
}
