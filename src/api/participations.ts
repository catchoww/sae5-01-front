import { authRequest } from '../auth/session';
import type {
  AnswerResult,
  MyParticipation,
  ParticipationDetail,
  RiddleAnswer,
} from '../types/exports';

/** The participations of the signed-in player, last started first. */
export function fetchMyParticipations(signal?: AbortSignal): Promise<MyParticipation[]> {
  return authRequest<MyParticipation[]>('/me/participations', { signal });
}

/**
 * The player's participation in a hunt, or `null` when they have not joined
 * it. The API lets a player join a hunt only once.
 */
export async function fetchHuntParticipation(
  huntId: number,
  signal?: AbortSignal,
): Promise<MyParticipation | null> {
  const participations = await fetchMyParticipations(signal);
  return participations.find((participation) => participation.treasureHunt.id === huntId) ?? null;
}

/** Throws an ApiError 404 for an unknown participation, 403 for someone else's. */
export function fetchParticipation(id: number, signal?: AbortSignal): Promise<ParticipationDetail> {
  return authRequest<ParticipationDetail>(`/participations/${id}`, { signal });
}

/**
 * Opens the next riddle and starts its clock. Throws an ApiError 409 while a
 * riddle runs, once every riddle is unlocked, and for a finished or abandoned
 * participation.
 */
export function startNextRiddle(id: number): Promise<ParticipationDetail> {
  return authRequest<ParticipationDetail>(`/participations/${id}/next-riddle`, { method: 'POST' });
}

/** Answers the running riddle. Throws an ApiError 409 when no riddle runs. */
export function sendAnswer(id: number, answer: RiddleAnswer): Promise<AnswerResult> {
  return authRequest<AnswerResult>(`/participations/${id}/answers`, {
    method: 'POST',
    body: answer,
  });
}

/**
 * Abandons a participation, for good: none of its times count. Throws an
 * ApiError 409 when it is already finished or abandoned.
 */
export async function abandonParticipation(id: number): Promise<void> {
  await authRequest<unknown>(`/participations/${id}/abandon`, { method: 'POST' });
}

/** Only what the result screen reads of `GET /api/treasure_hunts/{id}/leaderboard`. */
interface LeaderboardLines {
  lines: { kind: 'player' | 'crew'; rank: number; mine: boolean }[];
}

/** The player's rank and their crew's, each null when it is not in the leaderboard. */
export interface MyRanks {
  player: number | null;
  crew: number | null;
}

/**
 * The signed-in player's rank on a hunt and their crew's, in the ranking shared
 * by players and crews. The player's is null when they have not finished the
 * hunt, the crew's when they played it alone. Throws an ApiError 403 when they
 * did not join it.
 */
export async function fetchMyRanks(huntId: number, signal?: AbortSignal): Promise<MyRanks> {
  const leaderboard = await authRequest<LeaderboardLines>(`/treasure_hunts/${huntId}/leaderboard`, {
    signal,
  });
  const rankOf = (kind: 'player' | 'crew') =>
    leaderboard.lines.find((line) => line.kind === kind && line.mine)?.rank ?? null;

  return { player: rankOf('player'), crew: rankOf('crew') };
}
