import type { FreeTextRiddle, Participation, Riddle, RiddleProgress } from '../types/exports';
import { attempts, currentPlayer, finishResults, participations, riddleProgress } from './sample';

/**
 * Answers of the sample riddles, to play without the API. The real API checks
 * the answers itself and never sends them to the player. A choice answer is
 * its sorted choice ids, a QR code answer the text of the code.
 */
const expectedAnswers: Record<number, string> = {
  101: '1907',
  102: 'a',
  103: 'BATM-CAFETERIA-7Q2',
  104: '1748',
  106: 'a,c',
  107: 'savoir',
  201: '944',
  301: 'b',
  401: 'VIGIE-MAT-4K9',
};

const EARTH_RADIUS_METERS = 6_371_000;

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

function distanceInMeters(
  latitude1: number,
  longitude1: number,
  latitude2: number,
  longitude2: number,
): number {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
  const a =
    Math.sin(toRadians(latitude2 - latitude1) / 2) ** 2 +
    Math.cos(toRadians(latitude1)) *
      Math.cos(toRadians(latitude2)) *
      Math.sin(toRadians(longitude2 - longitude1) / 2) ** 2;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(a));
}

function isCorrect(riddle: Riddle, answer: string): boolean {
  const expected = expectedAnswers[riddle.id];
  switch (riddle.type) {
    case 'free_text':
      return expected !== undefined && normalize(answer, riddle) === normalize(expected, riddle);
    case 'choice':
    case 'qr_code':
      return answer === expected;
    case 'geo': {
      const [latitude, longitude] = answer.split(',').map(Number);
      return (
        distanceInMeters(latitude, longitude, riddle.latitude, riddle.longitude) <=
        riddle.radiusMeter
      );
    }
  }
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
    crew: null,
  };
  participations.push(participation);
  return participation;
}

/**
 * Abandons the sample participation of a hunt, as
 * POST /participations/{id}/abandon will: final, none of its times count.
 */
export function abandonSampleHunt(huntId: number): Promise<void> {
  const participation = participations.find((candidate) => candidate.huntId === huntId);
  if (participation) {
    participation.status = 'abandoned';
  }
  return Promise.resolve();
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
 * finishes the hunt. A position answer is "latitude,longitude".
 */
export function submitSampleAnswer(
  { participation, progress }: SampleHalte,
  riddle: Riddle,
  answer: string,
  spentSeconds: number,
  isLast: boolean,
): boolean {
  const correct = isCorrect(riddle, answer);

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
