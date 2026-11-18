import { formatDuration } from '../../lib/exports';

/**
 * Time of a leaderboard line, or a dash when the API could not compute it.
 *
 * @example
 * lineTime(1265) // "21:05"
 * lineTime(null) // "–"
 */
export function lineTime(seconds: number | null): string {
  return seconds === null ? '–' : formatDuration(seconds);
}
