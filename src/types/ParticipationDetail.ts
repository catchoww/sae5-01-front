import type { ParticipationStatus } from './Participation';
import type { RiddleChoice } from './Riddle';

/** Where the player stands on the running riddle. */
export interface RunningProgress {
  unlockedAt: string;
  /** Answers sent on this riddle: all of them wrong, since it still runs. */
  attemptCount: number;
  penaltySeconds: number;
}

/** The circle drawn on the map for the running riddle: its place lies inside, never at the center. */
export interface RiddleZone {
  centerLatitude: number;
  centerLongitude: number;
  radiusMeter: number;
}

interface RunningRiddleBase {
  id: number;
  order: number;
  question: string;
  penaltySeconds: number;
  timeLimitSeconds: number | null;
  placeName: string | null;
  placeImagePath: string | null;
  /** Where to look on the map, never the place itself; `null` when the riddle has no place. */
  zone: RiddleZone | null;
  progress: RunningProgress;
}

export type RunningFreeTextRiddle = RunningRiddleBase & {
  type: 'free_text';
  caseSensitive: boolean;
  accentSensitive: boolean;
};

export type RunningChoiceRiddle = RunningRiddleBase & {
  type: 'choice';
  choices: RiddleChoice[];
  multipleAnswers: boolean;
};

export type RunningQrCodeRiddle = RunningRiddleBase & { type: 'qr_code' };

/** The arrival point is the answer, so only its radius is sent. */
export type RunningGeoRiddle = RunningRiddleBase & { type: 'geo'; radiusMeter: number };

/** The riddle being played, as the API shows it: without its answer. */
export type RunningRiddle =
  RunningFreeTextRiddle | RunningChoiceRiddle | RunningQrCodeRiddle | RunningGeoRiddle;

/** A halte already found: its place, unless its designer did not put it on the map. */
export interface FoundRiddle {
  order: number;
  placeName: string | null;
  placeLatitude: number | null;
  placeLongitude: number | null;
  solvedAt: string;
}

/**
 * GET /api/participations/{id}. The riddles not unlocked yet never leave the
 * server, so only the running one is here.
 */
export interface ParticipationDetail {
  id: number;
  status: ParticipationStatus;
  startedAt: string | null;
  /** Order of the last riddle unlocked, 0 before the first start. */
  currentRiddleNumber: number;
  totalRiddles: number;
  /** Clock reading on the server, penalties included. */
  elapsedSeconds: number;
  penaltySeconds: number;
  /** `null` while no riddle runs: before the start, between two riddles, at the end. */
  currentRiddle: RunningRiddle | null;
  /** The haltes found so far, in the order of the course. */
  foundRiddles: FoundRiddle[];
}

/** Body of POST /api/participations/{id}/answers: only the field of the riddle's type. */
export type RiddleAnswer =
  | { text: string }
  | { choiceIds: string[] }
  | { token: string }
  | { latitude: number; longitude: number };

export interface AnswerResult {
  correct: boolean;
  /** The riddle's penalty when wrong, 0 when right. */
  penaltyAdded: number;
  attemptCount: number;
  /** The last riddle is solved: the hunt is over. */
  finished: boolean;
}
